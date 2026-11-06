"""Check a task-card-backed preflight for one exact proposed prototype patch.

This is a freshness and traceability check, not a business or visual verdict.
"""
import hashlib
import argparse
import fcntl
import json
import os
import re
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from impact_scan import scan_many, state_key_candidates, HANDOFF_FIELD, MAX_STATE_KEYS

REQUIRED = ('entry', 'source', 'downstream', 'permissions', 'exceptions', 'original_result')
UNKNOWN_RESULT_RE = re.compile(r'未核|待核|未知|未验|不可核|无法确认|(?<![A-Za-z])(?:unknown|not_observed)(?![A-Za-z])', re.IGNORECASE)
ROOT = Path(__file__).resolve().parents[2]


def inspect_git_paths(root, names):
    """Observe index, HEAD and worktree separately; never grant staging permission."""
    names = sorted(set(names))
    if not names:
        return {'available': True, 'head_available': True, 'paths': {}}
    env = dict(os.environ, GIT_OPTIONAL_LOCKS='0')

    def git(*args):
        return subprocess.run(['git', '--literal-pathspecs', *args, '--', *names],
                              cwd=root, env=env, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, timeout=5, check=False)

    try:
        index = git('ls-files', '-z')
        status = git('status', '--porcelain=v1', '-z', '--no-renames',
                     '--untracked-files=all', '--ignored=matching')
        head = git('ls-tree', '-r', '--name-only', '-z', 'HEAD')
        if index.returncode or status.returncode:
            raise ValueError('git observation unavailable')
        decode = lambda data: data.decode('utf-8', errors='surrogateescape')
        tracked = set(decode(index.stdout).split('\0'))
        in_head = set(decode(head.stdout).split('\0')) if not head.returncode else set()
        changes = {entry[3:]: entry[:2] for entry in decode(status.stdout).split('\0') if entry}
        paths = {}
        for name in names:
            code = changes.get(name)
            if code is None:
                code = next((value for path, value in changes.items()
                             if path.endswith('/') and name.startswith(path)), '  ')
            classification = ('untracked' if code == '??' else 'ignored' if code == '!!'
                              else 'changed' if code != '  ' else
                              'clean_tracked' if name in tracked and not head.returncode and name in in_head
                              else 'unknown')
            paths[name] = {'index_tracked': name in tracked,
                           'head_present': name in in_head if not head.returncode else None,
                           'status': code, 'classification': classification}
        return {'available': True, 'head_available': not head.returncode, 'paths': paths}
    except (OSError, ValueError, subprocess.TimeoutExpired):
        return {'available': False, 'head_available': False,
                'paths': {name: {'classification': 'unknown'} for name in names}}


def version_control_summary(record):
    observed = record.get('version_control', {})
    paths = observed.get('paths', {})
    targets = record.get('target_baselines', {})
    return {'target_git_state': {name: paths.get(name, {'classification': 'unknown'}) for name in targets},
            'reference_wip_paths': [name for name in record.get('reference_baselines', {})
                                    if paths.get(name, {}).get('classification') != 'clean_tracked'],
            'git_observation_available': observed.get('available', False),
            'staging_notice': '空diff不证明已跟踪；目标与依赖WIP不得整体暂存。此为只读提示，不收窄编辑范围、不授予采用或提交权限。'}


def archive_preflight(directory, record, kind):
    """Retain local evidence; an archived record never authorizes a patch."""
    event = {'recorded_at_utc': datetime.now(timezone.utc).isoformat(),
             'kind': kind, 'record': record}
    with (directory / 'business-preflight-history.jsonl').open('a', encoding='utf-8') as out:
        out.write(json.dumps(event, ensure_ascii=False) + '\n')
        out.flush()
        os.fsync(out.fileno())


def preflight_summary(record):
    references = sorted(record['reference_baselines'])
    return {'status': 'references_and_fingerprints_recorded',
            **version_control_summary(record),
            'business_correctness': 'not_determined',
            'reference_paths': references[:20],
            'reference_count': len(references),
            'references_truncated': len(references) > 20,
            'next_check': '写入前逐项核消费者与选择器实际作用范围；指纹登记和静态引用不证明业务或视觉正确。'}


def validate_patch_targets(patch, targets, root):
    root = Path(root).resolve()
    product = (root / 'docs/产品视觉交互设计/交互原型').resolve()
    if not patch.startswith('*** Begin Patch\n') or not patch.rstrip().endswith('*** End Patch'):
        raise ValueError('patch file must contain one complete apply_patch payload')
    actual = set()
    for line in patch.splitlines():
        match = re.match(r'^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$', line)
        if not match:
            continue
        path = Path(match.group(1))
        if not path.is_absolute():
            raise ValueError('prepared patch paths must be absolute; do not guess patch cwd')
        path = path.resolve()
        if not path.is_relative_to(product):
            raise ValueError('prepared patch must not mix prototype and outside paths')
        actual.add(path)
    requested = {(root / name).resolve() for name in targets}
    if not actual or actual != requested:
        raise ValueError('target list must exactly match every patch path')


def candidate_references(patch, targets, root):
    root = Path(root).resolve()
    src = root / 'docs/产品视觉交互设计/交互原型/src'
    paths = [Path(item).resolve() for item in targets]
    sources = [str(path.relative_to(src)) for path in paths if path.is_relative_to(src)]
    if not sources or not src.is_dir():
        return set()
    keys = state_key_candidates(patch)
    fields = HANDOFF_FIELD.findall(patch)
    for name in sources:
        path = src / name
        if path.is_file():
            content = path.read_text(encoding='utf-8')
            keys.extend(state_key_candidates(content))
            fields.extend(HANDOFF_FIELD.findall(content))
    keys = list(dict.fromkeys(keys))
    if len(keys) > MAX_STATE_KEYS:
        raise ValueError('识别状态键超过%d个，消费者扫描未完成；需缩小范围或先完善检查' % MAX_STATE_KEYS)
    result = scan_many(sources, keys, src, list(dict.fromkeys(fields)))
    hits = [hit for group in result['targets'].values() for hit in group]
    hits += [hit for group in result['keys'].values() for hit in group]
    hits += [hit for group in result['dynamic_handoff_candidates'].values() for hit in group]
    return {str((src / hit['file']).relative_to(root)) for hit in hits if (src / hit['file']).resolve() not in paths}


def task_section(content, section):
    if not isinstance(section, dict) or not isinstance(content, str):
        return None
    start, end = section.get('start'), section.get('end')
    if (not isinstance(start, str) or not isinstance(end, str) or not start.strip() or not end.strip()
            or start == end or content.count(start) != 1 or content.count(end) != 1):
        return None
    first, last = content.index(start), content.index(end)
    return content[first:last + len(end)] if first < last else None


def verify(record, patch, targets, root):
    root = Path(root).resolve()
    issues = []
    if not isinstance(record, dict):
        return ['preflight must be an object']
    expected_patch = hashlib.sha256(patch.encode('utf-8')).hexdigest()
    if record.get('patch_sha256') != expected_patch:
        issues.append('proposed patch fingerprint missing or changed')
    card = record.get('task_record')
    content = None
    try:
        if not isinstance(card, str) or not card:
            raise ValueError()
        path = (root / card).resolve()
        if not path.is_relative_to(root) or path.suffix.lower() != '.md':
            raise ValueError()
        content = path.read_bytes().decode('utf-8')
    except (OSError, ValueError, TypeError, UnicodeError):
        issues.append('existing project task record unavailable')
    anchors = record.get('task_anchors')
    if not isinstance(anchors, dict):
        anchors = {}
    section = record.get('task_section')
    task_content = task_section(content, section)
    if task_content is None:
        issues.append('task section boundaries missing, ambiguous or reversed')
    elif record.get('task_section_sha256') != hashlib.sha256(task_content.encode('utf-8')).hexdigest():
        issues.append('task section changed since preflight')
    for field in REQUIRED:
        anchor = anchors.get(field)
        if not isinstance(anchor, str) or not anchor.strip() or task_content is None or anchor not in task_content:
            issues.append('task record evidence missing: ' + field)
    original = anchors.get('original_result')
    if isinstance(original, str) and UNKNOWN_RESULT_RE.search(original):
        dependency = record.get('result_dependency')
        if dependency == 'required':
            issues.append('本次依赖的原结果片段标为未核或未知，须先核原件')
        elif dependency == 'independent':
            reason = record.get('result_independent_reason')
            if not isinstance(reason, str) or not reason.strip() or task_content is None or reason not in task_content:
                issues.append('原结果未核且声明不依赖时，须引用任务段内不依赖的具体依据')
        else:
            issues.append('原结果片段标为未核或未知，须明确本次是否依赖')
    baselines = record.get('target_baselines')
    if not isinstance(baselines, dict):
        baselines = {}
    target_names = []
    for item in targets:
        path = Path(item).resolve()
        if not path.is_relative_to(root):
            issues.append('target outside project')
            continue
        name = str(path.relative_to(root))
        target_names.append(name)
        if name not in baselines:
            issues.append('target baseline missing: ' + name)
            continue
        try:
            current = hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
        except OSError:
            issues.append('target unreadable: ' + name)
            continue
        if baselines[name] != current:
            issues.append('target baseline changed: ' + name)
    if not target_names:
        issues.append('no project targets')
    references = record.get('reference_baselines')
    if not isinstance(references, dict) or not references:
        issues.append('independent reference baselines missing')
    else:
        for name, expected in references.items():
            try:
                if not isinstance(name, str) or not name:
                    raise ValueError()
                ref = (root / name).resolve()
                normalized = str(ref.relative_to(root))
                if normalized in target_names or (isinstance(card, str) and ref == (root / card).resolve()):
                    raise ValueError()
                if hashlib.sha256(ref.read_bytes()).hexdigest() != expected:
                    issues.append('reference baseline changed: ' + name)
            except (OSError, ValueError, TypeError):
                issues.append('independent reference unavailable: ' + str(name))
        for name in sorted(candidate_references(patch, targets, root) - set(references)):
            issues.append('detected candidate not bound: ' + name)
    return issues


def prepare(patch, card, anchors, targets, root, references=()):
    root = Path(root).resolve()
    product = (root / 'docs/产品视觉交互设计/交互原型').resolve()
    task_path = (root / card).resolve()
    if not task_path.is_relative_to(root) or task_path.suffix.lower() != '.md':
        raise ValueError('task record must be a project Markdown file')
    baselines = {}
    for target in targets:
        path = (root / target).resolve()
        if not path.is_relative_to(product) or (path.exists() and not path.is_file()):
            raise ValueError('target must be a prototype file or new file path')
        baselines[str(path.relative_to(root))] = hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
    reference_baselines = {}
    for reference in references:
        path = (root / reference).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            raise ValueError('reference must be an existing project file')
        reference_baselines[str(path.relative_to(root))] = hashlib.sha256(path.read_bytes()).hexdigest()
    for name in sorted(candidate_references(patch, [root / target for target in targets], root)):
        reference_baselines[name] = hashlib.sha256((root / name).read_bytes()).hexdigest()
    section = {'start': anchors.get('section_start'), 'end': anchors.get('section_end')} if isinstance(anchors, dict) else {}
    content = task_section(task_path.read_bytes().decode('utf-8'), section)
    if content is None:
        raise ValueError('task section boundaries missing, ambiguous or reversed')
    record = {'patch_sha256': hashlib.sha256(patch.encode('utf-8')).hexdigest(),
              'task_record': str(task_path.relative_to(root)), 'task_section_sha256': hashlib.sha256(content.encode('utf-8')).hexdigest(),
              'task_section': section,
              'task_anchors': anchors, 'target_baselines': baselines, 'reference_baselines': reference_baselines}
    record['version_control'] = inspect_git_paths(root, [*baselines, *reference_baselines])
    if isinstance(anchors, dict):
        record['result_dependency'] = anchors.get('result_dependency')
        record['result_independent_reason'] = anchors.get('result_independent_reason')
    issues = verify(record, patch, [root / target for target in targets], root)
    if issues:
        raise ValueError('; '.join(issues))
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--patch-file', required=True)
    parser.add_argument('--task-record', required=True)
    parser.add_argument('--anchors-file', required=True, help='JSON object containing exact excerpts from existing task record')
    parser.add_argument('--target', action='append', required=True, help='prototype target relative to project root; repeat for every patch target')
    parser.add_argument('--reference', action='append', required=True, help='independent source or consumer file; repeat as needed')
    args = parser.parse_args()
    try:
        directory = ROOT / '.git/codex-antirework'
        directory.mkdir(parents=True, exist_ok=True)
        with (directory / 'business-preflight.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            # A failed replacement must not silently leave an earlier permit usable.
            current = directory / 'business-preflight.json'
            old_record = None
            if current.exists():
                try:
                    old_record = json.loads(current.read_text(encoding='utf-8'))
                finally:
                    current.unlink(missing_ok=True)
            if old_record is not None:
                archive_preflight(directory, old_record, 'superseded')
            patch = Path(args.patch_file).read_text(encoding='utf-8')
            anchors = json.loads(Path(args.anchors_file).read_text(encoding='utf-8'))
            validate_patch_targets(patch, args.target, ROOT)
            record = prepare(patch, args.task_record, anchors, args.target, ROOT, args.reference)
            archive_preflight(directory, record, 'prepared')
            with tempfile.NamedTemporaryFile('w', encoding='utf-8', dir=directory, delete=False) as out:
                json.dump(record, out, ensure_ascii=False)
                name = out.name
            os.replace(name, directory / 'business-preflight.json')
        print(json.dumps(preflight_summary(record), ensure_ascii=False))
    except (OSError, ValueError, TypeError, UnicodeError) as exc:
        print(json.dumps({'status': 'not_recorded', 'reason': str(exc)}, ensure_ascii=False))
        raise SystemExit(1)


if __name__ == '__main__':
    main()

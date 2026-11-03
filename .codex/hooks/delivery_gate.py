#!/usr/bin/python3
"""Check a scoped delivery receipt, without inferring business acceptance."""
import hashlib
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
PROTOTYPE = Path('docs/产品视觉交互设计/交互原型')


def verify(receipt, root=ROOT):
    issues = []
    if not isinstance(receipt, dict):
        return ['receipt must be an object']
    if receipt.get('scope') != 'local_demo_increment':
        issues.append('must declare a limited LOCAL demo increment, not overall completion')
    task = receipt.get('task_record', {})
    if not isinstance(task, dict):
        task = {}
    try:
        path = (root / task['path']).resolve()
        if not path.is_relative_to(root.resolve()) or not task.get('anchor') or task['anchor'] not in path.read_text():
            issues.append('existing task record or exact anchor is missing')
    except (KeyError, OSError, UnicodeError, TypeError):
        issues.append('existing task record or exact anchor is missing')
    try:
        url = urlsplit(receipt.get('entry_url', ''))
        if url.scheme != 'http' or url.hostname not in ('127.0.0.1', 'localhost') or url.path not in ('', '/') or not url.fragment:
            issues.append('must name a main LOCAL product route, not an isolated page')
    except (TypeError, ValueError, AttributeError):
        issues.append('invalid product entry URL')
    source = receipt.get('source_sha256')
    evidence = receipt.get('evidence_sha256')
    for label, items in [('source', source), ('evidence', evidence)]:
        if not isinstance(items, dict) or not items:
            issues.append(label + ' hashes are missing')
            continue
        for name, expected in items.items():
            try:
                path = (root / name).resolve()
                if not path.is_relative_to(root.resolve()):
                    raise ValueError()
                if label == 'source' and not path.is_relative_to((root / PROTOTYPE / 'src').resolve()):
                    raise ValueError()
                if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
                    issues.append(label + ' changed since evidence was recorded: ' + name)
            except (OSError, TypeError, ValueError):
                issues.append(label + ' file unavailable or outside scope: ' + str(name))
    if isinstance(source, dict) and not any('/src/' in p and '/src/designChecks/' not in p for p in source if isinstance(p, str)):
        issues.append('only isolation/check sources supplied; main source evidence is missing')
    for field in ('action', 'observed_result', 'unverified', 'next_action'):
        if not isinstance(receipt.get(field), str) or not receipt[field].strip():
            issues.append(field + ' is missing')
    scene = receipt.get('scene')
    if not isinstance(scene, dict) or scene.get('state') != 'observed_live' or not scene.get('handle'):
        issues.append('no explicitly observed live scene; cannot claim live demo verified')
    if not isinstance(scene, dict) or scene.get('rebuild_policy') != 'isolated_new_case_only':
        issues.append('must prohibit recreating a lost original owner or result')
    if not receipt.get('entry_observation_evidence') or not isinstance(evidence, dict) or receipt['entry_observation_evidence'] not in evidence:
        issues.append('main-entry observation must reference a hashed evidence file')
    return issues


if __name__ == '__main__':
    try:
        if len(sys.argv) != 2:
            raise ValueError()
        issues = verify(json.loads(Path(sys.argv[1]).read_text()))
        print(json.dumps({'status': 'blocked' if issues else 'evidence_consistent',
                          'issues': issues, 'business_acceptance': 'not_determined',
                          'live_state': 'reported_by_observer_not_polled_by_this_script'}, ensure_ascii=False))
        sys.exit(1 if issues else 0)
    except (OSError, ValueError, TypeError, AttributeError):
        print(json.dumps({'status': 'not_checked', 'reason': 'provide one valid receipt JSON file'}))
        sys.exit(2)

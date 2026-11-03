#!/usr/bin/python3
"""Read-only candidate search before a prototype edit; not runtime proof."""
import argparse
import json
import re
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs/产品视觉交互设计/交互原型/src'
MAX_STATE_KEYS = 64
IMPORT = re.compile(r'(?:\b(?:import|export)\s+(?:[^;]*?\s+from\s+)?|\bimport\s*\()\s*[\'\"](\.[^\'\"]+)[\'\"]', re.DOTALL)
ASSIGNMENT = re.compile(r'\b(?:const|let|var)\s+([\w$]+)\s*=\s*[\'\"]([^\'\"]{4,})[\'\"]')
STATE_CALL = re.compile(r'\buseWorkspace(?:Snapshot|State|Reducer)\s*\(\s*(?:[\'\"]([^\'\"]{4,})[\'\"]|([A-Za-z_$][\w$]*))')
NAVIGATION_BINDING = re.compile(r'\b([A-Za-z_$][\w$]*)\s*=\s*useWorkspaceNavigationState\s*\(\s*\)')
HANDOFF_FIELD = re.compile(r'\b(producerKey|samplingKey|preparationKey)\s*:')
DYNAMIC_STATE_CALL = re.compile(r'\buseWorkspaceSnapshot\s*\(([^\n)]{1,240})\)')


def state_key_candidates(text):
    assigned = {}
    for name, value in ASSIGNMENT.findall(text):
        assigned.setdefault(name, set()).add(value)
    keys = []
    for literal, name in STATE_CALL.findall(text):
        if literal:
            keys.append(literal)
        elif len(assigned.get(name, ())) == 1:
            keys.append(next(iter(assigned[name])))
    for binding in dict.fromkeys(NAVIGATION_BINDING.findall(text)):
        call = re.compile(r'\b' + re.escape(binding) + r'\s*\(\s*(?:[\'\"]([^\'\"]{4,})[\'\"]|([A-Za-z_$][\w$]*))')
        for literal, name in call.findall(text):
            if literal:
                keys.append(literal)
            elif len(assigned.get(name, ())) == 1:
                keys.append(next(iter(assigned[name])))
    return list(dict.fromkeys(keys))


def scan_many(sources, keys=(), src=SRC, handoff_fields=()):
    src = src.resolve()
    targets, missing, reverse, texts = {}, [], {}, {}
    for source in dict.fromkeys(sources):
        target = (src / source).resolve()
        if not target.is_relative_to(src) or not target.is_file():
            missing.append(str(source))
        else:
            targets[target] = []
    keys = list(dict.fromkeys(keys))
    key_hits = {key: [] for key in keys}
    fields = list(dict.fromkeys(handoff_fields))
    dynamic_hits = {field: [] for field in fields}
    for path in src.rglob('*'):
        if not path.is_file() or not path.resolve().is_relative_to(src) or path.suffix not in ('.js', '.jsx', '.ts', '.tsx', '.mjs'):
            continue
        text = path.read_text(encoding='utf-8')
        texts[str(path.relative_to(src))] = text
        for match in IMPORT.finditer(text):
            base = (path.parent / match.group(1)).resolve()
            options = [base, *(Path(str(base) + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs')),
                       *(base / ('index' + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs'))]
            edge = {'file': str(path.relative_to(src)), 'line': text.count('\n', 0, match.start()) + 1,
                    'import': ' '.join(match.group(0).split())}
            for target in options:
                if target.is_file() and target.is_relative_to(src):
                    reverse.setdefault(target, []).append(edge)
                    if target in targets:
                        targets[target].append(edge)
                    break
        if keys:
            for i, line in enumerate(text.splitlines(), 1):
                for key in keys:
                    if key in line:
                        key_hits[key].append({'file': str(path.relative_to(src)), 'line': i})
        if fields:
            for match in DYNAMIC_STATE_CALL.finditer(text):
                for field in fields:
                    receiver = re.match(r'\s*([A-Za-z_$][\w$]*)\s*(?:\?\.|\.)', match.group(1))
                    if receiver and re.search(r'(?:\?\.|\.)\s*' + re.escape(field) + r'\b', match.group(1)):
                        hit = {'file': str(path.relative_to(src)), 'line': text.count('\n', 0, match.start()) + 1,
                               'receiver': receiver.group(1)}
                        if hit not in dynamic_hits[field]:
                            dynamic_hits[field].append(hit)
    entry_paths, alternatives, truncated = {}, {}, {}
    for target in targets:
        pending = deque([(target, [], frozenset([target]))])
        found, explored = [], 0
        while pending and len(found) < 32 and explored < 2000:
            node, chain, visited = pending.popleft()
            explored += 1
            if node == src / 'App.jsx':
                found.append(chain)
                continue
            for edge in reverse.get(node, []):
                parent = (src / edge['file']).resolve()
                if parent not in visited:
                    pending.append((parent, chain + [edge], visited | {parent}))
        name = str(target.relative_to(src))
        found.sort(key=lambda chain: (bool(chain and re.match(r'^import\s*\(', chain[-1]['import'])), len(chain)))
        entry_paths[name] = found[0] if found else None
        alternatives[name] = found[:3]
        truncated[name] = bool(pending) or len(found) > 3
    handoff_bridges = []
    for field, hits in dynamic_hits.items():
        for hit in hits:
            consumer = (src / hit['file']).resolve()
            for importer in reverse.get(consumer, []):
                imported = re.match(r'^import\s+([A-Za-z_$][\w$]*)\s*(?:,|from\b)', importer['import'])
                importer_text = texts.get(importer['file'], '')
                if not imported:
                    continue
                for key, key_locations in key_hits.items():
                    if not any(location['file'] == importer['file'] for location in key_locations):
                        continue
                    read = re.search(r'\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*useWorkspaceSnapshot\s*\(\s*[\'\"]' + re.escape(key) + r'[\'\"]', importer_text)
                    if not read:
                        continue
                    passed = re.search(r'<\s*' + re.escape(imported.group(1)) + r'\b[^>]*\b' + re.escape(hit['receiver']) + r'\s*=\s*\{\s*' + re.escape(read.group(1)) + r'\s*\}', importer_text, re.DOTALL)
                    if passed:
                        handoff_bridges.append({'key': key, 'importer': importer, 'consumer': hit, 'field': field})
    return {'targets': {str(p.relative_to(src)): hits for p, hits in targets.items()}, 'entry_paths': entry_paths,
            'entry_alternatives': alternatives, 'entry_search_truncated': truncated, 'not_checked': missing,
            'keys': key_hits, 'dynamic_handoff_candidates': dynamic_hits, 'handoff_bridges': handoff_bridges, 'status': 'candidates_only',
            'limitations': 'No proof of runtime route, symbol use, dynamic keys, permissions, result or business completeness.'}


def scan(source, key=None, src=SRC):
    result = scan_many([source], [key] if key else [], src)
    if result['not_checked']:
        raise ValueError('source must be an existing file under prototype src')
    target = next(iter(result['targets']))
    return {'target': target, 'direct_static_import_candidates': result['targets'][target],
            'static_path_to_app_candidate': result['entry_paths'][target],
            'static_paths_to_app_candidates': result['entry_alternatives'][target],
            'entry_search_truncated': result['entry_search_truncated'][target],
            'literal_key_candidates': result['keys'].get(key, []), 'status': 'candidates_only',
            'limitations': result['limitations']}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', required=True, help='path relative to prototype src')
    parser.add_argument('--key', help='exact shared-state key fragment, if known')
    args = parser.parse_args()
    try:
        print(json.dumps(scan(args.source, args.key), ensure_ascii=False, indent=2))
    except (OSError, ValueError, UnicodeError) as exc:
        print(json.dumps({'status': 'not_checked', 'reason': str(exc)}, ensure_ascii=False))
        raise SystemExit(2)

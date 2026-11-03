#!/usr/bin/python3
"""Read-only candidate search before a prototype edit; not runtime proof."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs/产品视觉交互设计/交互原型/src'
IMPORT = re.compile(r'(?:\b(?:import|export)\s+(?:[^;]*?\s+from\s+)?|\bimport\s*\()\s*[\'\"](\.[^\'\"]+)[\'\"]', re.DOTALL)


def scan_many(sources, keys=(), src=SRC):
    src = src.resolve()
    targets, missing = {}, []
    for source in dict.fromkeys(sources):
        target = (src / source).resolve()
        if not target.is_relative_to(src) or not target.is_file():
            missing.append(str(source))
        else:
            targets[target] = []
    keys = list(dict.fromkeys(keys))
    key_hits = {key: [] for key in keys}
    for path in src.rglob('*'):
        if not path.is_file() or not path.resolve().is_relative_to(src) or path.suffix not in ('.js', '.jsx', '.ts', '.tsx', '.mjs'):
            continue
        text = path.read_text(encoding='utf-8')
        for match in IMPORT.finditer(text):
            base = (path.parent / match.group(1)).resolve()
            options = [base, *(Path(str(base) + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs')),
                       *(base / ('index' + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs'))]
            for target in set(options).intersection(targets):
                targets[target].append({'file': str(path.relative_to(src)), 'line': text.count('\n', 0, match.start()) + 1,
                                        'import': ' '.join(match.group(0).split())})
        if keys:
            for i, line in enumerate(text.splitlines(), 1):
                for key in keys:
                    if key in line:
                        key_hits[key].append({'file': str(path.relative_to(src)), 'line': i})
    return {'targets': {str(p.relative_to(src)): hits for p, hits in targets.items()}, 'not_checked': missing,
            'keys': key_hits, 'status': 'candidates_only',
            'limitations': 'No proof of runtime route, symbol use, dynamic keys, permissions, result or business completeness.'}


def scan(source, key=None, src=SRC):
    result = scan_many([source], [key] if key else [], src)
    if result['not_checked']:
        raise ValueError('source must be an existing file under prototype src')
    target = next(iter(result['targets']))
    return {'target': target, 'direct_static_import_candidates': result['targets'][target],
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

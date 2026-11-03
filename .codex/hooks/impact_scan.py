#!/usr/bin/python3
"""Read-only candidate search before a prototype edit; not runtime proof."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs/产品视觉交互设计/交互原型/src'
IMPORT = re.compile(r'(?:\b(?:import|export)\s+(?:[^;]*?\s+from\s+)?|\bimport\s*\()\s*[\'\"](\.[^\'\"]+)[\'\"]', re.DOTALL)


def scan(source, key=None, src=SRC):
    src = src.resolve()
    target = (src / source).resolve()
    if not target.is_relative_to(src) or not target.is_file():
        raise ValueError('source must be an existing file under prototype src')
    direct, key_hits = [], []
    for path in src.rglob('*'):
        if not path.is_file() or path.suffix not in ('.js', '.jsx', '.ts', '.tsx', '.mjs'):
            continue
        text = path.read_text(encoding='utf-8')
        for match in IMPORT.finditer(text):
            base = (path.parent / match.group(1)).resolve()
            options = [base, *(Path(str(base) + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs')),
                       *(base / ('index' + ext) for ext in ('.js', '.jsx', '.ts', '.tsx', '.mjs'))]
            if target in options:
                direct.append({'file': str(path.relative_to(src)), 'line': text.count('\n', 0, match.start()) + 1,
                               'import': ' '.join(match.group(0).split())})
        if key:
            key_hits.extend({'file': str(path.relative_to(src)), 'line': i} for i, line in enumerate(text.splitlines(), 1) if key in line)
    return {'target': str(target.relative_to(src)), 'direct_static_import_candidates': direct,
            'literal_key_candidates': key_hits, 'status': 'candidates_only',
            'limitations': 'No proof of runtime route, symbol use, dynamic keys, permissions, result or business completeness.'}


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

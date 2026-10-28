"""Refresh only an explicit root-owned evidence batch; registration is not acceptance."""
from pathlib import Path
import argparse
import collections
import csv
import datetime
import hashlib
import io
import json
import os
import re

ROOT = Path(__file__).resolve().parents[4]
MEMORY = ROOT / 'docs/project-memory'


def prepare(manifest):
    names = json.loads(manifest.read_text())
    if not isinstance(names, list) or not all(isinstance(x, str) for x in names):
        raise ValueError('manifest must be an explicit list of project-relative files')
    sources = {}
    for name in sorted(set(names)):
        rel = Path(name)
        path = (ROOT / rel).resolve()
        if rel.is_absolute() or '..' in rel.parts or not path.is_relative_to(ROOT):
            raise ValueError('outside project: ' + name)
        if any(x in rel.parts for x in ('node_modules', 'prototype', '.git', 'dist')):
            raise ValueError('runtime/dependency tree is not a documentation batch: ' + name)
        # Frozen proof trees can retain their original project-relative names.
        # Only the actual live source root is excluded, not a copy nested in evidence.
        live_source = ROOT / 'docs/产品视觉交互设计/交互原型/src'
        if path.is_relative_to(live_source.resolve()) or path.parent == MEMORY and path.suffix == '.csv':
            raise ValueError('live product source or self-referential registry: ' + name)
        raw = path.read_bytes()  # All inputs must exist before either registry is written.
        sources[rel.as_posix()] = (path.suffix, hashlib.sha256(raw).hexdigest(), len(raw))
    stable = json.loads((ROOT / 'docs/方案导航资料/稳定节点ID.json').read_text())
    outputs = {}
    for filename, key, prefix in (
        ('04-文档注册表.csv', 'doc_id', 'MDOC-'),
        ('07-原始附件与资产总索引.csv', 'asset_id', 'MAS-'),
    ):
        target = MEMORY / filename
        with target.open(encoding='utf-8-sig', newline='') as handle:
            reader = csv.DictReader(handle)
            fields, rows = reader.fieldnames, list(reader)
        required = {key, '项目相对路径', 'sha256'}
        if not fields or not required.issubset(fields):
            raise ValueError('unexpected registry header: ' + filename)
        by_path = {row['项目相对路径']: row for row in rows}
        counts = collections.Counter(row['项目相对路径'] for row in rows)
        ambiguous = [name for name in sources if counts[name] > 1]
        if ambiguous:
            raise ValueError('ambiguous batch paths in ' + filename + ': ' + ', '.join(ambiguous))
        # Preserve unrelated historical duplicates; this batch must not rewrite history.
        used_ids = {row[key] for row in rows}
        numbers = [int(m.group(1)) for value in used_ids
                   if (m := re.fullmatch(re.escape(prefix) + r'(\d+)', value))]
        if key == 'doc_id':
            numbers += [int(v.split('-')[-1]) for v in stable.values() if re.fullmatch(r'MDOC-\d+', v)]
        counter = max(numbers, default=0)
        for name, (suffix, digest, size) in sources.items():
            row = by_path.get(name)
            if row is None:
                if key == 'doc_id' and suffix != '.md':
                    continue
                counter += 1
                identity = stable.get(name, f'{prefix}{counter:05}') if key == 'doc_id' else f'{prefix}{counter:05}'
                if identity in used_ids:
                    raise ValueError('registry identity collision: ' + identity)
                used_ids.add(identity)
                values = {
                    key: identity, '项目相对路径': name, '主题': Path(name).stem,
                    '登记日期': datetime.date.today().isoformat(), '扩展名': suffix,
                    '资料类型': '管理/有限独审', '资产角色': '管理/有限独审',
                    '阅读状态': '登记不代全文阅读或验收；以准确裁定范围为准',
                    '设计或采纳状态': '有限结论见正文，不代表整波完成',
                    '用途及执行边界': '合成原型和有限证据，不含正式MES实施效力',
                }
                row = {field: values.get(field, '') for field in fields}
                rows.append(row)
                by_path[name] = row
            row['sha256'] = digest
            if '字节数' in fields:
                row['字节数'] = str(size)
        buffer = io.StringIO(newline='')
        writer = csv.DictWriter(buffer, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)  # Header/serialization validation completes before mutation.
        outputs[target] = buffer.getvalue().encode('utf-8-sig')
    return sources, outputs


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--write', action='store_true')
    mode.add_argument('--check', action='store_true')
    args = parser.parse_args()
    sources, outputs = prepare(args.manifest)
    changed = [str(path.relative_to(ROOT)) for path, raw in outputs.items() if path.read_bytes() != raw]
    if args.check and changed:
        raise SystemExit('batch fingerprints out of date: ' + ', '.join(changed))
    if args.write:
        for target, raw in outputs.items():
            temporary = target.with_suffix(target.suffix + '.batchtmp')
            temporary.write_bytes(raw)
            os.replace(temporary, target)
    print(json.dumps({'ok': True, 'files': len(sources), 'changedRegistries': changed,
                      'mode': 'check' if args.check else 'write',
                      'scope': 'explicit registration only, no acceptance or product mutation'}, ensure_ascii=False))

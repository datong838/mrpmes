#!/usr/bin/env python3
# 生成 F2 页面定位索引：从各集「录制清单」表抽取 路由 + 停留位置，与路由索引核对后输出。
# 用法：cd docs/产品视觉交互稿讲解 && python3 scripts/gen_locator_index.py
import re, json, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parents[1]
IDX = ROOT.parent / '产品视觉交互设计/交互原型/路由与组件索引.json'
ORDER = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI']

idx = {x['route']: x.get('title', '') for x in json.load(open(IDX))}
rows, per = [], collections.defaultdict(list)

for d in ORDER:
    for p in sorted((ROOT / d).glob('*.md')):
        txt = p.read_text(encoding='utf-8')
        title = txt.splitlines()[0].lstrip('# ').strip()
        for m in re.finditer(r'^\|\s*\d+\s*\|\s*`#([a-z0-9-]+)`\s*\|\s*([^|]+)\|', txt, re.M):
            r, pos = m.group(1), m.group(2).strip()
            rows.append((p.stem, title, r, pos))
            per[r].append(p.stem)

bad = sorted({r for _, _, r, _ in rows if r not in idx})
L = ['# F2 · 页面定位索引（集号 ↔ 路由 ↔ 停留位置）\n',
     '> 本表由脚本从各集「录制清单」自动汇总，**不是手抄**；路由均与 `路由与组件索引.json` 核对。',
     '> 复跑：`python3 scripts/gen_locator_index.py`\n',
     f'**统计**：条目 **{len(rows)}** 条，涉及路由 **{len(per)}** 个；失效路由 **{len(bad)}** 个'
     + (f'（失效：{"、".join(bad)}）' if bad else '（全部有效）') + '。\n',
     '## 一、按集查（录哪一集，照着这张表点）']
cur, n = None, 0
for stem, title, r, pos in rows:
    if stem != cur:
        L += ['', f'### {title}', '', '| # | 路由 | 停留位置 | 索引里的页面名 |', '|---|---|---|---|']
        cur, n = stem, 0
    n += 1
    L.append(f'| {n} | `#{r}` | {pos} | {idx.get(r, "—")} |')

L += ['', '## 二、按路由反查（这个页面在哪几集讲过）', '', '| 路由 | 页面名 | 出现在 |', '|---|---|---|']
for r in sorted(per, key=lambda x: (-len(dict.fromkeys(per[x])), x)):
    L.append(f'| `#{r}` | {idx.get(r, "—")} | {"、".join(dict.fromkeys(per[r]))} |')

(ROOT / 'F-附录/F2-页面定位索引.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
print(f'写入 F2：{len(rows)} 条 / {len(per)} 路由 / 失效 {len(bad)}')

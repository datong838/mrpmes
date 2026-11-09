"""Refresh bounded review evidence without changing any subwave completion status."""
from pathlib import Path
import collections
import csv
import hashlib
import io
import json
import sys

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
check = '--check' in sys.argv[1:]
progress_labels = {
    'bounded_adoption': ('局部已采用', '局部采用'),
    'implementation_direction': ('方向已裁、运行待审', '方向裁定、待运行审'),
    'bounded_presentation': ('局部呈现观察', '局部呈现观察'),
}
queue = json.loads((OUT / '263子波任务队列.json').read_text())
progress = json.loads((OUT / '有界采用进度.json').read_text())
rows = queue['rows']
before = [(r['id'], r['queue'], r['owner'], r['status']) for r in rows]
assert len(rows) == len({r['id'] for r in rows}) == 263
by_id = {r['id']: r for r in rows}
seen = set()
for item in progress['records']:
    assert item['subwave'] in by_id
    assert item['decision'] not in seen
    seen.add(item['decision'])
    path = (ROOT / item['decision']).resolve()
    assert path.is_relative_to(ROOT) and path.is_file(), item['decision']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == item['decisionSha256'], item['decision']
    assert item['kind'] in progress_labels
    assert item['fullSubwaveAccepted'] is False
for issue in progress.get('reviewIssues', []):
    assert issue['subwave'] in by_id
    assert issue['status'] in ('待整改', '待复测', '已关闭')
    path = (ROOT / issue['evidence']).resolve()
    assert path.is_relative_to(ROOT) and path.is_file()
for row in rows:
    items = [x for x in progress['records'] if x['subwave'] == row['id']]
    row.pop('boundedProgress', None)
    row.pop('reviewIssues', None)
    if items:
        row['boundedProgress'] = items
        for item in items:
            if item['decision'] not in row['evidence']:
                row['evidence'].append(item['decision'])
    issues = [x for x in progress.get('reviewIssues', []) if x['subwave'] == row['id']]
    if issues:
        row['reviewIssues'] = issues
        for issue in issues:
            if issue['evidence'] not in row['evidence']:
                row['evidence'].append(issue['evidence'])
assert before == [(r['id'], r['queue'], r['owner'], r['status']) for r in rows]

columns = ['子波次','主波次','名称','业务队列','负责人','状态','状态依据','完成证据','待补齐','输入定位','产物','验收条件','原硬门槛','原直接子包前置','领取及关闭条件','写入边界','禁改范围','局部采用或方向裁定（非整波完成）']
buf = io.StringIO(newline='')
writer = csv.writer(buf, lineterminator='\r\n')
writer.writerow(columns)
for i, r in enumerate(rows):
    brief = ';'.join(x['label'] + '：' + progress_labels[x['kind']][0] for x in r.get('boundedProgress', []))
    brief += ''.join('；'+x['id']+'：'+x['status']+' '+x['label'] for x in r.get('reviewIssues', []))
    writer.writerow([r['id'],r['wave'],r['name'],r['queue'],r['owner'],r['status'],r['basis'],';'.join(r['evidence']),r['remaining'],f'263子波任务队列.json#/rows/{i}/inputs',r['deliverable'],r['acceptance'],r['originalDependencies']['主波硬门槛'],r['originalDependencies']['直接子波次前置'],r['executionGate'],';'.join(r['writeAllow']),r['writeRestriction'],brief])
text = '# 263子波逐项执行队列\n\n总负责人+五模块，五队列；主负责人专职管理。263原ID、负责人、状态、完整输入/身份/产物/验收/写界与原依赖均保。局部采用不关整波，方向裁定不冒运行交付；不按行数计算产品完成率。原冻结基线的运行状态只代表其当时观察，当前运行另看执行断点/正式线程。\n\n'
for q in ['Q1','Q2','Q3','Q4','Q5']:
    group = [r for r in rows if r['queue'] == q]
    text += f'## {q} · {group[0]["owner"]}（{len(group)}包）\n\n|子波次|任务|整包状态|已采用局部/实施方向|待补齐/关闭范围|\n|---|---|---|---|---|\n'
    for r in group:
        links = []
        for x in r.get('boundedProgress', []):
            relative = Path(x['decision']).relative_to('docs/产品视觉交互设计').as_posix()
            label = x['label'] + '（' + progress_labels[x['kind']][1] + '）'
            links.append(f'[{label}](../../{relative})')
        for x in r.get('reviewIssues', []):
            relative = Path(x['evidence']).relative_to('docs/产品视觉交互设计').as_posix()
            links.append(f'[{x["id"]} {x["status"]}：{x["label"]}](../../{relative})')
        text += '|' + '|'.join([r['id'],r['name'],r['status'],'；'.join(links) or '—',r['remaining']]) + '|\n'
    text += '\n'
expected = {
    OUT / '263子波任务队列.json': (json.dumps(queue,ensure_ascii=False,indent=2)+'\n').encode(),
    OUT / '263子波任务队列.csv': b'\xef\xbb\xbf' + buf.getvalue().encode(),
    OUT / '263子波任务队列.md': (text.rstrip() + '\n').encode(),
}
different = [str(p.relative_to(ROOT)) for p, content in expected.items() if p.read_bytes() != content]
if check:
    if different:
        raise SystemExit('queue views out of date: ' + ', '.join(different))
else:
    for p, content in expected.items():
        p.write_bytes(content)
print(json.dumps({'ok':True,'subwaves':len(rows),'unchangedStatusCounts':dict(collections.Counter(r['status'] for r in rows)),'boundedRecords':len(progress['records']),'affectedSubwaves':len({x['subwave'] for x in progress['records']}),'mode':'check' if check else 'refresh'},ensure_ascii=False))

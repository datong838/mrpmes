# -*- coding: utf-8 -*-
"""只验证证据集合/来源/统计一致性，不认证旧业务理解或运行行为。"""
from pathlib import Path
import csv,json,hashlib,re,ast
R=Path(__file__).resolve().parents[1];O=R/'原系统理解证据'
def rows(n):
 with (O/n).open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
s=json.loads((O/'理解证据统计.json').read_text());m=json.loads((O/'人工深入阅读记录.json').read_text())
u=rows('224无文案动作逐项复核.csv');inv=rows('179源码对象复核目录.csv');calls=rows('有效EXEC调用位置.csv');txn=rows('显式事务线索.csv')
with (R/'全波次设计附件/2872控件全量交互承接.csv').open(encoding='utf-8-sig',newline='') as f:pool=list(csv.DictReader(f))
assert len(u)==224 and {x['候选ID'] for x in u}=={x['候选ID'] for x in pool if x['交互类型']=='无文案上下文扩展'}
assert sorted(s['unlabeled224_types'].values())==[2,12,210]
assert len(inv)==179 and s['sql_types']=={'存储过程':153,'视图':24,'函数':2}
for x in inv:assert hashlib.sha256(Path(x['源文件']).read_bytes()).hexdigest()==x['SHA256']
for p,x in m.items():
 assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==x['SHA256']
 assert (R/x['说明文档']).exists()
 assert x['对象'] in (R/x['说明文档']).read_text() or x['对象'].removeprefix('dbo.') in (R/x['说明文档']).read_text()
assert s['manual_fulltext_objects']==len(m)==len(inv)
assert set(m)=={x['源文件'] for x in inv}
for p,x in m.items():
 assert x['阅读方法'] in ['完整正文人工阅读','完整基线正文+本对象全部差异人工阅读']
 if x['阅读方法']=='完整基线正文+本对象全部差异人工阅读':
  assert x['基线源文件'] in m and x['基线源文件']!=p
  assert hashlib.sha256(Path(x['基线源文件']).read_bytes()).hexdigest()==x['基线SHA256']
  assert m[x['基线源文件']]['对象'].removeprefix('dbo.')==x['基线对象']
assert len(calls)==s['effective_exec_occurrences']==26
assert all(x['目标'].lower()!='as' for x in calls)
assert len(txn)==s['explicit_transaction_lines']==27 and len({x['对象'] for x in txn})==9
assert s['original_edges_removed']==0 and s['business_understanding_complete'] is False
# 独立加载词法函数，避免导入生成器导致写文件副作用。
src=(R/'tools/build_understanding_evidence.py').read_text();tree=ast.parse(src);fn=next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=='lex');mod=ast.Module(body=[fn],type_ignores=[]);ns={};exec(compile(mod,'lexer_fixture','exec'),ns)
fixture="-- EXEC wrong\n/* EXEC bad /* nested */ */\nSELECT 'EXEC fake ''quoted'''\nEXEC dbo.real; EXECUTE AS CALLER;"
clean=ns['lex'](fixture,True)
assert 'wrong' not in clean and 'bad' not in clean and 'fake' not in clean and 'dbo.real' in clean and clean.count('\n')==fixture.count('\n')
print('PASS：候选集合、179源码指纹、179正文或完整版本差异阅读记录、有效调用/事务统计及词法回归；不代表业务等价已通过。')

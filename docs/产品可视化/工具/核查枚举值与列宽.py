#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Limited text diagnostic against the explicitly selected model. Never changes it."""
from pathlib import Path
import hashlib,json,re,datetime
ROOT=Path(__file__).resolve().parents[3]
V=ROOT/'docs/产品可视化'
selection=json.loads((ROOT/'docs/project-memory/10-当前设计状态.json').read_text())['working_model']
path=ROOT/selection['path'];raw=path.read_bytes();sha=hashlib.sha256(raw).hexdigest()
if sha!=selection['sha256']:raise SystemExit('Selected model fingerprint changed: re-read selection first')
model=json.loads(raw);issues=[];fragments=0;known_columns=0;bounded=0
pattern=re.compile(r"(?<![\w.])([A-Za-z_][A-Za-z0-9_]*)\s+IN\s*\(((?:\s*'(?:[^']|'')*'\s*,?\s*)+)\)",re.I)
for ti,table in enumerate(model['tables']):
 columns={c['name']:(ci,c) for ci,c in enumerate(table['columns'])}
 for ki,check in enumerate(table.get('check_constraints',[])):
  expression=check.get('expression','') if isinstance(check,dict) else str(check)
  for hit in pattern.finditer(expression):
   fragments+=1
   if hit[1] not in columns:continue
   known_columns+=1;ci,column=columns[hit[1]]
   capacity=re.fullmatch(r'(?:varchar|char|character varying)\s*\((\d+)\)',column['type'],re.I)
   if not capacity:continue
   bounded+=1;limit=int(capacity[1])
   literals=[v.replace("''", "'") for v in re.findall(r"'((?:[^']|'')*)'",hit[2])]
   too_long=[{'value':value,'characters':len(value)} for value in literals if len(value)>limit]
   if too_long:issues.append({'table':table['name'],'column':column['name'],'type':column['type'],'limit':limit,'overlongLiterals':too_long,'allLiterals':literals,'columnPointer':f'/tables/{ti}/columns/{ci}/type','checkPointer':f'/tables/{ti}/check_constraints/{ki}','expression':expression})
record={'revision':'VIS-0001','generatedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'modelSource':{'path':selection['path'],'sha256':sha},'scope':'仅直接列IN字符串字面量与显式字符列宽；文本有限诊断，不含完整SQL解析/等号组合/函数/域/全部契约或数据库执行','inLikeFragments':fragments,'knownColumnInClauses':known_columns,'boundedCharacterColumnClauses':bounded,'issueCount':len(issues),'issues':issues,'modelChanged':False,'runtimeSqlExecuted':False,'fullModelAcceptance':False}
(V/'核查/字符列枚举字面量有限诊断.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:record[k] for k in ['knownColumnInClauses','boundedCharacterColumnClauses','issueCount','modelChanged']},ensure_ascii=False))

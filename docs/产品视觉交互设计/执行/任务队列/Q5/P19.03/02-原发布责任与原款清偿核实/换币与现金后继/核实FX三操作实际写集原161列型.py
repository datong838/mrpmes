# coding: utf-8
import json,re,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');folder=Path(__file__).parent;model=root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=json.loads(model.read_text());tables={t['name']:(i,t) for i,t in enumerate(m['tables'])}
def codec(type):
 if type=='jsonb':return {}
 if type=='uuid':return {'type':'string','format':'uuid'}
 if type=='bigint':return {'type':'string','pattern':r'^-?(?:0|[1-9][0-9]{0,18})$'}
 if type=='integer':return {'type':'integer','minimum':-2147483648,'maximum':2147483647}
 if type=='boolean':return {'type':'boolean'}
 if type=='date':return {'type':'string','format':'date'}
 if type=='timestamptz':return {'type':'string','format':'date-time','pattern':r'(Z|[+-][0-9]{2}:[0-9]{2})$'}
 if type.startswith('varchar'):return {'type':'string','maxLength':int(re.search(r'\((\d+)\)',type)[1])}
 if type.startswith('numeric'):
  p,s=map(int,re.search(r'\((\d+),(\d+)\)',type).groups());return {'type':'string','pattern':r'^-?(?:0|[1-9][0-9]{0,'+str(p-s-1)+r'})(?:\.[0-9]{1,'+str(s)+r'})?$'}
 raise ValueError(type)
checks=[]
for name in ['02-USD3-CNY21完整原件.json','04-GBP1-CNY9退款完整原件.json','05-原USD1.7143-CNY12反向完整原件.json']:
 effect=json.loads((folder/'私有FX作者原件-历史绑定修后'/name).read_text())['effect']
 mapping={'payroll_payment_allocation':effect['objects']['payroll_payment_allocation'],'payroll_liability_control':effect['objects']['payroll_liability_control'],'command_receipt':[effect['receiptRow']],'outbox_event':[effect['objects']['outbox_event']]}
 for table,rows in mapping.items():
  i,t=tables[table];properties={c['name']:({'anyOf':[codec(c['type']),{'type':'null'}]} if c['nullable'] else codec(c['type'])) for c in t['columns']};schema={'type':'object','properties':properties,'required':list(properties),'additionalProperties':False};v=Draft202012Validator(schema,format_checker=FormatChecker())
  for row in rows:
   errors=[{'path':list(e.absolute_path),'message':e.message} for e in v.iter_errors(row)]
   for c in t['columns']:
    if c['type']=='bigint' and row[c['name']] is not None and not -9223372036854775808<=int(row[c['name']])<=9223372036854775807:errors.append({'path':[c['name']],'message':'outside actual bigint range'})
   checks.append({'original':name,'table':table,'pointer':'/tables/'+str(i),'id':row['id'],'columns':len(row),'passed':not errors,'errors':errors})
report={'scope':'Author direct selected161 physical-column/type/null/format verification over actual three private Node write overlays. No use of application LocalTables; no SQL CHECK/FK, formal policy/approval/issuer grant. Adapted from existing source-stage independent schema extraction method; this run is author verification.','modelSHA256':hashlib.sha256(model.read_bytes()).hexdigest(),'checks':checks,'allPassed':all(c['passed'] for c in checks),'fullGoalComplete':False};(folder/'FX三操作实际写集原161列型核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'rows':len(checks),'allPassed':report['allPassed'],'modelSHA256':report['modelSHA256']},ensure_ascii=False));assert report['allPassed']

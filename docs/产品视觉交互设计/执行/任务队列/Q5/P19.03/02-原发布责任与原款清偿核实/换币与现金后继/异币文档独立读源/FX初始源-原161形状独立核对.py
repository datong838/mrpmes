# coding: utf-8
import json,re,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');folder=Path(__file__).parent;model=root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=json.loads(model.read_text());rows=json.loads((folder/'FX初始源-独立实际正例.json').read_text())['source'];tables={t['name']:(i,t) for i,t in enumerate(m['tables'])}
mapping={'payments':'payment','valuations':'payment_valuation_snapshot','bankEvents':'payment_bank_event','lines':'payment_counterparty_line','revisions':'payment_counterparty_line_revision','fxRates':'fx_rate_revision','initialReceipts':'command_receipt','initialApprovals':'approval_instance','subjects':'business_subject'}
def codec(type):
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
for collection,table in mapping.items():
 i,t=tables[table];properties={c['name']:({'anyOf':[codec(c['type']),{'type':'null'}]} if c['nullable'] else codec(c['type'])) for c in t['columns']};schema={'type':'object','properties':properties,'required':list(properties),'additionalProperties':False};v=Draft202012Validator(schema,format_checker=FormatChecker())
 for row in rows[collection]:
  errors=[{'path':list(e.absolute_path),'message':e.message} for e in v.iter_errors(row)];checks.append({'collection':collection,'table':table,'pointer':'/tables/'+str(i),'id':row['id'],'columns':len(row),'passed':not errors,'errors':errors})
report={'scope':'Independent JSON Schema structure and format generated directly from selected161 columns/type/nulls. Not full SQL CHECK/FK, actual source or runtime writer. bankAccountProjections are explicitly excluded because they are7field projections, not bank_account15 physical rows.','modelSHA256':hashlib.sha256(model.read_bytes()).hexdigest(),'checks':checks,'allPassed':all(c['passed'] for c in checks)};(folder/'FX初始源-原161形状独立核对.actual.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'rows':len(checks),'allPassed':report['allPassed'],'modelSHA256':report['modelSHA256']},ensure_ascii=False));assert report['allPassed']

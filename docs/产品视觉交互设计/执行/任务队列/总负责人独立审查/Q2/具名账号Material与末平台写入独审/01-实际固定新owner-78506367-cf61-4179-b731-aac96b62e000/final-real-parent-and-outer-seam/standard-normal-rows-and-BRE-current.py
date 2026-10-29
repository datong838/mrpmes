from pathlib import Path
import json,gzip,hashlib,re,subprocess
from jsonschema import Draft202012Validator,validators,exceptions,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
H=Path(__file__).parent;root=Path('/Users/ddt/work/projects/aiagent/mrpmes');raw=gzip.decompress((H/'normal-chain.json.gz').read_bytes());n=json.loads(raw);audit=json.loads((H/'04-public-signatures-and-own-full-original-audit.json').read_text());assert hashlib.sha256(raw).hexdigest()==audit['ownNormalRawSHA256'];records=[n['nativeUnit']['record'],n['nativeCharacteristic']['record'],*[x['record'] for x in n['adoptions']]];schemas=[]
for rec in records:
 for s in rec['registry']['schemas']:
  assert s['dialect']=='json-schema-2020-12';schemas.append(s['schema_document'])
for material in [n['materialUnit'],n['materialCharacteristic']]:schemas.extend(x['content'] for x in material['registry']['schemaRows'])
registry=Registry(retrieve=lambda u: (_ for _ in ()).throw(RuntimeError('retrieval forbidden '+u)))
for s in schemas:
 Draft202012Validator.check_schema(s)
 if '$id' in s:registry=registry.with_resource(s['$id'],Resource(s,DRAFT202012))
registry=registry.crawl()
bridge=root/'docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u6267\u884c/\u4efb\u52a1\u961f\u5217/Q1/\u6a21\u57575/P21.05-\u91c7\u8d2dcore\u6cbb\u7406/\u9694\u79bb\u6807\u51c6Schema\u5de5\u5177/node-pattern-bridge.mjs';assert hashlib.sha256(bridge.read_bytes()).hexdigest()=='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23';p=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pat,i,s):
 if not isinstance(i,str):return
 p.stdin.write(json.dumps({'pattern':pat,'value':i})+'\n');p.stdin.flush();r=json.loads(p.stdout.readline())
 if not r['ok'] or not r['matched']:yield exceptions.ValidationError('ECMA pattern mismatch')
C=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('material-audit-202012-node')(C);fc=FormatChecker(formats=['uuid','date','date-time']);checks=[]
def check(name,s,body):
 errors=[{'path':list(e.path),'message':e.message} for e in C(s,registry=registry,format_checker=fc).iter_errors(body)];checks.append({'name':name,'valid':not errors,'errors':errors})
for material in [n['materialUnit'],n['materialCharacteristic']]:
 s=next(x['content'] for x in material['registry']['schemaRows'] if x['kind']==material['kind']);check('material-'+material['kind'],s,material['body'])
for rec in records:
 cmd=next(v for v in (rec['registry']['commands'].values() if 'commands' in rec['registry'] else [rec['registry']['commandRow']]) if v['command_code']==rec['command']);by={s['id']:s['schema_document'] for s in rec['registry']['schemas']}
 for kind,field in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:check(rec['command']+':'+kind,by[cmd[field]],rec[kind])
modelPath=root/'docs/dbmodule/\u65b0MES\u6570\u636e\u5e93\u6a21\u578b\u65b9\u6848/\u6a21\u578b\u6574\u5408\u5de5\u4f5c\u7a3f/\u5bf9\u8c61\u76ee\u5f55\u5546\u54c1161\u8054\u5408\u7cbe\u7b80\u5019\u9009516/model-proposal.json';b=modelPath.read_bytes();m=json.loads(b);tables={t['name']:t for t in m['tables']};rowChecks=[];nodes={}
def shape(c):
 t=c['type'];s={'type':'string'}
 if t=='uuid':s['format']='uuid'
 elif t=='bigint':s.update({'pattern':'^[1-9][0-9]{0,18}$'})
 elif t=='integer':s={'type':'integer','minimum':-2147483648,'maximum':2147483647}
 elif t=='date':s['format']='date'
 elif t=='timestamptz':s['format']='date-time'
 elif t=='jsonb':s={}
 elif t=='text':pass
 elif (ma:=re.fullmatch(r'(var)?char\(([0-9]+)\)',t)):
  s['maxLength']=int(ma[2])
  if not ma[1]:s['minLength']=int(ma[2])
 else:raise ValueError('unhandled exact physical type '+t)
 return {'anyOf':[s,{'type':'null'}]} if c['nullable'] else s
for item in audit['encodedRows']:
 t=tables[item['table']];nodes[item['table']]=t;assert set(item['row'])=={c['name'] for c in t['columns']};s={'$schema':'https://json-schema.org/draft/2020-12/schema','type':'object','additionalProperties':False,'required':[c['name'] for c in t['columns']],'properties':{c['name']:shape(c) for c in t['columns']}};Draft202012Validator.check_schema(s);errors=[{'path':list(e.path),'message':e.message} for e in C(s,format_checker=fc).iter_errors(item['row'])]
 for c in t['columns']:
  if c['type']=='bigint' and item['row'][c['name']] is not None:assert 1<=int(item['row'][c['name']])<=9223372036854775807
 rowChecks.append({'table':item['table'],'valid':not errors,'errors':errors,'rowDigest':item['rowDigest']})
p.stdin.close();p.wait(timeout=10)
with (H/'05-own-normal-standard-body-and-row-results.json').open('x') as f:json.dump({'scope':'exact actual snapshot B/R/event and full physical row shape only; does not close outer callback red, SQL FK or native issuance','bodyChecks':checks,'rowChecks':rowChecks,'allBodyValid':all(x['valid'] for x in checks),'allRowValid':all(x['valid'] for x in rowChecks),'modelSHA256':hashlib.sha256(b).hexdigest(),'modelNodes':nodes,'metadata':'UOM has9 columns, characteristic11 columns; no invented created_by; 287 created_by checked to actual issuer separately'},f,ensure_ascii=False,indent=2);f.write('\n')
print('bodyChecks',len(checks),all(x['valid'] for x in checks),'rowChecks',len(rowChecks),all(x['valid'] for x in rowChecks))

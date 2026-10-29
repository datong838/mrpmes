import json,pathlib,hashlib,datetime,re,copy
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
O=pathlib.Path(__file__).resolve().parent;repo=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');j=json.loads((O/'02-independent-current-intent.json').read_bytes());a=j['artifacts'];rows=json.loads((O/'runtime/bindings-base.json').read_bytes());r=next(r for r in rows if r['canonical'].endswith('/corePurchaseSubmit161ContractCatalog.json'));c=json.loads(pathlib.Path(r['frozen']).read_bytes());registry=Registry().with_resources((v['uri'],Resource.from_contents(v['schema'],default_specification=DRAFT202012))for v in c['resources']);checks=[]
def errors(schema,body):return [{'path':list(e.absolute_path),'message':e.message}for e in Draft202012Validator(schema,registry=registry,format_checker=FormatChecker()).iter_errors(body)]
for name,schema in a['schemas'].items():
 try:Draft202012Validator.check_schema(schema);errs=[]
 except Exception as e:errs=[str(e)]
 checks.append({'name':'meta '+name,'pass':not errs,'errors':errs})
for name,body,schema in [('actual intent',a['intent']['body'],a['schemas']['intent']),('actual submit authorization',a['authorization']['body'],a['schemas']['authorization']),('actual read authorization',a['readAuthorization']['body'],a['schemas']['authorization']),('retired target read authorization',a['retiredReadAuthorization']['body'],a['schemas']['authorization'])]:
 errs=errors(schema,body);checks.append({'name':name,'pass':not errs,'errors':errs})
for name,key,value in [('metadata BIGINT overrun','draftVersion','9223372036854775808'),('metadata digest trailing LF','contentDigest','0'*64+'\n')]:
 body=copy.deepcopy(a['intent']['body']);body[key]=value;errs=errors(a['schemas']['intent'],body);checks.append({'name':name+' rejects','pass':bool(errs),'errors':errs})
body=copy.deepcopy(a['intent']['body']);body['businessRequest']['reason']+=' different';errs=errors(a['schemas']['intent'],body);checks.append({'name':'Schema deliberately does not prove L B equality','pass':not errs,'meaning':'producer/private Fact must prove equality; accepting independently well-shaped mismatched copy is not business acceptance','errors':errs})
modelPath=repo/c['model']['path'];raw=modelPath.read_bytes();model=json.loads(raw);assert hashlib.sha256(raw).hexdigest()==c['model']['sha256'];tables={t['name']:(i,t)for i,t in enumerate(model['tables'])};actual=a['reportRows'];used=[{'pointer':'/tables/'+str(tables[n][0]),'node':tables[n][1]}for n in actual];(O/'03-actual161-used-report-nodes.json').write_text(json.dumps({'source':c['model'],'actualSHA':hashlib.sha256(raw).hexdigest(),'scope':'complete actual nine table nodes read; not full911 semantics','nodes':used},ensure_ascii=False,indent=2)+'\n')
UUID=re.compile(r'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$')
def scalar(t,v):
 if t=='uuid':return isinstance(v,str) and bool(UUID.fullmatch(v))
 if t=='bigint':return isinstance(v,str) and bool(re.fullmatch(r'(?:0|-?[1-9][0-9]*)',v)) and -(2**63)<=int(v)<2**63
 if t=='integer':return isinstance(v,int) and not isinstance(v,bool) and -(2**31)<=v<2**31
 if t=='jsonb':return isinstance(v,(dict,list,str,int,float,bool))
 if t=='text':return isinstance(v,str) and '\x00'not in v
 if t.startswith('varchar('):return isinstance(v,str) and len(v)<=int(t[8:-1]) and '\x00'not in v
 if t=='timestamptz':
  try:return isinstance(v,str) and datetime.datetime.fromisoformat(v.replace('Z','+00:00')).tzinfo is not None
  except:return False
 return None
rowchecks=[];found=[];external=[]
for table,values in actual.items():
 t=tables[table][1]
 for i,row in enumerate(values):
  errs=[]
  if set(row)!={c['name']for c in t['columns']}:errs.append('column_set')
  for col in t['columns']:
   v=row.get(col['name'])
   if v is None:
    if not col['nullable']:errs.append('nonnull:'+col['name'])
   elif scalar(col['type'],v) is not True:errs.append('type:'+col['name']+':'+col['type'])
  rowchecks.append({'table':table,'index':i,'pass':not errs,'errors':errs})
  for fk in t.get('foreign_keys',[]):
   vals=[row[x]for x in fk['columns']]
   if any(v is None for v in vals):continue
   candidates=actual.get(fk['target'],[]);match=next((x for x in candidates if [x[k]for k in fk['target_columns']]==vals),None);rec={'table':table,'index':i,'columns':fk['columns'],'target':fk['target'],'targetColumns':fk['target_columns']}
   (found if match else external).append(rec)
checks.append({'name':'actual report write rows exact original161 fieldsets and scalar types','pass':all(x['pass']for x in rowchecks),'rowCount':len(rowchecks),'failures':[x for x in rowchecks if not x['pass']]})
# Actual definite new-parent relation, without calling all absent external parents invalid.
for row in actual['document_revision']:
 assert any(x['id']==row['document_id'] and x['tenant_id']==row['tenant_id']for x in actual['document'])
checks.append({'name':'actual internal nonnull FK relations found in same new write set','pass':len(found)>0,'internalCount':len(found),'externalOrNotInThisWriteSet':len(external),'meaning':'external parents remain unqualified by this standard check; no blanketSQL acceptance'})
bad=copy.deepcopy(actual);bad['document_revision'][0]['document_id']='00000000-0000-4000-8000-000000000000';detected=not any(x['id']==bad['document_revision'][0]['document_id'] and x['tenant_id']==bad['document_revision'][0]['tenant_id']for x in bad['document']);checks.append({'name':'independent real-row-copy broken document parent detected','pass':detected,'meaning':'test copy only, actual originals untouched'})
(O/'03-independent-standard.json').write_text(json.dumps({'checks':checks,'rowChecks':rowchecks,'internalFKs':found,'externalParentsNotQualified':external,'scope':'typed originals and finite internal relations, not SQL CHECKs/external parents/business approval'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'failed':[x for x in checks if not x['pass']],'actualRows':len(rowchecks),'internalFKs':len(found)},ensure_ascii=False))

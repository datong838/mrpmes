import json,pathlib,hashlib,re,datetime
from jsonschema import Draft202012Validator
O=pathlib.Path(__file__).resolve().parent
repo=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');sha=lambda b:hashlib.sha256(b).hexdigest()
runtime=json.loads((O/'02-independent-registry.json').read_bytes());a=runtime['artifacts'];bindings=json.loads((O/'runtime/bindings-base.json').read_bytes());catalogrow=next(x for x in bindings if x['canonical'].endswith('/corePurchaseSubmit161ContractCatalog.json'));c=json.loads(pathlib.Path(catalogrow['frozen']).read_bytes());nodes=json.loads((O/'03-model161-264265-nodes.json').read_bytes());checks=[];pins=[]
def check(name,truth,details=None):checks.append({'name':name,'pass':bool(truth),'details':details})
def pointer(v,p):
 for k in p.lstrip('/').split('/') if p else []:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 return v
def pin(p):
 b=(repo/p['path']).read_bytes();pins.append({'path':p['path'],'pointer':p.get('pointer',''),'expected':p['sha256'],'actual':sha(b)});assert sha(b)==p['sha256'];return pointer(json.loads(b),p.get('pointer',''))
resources={x['uri']:x['schema'] for x in c['resources']}
def resolve(uri):
 head,sep,frag=uri.partition('#');return pointer(resources[head],frag) if sep else resources[head]
for role,p in [('logicalRequest',c['originalRolePins']['logicalRequest']),('business',c['originalBusinessPin']),('businessResult',c['originalBusinessResultPin'])]:
 v=pin(p);check('exact original '+role,resolve(c['roles'][role])==v,{'path':p['path'],'pointer':p['pointer'],'registeredRole':c['roles'][role]})
# Explicitly inspect L.payload -> original B: exact request is not the B fragment.
L=resolve(c['roles']['logicalRequest']);B=resolve(c['roles']['business']);check('L is full logical request and B independent payload fragment',L!=B and L.get('properties',{}).get('business',{}).get('$ref')==c['roles']['business'] and set(B.get('properties',{}))=={'businessDate','reason','payload'} and set(B['properties']['payload']['properties'])=={'draft','contentDigest','validationReportId'},{'Lrequired':L.get('required'),'business':L.get('properties',{}).get('business'), 'BpayloadProperties':list(B['properties']['payload']['properties']),'Bproperties':list(B.get('properties',{}))})
refchecks=[]
def walk(v,base):
 if isinstance(v,dict):
  base=v.get('$id',base)
  if '$ref' in v:
   r=v['$ref'];head,sep,frag=r.partition('#');target=head or base.split('#')[0]
   try:node=resources[target];pointer(node,frag) if sep and frag else None;refchecks.append({'from':base,'ref':r,'pass':True})
   except Exception as e:refchecks.append({'from':base,'ref':r,'pass':False,'error':str(e)})
  for x in v.values():walk(x,base)
 elif isinstance(v,list):
  for x in v:walk(x,base)
for uri,s in resources.items():walk(s,uri)
check('29-resource recursive reference closure',len(resources)==29 and all(x['pass'] for x in refchecks),{'resources':len(resources),'edges':len(refchecks),'failures':[x for x in refchecks if not x['pass']]})
for n in c['resources']:
 if n.get('origin',{}).get('kind')=='unchanged_original':check('unchanged original resource '+n['uri'],pin(n['origin']['pin'])==n['schema'])
# Independent actual rows against exact 161 column/type/check constraints, not generated author expected.
UUID=re.compile(r'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$');HASH=re.compile(r'^[0-9a-f]{64}$')
def scalar(t,v):
 if t=='uuid':return isinstance(v,str) and bool(UUID.fullmatch(v))
 if t.startswith('varchar('):return isinstance(v,str) and '\x00' not in v and len(v)<=int(t[8:-1])
 if t=='timestamptz':
  try:return isinstance(v,str) and datetime.datetime.fromisoformat(v.replace('Z','+00:00')).tzinfo is not None
  except:return False
 if t=='bigint':return isinstance(v,str) and bool(re.fullmatch(r'[1-9][0-9]*',v)) and int(v)<2**63
 if t=='jsonb':return isinstance(v,dict)
 raise ValueError(t)
rowchecks=[];schemas=a['schemas'];command=a['history']['command'];people=a['identity']['rows'];tenant=c['model']['sha256']
for nd in nodes['nodes']:
 table=nd['node'];rs=schemas if table['name']=='contract_schema_revision' else [command]
 for i,r in enumerate(rs):
  errors=[]
  if set(r)!={v['name'] for v in table['columns']}:errors.append('field_set')
  for col in table['columns']:
   value=r.get(col['name']);
   if value is None:
    if not col['nullable']:errors.append('null:'+col['name'])
   elif not scalar(col['type'],value):errors.append('type:'+col['name'])
  if not any(x['table']=='user_account' and x['row']['id']==r['created_by'] and x['row']['tenant_id']==r['tenant_id'] for x in people):errors.append('created_by_actual_account')
  if table['name']=='contract_schema_revision':
   if r['dialect']!='json-schema-2020-12' or r['validation_status'] not in ['validated','revoked'] or not HASH.fullmatch(r['schema_digest']) or not HASH.fullmatch(r['publisher_manifest_digest']):errors.append('264_checks')
   try:Draft202012Validator.check_schema(r['schema_document'])
   except Exception as e:errors.append('meta_schema:'+str(e))
  else:
   if r['status'] not in ['active','retired','revoked'] or not HASH.fullmatch(r['manifest_digest']) or not HASH.fullmatch(r['request_digest']) or ((r['transport_schema_id'] is None)!=(r['execution_schema_id'] is None)):errors.append('265_checks')
   for col in ['request_schema_id','response_schema_id','event_schema_id','transport_schema_id','execution_schema_id']:
    if not any(x['id']==r[col] and x['tenant_id']==r['tenant_id'] for x in schemas):errors.append('internal_FK:'+col)
  rowchecks.append({'table':table['name'],'rowIndex':i,'id':r['id'],'pass':not errors,'errors':errors})
check('actual32 rows exact264265 types checks and five internal FKs',all(x['pass'] for x in rowchecks),{'rows':len(rowchecks),'failures':[x for x in rowchecks if not x['pass']]})
# Unique sets from actual table definitions (same-tenant ID and schema code/digest especially).
for nd in nodes['nodes']:
 t=nd['node'];rs=schemas if t['name']=='contract_schema_revision' else [command]
 for keys in [t['primary_key']]+t['unique']:
  values=[json.dumps([r[k] for k in keys],ensure_ascii=False) for r in rs];check(t['name']+' unique '+','.join(keys),len(set(values))==len(values))
output={'scope':'exact selected original L/B/result and 29-resource closure; actual registered 31 schema rows + one command; finite typed row/internal FK check, not SQL or enterprise publication qualification','checks':checks,'sourcePins':pins,'recursiveReferences':refchecks,'actualRowChecks':rowchecks,'modelSHA':nodes['sha256'],'runtimeEvidenceSHA':sha((O/'02-independent-registry.json').read_bytes())}
(O/'04-original-and-rows.corrected.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'failures':[x for x in checks if not x['pass']],'rows':len(rowchecks),'refs':len(refchecks)},ensure_ascii=False))

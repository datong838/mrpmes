"""Finite RAM teaching proof only. No DB, runtime imports, writer or issuer claim.
Only this directory may be written. --check reads and recomputes exact artifacts.
"""
from pathlib import Path
from copy import deepcopy
from datetime import datetime
import hashlib,json,re,sys

HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
BASE=HERE.parent.parent
OLD=BASE/'完整作者命令角色候选'
FORMAT=BASE/'采购正文注册完整候选'
REVIEW=ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5完整作者命令角色候选'
MODEL=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
DOC306=ROOT/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/customer-confirmation306/新profile原请求响应规范化详细约定.json'
DOC468=ROOT/'docs/system/新MES系统设计/468-原执行上下文与实际回执强关联整体设计.md'
CATALOG=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseContractCatalog.json'
load=lambda p:json.loads(p.read_text())
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(MODEL.read_bytes())=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
model=load(MODEL);tables={i:model['tables'][i]for i in [221,641,847]}
assert tables[221]['name']=='command_receipt' and tables[641]['name']=='command_receipt_snapshot' and tables[847]['name']=='command_execution_binding'
assert load(REVIEW/'准确221-641-847全文.json')=={str(k):v for k,v in tables.items()}
old_pins=load(OLD/'交审SHA.json')['files'];format_pins=load(FORMAT/'最终交审SHA.json')['files']
source_paths=[MODEL,DOC306,DOC468,CATALOG,REVIEW/'根退回与修订边界.md',REVIEW/'独立退回结论.md',REVIEW/'准确221-641-847全文.json',REVIEW/'两冲突独立首证.json',OLD/'交审SHA.json',FORMAT/'最终交审SHA.json']+[OLD/x['file']for x in old_pins]+[FORMAT/x['file']for x in format_pins]
source_pins={str(p.relative_to(ROOT)):sha(p.read_bytes())for p in source_paths}
for folder,pins in [(OLD,old_pins),(FORMAT,format_pins)]:
 for p in pins:assert sha((folder/p['file']).read_bytes())==p['sha256']

# Independent finite serializer: 468 detailed rules; concrete JSON escape choice
# for 306 remains a candidate interpretation, NOT full character-domain adoption.
# Restrict keys to ASCII, preserve string values and arrays, safe JSON integers.
# No coreCanonical/coreDigest or product imports are executed.
def scalar(s):
 assert isinstance(s,str)
 assert not any(0xd800<=ord(c)<=0xdfff for c in s),'unpaired surrogate'
 return s

def canonical(v):
 def encode(x,depth):
  assert depth<=64,'finite proof depth budget'
  if x is None:return 'null'
  if type(x)is bool:return 'true'if x else'false'
  if type(x)is int:
   assert abs(x)<=9007199254740991,'unsafe JSON integer'
   return str(x)
  if type(x)is str:return json.dumps(scalar(x),ensure_ascii=False,separators=(',',':'))
  if type(x)is list:return '['+','.join(encode(y,depth+1)for y in x)+']'
  assert type(x)is dict,'non JSON or floating-point value'
  assert all(type(k)is str and k.isascii()for k in x),'non ASCII key'
  return '{'+','.join(json.dumps(k)+':'+encode(x[k],depth+1)for k in sorted(x))+'}'
 text=encode(v,0);assert len(text.encode())<=2*1024*1024,'finite proof byte budget'
 return text

def digest(v):return sha(canonical(v).encode())
def strict_parse(raw):
 def pairs(values):
  keys=[k for k,v in values];assert len(keys)==len(set(keys)),'duplicate JSON key'
  return dict(values)
 def number(t):
  assert t!='-0' and abs(int(t))<=9007199254740991,'noncanonical/unsafe integer'
  return int(t)
 def nofloat(t):raise ValueError('floating point/nonfinite not permitted')
 value=json.loads(raw,object_pairs_hook=pairs,parse_int=number,parse_float=nofloat,parse_constant=nofloat)
 canonical(value);return value

UUID=re.compile(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}')
HASH=re.compile(r'[0-9a-f]{64}')
UTC6=re.compile(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z')
def time(s):
 assert type(s)is str
 return datetime.fromisoformat(s.replace('Z','+00:00'))
def bigint(s):return type(s)is str and re.fullmatch(r'[1-9][0-9]*',s)is not None and int(s)<=9223372036854775807
def same(a,b):return canonical(a)==canonical(b)
def uid(n):return 'd2020000-0000-4000-8000-'+str(n).zfill(12)
STAMP='2026-10-28T00:00:00.123458Z'
CAPTURE='2026-10-28T00:00:00.123456Z'
RECHECK='2026-10-28T00:00:00.123457Z'
AUTHOR='Q1-PURCHASE-AUTHOR.local.1'
old_evidence=load(REVIEW/'两冲突独立首证.json')
local_L={x['action']:x['actualLogical']for x in old_evidence['digestDomainConflict']}
old_R={x['action']:x['candidate']for x in old_evidence['responseConflict']}

# All UUIDs below are deterministic RAM teaching literals, not allocated IDs.
def fixture(action):
 base=100 if action=='create'else 200
 logical=deepcopy(local_L[action]);tenant=uid(1);actor=uid(2);creator=uid(3)
 command=logical['identity']['command'];key=logical['idempotencyKey']
 ids={name:uid(base+i)for i,name in enumerate(['receipt','snapshot','binding','command','requestSchema','responseSchema','transportSchema','executionSchema','bodySchema','lineSchema'],1)}
 draft=uid(base+20)if action=='create'else logical['originalBusiness']['payload']['draft']['id']
 revision=uid(base+21)
 version='1'if action=='create'else str(int(logical['originalBusiness']['payload']['draft']['expectedVersion'])+1)
 old_observation=None if action=='create'else {'draftId':draft,'expectedVersion':logical['originalBusiness']['payload']['draft']['expectedVersion'],'currentRevisionId':uid(base+19),'fixedContentDigest':logical['originalBusiness']['payload']['contentDigest']}
 committed=[{'objectType':'domain_draft','objectKey':{'tenant_id':tenant,'id':draft},'versionKind':'physical_column','version':version,'versionColumn':'version'}, {'objectType':'domain_draft_revision','objectKey':{'tenant_id':tenant,'id':revision},'versionKind':'no_independent_version'}]
 # Cover all lines and each logical reference path, not a count-only result.
 line_records=[];reference_records=[]
 for i,line in enumerate(logical['originalBusiness']['payload']['lines']):
  line_id=uid(base+30+i);line_records.append({'id':line_id,'clientLineKey':line['clientLineKey']})
  committed.append({'objectType':'domain_draft_line','objectKey':{'tenant_id':tenant,'id':line_id},'versionKind':'no_independent_version'})
 paths=['/site','/draftPolicyRevisionId']
 for i,line in enumerate(logical['originalBusiness']['payload']['lines']):
  paths.extend('/lines/'+str(i)+suffix for suffix in ['/item','/quantity/uomId'])
  for optional in ['productionOrder','requestedSupplier','requestedPriceUomId']:
   if line.get(optional)is not None:paths.append('/lines/'+str(i)+'/'+optional)
 for i,path in enumerate(paths):
  ref_id=uid(base+40+i);reference_records.append({'id':ref_id,'path':path})
  committed.append({'objectType':'domain_draft_reference','objectKey':{'tenant_id':tenant,'id':ref_id},'versionKind':'no_independent_version'})
 # Content/Scope and Schema identities are hypothetical values only. This proof
 # does not derive a qualified fixed-content/Scope digest or register a Schema.
 result={'draftId':draft,'draftVersion':version,'currentRevisionId':revision,'contentDigest':'c'*64,'formalObjectsCreated':False,'committedBusinessObjects':committed,'authorRevision':AUTHOR,'action':action,'bodySchemaRevisionId':ids['bodySchema'],'lineSchemaRevisionId':ids['lineSchema'],'scopeDigest':'d'*64}
 response={'schemaVersion':'purchase-author.response.local.2','authorRevision':AUTHOR,'action':action,'status':'completed','receipt':{'receiptId':ids['receipt'],'commandCode':command,'idempotencyKey':key,'completedAt':STAMP,'replayed':False},'snapshotId':ids['snapshot'],'result':result}
 transport={'schemaVersion':'purchase-author.transport.local.2','commandRevisionId':ids['command'],'logicalRequest':deepcopy(logical)}
 local_wrapper={'codec':'q1.purchase.core.canonical.1','role':'L','projection':{'profile':'q1.purchase.author.canonical.local.1','value':logical}}
 local_digest=digest(local_wrapper)
 evidence_codes={'current_source':'PurchaseAuthorCurrentSource.local.1','authorization':'PurchaseAuthorCurrentAuthorization.local.1','reference_resolution':'PurchaseAuthorReferenceResolution.local.1','write_plan':'PurchaseAuthorAtomicWritePlan.local.1'}
 evidence={r:{'role':r,'schemaCode':code,'original':{'id':uid(base+60+i),'contentSchemaRevisionId':uid(base+70+i),'contentDigest':'e'*64}}for i,(r,code)in enumerate(evidence_codes.items())}
 execution={'schemaVersion':'purchase-author.execution.local.2','tenantId':tenant,'actorId':actor,'commandRevisionId':ids['command'],'logicalRequest':deepcopy(logical),'capturedAt':CAPTURE,'recheckedAt':RECHECK,'evidence':evidence,'oldObservation':old_observation,'logicalDigestL':local_digest,'contentDigest':result['contentDigest'],'scopeDigest':result['scopeDigest']}
 digests={'payloadDigest':digest(logical),'responseDigest':digest(response),'transportDigest':digest(transport),'executionDigest':digest(execution),'authorLocalL':local_digest}
 receipt={'id':ids['receipt'],'tenant_id':tenant,'created_at':CAPTURE,'row_version':'7','command_code':command,'idempotency_key':key,'payload_digest':digests['payloadDigest'],'actor_id':actor,'outcome':'posted','completed_at':STAMP}
 snapshot={'id':ids['snapshot'],'tenant_id':tenant,'created_at':STAMP,'created_by':creator,'receipt_id':ids['receipt'],'command_revision_id':ids['command'],'command_code':command,'idempotency_key':key,'payload_digest':digests['payloadDigest'],'actor_id':actor,'receipt_outcome':'posted','completed_at':STAMP,'request_schema_id':ids['requestSchema'],'response_schema_id':ids['responseSchema'],'canonicalization_code':'mes.command-envelope.1','request_json':deepcopy(logical),'response_json':deepcopy(response),'response_digest':digests['responseDigest']}
 binding={'id':ids['binding'],'tenant_id':tenant,'created_at':STAMP,'created_by':creator,'receipt_id':ids['receipt'],'command_revision_id':ids['command'],'actor_id':actor,'payload_digest':digests['payloadDigest'],'transport_schema_id':ids['transportSchema'],'execution_schema_id':ids['executionSchema'],'transport_json':deepcopy(transport),'transport_digest':digests['transportDigest'],'execution_json':deepcopy(execution),'execution_digest':digests['executionDigest'],'canonicalization_code':'mes.execution-context.1','scope_digest':result['scopeDigest'],'route_epoch':'9007199254740993'}
 assumed={'tenant':[{'id':tenant}],'user_account':[{'tenant_id':tenant,'id':actor},{'tenant_id':tenant,'id':creator}],'contract_schema_revision':[{'tenant_id':tenant,'id':ids[n]}for n in ['requestSchema','responseSchema','transportSchema','executionSchema']],'contract_command_revision':[{'tenant_id':tenant,'id':ids['command'],'command_code':command,'request_schema_id':ids['requestSchema'],'response_schema_id':ids['responseSchema'],'transport_schema_id':ids['transportSchema'],'execution_schema_id':ids['executionSchema']}]}
 return {'action':action,'logical':logical,'transport':transport,'execution':execution,'response':response,'receiptRow':receipt,'snapshotRow':snapshot,'executionBindingRow':binding,'digests':digests,'digestPreimages':{'payloadDigest':canonical(logical),'responseDigest':canonical(response),'transportDigest':canonical(transport),'executionDigest':canonical(execution),'authorLocalL':canonical(local_wrapper)},'algorithmAssignments':{'payloadDigest':'mes.command-envelope.1','responseDigest':'mes.command-envelope.1','transportDigest':'mes.execution-context.1','executionDigest':'mes.execution-context.1','authorLocalL':'q1.purchase.author.canonical.local.1 / L role envelope'},'assumedExternalParentTuples':assumed,'hypotheticalWriteSetIdentities':{'draft':draft,'revision':revision,'lines':line_records,'references':reference_records},'authorSourcesComplete':False,'actualFixedContentDigest':None,'actualScopeDigest':None,'issuerProven':False,'realRowsAllocatedOrWritten':False}

# Explicit finite interpretations for every actual CHECK. Exact expression pins
# below prevent an unsupported new expression from silently passing.
CHECKS={
221:[lambda r:bigint(r['row_version']),lambda r:r['outcome']not in ['posted','rejected']or r['completed_at']is not None],
641:[lambda r:r['receipt_outcome']=='posted',lambda r:r['canonicalization_code']=='mes.command-envelope.1',lambda r:all(type(r[k])is str and HASH.fullmatch(r[k])for k in ['payload_digest','response_digest']),lambda r:type(r['request_json'])is dict and type(r['response_json'])is dict,lambda r:type(r['request_json'].get('idempotencyKey'))is str and r['request_json']['idempotencyKey']==r['idempotency_key'],lambda r:r['response_json'].get('status')=='completed'and all(r['response_json'].get('receipt',{}).get(k)is not None and r['response_json']['receipt'][k]==r[col]for k,col in [('receiptId','receipt_id'),('commandCode','command_code'),('idempotencyKey','idempotency_key')]),lambda r:r['response_json'].get('receipt',{}).get('replayed')is False,lambda r:type(r['response_json'].get('receipt',{}).get('completedAt'))is str and UTC6.fullmatch(r['response_json']['receipt']['completedAt'])is not None and time(r['response_json']['receipt']['completedAt'])==time(r['completed_at'])],
847:[lambda r:r['canonicalization_code']=='mes.execution-context.1',lambda r:all(type(r[k])is str and HASH.fullmatch(r[k])for k in ['payload_digest','transport_digest','execution_digest','scope_digest']),lambda r:type(r['transport_json'])is dict and type(r['execution_json'])is dict,lambda r:bigint(r['route_epoch'])]}
assert [len(CHECKS[n])for n in tables]==[2,8,4]

def evaluate(w):
 results=[]
 def check(name,fn,kind='finite producer relationship'):
  try:ok=bool(fn());error=None
  except Exception as e:ok=False;error=type(e).__name__+': '+str(e)
  results.append({'name':name,'kind':kind,'passed':ok,**({'error':error}if error else{})})
 rows={221:w['receiptRow'],641:w['snapshotRow'],847:w['executionBindingRow']}
 for index,row in rows.items():
  table=tables[index];names=[c['name']for c in table['columns']]
  check(str(index)+' complete exact columns',lambda row=row,names=names:set(row)==set(names),'physical column shape')
  for c in table['columns']:
   def typed(row=row,c=c):
    value=row[c['name']]
    if value is None:return c['nullable']
    t=c['type']
    if t=='uuid':return type(value)is str and UUID.fullmatch(value)is not None
    if t=='bigint':return bigint(value)
    if t=='timestamptz':return time(value).tzinfo is not None
    if t=='jsonb':return type(value)is dict
    if t.startswith('varchar('):return type(value)is str and '\x00'not in value and len(value)<=int(t[8:-1])
    raise AssertionError('unsupported column type '+t)
   check(str(index)+' column '+c['name'],typed,'physical column type/nullability')
  for i,(source,fn)in enumerate(zip(table['check_constraints'],CHECKS[index])):check(str(index)+'/check_constraints/'+str(i)+' '+source['expression'],lambda fn=fn,row=row:fn(row),'finite interpretation of exact SQL CHECK')
 database={tables[k]['name']:[r]for k,r in rows.items()};database.update(w['assumedExternalParentTuples'])
 for index,row in rows.items():
  for i,fk in enumerate(tables[index]['foreign_keys']):
   target=next(t for t in model['tables']if t['name']==fk['target']);keys=[target.get('primary_key',[])]+target.get('unique',[])
   check(str(index)+' FK '+str(i)+' target tuple has actual PK/UNIQUE',lambda fk=fk,keys=keys:fk['target_columns']in keys,'actual model key structure')
   check(str(index)+' FK '+str(i)+' local/ASSUMED parent tuple '+fk['target'],lambda fk=fk,row=row:any(all(same(row[a],parent[b])for a,b in zip(fk['columns'],fk['target_columns']))for parent in database[fk['target']]),'finite tuple match; external existence UNPROVEN')
  for i,key in enumerate([tables[index]['primary_key']]+tables[index]['unique']):check(str(index)+' PK/UNIQUE '+str(i),lambda key=key,index=index:len({canonical([r[k]for k in key])for r in database[tables[index]['name']]})==len(database[tables[index]['name']]),'finite teaching set uniqueness only')
 L,T,E,R=w['logical'],w['transport'],w['execution'],w['response'];s=w['snapshotRow'];b=w['executionBindingRow'];r=w['receiptRow']
 for name,value,col,targets in [('payloadDigest',L,'payload_digest',[r,s,b]),('responseDigest',R,'response_digest',[s]),('transportDigest',T,'transport_digest',[b]),('executionDigest',E,'execution_digest',[b])]:
  check('whole canonical '+name+' recompute and physical assignments',lambda name=name,value=value,col=col,targets=targets:digest(value)==w['digests'][name]and all(row[col]==digest(value)for row in targets))
 wrapper={'codec':'q1.purchase.core.canonical.1','role':'L','projection':{'profile':'q1.purchase.author.canonical.local.1','value':L}}
 check('local L diagnostic recomputed and separate',lambda:digest(wrapper)==w['digests']['authorLocalL']==E['logicalDigestL']and w['digests']['authorLocalL']!=r['payload_digest'])
 for name,value in [('payloadDigest',L),('responseDigest',R),('transportDigest',T),('executionDigest',E),('authorLocalL',wrapper)]:check('exact canonical byte preimage '+name,lambda name=name,value=value:w['digestPreimages'][name]==canonical(value))
 for name,left,right in [('snapshot complete L',s['request_json'],L),('snapshot complete R',s['response_json'],R),('binding complete transport',b['transport_json'],T),('binding complete execution',b['execution_json'],E),('transport complete L',T['logicalRequest'],L),('execution complete L',E['logicalRequest'],L)]:check(name,lambda left=left,right=right:same(left,right))
 check('same registered command IDs',lambda:T['commandRevisionId']==E['commandRevisionId']==s['command_revision_id']==b['command_revision_id'])
 check('execution same tenant/actor/scope',lambda:E['tenantId']==r['tenant_id']==s['tenant_id']==b['tenant_id']and E['actorId']==r['actor_id']==s['actor_id']==b['actor_id']and E['scopeDigest']==b['scope_digest']==R['result']['scopeDigest'])
 check('R snapshot and original tuple',lambda:R['snapshotId']==s['id']and R['receipt']['receiptId']==r['id']==s['receipt_id']==b['receipt_id']and R['receipt']['commandCode']==L['identity']['command']==r['command_code']and R['receipt']['idempotencyKey']==L['idempotencyKey']==r['idempotency_key'])
 check('capture recheck complete temporal order',lambda:time(E['capturedAt'])<=time(E['recheckedAt'])<=time(r['completed_at'])==time(s['completed_at'])==time(b['created_at']))
 check('execution no own result/binding/receipt/snapshot',lambda:not any(k in E for k in ['receiptId','snapshotId','bindingId','response','responseDigest']))
 expected_result=set(load(OLD/(w['action']+'.business-result.schema.json'))['required'])
 check('business result retains ALL original and added fields',lambda:set(R['result'])==expected_result)
 planned=w['hypotheticalWriteSetIdentities'];committed=R['result']['committedBusinessObjects'];wanted=[('domain_draft',planned['draft']),('domain_draft_revision',planned['revision'])]+[('domain_draft_line',x['id'])for x in planned['lines']]+[('domain_draft_reference',x['id'])for x in planned['references']]
 check('complete committed exact hypothetical identity set no count substitute',lambda:len(committed)==len(wanted)and len({(x['objectType'],x['objectKey']['id'])for x in committed})==len(committed)and set((x['objectType'],x['objectKey']['id'])for x in committed)==set(wanted)and all(x['objectKey']['tenant_id']==r['tenant_id']for x in committed))
 check('committed head CAS / immutable other three kinds',lambda:all((x.get('versionKind')=='physical_column'and x.get('versionColumn')=='version'and x.get('version')==R['result']['draftVersion']and bigint(x['version'])and set(x)=={'objectType','objectKey','versionKind','versionColumn','version'})if x['objectType']=='domain_draft'else(x['versionKind']=='no_independent_version'and set(x)=={'objectType','objectKey','versionKind'})for x in committed))
 check('result head/revision actual symbolic set',lambda:R['result']['draftId']==planned['draft']and R['result']['currentRevisionId']==planned['revision']and R['result']['formalObjectsCreated']is False)
 check('all source/issuer/actual-write flags stay negative',lambda:w['authorSourcesComplete']is False and w['issuerProven']is False and w['realRowsAllocatedOrWritten']is False and w['actualFixedContentDigest']is None and w['actualScopeDigest']is None)
 return {'passed':all(x['passed']for x in results),'checks':results,'checkCount':len(results),'failed':[x for x in results if not x['passed']]}

def artifact(name,value):
 text=json.dumps(value,ensure_ascii=False,indent=2)+'\n';p=HERE/name
 if '--check'in sys.argv:assert p.read_text()==text,('proof artifact changed',name)
 else:p.write_text(text)

def main():
 witnesses={action:fixture(action)for action in ['create','revise']};positive={a:evaluate(w)for a,w in witnesses.items()}
 assert all(x['passed']for x in positive.values()),positive
 negatives=[]
 def negative(action,name,edit):
  w=deepcopy(witnesses[action]);edit(w);r=evaluate(w);assert not r['passed'],name
  negatives.append({'action':action,'name':name,'expectedAccepted':False,'actualAccepted':r['passed'],'failed':r['failed'],'allFiniteFKTupleChecksPassed':all(x['passed']for x in r['checks']if x['kind']=='finite tuple match; external existence UNPROVEN'),'witness':w,'teachingOnly':True})
 for action in witnesses:
  negative(action,'missing receipt',lambda w:w['snapshotRow']['response_json'].pop('receipt'))
  negative(action,'replayed true',lambda w:w['snapshotRow']['response_json']['receipt'].update(replayed=True))
  for bad in ['2026-10-28T00:00:00Z','2026-10-28T00:00:00.12345Z','2026-10-28T00:00:00.1234567Z','2026-10-28T08:00:00.123458+08:00','2026-02-30T00:00:00.123458Z']:
   negative(action,'invalid exact UTC microseconds '+bad,lambda w,bad=bad:w['snapshotRow']['response_json']['receipt'].update(completedAt=bad))
  negative(action,'wrong request root key',lambda w:w['snapshotRow']['request_json'].update(idempotencyKey='DIFFERENT'))
  negative(action,'wrong response receipt key',lambda w:w['snapshotRow']['response_json']['receipt'].update(idempotencyKey='DIFFERENT'))
  negative(action,'wrong snapshot receipt parent',lambda w:w['snapshotRow'].update(receipt_id=uid(9991)))
  negative(action,'wrong binding snapshot command parent',lambda w:w['executionBindingRow'].update(command_revision_id=uid(9992)))
  negative(action,'wrong binding actor parent',lambda w:w['executionBindingRow'].update(actor_id=uid(9993)))
  negative(action,'wrong command registered schema pair',lambda w:w['executionBindingRow'].update(transport_schema_id=uid(9994)))
  negative(action,'wrong snapshot request schema',lambda w:w['snapshotRow'].update(request_schema_id=uid(9995)))
  negative(action,'response-only result half stored',lambda w:w['snapshotRow'].update(response_json=deepcopy(w['response']['result'])))
  negative(action,'snapshot key root missing after wrapper',lambda w:w['snapshotRow'].update(request_json={'logical':deepcopy(w['logical'])}))
  negative(action,'same format wrong response digest',lambda w:w['snapshotRow'].update(response_digest='b'*64))
  negative(action,'same format wrong transport digest',lambda w:w['executionBindingRow'].update(transport_digest='b'*64))
  negative(action,'same format wrong execution digest',lambda w:w['executionBindingRow'].update(execution_digest='b'*64))
  def replace_all_payload(w):
   for k in ['receiptRow','snapshotRow','executionBindingRow']:w[k]['payload_digest']=w['digests']['authorLocalL']
   w['digests']['payloadDigest']=w['digests']['authorLocalL']
  negative(action,'local L substituted consistently in ALL three physical tables (FK may still match)',replace_all_payload)
  def replace_all_four(w):
   for k in ['receiptRow','snapshotRow','executionBindingRow']:w[k]['payload_digest']='b'*64
   w['snapshotRow']['response_digest']='b'*64;w['executionBindingRow']['transport_digest']='b'*64;w['executionBindingRow']['execution_digest']='b'*64
   for k in ['payloadDigest','responseDigest','transportDigest','executionDigest']:w['digests'][k]='b'*64
  negative(action,'all four physical hashes consistently same wrong hash; FK can still match',replace_all_four)
  negative(action,'logical reason bytes changed without new payload digest',lambda w:w['logical']['originalBusiness'].update(reason='CHANGED\n原值'))
  negative(action,'response byte field changed',lambda w:w['response']['result'].update(contentDigest='b'*64))
  negative(action,'canonical preimage extra terminal LF',lambda w:w['digestPreimages'].update(responseDigest=w['digestPreimages']['responseDigest']+'\n'))
  negative(action,'committed count-only omission',lambda w:w['response']['result'].update(committedBusinessObjects=w['response']['result']['committedBusinessObjects'][:1]))
  negative(action,'immutable committed fake version',lambda w:w['response']['result']['committedBusinessObjects'][1].update(version='1'))
  negative(action,'old posted R legal old Schema but forbidden physical641',lambda w:w['snapshotRow'].update(response_json=deepcopy(old_R[action])))
 # Verify canonical parse/byte behavior separately; whitespace is not a semantic
 # request change, but actual string/array changes are. No floating-point fallback.
 codec_controls=[]
 def codec(label,fn):assert fn(),label;codec_controls.append({'name':label,'passed':True})
 codec('whitespace/object order normalize to same hash',lambda:digest(strict_parse('{ "z":1,"a":"原" }'))==digest({'a':'原','z':1}))
 codec('string decimal spelling differs',lambda:digest({'v':'1.0'})!=digest({'v':'1.00'}))
 codec('array order differs',lambda:digest([1,2])!=digest([2,1]))
 codec('Unicode normalization not performed',lambda:digest({'v':'é'})!=digest({'v':'e\u0301'}))
 for text in ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','{"n":1.0}','{"n":1e0}','{"n":NaN}','{"n":9007199254740992}','{"n":-0}','{"k":"\\ud800"}']:
  try:strict_parse(text);rejected=False
  except Exception:rejected=True
  codec('reject strict JSON '+text,lambda rejected=rejected:rejected)
 # Keep original first-red bytes as evidence, never rerun/overwrite old tools.
 artifact('old-posted-first-red-preserved.json',{'sourcePin':{'path':str((REVIEW/'两冲突独立首证.json').relative_to(ROOT)),'sha256':source_pins[str((REVIEW/'两冲突独立首证.json').relative_to(ROOT))]},'originalResponseConflict':old_evidence['responseConflict'],'originalDigestDomainConflict':old_evidence['digestDomainConflict'],'old21RemainReadOnly':True,'notActualWrongDBWrite':True})
 artifact('physical-positive-witness.json',{'scope':'RAM deterministic teaching literals only, not existing or allocated instances. No DB SQL or writer executed. Hypothetical external tuples are assumptions, never trusted source evidence.','serializationInterpretation':{'implementation':'Python json.dumps string escape, ASCII sorted object keys, compact UTF8, no normalization, safe integers','mesExecution468DetailedRulesApplied':True,'mesCommand306UniformEscapeChoice':'candidate concrete JSON choice only; 306 text does not fully specify every character escape','mesCommand306FullCharacterDomainCompatibilityProven':False,'rootAlgorithmAdoptionProven':False},'candidateAmendment':2,'responseVersion':'purchase-author.response.local.2','authorSourcesComplete':False,'issuerProven':False,'writerImplemented':False,'reportAuthorized':False,'externalParentExistenceProven':False,'actualFixedContentDigest':None,'actualScopeDigest':None,'actions':witnesses})
 unique_controls=[]
 def unique_set(values):
  return all(len({canonical([w[rowkey][k]for k in key])for w in values})==len(values)for index,rowkey in [(221,'receiptRow'),(641,'snapshotRow'),(847,'executionBindingRow')]for key in [tables[index]['primary_key']]+tables[index]['unique'])
 assert unique_set(list(witnesses.values()))
 unique_controls.append({'name':'both action teaching rows satisfy every actual PK/UNIQUE pairwise','passed':True})
 for action in witnesses:
  assert not unique_set([witnesses[action],deepcopy(witnesses[action])])
  unique_controls.append({'name':action+' duplicate teaching rows rejected by PK/UNIQUE','passed':True})
 artifact('physical-unique-set-controls.json',{'scope':'finite RAM set only, not persisted uniqueness/concurrency or absence proof','checks':unique_controls,'passed':len(unique_controls)})
 artifact('physical-positive-checks.json',{'scope':'all exact columns, 221 two / 641 eight / 847 four CHECK finite interpretations, actual key structure and teaching tuple equality only','actions':positive,'externalParentExistenceProven':False,'databaseConstraintEngineExecuted':False})
 artifact('physical-negative-witnesses.json',{'scope':'teaching finite rejection witnesses only, no actual rows','count':len(negatives),'cases':negatives})
 artifact('canonical-finite-controls.json',{'scope':'finite serializer byte controls; 468 detailed rules applied, 306 concrete escape interpretation chosen but full character-domain compatibility NOT proven; not issuer/writer adoption','checks':codec_controls,'passed':len(codec_controls)})
 artifact('physical-sources-and-tables.json',{'sourcePins':source_pins,'tables':{str(k):{'modelPointer':'/tables/'+str(k),'definition':v}for k,v in tables.items()},'allCheckExpressionsExplicitlyInterpreted':True,'externalFKExistenceUnproven':True,'sourceComplete':False})
 for p,h in source_pins.items():assert sha((ROOT/p).read_bytes())==h,('read source drift',p)
 print(json.dumps({'positiveActions':2,'checksPerPositive':{a:r['checkCount']for a,r in positive.items()},'negativeCases':len(negatives),'canonicalControls':len(codec_controls),'old21Pins':len(old_pins),'formatPins':len(format_pins),'sourceCount':len(source_pins),'physicalWriterOrIssuerQualified':False},ensure_ascii=False))
if __name__=='__main__':main()

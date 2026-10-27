"""Offline Schema + hypothetical guard predicates only; not a product admission API."""
import copy,functools,hashlib,json,re,subprocess
from pathlib import Path
from datetime import date
from jsonschema import Draft202012Validator,FormatChecker,ValidationError,validators
P=Path(__file__).parent;R=next(x for x in P.parents if(x/'HANDOFF.md').is_file());read=lambda n:json.loads((P/n).read_bytes())
schema=read('CurrentAdmissionObservation.local.1.schema.json');request=read('readCurrentAdmission.local.request.schema.json');Draft202012Validator.check_schema(schema);Draft202012Validator.check_schema(request)
@functools.lru_cache(None)
def ecma(p,x):
 r=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--input-type=module','-e','let t="";for await(const c of process.stdin)t+=c;const [p,x]=JSON.parse(t);process.stdout.write(String(new RegExp(p,"u").test(x)));'],input=json.dumps([p,x]),capture_output=True,text=True,check=True).stdout;assert r in ['true','false'];return r=='true'
def pattern(v,p,x,s):
 if isinstance(x,str)and not ecma(p,x):yield ValidationError('ECMA pattern false')
V=validators.extend(Draft202012Validator,{'pattern':pattern})
# Expand only local refs into an ephemeral TEST copy, stripping meta only there
# to prevent standard-validator evolve from dropping the Node pattern override.
def expand(x):
 if isinstance(x,list):return[expand(v)for v in x]
 if not isinstance(x,dict):return x
 if '$ref'in x:
  assert set(x)=={'$ref'}and x['$ref'].startswith('#/');node=schema
  for key in x['$ref'][2:].split('/'):node=node[key.replace('~1','/').replace('~0','~')]
  return expand(node)
 return{k:expand(v)for k,v in x.items()if k not in ['$schema','$id']}
def valid(s,x):return V(expand(s),format_checker=FormatChecker()).is_valid(x)
groups={}
def ck(group,name,value):
 assert value,(group,name);groups.setdefault(group,[]).append({'name':name,'passed':True})
source=read('139源实际指纹与管理漂移.json');before={p['path']:p['currentSHA256']for p in source['currentPins']}
for pin in source['currentPins']:ck('sources','current actual SHA '+pin['path'],hashlib.sha256((R/pin['path']).read_bytes()).hexdigest()==pin['currentSHA256'])
ck('sources','138 technical unchanged; management drift honest',sum(p['classification']=='technical-source'and p['sameAsRootAudit']for p in source['currentPins'])==138 and source['all139HistoricallySame']is False)
entries=read('准确六身份与原角色.json')['entries'];ck('identities','six exact entry samples not public grants',[e['selectionIndex']for e in entries]==[99,100,101,113,114,509]and all(e['identity']['runtimePermissionIssued']is False for e in entries))
model=read('36原表与837补充节点.json');byname={x['table']['name']:x for x in model['original36']+model['supplementary']}
def col(table,name):return next(c for c in byname[table]['table']['columns']if c['name']==name)
ck('identities','UUID222 vs varchar492 never same-typed join',col('terminal_instance','client_instance_id')['type']=='uuid'and col('terminal_identity','client_instance_id')['type']=='varchar(128)')
ck('identities','account employee nullable and identity_subject distinct role',col('user_account','employee_id')['nullable']is True and col('user_account','identity_subject')['type']=='varchar(200)')
ck('identities','837 and841 control/epoch/current event exact',all(col(n,k)for n,k in [('employment_assignment_control','constraints_epoch'),('employment_assignment_effective_segment','constraints_epoch'),('employment_assignment_effective_segment','control_id'),('employment_assignment_effective_segment','current_event_id')]))
objects=[];refs=[]
def count(x):
 if isinstance(x,dict):
  if x.get('type')=='object':objects.append(x)
  if '$ref'in x:refs.append(x['$ref'])
  for v in x.values():count(v)
 elif isinstance(x,list):
  for v in x:count(v)
count(schema);ck('schema','exact21 closed objects and26 resolving refs',len(objects)==21 and len(refs)==26 and all(x.get('additionalProperties')is False for x in objects))
u=lambda n:'11111111-1111-4111-8111-'+format(n,'012x');h='a'*64;time='2026-10-27T00:00:00.123456Z'
# Pure Schema test literals only, no private owner/account/session/terminal exists.
sref={'kind':'prototype_design_decision','path':None,'pointer':None,'sha256':None,'recordId':None,'version':None,'meaning':'schema test literal only; no issued source'}
axis={'mode':'incomplete','values':[],'sourceRefs':[]};right={'status':'unknown','purposeCode':'test-local-quality-purpose','fieldPaths':[],'basisRefs':[],'validUntil':None,'notBearerToken':True}
e=entries[0];observation={'schemaVersion':'prototype.current-admission-observation.local.1','candidateOnly':True,'publicUnit':None,'publicAV':None,'sourceOwner':'schema-test-only','observationId':u(1),'observationSequence':'1','previousObservationId':None,'session':{'sessionId':None,'state':'unknown','accountId':None,'issuerObservation':None,'expiresAt':None,'persisted161SessionRowClaimed':False},'terminal':{'presentationKind':'unknown','presentationKindGrantsPermission':False,'clientInstanceKey':None,'terminalInstance':None,'terminalIdentity':None,'identityCorrespondence':{'state':'unknown','sourceRefs':[]},'boundAccountId':None,'capabilityLease':None,'leaseValidUntil':None,'compatibility':'unknown','allowedNativeCapabilities':[],'exactEntryEligibility':{'state':'unknown','basisRefs':[]},'sourceRefs':[]},'principal':{'accountId':None,'identitySubject':None,'accountStatus':'unknown','employeeId':None,'naturalPerson':{'state':'unknown','personKey':None,'relationSources':[]},'roleViewIds':[],'roleViewGrantsPermission':False,'roleAssignmentRefs':[],'sourceRefs':[]},'entry':{'unit':e['identity']['unitKey'],'av':e['identity']['actionVariantKey'],'command':e['identity']['commandCode'],'callerMode':e['callerMode'],'logicalSchemaUri':e['fiveRolePins']['logicalRequest']['uri'],'logicalSchemaDigest':h,'runtimeContractRevisionId':None,'designCandidateSelected':True,'runtimePermissionIssued':False},'scope':{'tenantId':None,'legalEntities':copy.deepcopy(axis),'sites':copy.deepcopy(axis),'subjects':[],'resourceKind':'quality-nonconformance','purposeCode':'test-local-quality-purpose','fields':[],'scopeRevisionRefs':[],'scopeDigest':None},'authorization':{'result':'incomplete','authorityVector':None,'controls':[],'completeSetEvidence':[],'matchedPathRefs':[],'denyCodes':[],'sourceRefs':[],'formalEffect':'none'},'currentRead':copy.deepcopy(right),'currentWrite':copy.deepcopy(right),'times':{'observedAt':time,'evaluatedAt':time,'dataAsOf':None,'knowledgeCutAt':None,'earliestExpiry':None},'missingReasons':['all_actual_sources_unproven'],'formalExecutionAuthorized':False,'callerSuppliedObservationAccepted':False,'prototypeDecisionRefs':[]}
ck('schema','unknown test fixture structurally valid but no permission',valid(schema,observation)and observation['formalExecutionAuthorized']is False)
for name,edit in [('public Unit forbidden',lambda x:x.update(publicUnit='arbitrary')),('formal execute forbidden',lambda x:x.update(formalExecutionAuthorized=True)),('caller snapshot forbidden',lambda x:x.update(callerSuppliedObservationAccepted=True)),('role view not grant',lambda x:x['principal'].update(roleViewGrantsPermission=True)),('terminal kind not grant',lambda x:x['terminal'].update(presentationKindGrantsPermission=True)),('ai/login table claim forbidden',lambda x:x['session'].update(persisted161SessionRowClaimed=True)),('unknown raw column forbidden',lambda x:x['session'].update(ai_session_id=u(2))),('write allow missing basis',lambda x:x['currentWrite'].update(status='allowed_in_local_prototype'))]:
 x=copy.deepcopy(observation);edit(x);ck('schema',name,not valid(schema,x))
req={'sessionHandle':'opaque-test-only','entryRef':{k:observation['entry'][k]for k in ['unit','av','command','callerMode']},'scopeRef':'opaque-scope-test-only','purpose':'test-local-quality-purpose','fieldSet':['/payload/lines']}
ck('request','private request positive shape',valid(request,req))
for key,value in [('actorId',u(5)),('tenantId',u(6)),('complete',True),('allow',True),('roleName','admin'),('terminalKind','professional_desktop'),('observation',observation)]:
 x=copy.deepcopy(req);x[key]=value;ck('request','caller cannot add '+key,not valid(request,x))
x=copy.deepcopy(req);x['entryRef']['av']=entries[-1]['identity']['actionVariantKey'];ck('request','cannot mix identity tuple across exact entries',not valid(request,x))
# Exact microsecond reference predicates, without float or Date.parse.
def micros(s):
 m=re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.([0-9]{1,6}))?(Z|([+-])(\d{2}):(\d{2}))',s)
 if not m:raise ValueError('finite microsecond profile')
 y,mo,d,hh,mi,ss=map(int,m.group(1,2,3,4,5,6));days=date(y,mo,d).toordinal();assert hh<24 and mi<60 and ss<60
 offset=0 if m[8]=='Z'else (int(m[10])*60+int(m[11]))*(1 if m[9]=='+'else -1)
 assert abs(offset)<=959 and int(m[11] or 0)<60
 return ((days*24+hh)*60+mi)*60*1000000+ss*1000000+int((m[7]or'').ljust(6,'0'))-offset*60*1000000
ck('microseconds','one microsecond preserved',micros('2026-10-27T00:00:00.123457Z')-micros(time)==1)
ck('microseconds','offset equivalent instant',micros('2026-10-27T08:00:00.123456+08:00')==micros(time))
for bad in ['2026-10-27T00:00:00.1234567Z','2026-02-30T00:00:00Z','2026-10-27T24:00:00Z','2026-10-27T00:00:00','2026-10-27T00:00:00+08:60']:
 try:micros(bad)
 except(ValueError,AssertionError):ck('microseconds','reject invalid/outside finite precision '+bad,True)
 else:raise AssertionError(bad)
# Hypothetical proof truth table only. Its booleans are NOT a real source API.
SETS=['memberships','policies','denies','delegations','emergency_grants','object_acls','organization']
base={'origin':'private-owner-test-model','ownerRegistered':True,'prototypeDecisionAdopted':True,'sessionAuthenticated':True,'accountActive':True,'employeeLinked':True,'terminalMappingProven':True,'terminalVerified':True,'exactEntry':True,'registryBound':True,'issuerQualified':True,'samePrivateEpoch':True,'scopeComplete':True,'purposeMatches':True,'fieldsComplete':True,'contentACLCurrent':True,'oneWholeWritePath':True,'readDeny':False,'writeDeny':False,'compatibility':'full','leaseBound':True,'actualFieldReadAllowed':True,'start':'2026-10-27T00:00:00.123450Z','end':'2026-10-27T00:00:00.123457Z','now':time,'sets':[{'code':c,'complete':True,'totalCount':0,'actualUniqueCount':0,'finalPage':True,'sameReadView':True,'emptyQueryCompletionProven':True}for c in SETS]}
def hypothetical_gate(x):
 # Not callable by product: source booleans stand for proof obligations only.
 result={'formalExecutionAuthorized':False,'actualGrantIssued':False,'localReadModel':False,'localWriteModel':False,'status':'incomplete'}
 required=['ownerRegistered','prototypeDecisionAdopted','sessionAuthenticated','accountActive','employeeLinked','terminalMappingProven','terminalVerified','exactEntry','registryBound','issuerQualified','samePrivateEpoch','scopeComplete','purposeMatches','fieldsComplete','contentACLCurrent']
 if x.get('origin')!='private-owner-test-model'or not all(x.get(k)for k in required):return result
 sets=x['sets']
 if len(sets)!=7 or len({s['code']for s in sets})!=7 or {s['code']for s in sets}!=set(SETS):return result
 if not all(s['complete']and s['totalCount']is not None and s['totalCount']==s['actualUniqueCount']and s['finalPage']and s['sameReadView']and(s['totalCount']!=0 or s['emptyQueryCompletionProven'])for s in sets):return result
 if x.get('start')is None or x.get('end')is None:return result
 try:inWindow=micros(x['start'])<=micros(x['now'])<micros(x['end'])
 except(ValueError,AssertionError):return result
 if not inWindow:return {**result,'status':'denied'}
 result.update(status='model-precheck-only',localReadModel=x['actualFieldReadAllowed']and not x['readDeny'],localWriteModel=x['compatibility']=='full'and x['leaseBound']and x['oneWholeWritePath']and not x['writeDeny'])
 return result
ck('consumer-design','hypothetical proof model never formal grant',hypothetical_gate(base)=={'formalExecutionAuthorized':False,'actualGrantIssued':False,'localReadModel':True,'localWriteModel':True,'status':'model-precheck-only'})
for field in ['ownerRegistered','prototypeDecisionAdopted','sessionAuthenticated','accountActive','employeeLinked','terminalMappingProven','terminalVerified','exactEntry','registryBound','issuerQualified','samePrivateEpoch','scopeComplete','purposeMatches','fieldsComplete','contentACLCurrent']:
 x=copy.deepcopy(base);x[field]=False;r=hypothetical_gate(x);ck('consumer-design','unproven '+field+' no precheck',not r['localReadModel']and not r['localWriteModel'])
x=copy.deepcopy(base);x['origin']='caller-complete-allow';ck('consumer-design','caller complete true snapshot never grants',not hypothetical_gate(x)['localWriteModel'])
x=copy.deepcopy(base);x['writeDeny']=True;ck('consumer-design','full lease but role deny blocks new write',not hypothetical_gate(x)['localWriteModel'])
x=copy.deepcopy(base);x['compatibility']='read_only';ck('consumer-design','read_only loses write retains independent current read',hypothetical_gate(x)['localReadModel']and not hypothetical_gate(x)['localWriteModel'])
x=copy.deepcopy(base);x['oneWholeWritePath']=False;ck('consumer-design','no stitching role fragments',not hypothetical_gate(x)['localWriteModel'])
x=copy.deepcopy(base);x['readDeny']=True;ck('consumer-design','withdraw read hides history and pending content',not hypothetical_gate(x)['localReadModel'])
for label,edit in [('missing denies',lambda x:x['sets'].pop(2)),('duplicate setCode',lambda x:x['sets'][1].update(code='memberships')),('totalCount unknown',lambda x:x['sets'][2].update(totalCount=None)),('count mismatch',lambda x:x['sets'][2].update(totalCount=1)),('pagination unfinished',lambda x:x['sets'][2].update(finalPage=False)),('wrong readView',lambda x:x['sets'][2].update(sameReadView=False)),('empty without complete query',lambda x:x['sets'][2].update(emptyQueryCompletionProven=False))]:
 x=copy.deepcopy(base);edit(x);ck('seven-sets',label,not hypothetical_gate(x)['localWriteModel'])
for now,allowed in [('2026-10-27T00:00:00.123456Z',True),('2026-10-27T00:00:00.123457Z',False),('2026-10-27T00:00:00.123458Z',False)]:
 x=copy.deepcopy(base);x['now']=now;ck('microseconds','half-open boundary '+now,hypothetical_gate(x)['localWriteModel']is allowed)
x=copy.deepcopy(base);x['end']=None;ck('microseconds','unknown expiry is not infinity',not hypothetical_gate(x)['localWriteModel'])
def independent_people(a,b):
 if a.get('employee')is not None and a.get('employee')==b.get('employee'):return False
 if not a.get('verifiedPersonKey')or not b.get('verifiedPersonKey'):return None
 return a['verifiedPersonKey']!=b['verifiedPersonKey']
ck('natural-person','two accounts same employee are same person',independent_people({'account':'A','employee':'E'},{'account':'B','employee':'E'})is False)
ck('natural-person','different employee no alias source is unknown',independent_people({'employee':'E1'},{'employee':'E2'})is None)
ck('natural-person','different employee same verified person still same',independent_people({'employee':'E1','verifiedPersonKey':'P'},{'employee':'E2','verifiedPersonKey':'P'})is False)
ck('natural-person','independent proof only under actual person relation',independent_people({'employee':'E1','verifiedPersonKey':'P1'},{'employee':'E2','verifiedPersonKey':'P2'})is True)
# Explicitly show minimal Shape is not the seven-set semantics or grant.
x=copy.deepcopy(observation);x['authorization'].update(result='local_precheck_allow',authorityVector={'id':u(2),'schemaRevisionId':u(3),'sha256':h},controls=[{'controlId':u(4),'generation':'1','state':'active'}],matchedPathRefs=['test-path'],completeSetEvidence=[{'setCode':'memberships','state':'complete','sourceRefs':[sref]}for _ in range(7)])
ck('schema-vs-semantics','7 duplicate sets can be shape-valid but consumer must reject',valid(schema,x))
y=copy.deepcopy(base);y['sets']=[copy.deepcopy(y['sets'][0])for _ in range(7)];ck('schema-vs-semantics','duplicate semantic consumer reject retained',not hypothetical_gate(y)['localWriteModel'])
report={'scope':'offline Schema and hypothetical design proof obligations; no actual session/identity/owner/collector/actor or product API imported/created','counts':{k:len(v)for k,v in groups.items()},'groups':groups,'formalExecutionAuthorized':False,'publicUnit':None,'publicAV':None,'actualObservationCreated':False,'actualGrantIssued':False,'source139CurrentStable':all(hashlib.sha256((R/path).read_bytes()).hexdigest()==v for path,v in before.items())}
assert report['source139CurrentStable'];(P/'分组Schema与负控设计见证.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report['counts'],ensure_ascii=False))

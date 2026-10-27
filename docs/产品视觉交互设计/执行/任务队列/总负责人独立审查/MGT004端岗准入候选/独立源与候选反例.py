from pathlib import Path
import json,hashlib,copy,re
from datetime import date
from jsonschema import Draft202012Validator,FormatChecker
r=Path.cwd();c=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-004-端岗当前准入候选';o=Path(__file__).resolve().parent;pins=json.loads((o/'审前候选与139源截点.json').read_text());checks=[];records=[]
def load(p):return json.loads(p.read_text())
def ptr(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
def test(n,f):
 try:assert f();checks.append(dict(name=n,status='pass'))
 except Exception as e:checks.append(dict(name=n,status='fail',error=str(e)))
for x in pins['candidateFiles']:test('candidate pin '+x['file'],lambda x=x:hashlib.sha256((c/x['file']).read_bytes()).hexdigest()==x['sha256'])
for x in pins['sources139']:test('current139 source '+x['path'],lambda x=x:hashlib.sha256((r/x['path']).read_bytes()).hexdigest()==x['sha256'])
test('138 technical historically same; memory only management drift',lambda:sum(x['classification']=='technical-source' and x['sameHistorical'] for x in pins['sources139'])==138 and [x['path'] for x in pins['sources139'] if not x['sameHistorical']]==['docs/project-memory/10-当前设计状态.json'])
mem=load(r/'docs/project-memory/10-当前设计状态.json');sel=load(r/mem[mem['current_candidate_submission_selection_key']]['path']);model=load(r/mem['working_model']['path']);body=load(c/'36原表与837补充节点.json')
for x in body['original36']+body['supplementary']:test('exact actual table '+x['pointer']+' '+x['table']['name'],lambda x=x:ptr(model,x['pointer'])==x['table'])
test('37 material nodes plus one explicitly excluded ai_session',lambda:len(body['original36'])==36 and body['supplementary'][0]['pointer']=='/tables/837' and body['supplementary'][1]['pointer']=='/tables/206' and 'excluded' in body['supplementary'][1]['classification'])
cols=lambda i:{x['name']:x for x in model['tables'][i]['columns']}
test('222 UUID and492 opaque128 distinct, no direct FK bridge',lambda:cols(222)['client_instance_id']['type']=='uuid' and cols(492)['client_instance_id']['type']=='varchar(128)' and not any(x['target'] in ['terminal_instance','terminal_identity'] for i in [222,492] for x in model['tables'][i]['foreign_keys']))
test('837 and841 current control/epoch required physical fields',lambda:all(k in cols(i) for i,ks in [(837,['employee_id','version','constraints_epoch','current_event_id']),(841,['control_id','control_version','constraints_epoch','current_event_id','assignment_id','scope_id','legal_entity_id','effective_from_at','effective_to_at'])] for k in ks))
entries=load(c/'准确六身份与原角色.json')['entries'];test('six exact selected indices',lambda:[x['selectionIndex'] for x in entries]==[99,100,101,113,114,509])
for e in entries:
 test('selected full identity '+str(e['selectionIndex']),lambda e=e:sel['entries'][e['selectionIndex']]==e['identity'])
 p=e['detailPin'];detail=ptr(load(r/p['path']),p['pointer']);test('exact detailed tuple '+str(e['selectionIndex']),lambda detail=detail,e=e:detail['unitKey']==e['identity']['unitKey'] and detail['actionVariantKey']==e['identity']['actionVariantKey'] and detail['commandCode']==e['identity']['commandCode'] and detail['callerMode']==e['callerMode'])
 for k,p in e['fiveRolePins'].items():
  for label,v in [('wire',p),('sourceRole',p.get('sourceRole'))]:
   if v:test('actual role node '+str(e['selectionIndex'])+'/'+k+'/'+label,lambda v=v:hashlib.sha256((r/v['path']).read_bytes()).hexdigest()==v['sha256'] and ptr(load(r/v['path']),v['pointer'])['$id']==v['uri'])
 for k in ['nativeInputPin','businessContentPin']:
  p=e[k];test('native/business actual pointer '+str(e['selectionIndex'])+'/'+k,lambda p=p:hashlib.sha256((r/p['path']).read_bytes()).hexdigest()==p['sha256'] and isinstance(ptr(load(r/p['path']),p['pointer']),dict))
 test('no registry/file hash substitution '+str(e['selectionIndex']),lambda e=e:e['registeredCommandRevisionId'] is None and e['registeredLogicalSchemaDigest'] is None and e['identity']['runtimePermissionIssued'] is False)
schema=load(c/'CurrentAdmissionObservation.local.1.schema.json');req=load(c/'readCurrentAdmission.local.request.schema.json');Draft202012Validator.check_schema(schema);Draft202012Validator.check_schema(req);validator=Draft202012Validator(schema,format_checker=FormatChecker());rv=Draft202012Validator(req,format_checker=FormatChecker())
objs=[];refs=[]
def walk(x):
 if isinstance(x,dict):
  if x.get('type')=='object':objs.append(x)
  if '$ref'in x:refs.append(x['$ref']);ptr(schema,x['$ref'][1:])
  for v in x.values():walk(v)
 elif isinstance(x,list):
  for v in x:walk(v)
walk(schema);test('21 closed objects26 existing local refs',lambda:len(objs)==21 and len(refs)==26 and all(x.get('additionalProperties') is False for x in objs))
test('copied root candidate exact bytes',lambda:(c/'CurrentAdmissionObservation.local.1.schema.json').read_bytes()==(r/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1端岗准入/最小current-observation候选.schema.json').read_bytes())
tuples=[{k:b['properties'][k]['const'] for k in ['unit','av','command','callerMode']} for b in req['properties']['entryRef']['oneOf']]
request=lambda t:dict(sessionHandle='syntax-only-opaque-handle',entryRef=t,scopeRef='syntax-only-scope',purpose='test-unknown-not-authority',fieldSet=['/payload'])
for i,t in enumerate(tuples):test('request exact tuple '+str(i),lambda t=t:rv.is_valid(request(t)))
for i,t in enumerate(tuples):
 for j,a in enumerate(tuples):
  if i==j:continue
  x=copy.deepcopy(t);x['av']=a['av'];test('cross tuple AV reject '+str(i)+'/'+str(j),lambda x=x:not rv.is_valid(request(x)))
for k,v in [('actorId','caller'),('tenantId','caller'),('role','admin'),('terminalKind','web'),('complete',True),('allow',True),('observation',{}),('actualGrantIssued',True)]:
 x=request(tuples[0]);x[k]=v;test('caller override reject '+k,lambda x=x:not rv.is_valid(x))
# Ephemeral syntax literals only. No account/session/issuer/observer is registered.
u='00000000-0000-4000-8000-000000000001'
def gen(s):
 if '$ref'in s:return gen(ptr(schema,s['$ref'][1:]))
 if 'const'in s:return s['const']
 if 'enum'in s:return s['enum'][0]
 if 'oneOf'in s:return gen(s['oneOf'][0])
 t=s.get('type')
 if t=='object':return{k:gen(s['properties'][k]) for k in s.get('required',[])}
 if t=='array':return[gen(s.get('items',{})) for _ in range(s.get('minItems',0))]
 if t=='null':return None
 if t=='boolean':return False
 if t=='string':
  if s.get('format')=='uuid':return u
  if s.get('format')=='date-time':return '2026-10-28T00:00:00.000001Z'
  if 'pattern'in s:return 'a'*64 if '64'in s['pattern'] else '1'
  return 'syntax-only'
 return None
x=gen(schema);x['authorization']['result']='incomplete';x['currentRead']['status']=x['currentWrite']['status']='unknown';x['terminal']['exactEntryEligibility']['state']='unknown';x['terminal']['presentationKind']='unknown';x['entry'].update(tuples[0]);test('ephemeral unknown structure is shape only no grant',lambda:validator.is_valid(x) and x['formalExecutionAuthorized'] is False)
for edit,n in [(lambda a:a.update(formalExecutionAuthorized=True),'formal grant'),(lambda a:a.update(callerSuppliedObservationAccepted=True),'caller observation'),(lambda a:a['principal'].update(roleViewGrantsPermission=True),'role grant'),(lambda a:a['terminal'].update(presentationKindGrantsPermission=True),'terminal presentation grant'),(lambda a:a.update(actualGrantIssued=True),'new grant field')]:
 z=copy.deepcopy(x);edit(z);test('observation rejects '+n,lambda z=z:not validator.is_valid(z))
ref={'kind':'prototype_design_decision','path':None,'pointer':None,'sha256':None,'recordId':None,'version':None,'meaning':'syntax only not real source'}
a=copy.deepcopy(x);a['authorization'].update(result='local_precheck_allow',authorityVector=dict(id=u,schemaRevisionId=u,sha256='a'*64),controls=[dict(controlId=u,generation='1',state='syntax')],matchedPathRefs=['syntax-only'],completeSetEvidence=[dict(setCode='memberships',state='complete',sourceRefs=[]) for _ in range(7)])
test('seven repeated memberships shape counterexample still passes but no formal effect',lambda:validator.is_valid(a) and a['authorization']['formalEffect']=='none' and a['formalExecutionAuthorized'] is False)
records.append(dict(case='seven duplicate memberships',acceptedBySchema=validator.is_valid(a),sevenDistinctSetsProven=False,actualGrantIssued=False,meaning='known consumer obligation, not IAM execution',schemaOnlyInput=a))
b=copy.deepcopy(a);b['authorization']['completeSetEvidence'][0]['state']='incomplete';test('allow plus known incomplete set rejected',lambda:not validator.is_valid(b))
# Independent exact arithmetic checks of stated contract; no implementation consumer exists.
def micros(s):
 m=re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.([0-9]{1,6}))?(Z|([+-])(\d{2}):(\d{2}))',s)
 if not m:raise ValueError('outside finite profile')
 y,mo,dd,hh,mm,ss=map(int,m.group(1,2,3,4,5,6));d=date(y,mo,dd);assert hh<24 and mm<60 and ss<60
 offset=0 if m[8]=='Z' else (int(m[10])*60+int(m[11]))*(1 if m[9]=='+' else -1);assert abs(offset)<=959 and int(m[11]or 0)<60
 return (((d.toordinal()*24+hh)*60+mm)*60+ss)*1000000+int((m[7]or'').ljust(6,'0'))-offset*60000000
start=micros('2026-10-28T00:00:00.000001Z');end=micros('2026-10-28T00:00:00.000003Z');test('one microsecond before end allowed by stated half-open rule',lambda:start<=end-1<end);test('exact end denied by stated half-open rule',lambda:not(start<=end<end));test('offset equal exact instant',lambda:micros('2026-10-28T08:00:00.000001+08:00')==start)
for v in ['2026-02-30T00:00:00Z','2026-10-28T24:00:00Z','2026-10-28T00:00:00.0000001Z']:
 try:micros(v);reject=False
 except (ValueError,AssertionError):reject=True
 test('invalid finite time reject '+v,lambda reject=reject:reject)
post=[]
for p in pins['sources139']:
 s=hashlib.sha256((r/p['path']).read_bytes()).hexdigest();post.append(dict(path=p['path'],sha256=s,stable=s==p['sha256']))
for p in pins['candidateFiles']:test('candidate end stable '+p['file'],lambda p=p:hashlib.sha256((c/p['file']).read_bytes()).hexdigest()==p['sha256'])
result=dict(scope='independent static source/physical node/request/schema and contract counterexamples only; no live source imports, actual IAM owner/session/issuer/current consumer',summary=dict(total=len(checks),passed=sum(c['status']=='pass'for c in checks),failed=sum(c['status']=='fail'for c in checks)),checks=checks,counterexamples=records,sourceAfter=post,all139CurrentStable=all(x['stable']for x in post),actualGrantIssued=False)
(o/'独立源与约束首跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(summary=result['summary'],failures=[x for x in checks if x['status']=='fail'],sourcesStable=result['all139CurrentStable'],actualGrantIssued=False),ensure_ascii=False))

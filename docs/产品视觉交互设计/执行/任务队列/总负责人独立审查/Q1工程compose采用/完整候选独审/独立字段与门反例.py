from pathlib import Path
import json,re,copy,hashlib
r=Path.cwd();c=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001/完整候选';o=Path(__file__).resolve().parent;checks=[]
def load(n):return json.loads((c/n).read_text())
def pointer(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
def test(n,f):
 try: assert f();checks.append(dict(name=n,status='pass'))
 except Exception as e:checks.append(dict(name=n,status='fail',error=str(e)))
# Finite interpreter only these actual fragments; no format execution or full standard-engine claim.
def valid(s,x):
 if s is False:return False
 if s is True:return True
 if 'const'in s and x!=s['const']:return False
 if 'enum'in s and x not in s['enum']:return False
 ts={'object':lambda: isinstance(x,dict),'array':lambda:isinstance(x,list),'string':lambda:isinstance(x,str),'integer':lambda:isinstance(x,int) and not isinstance(x,bool),'boolean':lambda:isinstance(x,bool),'null':lambda:x is None}
 if 'type'in s and not any(ts[t]() for t in ([s['type']] if isinstance(s['type'],str) else s['type'])):return False
 if 'allOf'in s and not all(valid(a,x) for a in s['allOf']):return False
 if 'anyOf'in s and not any(valid(a,x) for a in s['anyOf']):return False
 if 'oneOf'in s and sum(valid(a,x) for a in s['oneOf'])!=1:return False
 if 'not'in s and valid(s['not'],x):return False
 if 'if'in s and not valid(s.get('then',{}) if valid(s['if'],x) else s.get('else',{}),x):return False
 if isinstance(x,dict):
  if any(k not in x for k in s.get('required',[])):return False
  p=s.get('properties',{})
  for k,v in x.items():
   if k in p and not valid(p[k],v):return False
   if k not in p and s.get('additionalProperties') is False:return False
 if isinstance(x,list):
  if len(x)<s.get('minItems',0) or len(x)>s.get('maxItems',10**9):return False
  if 'items'in s and not all(valid(s['items'],v) for v in x):return False
  if 'contains'in s:
   n=sum(valid(s['contains'],v) for v in x)
   if n<s.get('minContains',1) or n>s.get('maxContains',10**9):return False
 if isinstance(x,str):
  if len(x)<s.get('minLength',0) or len(x)>s.get('maxLength',10**9):return False
  if 'pattern'in s and not re.search(s['pattern'],x):return False
 return True
B=load('B.schema.json');p=B['properties']['business']['properties']['payload']['properties'];cas=p['spec']['properties']['expectedVersion'];specTable=json.loads((o/'首红-product_spec原节点与SHA.json').read_text())['original']
# Fixed synthetic field-only frame: not persisted, not a whole SQL row or success instance.
frame={'product_spec':{'row_version':'9007199254740993'},'B.spec':{'expectedVersion':'9007199254740993'}}
test('precise B spec CAS accepts >JS safe integer as string',lambda:valid(cas,frame['B.spec']['expectedVersion']))
test('frame and B observation agree without numeric coercion',lambda:frame['product_spec']['row_version']==frame['B.spec']['expectedVersion'])
test('changed B observation rejected by exact current-frame comparison',lambda:frame['product_spec']['row_version']!='9007199254740994')
assignment=load('出生逐列赋值接口.json')['tables']['engineering_bundle_revision']['fieldAssignments']['observed_spec_version']
def badField():
 assert 'product_spec.version' in assignment
 actual=frame['product_spec'].get('version');assert actual==frame['B.spec']['expectedVersion'], 'B expected=current row_version='+frame['B.spec']['expectedVersion']+' but assigned product_spec.version='+str(actual)
 return True
test('original mapping must resolve same exact current B observation',badField)
old=load('旧版五角色与native原件.json')
for k,v in old.items():test('old exact embedded node '+k,lambda v=v:pointer(json.loads((r/v['pin']['path']).read_text()),v['pin']['pointer'])==v['schema'])
source=load('source.schema.json');frozen=load('冻结原源.json');fp=next(p for p in frozen['pins'] if p.endswith('engineering.bundle-content.formula.schema.json'));formula=json.loads((r/fp).read_text())
for i,role in enumerate(['spec','route','bom','quality']):test('exact original formula decodedBody '+role,lambda i=i:source['properties']['members']['items']['oneOf'][i]['properties']['decodedBody']==formula['properties']['members']['items']['oneOf'][i]['properties']['bodyPayload'])
card={k:v for k,v in source['properties']['members'].items() if k!='items'}
roles=[{'role':x} for x in ['spec','route','bom','quality']]
test('four distinct role cardinality positive fragment',lambda:valid(card,roles))
test('duplicate bom replaces quality rejected by exact contains counts',lambda:not valid(card,[{'role':x} for x in ['spec','route','bom','bom']]))
test('missing one role rejected',lambda:not valid(card,roles[:3]))
g=load('guard.schema.json');x={'candidateSelectionKey':'Q1-COMPOSE-FORMULA.local.1','outcome':'eligible','checkedPredicates':{k:'passed' for k in g['properties']['checkedPredicates']['properties']},'sourceFrameDigest':'a'*64,'bindingManifestDigest':'b'*64,'issues':[],'reportCreated':False,'approvalCreated':False}
test('eligible shape all 15 statuses is only shape positive',lambda:valid(g,x))
for key in ['program_originals','same_parent_identity','current_spec_and_heads','scope_equal','codecs_verified','registered_bindings']:
 y=copy.deepcopy(x);y['checkedPredicates'][key]='incomplete';test('eligible rejects incomplete '+key,lambda y=y:not valid(g,y))
e=load('execution.schema.json');conditions={'allOf':e['allOf']};y={'source':{'sourceCompleteness':'incomplete','codecConformance':{'status':'verified'}},'guard':x}
test('execution source incomplete cannot carry eligible even shape-only',lambda:not valid(conditions,y));y=copy.deepcopy(y);y['source']={'sourceCompleteness':'complete','codecConformance':{'status':'unverified'}}
test('execution fake eligible with unverified codec rejected',lambda:not valid(conditions,y))
a={'allOf':source['allOf']};formulaMember={'role':'bom','decodedBody':{'lines':[{'quantityKind':'formula'}]}}
test('complete program BOM zero premises rejected by source condition',lambda:not valid(a,{'sourceCompleteness':'complete','members':[formulaMember],'programPremises':[]}))
test('nonempty premises shape not semantic verification',lambda:valid(a,{'sourceCompleteness':'complete','members':[formulaMember],'programPremises':[{}]}))
plan=load('checker-plan.schema.json');test('planned rejects report_created',lambda:not valid(plan['properties']['evidenceMode'],'report_created'))
R=load('native-R.schema.json')['properties']['result']['properties'];test('prepared output has null report and submission navigation',lambda:valid(R['state'],'prepared') and not valid(R['state'],'published') and valid(R['latestValidationReportId'],None) and not valid(R['latestValidationReportId'],'not-a-report'))
# Explicit semantic gap witness: loose original envelope can be fabricated; never classify as verified source.
orig=source['properties']['specOriginal'];fake={'table':'wrong_table','modelPointer':'/wrong','canonicalRowBytes':'not-json','rowDigest':'0'*64}
test('generic original row envelope alone accepts fake bytes: owner/decoder gate required',lambda:valid(orig,fake))
res=dict(scope='independent finite fragment probes and exact field/frame witness; no real IDs or writer executed',summary=dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks)),checks=checks,fieldFrame=frame,assignment=assignment,boundary='shape acceptance probes identify required independent consumers; not candidate business success, not general schema engine')
(o/'独立字段与门首跑.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(summary=res['summary'],failures=[x for x in checks if x['status']=='fail']),ensure_ascii=False,indent=2))

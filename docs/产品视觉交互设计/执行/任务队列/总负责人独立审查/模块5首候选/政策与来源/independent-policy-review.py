import json,hashlib,copy,re,datetime
from pathlib import Path
OUT=Path(__file__).resolve().parent;ROOT=OUT
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
SUB=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理';P=SUB/'政策与checker候选'
sha=lambda b:hashlib.sha256(b).hexdigest()
read=lambda n:json.loads((P/n).read_text())
manifest=json.loads((SUB/'第一轮稳定交审SHA与边界.json').read_text());before={r['path']:sha((ROOT/r['path']).read_bytes())for r in manifest['files']};results=[]
def test(name,fn):
 try:detail=fn();results.append({'name':name,'passed':True,'detail':detail})
 except Exception as e:results.append({'name':name,'passed':False,'error':str(e)})
def eq(a,b):
 if isinstance(a,bool) or isinstance(b,bool):return type(a)==type(b) and a==b
 if type(a)in[int,float] and type(b)in[int,float]:return a==b
 if type(a)!=type(b):return False
 if isinstance(a,list):return len(a)==len(b) and all(eq(x,y)for x,y in zip(a,b))
 if isinstance(a,dict):return set(a)==set(b) and all(eq(a[k],b[k])for k in a)
 return a==b
SUPPORTED={'$schema','$id','$comment','title','description','type','properties','required','additionalProperties','const','enum','minimum','maximum','minLength','maxLength','minItems','maxItems','items','pattern','format','anyOf'}
def compile_(s):
 assert set(s)<=SUPPORTED,set(s)-SUPPORTED
 for x in s.get('properties',{}).values():compile_(x)
 if 'items'in s:compile_(s['items'])
 for x in s.get('anyOf',[]):compile_(x)
def valid(s,x):
 if 'const'in s and not eq(x,s['const']):return False
 if 'enum'in s and not any(eq(x,v)for v in s['enum']):return False
 typ=s.get('type')
 if typ=='object':
  if type(x)!=dict or not set(s.get('required',[]))<=set(x):return False
  if s.get('additionalProperties')is False and not set(x)<=set(s.get('properties',{})):return False
  if any(not valid(s['properties'][k],v)for k,v in x.items()if k in s.get('properties',{})):return False
 if typ=='integer' and not(type(x)==int or type(x)==float and x.is_integer()):return False
 if typ=='boolean' and type(x)!=bool:return False
 if typ=='null' and x is not None:return False
 if typ=='string':
  if type(x)!=str or len(x)<s.get('minLength',0)or len(x)>s.get('maxLength',10**20):return False
  if 'pattern'in s and not re.search(s['pattern'],x):return False
  if s.get('format')=='uuid' and not re.fullmatch(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}',x):return False
  if s.get('format')=='date-time':
   try:datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
   except ValueError:return False
 if typ=='array':
  if type(x)!=list or len(x)<s.get('minItems',0)or len(x)>s.get('maxItems',10**20):return False
  if any(not valid(s['items'],v)for v in x)if 'items'in s else False:return False
 if type(x)in[int,float]:
  if x<s.get('minimum',-float('inf'))or x>s.get('maximum',float('inf')):return False
 if 'anyOf'in s and not any(valid(a,x)for a in s['anyOf']):return False
 return True
def assert_(v,message='assertion failed'):assert v,message
test('all sixteen actual bytes match root stable handoff',lambda:assert_(all(before[r['path']]==r['sha256']for r in manifest['files'])))
schemas={n:read(n+'.schema.json')for n in ['validation-policy','approval-workflow','checker-parameters','checker-capture','checker-comparison','checker-result']}
test('finite evaluator refuses unsupported actual schema keyword',lambda:[compile_(s)for s in schemas.values()])
for n in ['validation-policy','approval-workflow']:
 body=read(n+'.body.json');schema=schemas[n]
 test(n+' current actual body meets every supported declared keyword',lambda s=schema,b=body:assert_(valid(s,b)))
 def negatives(s=schema,b=body):
  count=0
  for k in s['required']:
   v=copy.deepcopy(b);del v[k];assert not valid(s,v);count+=1
  v=copy.deepcopy(b);v['extra']=1;assert not valid(s,v);count+=1
  for k,leaf in s['properties'].items():
   if 'const'in leaf:
    v=copy.deepcopy(b);v[k]=None;assert not valid(s,v);count+=1
    if type(leaf['const'])in[bool,int]:
     v=copy.deepcopy(b);v[k]=int(leaf['const'])if type(leaf['const'])==bool else True;assert not valid(s,v);count+=1
  return {'rejected':count}
 test(n+' independent missing/extra/const/type mutations',negatives)
 def ttl(s=schema,b=body,n=n):
  k='reportLifetimeSeconds'if n=='validation-policy'else'bindingLifetimeSeconds'
  for t in [1,900,3600]:v=copy.deepcopy(b);v[k]=t;assert valid(s,v)
  for t in [0,-1,3601,True,'900',900.5,None]:v=copy.deepcopy(b);v[k]=t;assert not valid(s,v)
  return {'legal':[1,900,3600],'reject':[0,-1,3601,True,'900',900.5,None]}
 test(n+' finite TTL boundaries and no boolean-as-number',ttl)
reg=read('候选登记与算法IO.json');defs=read('161准确治理与业务原表.json');db=json.loads((ROOT/defs['source']['path']).read_text());dbsha=sha((ROOT/defs['source']['path']).read_bytes())
test('58 complete source definitions equal original161 nodes',lambda:assert_(len(defs['tables'])==58 and all(db['tables'][int(t['pointer'].split('/')[-1])]==t['definition']for t in defs['tables']) and dbsha==defs['source']['sha256']))
def allmanifest():
 full=read('161全表来源注册manifest.json');assert len(full['tables'])==len(db['tables'])==911;assert len({r['name']for r in full['tables']})==911
 for r in full['tables']:
  t=db['tables'][int(r['pointer'].split('/')[-1])];assert r['name']==t['name'];assert r['columns']==[c['name']for c in t['columns']];assert r['definitionDigest']==sha(json.dumps(t,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode())
 assert set(full['capturePlanTableNames'])=={t['definition']['name']for t in defs['tables']}
test('911 registry each table/name/pointer/columns/digest and58 capture names exact',allmanifest)
test('algorithm input/output and parameter/comparison roles distinct, implementation null',lambda:assert_(reg['algorithm']=={'code':'LOCAL-PURCHASE-REQUEST-CHECK.1','implementationDigest':None,'inputSchemaRole':'capture','outputSchemaRole':'result','parameterSchemaRole':'parameters','comparisonSchemaRole':'comparison','implemented':False}))
test('local candidate owns no public UnitAV or formal effect and has correct issuance layer',lambda:assert_(reg['unit']is None and reg['av']is None and reg['formalExecutionAuthorized']is False and reg['issuanceBoundary']=='outside-selected-public-author-issuance'))
def schema_pins():
 for pin in [*reg['schemas'].values(),*reg['policyBodies']]:assert sha((ROOT/pin['path']).read_bytes())==pin['sha256']
test('declared policy/checker schema bytes point to actual current files',schema_pins)
def policy_model_differences():
 t=db['tables'][155];assert t['name']=='business_rule_binding';purpose=next(x for x in t['check_constraints']if'purpose_code'in x['expression'])['expression'];assert 'purchase'not in purpose
 t=db['tables'][153];date=next(x for x in t['check_constraints']if 'matching_date_basis IN' in x['expression'])['expression'];assert "'event_date'"in date and 'requested_on'not in date
 assert 'legal_entity_id'not in [c['name']for c in db['tables'][1]['columns']];assert not any(t['name']=='currency'for t in db['tables'])
 assert read('validation-policy.body.json')['matchingDateBasis']==read('approval-workflow.body.json')['matchingDateBasis']=='event_date'
 return {'purposeCHECK':purpose,'matchingDateCHECK':date,'siteLegalDirectColumn':False,'currencyNamedTable':False}
test('explicit purpose/date/site/currency model differences are real, not invented columns',policy_model_differences)
def generate(s):
 if 'const'in s:return copy.deepcopy(s['const'])
 if 'enum'in s:return s['enum'][0]
 if 'anyOf'in s:return generate(s['anyOf'][0])
 if s.get('type')=='object':return{k:generate(s['properties'][k])for k in s['required']}
 if s.get('type')=='array':return[generate(s['items'])for _ in range(s.get('minItems',0))]
 if s.get('format')=='uuid':return'11111111-1111-4111-8111-111111111111'
 if s.get('format')=='date-time':return'2026-10-27T00:00:00.000001Z'
 if s.get('pattern')=='^[0-9a-f]{64}$':return'0'*64
 if s.get('type')=='string':return'x'
 raise ValueError(s)
probes=[]
for role,arrayname in [('checker-capture','sourceSets'),('checker-comparison','sourceSetDigests'),('checker-result','checks')]:
 value=generate(schemas[role]);shape=valid(schemas[role],value);assert shape;probes.append({'role':role,'probe':'eight duplicate first check code, remaining seven checks absent','shapeAccepted':shape,'classification':'Semantic invariant is declared in registry; algorithm is absent. Not a successful real collector/checker result. Must be rejected before any real passed emission.'})
value=generate(schemas['checker-result']);value['outcome']='passed';value['checks'][0]['result']='incomplete';value['checks'][0]['completeness']='incomplete';assert valid(schemas['checker-result'],value);probes.append({'role':'checker-result','probe':'overall passed with incomplete check','shapeAccepted':True,'classification':'Output cross-field aggregation requires semantic checker/writer; documented pending, not a current real passed report.'})
value=generate(schemas['checker-capture']);memberSchema=schemas['checker-capture']['properties']['sourceSets']['items']['properties']['members']['items'];bad=generate(memberSchema);bad['versionMode']='mutable';bad['observedVersion']=None;bad['observedDigest']=None;assert valid(memberSchema,bad);probes.append({'role':'checker-capture member','probe':'mutable but null version/digest; contradicts503 CHECK if persisted directly','shapeAccepted':True,'classification':'The wrapper is not raw161 persisted row acceptance; exact decoding/semantic gate must reject before member/report writer.'})
after={r['path']:sha((ROOT/r['path']).read_bytes())for r in manifest['files']};test('all sixteen bytes stable throughout independent audit',lambda:assert_(before==after))
report={'scope':'First stable candidate policies/type wrappers/source registry only; no real collector, algorithm, IAM, reports/binding or purchase submission acceptance. Finite validator handles every actual keyword above, not generic JSONSchema meta-validator. Synthetic probe objects are shape witnesses only and contain no real source/report IDs.','manifestBefore':before,'manifestAfter':after,'results':results,'semanticShapeProbes':probes,'sourceModel':defs['source'],'counts':{'total':len(results),'passed':sum(x['passed']for x in results),'failed':sum(not x['passed']for x in results)}}
(OUT/'independent-first-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'counts':report['counts'],'semanticShapeProbes':probes,'reds':[r for r in results if not r['passed']]},ensure_ascii=False));

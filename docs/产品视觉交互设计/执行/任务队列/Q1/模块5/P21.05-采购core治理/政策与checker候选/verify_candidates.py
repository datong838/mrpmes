import json,hashlib
from pathlib import Path
P=Path(__file__).parent
R=next(p for p in P.parents if(p/'HANDOFF.md').is_file())
def read(n):return json.loads((P/n).read_text())
SUPPORTED={'$schema','$id','$comment','title','description','type','properties','required','additionalProperties','const','enum','minimum','maximum'}
class UnsupportedSchema(Exception):pass
# Fail closed before validation; no ignored validation keyword can count as proven.
def compile_shape(s,path='$'):
 if not isinstance(s,dict):raise UnsupportedSchema(path+': schema must be object')
 unknown=set(s)-SUPPORTED
 if unknown:raise UnsupportedSchema(path+': 未证 unsupported '+','.join(sorted(unknown)))
 if 'type'in s and s['type'] not in ['object','integer','string','boolean','null','array','number']:raise UnsupportedSchema(path+': unsupported type')
 if s.get('type')=='array' or s.get('type')=='number':raise UnsupportedSchema(path+': array/number type validation not implemented; const arrays remain exact JSON constants')
 if 'properties'in s:
  assert isinstance(s['properties'],dict),path
  for k,child in s['properties'].items():compile_shape(child,path+'.'+k)
 if 'required'in s:assert isinstance(s['required'],list) and all(type(k)==str for k in s['required']) and len(s['required'])==len(set(s['required'])),path
 if 'additionalProperties'in s and s['additionalProperties'] is not False:raise UnsupportedSchema(path+': only false additionalProperties supported')
 if s.get('type')=='object':assert 'properties'in s and s.get('additionalProperties')is False and set(s.get('required',[]))<=set(s['properties']),path
 for k in ['minimum','maximum']:
  if k in s and type(s[k])not in [int,float]:raise UnsupportedSchema(path+': invalid numeric bound')
def same_json(a,b):
 if isinstance(a,bool) or isinstance(b,bool):return type(a)==type(b) and a==b
 if isinstance(a,(int,float)) and isinstance(b,(int,float)):return a==b
 if type(a)!=type(b):return False
 if isinstance(a,list):return len(a)==len(b) and all(same_json(x,y) for x,y in zip(a,b))
 if isinstance(a,dict):return set(a)==set(b) and all(same_json(a[k],b[k]) for k in a)
 return a==b
def check(s,x,path='$'):
 if 'const'in s:assert same_json(x,s['const']),path+': const'
 if 'enum'in s:assert any(same_json(x,v) for v in s['enum']),path+': enum'
 typ=s.get('type')
 if typ=='object':
  assert type(x)==dict,path+': object type'
  assert set(s.get('required',[]))<=set(x),path+': required'
  assert set(x)<=set(s['properties']),path+': additionalProperties'
  for k,v in x.items():check(s['properties'][k],v,path+'.'+k)
 if typ=='integer':assert type(x)in [int,float] and not isinstance(x,bool) and (type(x)==int or x.is_integer()),path+': integer type'
 if typ=='string':assert type(x)==str,path+': string type'
 if typ=='boolean':assert type(x)==bool,path+': boolean type'
 if typ=='null':assert x is None,path+': null type'
 if type(x)in [int,float]:
  if 'minimum'in s:assert x>=s['minimum'],path+': minimum'
  if 'maximum'in s:assert x<=s['maximum'],path+': maximum'
negative_count=0
def rejects(schema,value):
 global negative_count
 try:check(schema,value)
 except AssertionError:negative_count+=1;return
 raise AssertionError('negative value unexpectedly accepted')
for n in ['validation-policy','approval-workflow']:
 schema=read(n+'.schema.json');body=read(n+'.body.json');compile_shape(schema);check(schema,body)
 for k in schema['required']:
  bad=dict(body);del bad[k];rejects(schema,bad)
 bad=dict(body);bad['unexpected']=True;rejects(schema,bad)
 for k,leaf in schema['properties'].items():
  if 'const'in leaf:
   bad=dict(body);bad[k]=None;rejects(schema,bad)
   if isinstance(leaf['const'],bool) or type(leaf['const'])==int:
    bad=dict(body);bad[k]=int(leaf['const']) if isinstance(leaf['const'],bool) else True;rejects(schema,bad)
  if leaf.get('type')=='integer':
   for value in [0,3601,True,'900',900.5]:
    bad=dict(body);bad[k]=value;rejects(schema,bad)
 rejects(schema,[])
try:compile_shape({'type':'string','pattern':'x'})
except UnsupportedSchema:unsupported_rejected=True
else:raise AssertionError('unsupported keyword ignored')
checks=read('候选登记与算法IO.json')['requiredChecks'];assert len(checks)==len(set(checks))==8
for role in ['parameters','capture','comparison','result']:
 s=read('checker-'+role+'.schema.json');assert s['additionalProperties'] is False and set(s['required'])<=set(s['properties'])
# Confirm all table definitions match exact original JSON nodes, not hand-authored approximations.
d=read('161准确治理与业务原表.json');model=json.loads((R/d['source']['path']).read_text());assert hashlib.sha256((R/d['source']['path']).read_bytes()).hexdigest()==d['source']['sha256']
for t in d['tables']:assert model['tables'][int(t['pointer'].split('/')[-1])]==t['definition']
assert len(read('161全表来源注册manifest.json')['tables'])==len(model['tables'])==911
m=read('候选登记与算法IO.json')
for role,pin in m['schemas'].items():assert hashlib.sha256((R/pin['path']).read_bytes()).hexdigest()==pin['sha256']
for pin in m['policyBodies']:assert hashlib.sha256((R/pin['path']).read_bytes()).hexdigest()==pin['sha256']
assert m['algorithm']['implemented'] is False and m['algorithm']['implementationDigest'] is None
out={'verification':'recursive finite policy shape validation of every actual keyword; unsupported keyword raises unproven; not full JSON Schema meta-validation; exact-source assertions','typedBodiesMatchClosedCandidateSchemas':2,'supportedPolicyKeywords':sorted(SUPPORTED),'unsupportedPolicyKeywordsFailClosed':unsupported_rejected,'policyShapeNegativeCasesRejected':negative_count,'checkerTopLevelClosedSchemas':4,'exactModelDefinitions':len(d['tables']),'fullModelRegistryTables':911,'policyBodyDigestsMatch':2,'checkerSchemaDigestsMatch':4,'semanticAlgorithmExecuted':False,'collectorImplemented':False,'reportOrBindingCreated':False,'sourceChangesSincePriorRead':[x['path'] for x in read('本次准确源核验.json') if not x['matchesPriorRead']]}
(P/'静态核验.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps(out,ensure_ascii=False))

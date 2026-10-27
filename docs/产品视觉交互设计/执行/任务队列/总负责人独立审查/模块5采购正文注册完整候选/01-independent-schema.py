# coding: utf-8
from pathlib import Path
import json,hashlib,copy,subprocess,functools
from jsonschema import Draft202012Validator,FormatChecker,validators,ValidationError
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/采购正文注册完整候选';O=Path(__file__).parent
read=lambda n:json.loads((P/n).read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();submitted=read('最终交审SHA.json')['files'];before={x['file']:sha(P/x['file']) for x in submitted};assert all(before[x['file']]==x['sha256'] for x in submitted),'STOP drift'
schemas={p.name:json.loads(p.read_text()) for p in P.glob('*.schema.json')};uris={s['$id']:s for s in schemas.values()};checks=[]
def ck(n,b):
 checks.append({'name':n,'passed':bool(b)})
 if not b:raise AssertionError(n)
for n,s in schemas.items():Draft202012Validator.check_schema(s)
ck('12 schemas metavalid only not runtime registration',len(schemas)==12==len(uris))
def expand(s,seen=()):
 if isinstance(s,list):return [expand(x,seen) for x in s]
 if not isinstance(s,dict):return s
 if '$ref' in s:
  ref=s['$ref'];assert ref in uris and ref not in seen
  target=expand(uris[ref],seen+(ref,));extra={k:v for k,v in s.items() if k!='$ref'}
  return {'allOf':[target,expand(extra,seen)]} if extra else target
 return {k:expand(v,seen) for k,v in s.items() if k not in ['$id','$schema']}
@functools.lru_cache(None)
def patternmatch(p,s):
 js='let z="";for await(const c of process.stdin)z+=c;const [p,s]=JSON.parse(z);process.stdout.write(JSON.stringify(new RegExp(p,"u").test(s)))'
 return json.loads(subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--input-type=module','-e',js],input=json.dumps([p,s]),text=True,capture_output=True,check=True).stdout)
def pattern(v,p,x,s):
 if isinstance(x,str) and not patternmatch(p,x):yield ValidationError('ECMA mismatch')
V=validators.extend(Draft202012Validator,{'pattern':pattern});valid=lambda f,x:V(expand(schemas[f]),format_checker=FormatChecker()).is_valid(x)
vectors=read('codec-actual-byte-vectors.json');T=copy.deepcopy(next(x for x in vectors['witnesses'] if x['role']=='T')['projection']);refs=copy.deepcopy(next(x for x in vectors['witnesses'] if x['role']=='reference')['projection']);B=copy.deepcopy(vectors['witnesses'][0]['projection']['originalBusiness'])
ck('normal independent full T and each line',valid('body.local.schema.json',T) and all(valid('line.local.schema.json',x) for x in T['lines']))
for n in [128,129,2000,2001]:
 z=copy.deepcopy(T);z['lines'][0]['clientLineKey']='😀'*n;ck('original2000 vs local128 explicit at '+str(n),valid('body.source475.schema.json',z)==(n<=2000) and valid('body.local.schema.json',z)==(n<=128))
for k,v in [('draft',{'id':'11111111-1111-4111-8111-000000000099','expectedVersion':'9'}),('contentDigest','a'*64),('businessDate','2026-10-28'),('reason','unwanted control')]:
 z=copy.deepcopy(T);z[k]=v;ck('T excludes '+k,not valid('body.local.schema.json',z))
z=copy.deepcopy(T);z['lines'][0]['clientLineKey']='a\x00b';ck('local NUL difference explicit without source rewrite',valid('body.source475.schema.json',z) and not valid('body.local.schema.json',z))
ck('replacement deletion and omitted supplier retain neither old line nor old supplier',valid('body.local.schema.json',vectors['revise']['newT']) and len(vectors['revise']['newT']['lines'])==1 and 'requestedSupplier' not in vectors['revise']['newT']['lines'][0] and 'requestedSupplier'in T['lines'][0])
ck('complete reference shape vector',valid('logical-reference-set.local.schema.json',refs))
for name,edit in [('fake content mode',lambda x:x.update(referenceMode='content')),('wrong typed role',lambda x:x.update(targetKind='business_partner')),('CAS lacks current version',lambda x:x.update(expectedVersion=None)),('fake resolved raw UUID',lambda x:x.update(resolvedSubjectId='11111111-1111-4111-8111-000000000099'))]:
 z=copy.deepcopy(refs[0]);edit(z);ck(name,not valid('logical-reference.local.schema.json',z))
z=copy.deepcopy(next(x for x in refs if x['role']=='draftPolicyRevision'));z['expectedVersion']='1';ck('immutable must not invent CAS1',not valid('logical-reference.local.schema.json',z))
ck('duplicate identical ref object rejected by set',not valid('logical-reference-set.local.schema.json',refs+[copy.deepcopy(refs[0])]))
# Important negative boundary: shape does not prove source-backed exact traversal.
z=copy.deepcopy(refs);z.pop();ck('finite shape alone still accepts missing semantic ref: writer gate remains',valid('logical-reference-set.local.schema.json',z))
registry=read('candidate-registry.json');ck('all actual IDs and registration states remain unissued',registry['adopted'] is False and registry['runtimeRegistered'] is False and registry['actualRowsCreated'] is False and registry['actualCommandRevisionIds'] is None and all(x['actualSchemaId'] is None for x in registry['schemas']))
oldsrc=read('source59.local.2.candidate.json');model=json.loads((R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());ck('new59 adds exact model13 business_partner only and old58 unmodified',set(oldsrc['candidateTableNames'])-set(oldsrc['previousTableNames'])=={'business_partner'} and len(oldsrc['previousTableNames'])==58 and len(oldsrc['candidateTableNames'])==59 and oldsrc['delta'][0]['definition']==model['tables'][13] and oldsrc['old58CodeOrCatalogModified'] is False and oldsrc['adopted'] is False)
ck('requestedSupplier preserved in source and local body',all('requestedSupplier' in schemas[x]['properties']['lines']['items'].get('properties',{}) for x in ['body.source475.schema.json']) and any(x['role']=='requestedSupplier' for x in registry['referencePlan']))
after={x['file']:sha(P/x['file']) for x in submitted};ck('all submitted candidate bytes stable',before==after)
(O/'02-independent-schema-result.json').write_text(json.dumps({'scope':'Independent limited local-ref schema/representation/reference probes; no writer or report authorization; existing isolated validator only, no install','before':before,'after':after,'checks':checks,'count':len(checks),'passed':sum(x['passed'] for x in checks),'limitations':['Schema acceptance of dropped nonduplicate reference intentionally documents need for exact T traversal/source guard','No actual command/schema registration or issuer/publisher/source authorization established']},ensure_ascii=False,indent=2)+'\n');print('checks',len(checks),'passed',sum(x['passed'] for x in checks))

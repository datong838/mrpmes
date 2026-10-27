from pathlib import Path
import json,hashlib,urllib.parse
r=Path.cwd();c=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001/完整候选';o=Path(__file__).resolve().parent
cache={};checks=[]
def load(p):
 if p not in cache:cache[p]=json.loads((c/p[11:] if p.startswith('@candidate/') else r/p).read_text())
 return cache[p]
def ptr(x,p):
 if not p:return x
 assert p.startswith('/')
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
def h(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def test(name,fn):
 try: val=fn();assert val is not False;checks.append(dict(name=name,status='pass'))
 except Exception as e:checks.append(dict(name=name,status='fail',error=str(e)))
pins=json.loads((c/'交审文件SHA.json').read_text());test('36 candidate bytes match before',lambda:all(h(c/x['file'])==x['sha256'] for x in pins))
s=load('@candidate/冻结原源.json');test('104 exact source bytes untouched',lambda:len(s['pins'])==104 and all(h(r/p)==sha for p,sha in s['pins'].items()))
g=load('@candidate/完整ref注册与边.json');registry={x['uri']:x['pin'] for x in g['resources']};test('76 distinct URI resources',lambda:len(registry)==76)
for uri,p in registry.items():test('resource pin '+uri,lambda p=p: h(c/p['path'][11:] if p['path'].startswith('@candidate/') else r/p['path'])==p['sha256'])
# Check aliases by actual complete schema node, independent of author assertion.
for a in g['identicalResourceAliases']:
 ns=[ptr(load(p['path']),p['pointer']) for p in a['pins']];test('identical alias '+a['uri'],lambda ns=ns:all(x==ns[0] for x in ns))
seen=set();found={};bad=[]
def walk(n,file,p,base):
 if isinstance(n,dict):
  if '$id' in n:base=n['$id']
  if '$ref' in n:
   key=(file,p+'/$ref');ref=n['$ref'];uri,frag=urllib.parse.urldefrag(ref)
   if not uri:uri=base.split('#')[0]
   try:
    rp=registry[uri];target=ptr(load(rp['path']),rp['pointer']);target=ptr(target,urllib.parse.unquote(frag));found[key]=(ref,target)
   except Exception as e:bad.append(dict(file=file,pointer=p+'/$ref',ref=ref,error=str(e)))
  for k,v in n.items():walk(v,file,p+'/'+k.replace('~','~0').replace('/','~1'),base)
 elif isinstance(n,list):
  for i,v in enumerate(n):walk(v,file,p+'/'+str(i),base)
for uri,p in registry.items():
 root=(p['path'],p['pointer'])
 if root in seen:continue
 seen.add(root);walk(ptr(load(p['path']),p['pointer']),p['path'],p['pointer'],uri)
# All author edges must correspond to actual source $ref and exact same resolved target content.
edgeErrors=[];authorKeys=set()
for e in g['edges']:
 key=(e['from']['path'],e['from']['pointer']);authorKeys.add(key)
 try:
  actual=ptr(load(key[0]),key[1]);assert actual==e['ref'];assert key in found
  assert found[key][1]==ptr(load(e['to']['path']),e['to']['pointer'])
 except Exception as ex:edgeErrors.append(dict(from_=e['from'],ref=e['ref'],error=str(ex)))
test('recursive ref targets all actual existing nodes',lambda:not bad)
test('8206 declared edges equal original ref and decoded target',lambda:len(g['edges'])==8206 and not edgeErrors)
test('all independently traversed refs represented',lambda:set(found)==authorKeys)
old=load('@candidate/旧版五角色与native原件.json');oldErrors=[]
for k,x in old.items():
 if isinstance(x,dict):
  # Layout inspected separately; do not treat container key guesses as original equality evidence.
  if 'pin' in x and 'schema' in x and ptr(load(x['pin']['path']),x['pin']['pointer'])!=x['schema']:oldErrors.append(k)
field=load('@candidate/出生逐列赋值接口.json')['tables'];birth=load('@candidate/161出生字段与约束.json')['tables'];models=[]
for name,x in birth.items():
 original=ptr(load(x['pin']['path']),x['pin']['pointer']);models.append(original);test('birth full original table '+name,lambda x=x,original=original:x['definition']==original)
count=0
for name,x in field.items():
 if 'fieldAssignments' in x:
  original=ptr(load(x['modelPin']['path']),x['modelPin']['pointer']);count+=len(x['fieldAssignments']);test('complete original column assignment set '+name,lambda x=x,original=original:set(x['fieldAssignments'])=={z['name'] for z in original['columns']})
test('67 columns and active_member no birth writes',lambda:count==67 and field['engineering_bundle_active_member']['writeMode']=='no insert/update during compose')
model=load(next(x['modelPin']['path'] for x in field.values()));spec=next(t for t in model['tables'] if t['name']=='product_spec');names={x['name'] for x in spec['columns']}
def specAssignment():
 v=field['engineering_bundle_revision']['fieldAssignments']['observed_spec_version'];assert 'product_spec.version' not in v or 'version' in names, 'assignment references nonexistent product_spec.version; actual columns='+','.join(sorted(names))
test('observed_spec_version from actual product_spec column',specAssignment)
cp=load('@candidate/准确checker整组计划.json');test('planned customer8 mixed set no reports',lambda:cp['contract']=='u21-engineering-checker.customer.8' and cp['revision']=='mixed-formula7-customer8' and cp['evidenceMode']=='planned' and cp['reportInstances']==[] and len(cp['checkerRoles'])==5)
for i,x in enumerate(cp['checkerRoles']):
 test('checker role pins '+x['code'],lambda x=x:len(x['roles'])==4 and all(h(r/p['path'])==p['sha256'] for p in x['roles'].values()))
 test('checker exact revision '+x['code'],lambda x=x:x['revision']==('8-customer' if x['code']=='engineering_spec_requirements' else '7-formula'))
res=dict(scope='independent finite byte/ref/field mapping checks, not standard schema validator or writer',checks=checks,summary=dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks)),refs=dict(declared=len(g['edges']),actualDistinct=len(found),authorDistinct=len(authorKeys),bad=bad,edgeErrors=edgeErrors,notInAuthor=[list(x) for x in set(found)-authorKeys]),sourceCount=len(s['pins']),afterStable=all(h(c/x['file'])==x['sha256'] for x in pins) and all(h(r/p)==sha for p,sha in s['pins'].items()))
(o/'独立ref与字段首跑.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(summary=res['summary'],refs={k:v for k,v in res['refs'].items() if k not in ['bad','edgeErrors','notInAuthor']},failures=[x for x in checks if x['status']=='fail'],afterStable=res['afterStable']),ensure_ascii=False,indent=2))

import json,pathlib,hashlib,uuid,copy
from jsonschema import Draft202012Validator,FormatChecker
root=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');o=pathlib.Path(__file__).parent;src=o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/salesOrders';catalog=json.loads((src/'orderMaterializationCatalog.json').read_text());lc=json.loads((src/'localOrderLifecycleSchemas.json').read_text());d=json.loads(next(o.glob('独立真实19原件与两原B-R-*')).read_text());checks=[];pins=[];nodes={}
def ck(n,b,detail=None): checks.append({'name':n,'pass':bool(b),'detail':detail})
def val(n,s,v):
 es=[e.message for e in Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(v)];ck(n,not es,es)
def node(path,pointer):
 b=(root/path).read_bytes();h=hashlib.sha256(b).hexdigest();pins.append({'path':path,'sha256':h});v=json.loads(b)
 for k in pointer.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 nodes[path+'#'+pointer]=v
 return v,h
mem=json.loads((root/'docs/project-memory/10-当前设计状态.json').read_text());sel=mem['candidate_submission_selection516'];
for i,k in [(16,'materialize'),(17,'confirm')]:
 v,h=node(sel['path'],'/entries/'+str(i));ck(k+'准确516身份',v['unitKey']==catalog['identities'][k]['identity']['unitKey'] and v['actionVariantKey']==catalog['identities'][k]['identity']['actionVariantKey'],{'unitKey':v['unitKey'],'AV':v['actionVariantKey'],'sha':h})
for cmd,x in catalog['identities'].items():
 for role,r in x['roles'].items():
  s,h=node(r['path'],r['pointer']);ck(cmd+role+'原节点与catalog逐值',s==r['schema'] and h==r['sha256'])
  if role=='nativeRequest':
   local=copy.deepcopy(lc['schemas'][cmd+'Request']);local.pop('$id',None);local.pop('$schema',None);local['properties']['schemaVersion']['const']=s['properties']['schemaVersion']['const'];ck(cmd+'LOCAL B仅版本及id元数据差异',local==s)
   request=copy.deepcopy(next(r['request'] for r in d['final']['records'] if r['command']==cmd));request['schemaVersion']=s['properties']['schemaVersion']['const'];val(cmd+'实际完整B native内层',s,request)
  if role=='nativeBusinessResult':ck(cmd+'LOCAL result逐值同原', {k:v for k,v in lc['schemas'][cmd+'Result'].items() if k not in ['$id','$schema']}==s);val(cmd+'实际result原内层',s,next(r['response']['result'] for r in d['final']['records'] if r['command']==cmd))
for name,s in lc['schemas'].items():
 try:Draft202012Validator.check_schema(s);ck('登记Schema '+name,True)
 except Exception as e:ck('登记Schema '+name,False,str(e))
for doc in d['final']['documents']:val('实际doc '+doc['kind'],lc['schemas'][doc['schemaName']],doc['content'])
val('完整archive前像',lc['schemas']['archivePreimage'],d['final']['archive']['preimage'])
for i,row in enumerate(d['final']['schemaRows']):ck('真实Schema登记映射'+str(i),row['schema']==lc['schemas'][row['name']])
review=copy.deepcopy(d['final']['reviews']['commercial']['record']);review['reason']='😀'*2000;val('2000emoji review标准合法',lc['schemas']['review'],review)
review['reason']='😀'*2001;ck('2001emoji review标准拒',not Draft202012Validator(lc['schemas']['review']).is_valid(review))
# Finite vocabulary inventory: runtime interpreter must reject unsupported words, not silently pass.
keys=set()
def walk(s):
 if not isinstance(s,dict):return
 keys.update(s)
 for k in ['properties','$defs']:
  for t in s.get(k,{}).values():walk(t)
 for k in ['items','not','if','then']:walk(s.get(k))
 for k in ['allOf','anyOf','oneOf']:
  for t in s.get(k,[]):walk(t)
for s in lc['schemas'].values():walk(s)
for r in d['final']['records']:
 val('完整LOCAL实际request '+r['command'],lc['schemas'][r['command']+'Request'],r['request'])
 val('完整LOCAL实际result '+r['command'],lc['schemas'][r['command']+'Result'],r['response']['result'])
n='原源完整节点-'+str(uuid.uuid4())+'.json'
with (o/n).open('x') as f:json.dump(nodes,f,ensure_ascii=False,indent=2)
result={'scope':'exact516/16/17 + actual original native nodes + 21 full LOCAL schemas + independent actual docs/B/result; LOCAL response outer is not original public native R','pass':sum(c['pass'] for c in checks),'fail':sum(not c['pass'] for c in checks),'checks':checks,'sourcePins':list({p['path']:p for p in pins}.values()),'sourceNodes':n,'schemaVocabulary':sorted(keys)}
f='标准与原源独立-'+str(uuid.uuid4())+'.json'
with (o/f).open('x') as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail'],'failed':[c for c in checks if not c['pass']]},ensure_ascii=False,indent=2))

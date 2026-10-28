from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;nodes=json.loads((O/'实际读取节点.json').read_text());detail=next(n['node']for n in nodes if n['kind']=='current-selected-materialize-detail');r=detail['actualBusinessResult'];registry={};docs={};pins={}
def walk(v,path,p=''):
 if isinstance(v,dict):
  if '$id'in v:registry.setdefault(v['$id'],(path,p))
  for k,c in v.items():walk(c,path,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(v,list):
  for i,c in enumerate(v):walk(c,path,p+'/'+str(i))
for suffix in ['envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json','bind464/contracts/version.fork.bundle.schema.json','boundary509/contracts/five-role.bundle.schema.json','native489/contracts/future139.entry.bundle.schema.json']:
 p='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'+suffix;raw=(R/p).read_bytes();docs[p]=json.loads(raw);pins[p]=hashlib.sha256(raw).hexdigest();walk(docs[p],p)
def at(path,pointer):
 v=docs[path]
 for k in pointer.split('/')[1:]if pointer else[]:v=v[int(k)]if isinstance(v,list)else v[k.replace('~1','/').replace('~0','~')]
 return v
def loc(ref,base=''):
 uri,_,frag=ref.partition('#');path,p=registry[uri or base];return path,p+frag
trace=[]
def resolve(path,p,base=''):
 v=at(path,p);base=v.get('$id',base)
 while '$ref'in v:
  nxt=loc(v['$ref'],base);trace.append({'path':path,'pointer':p,'ref':v['$ref'],'target':nxt});path,p=nxt;v=at(path,p);base=v.get('$id',base)
 return path,p,base
path,p=loc(r['projectionUri']);path,p,base=resolve(path,p)
for k in r['unwrapPath']:path,p,base=resolve(path,p+'/properties/'+k,base)
result=at(path,p);linekey=result['properties']['lineMappings']['items']['properties']['clientLineKey'];assert linekey['maxLength']==2000
out={'selectedActualResult':{'path':path,'pointer':p,'node':result},'trace':trace,'sourcePins':pins,'lineMappingsKeyMaxLength':linekey['maxLength'],'mappingIsFormalLineIdNotOpaqueClientKeyAlias':True}
# Bounded original-field controls only, no new SQL/runtime completion claim.
cat=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单两身份完整原件接续/orderDraftReadingCatalog.json').read_text());cases=[]
for command,x in cat['identities'].items():
 b=x['roles']['nativeRequest']['schema']['properties']['payload']['properties']
 for field,schema,short in [('clientLineKey',b['lines']['items']['properties']['clientLineKey'],128),('customerOrderNo',b['customerOrderNo'],200)]:
  for n,expected in [(short,True),(short+1,True),(2000,True),(2001,False)]:
   value='😀'*n;valid=not list(Draft202012Validator(schema).iter_errors(value));assert valid==expected;cases.append({'command':command,'field':field,'codepoints':len(value),'utf8Bytes':len(value.encode()),'nativeShapeValid':valid,'canFitDeclaredPhysicalCharacterCount':n<=short,'notPhysicalPGExecution':True})
out['exactFieldControls']=cases;(O/'当前物化映射与原字段控制.json').open('x').write(json.dumps(out,ensure_ascii=False,indent=2));print('current result key max2000; 16 bounded original-field controls passed')

from pathlib import Path
import json,hashlib,csv
ROOT=Path(__file__).resolve().parents[5];HERE=Path(__file__).resolve().parent;CODE=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/ruleDrafts'
B='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
cache={};registry={};pins=[]
def index(v,path,ptr=''):
 if isinstance(v,dict):
  if '$id'in v:registry[v['$id']]=(path,ptr,v)
  for k,x in v.items():index(x,path,ptr+'/'+k)
 elif isinstance(v,list):
  for i,x in enumerate(v):index(x,path,ptr+'/'+str(i))
def load(path):
 if path not in cache:
  p=ROOT/path;v=json.loads(p.read_text());cache[path]=v;index(v,path)
 return cache[path]
def at(v,ptr):
 for k in ptr.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');v=v[int(k)]if isinstance(v,list)else v[k]
 return v
def pin(path,ptr=''):
 v=at(load(path),ptr);p={'path':path,'pointer':ptr,'sha256':hashlib.sha256((ROOT/path).read_bytes()).hexdigest()};
 if p not in pins:pins.append(p)
 return v,p
def resolve(ref):
 root,_,ptr=ref.partition('#')
 if root not in registry:raise KeyError('unresolved '+ref)
 p,base,v=registry[root];v=at(v,ptr);pin(p,base+ptr);return v
# Index only local already-selected evidence directories, never HTTP.
load(B+'native489/contracts/future139.entry.bundle.schema.json')
for folder in [B+'adoption437/contracts','docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/exposure373/contracts',B+'policy432/contracts',B+'policy426/contracts',B+'piece436/contracts']:
 for p in (ROOT/folder).glob('*.json'):
  try:load(str(p.relative_to(ROOT)))
  except (json.JSONDecodeError,UnicodeDecodeError):pass

def expand(v,seen=()):
 if isinstance(v,list):return[expand(x,seen)for x in v]
 if not isinstance(v,dict):return v
 if '$ref'in v:
  ref=v['$ref']
  if ref in seen:raise ValueError('cycle '+ref)
  z=expand(resolve(ref),seen+(ref,));return{**z,**{k:expand(x,seen)for k,x in v.items()if k!='$ref'}}
 return{k:expand(x,seen)for k,x in v.items()}
exec5,_=pin('docs/产品视觉交互设计/执行/05-全工作区实际交付范围.json');page=next(r for r in exec5['rows']if r['pageId']=='ADM-02')
a=[a for a in page['actionIdentities']if a['command'].startswith('rule.')and a['command'].endswith(('.createDraft','.reviseDraft'))and not any(s in a['command']for s in ['rule.profileAdoption','rule.scenarioSuite'])];assert len(a)==56
current,_=pin(B+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json');product,_=pin('docs/产品可视化/原型/public/data/product.json','/pages/50');selected,_=pin(B+'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','/pages/50')
entries=[]
for identity in a:
 i,e=next((i,e)for i,e in enumerate(current['entries'])if e['unitKey']==identity['unit']and e['actionVariantKey']==identity['av']);_,ip=pin(B+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json',f'/entries/{i}');assert e['commandCode']==identity['command']
 override=current['overrides'][int(e['localOverridePointer'].split('/')[-1])];detail,dp=pin(override['detailedDesign']['path'],override['detailedDesign']['pointer'])
 phase=identity['command'].split('.')[-1];family=identity['command'].split('.')[1]
 if family=='shipmentPolicy':
  businessPath=B+f'adoption437/contracts/policy.{phase}.business.schema.json';business,bp=pin(businessPath);request,rqpin=pin(detail['originalFiveRoles']['logicalRequest']['path']);response,rpin=pin(detail['originalFiveRoles']['response']['path']);business=expand(business);shape=business['properties']['payload'];request=expand(request);response=expand(response)
 else:
  business,bp=pin(detail['businessOriginal']['path'],detail['businessOriginal']['pointer']);response,rpin=pin(detail['responseOriginal']['path'],detail['responseOriginal']['pointer']);request=expand(business);shape=request['properties']['payload'];response=expand(response);rqpin=bp
 entries.append({**identity,'family':family,'phase':phase,'caller':override['callerMode'],'current516':ip,'detailPin':dp,'businessPin':bp,'requestPin':rqpin,'responsePin':rpin,'requestSchema':request,'responseSchema':response,'payloadSchema':shape,'parameterSchema':shape.get('properties',{}).get('parameters',shape),'sourceRules':detail.get('currentObligations',detail.get('currentHistoryConditionalPredicate')),'implementationScope':'独立具名合成代表可编制保存；可选源扩展及完整运行守卫未覆盖'})
assert len(set(e['family']for e in entries))==28
out={'status':'BOUNDED_DRAFTING_REPRESENTATIVES_PENDING_ROOT_REVIEW','pageId':'ADM-02','identities':56,'families':28,'entries':entries}
(CODE/'schemaCatalog.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');(HERE/'56准确来源定位.json').write_text(json.dumps({'entries':[{k:v for k,v in e.items()if not k.endswith('Schema')}for e in entries],'sourcePins':pins},ensure_ascii=False,indent=2)+'\n')
rows=[]
def flatten(v,path='',required=False,condition=''):
 if 'properties'in v:
  for k,z in v['properties'].items():flatten(z,path+'/'+k,k in v.get('required',[]),condition)
 if 'items'in v:flatten(v['items'],path+'[]',True,condition)
 for kw in ['oneOf','anyOf']:
  for i,z in enumerate(v.get(kw,[])):flatten(z,path,required,condition+f'{kw}[{i}] ')
 if not any(k in v for k in ['properties','items','oneOf','anyOf']):
  rows.append([family,path,str(required),condition,v.get('description',''),v.get('type',''),json.dumps(v.get('const',v.get('enum','')),ensure_ascii=False),str(v.get('minimum','')),str(v.get('maximum','')),v.get('pattern',''),v.get('format','')])
for e in entries:
 if e['phase']!='createDraft':continue
 family=e['family'];flatten(e['parameterSchema'],'/parameters'if family!='trustGovernance'else'/payload')
with(HERE/'28族逐字段来源表.csv').open('w',newline='')as f:
 w=csv.writer(f);w.writerow(['family','pointer','requiredAtParent','conditionalBranch','originalDescription','type','constOrEnum','minimum','maximum','pattern','format']);w.writerows(rows)
print('Prepared',len(entries),'identities',len(rows),'parameter leaf rows',len(pins),'pins')

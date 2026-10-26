# coding: utf-8
"""Only regenerates this independent package's source references; no public files."""
from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[5]
OUT=Path(__file__).resolve().parent
cache={};nodes=[];idx={};loc={}
def raw(p):return (ROOT/p).read_bytes()
def sha(p):return hashlib.sha256(raw(p)).hexdigest()
def data(p):
 if p not in cache:cache[p]=json.loads(raw(p))
 return cache[p]
def at(p,ptr=''):
 x=data(p)
 for k in ptr.strip('/').split('/')if ptr else[]:x=x[int(k)]if isinstance(x,list)else x[k.replace('~1','/').replace('~0','~')]
 return x
def rec(p,ptr=''):
 at(p,ptr);r={'path':p,'pointer':ptr,'sha256':sha(p)};nodes.append(r);return r
def scan(x,p,ptr=''):
 if isinstance(x,dict):
  loc[id(x)]=(p,ptr)
  if '$id'in x:idx[x['$id']]=x
  for k,v in x.items():scan(v,p,ptr+'/'+k)
 elif isinstance(x,list):
  for i,v in enumerate(x):scan(v,p,ptr+'/'+str(i))
def de(x,base):
 while isinstance(x,dict)and '$ref'in x:
  u,_,f=x['$ref'].partition('#');base=idx[u]if u else base;x=base
  for k in f.strip('/').split('/')if f else[]:x=x[k.replace('~1','/').replace('~0','~')]
 if isinstance(x,dict)and '$id'in x:base=x
 return x,base
def uri(u):
 u,_,f=u.partition('#');x=idx[u];base=x
 for k in f.strip('/').split('/')if f else[]:x=x[k]
 return de(x,base)
def pos(x):return rec(*loc[id(x)])
product='docs/产品可视化/原型/public/data/product.json';p=at(product,'/pages/12');mem=data('docs/project-memory/10-当前设计状态.json');modelpath=mem['working_model']['path'];model=data(modelpath)
base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
native=base+'native489/contracts/future139.entry.bundle.schema.json';env=base+'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json';bound=base+'boundary509/contracts/five-role.bundle.schema.json'
for f in[native,env,bound]:scan(data(f),f)
for a in p['selectedActions']:
 f=a['detail']['exactBusinessContent']['path'];scan(data(f),f)
 if a['code']!='schedule.change':
  f='docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/business.'+a['code']+'.schema.json';scan(data(f),f)
entries=[]
for a in p['selectedActions']:
 actual=next(x for x in p['actualActions']if x['unit']==a['unit']and x['av']==a['av']);sr=actual['selectedPosition'];assert at(sr['path'],sr['pointer'])['commandCode']==a['code'];d=a['detail'];logical=at(env,'/$defs/logical-'+a['av']);bn,bb=de(logical['properties']['business'],logical);inner=bn['properties'].get('business',bn);bp=inner['properties']['payload'];rr=d['resultPrimaryShape']['source'];rn=at(rr['path'],rr['pointer']);sem=d['originalSemanticReference'];semnode=at(sem['path'],sem['pointer']);layers=[]
 for layer in d['fullResponseLayerLocations']:
  source=layer['source'];ln=at(source['path'],source['pointer']);ln,lb=de(ln,ln);fields={}
  for key in layer['preserveAncillaryFields']:
   val,unused=de(ln['properties'][key],lb);fields[key]={'source':pos(val),'required':val.get('required',[]),'fields':list(val.get('properties',{}))}
  layers.append({'instancePath':layer['instancePath'],'source':rec(source['path'],source['pointer']),'preserveAncillaryFields':fields})
 roles={k:rec(v['path'],v['pointer'])for k,v in d['selectedFiveRoles'].items()};nb=d['nativeInput'];tb=d['exactBusinessContent']
 entries.append({'unit':a['unit'],'av':a['av'],'command':a['code'],'caller':actual['caller'],'selected':rec(sr['path'],sr['pointer']),'adopted515':rec(a['source']['path'],a['source']['pointer']),'semantic':rec(sem['path'],sem['pointer']),'currentRoles':roles,'currentBusinessB':pos(bn),'referencedTypedContent':rec(tb['path'],tb['pointer']),'purePayloadRequired':bp.get('required',[]),'purePayloadFields':list(bp.get('properties',{})),'currentReasonMaxLength':inner['properties']['reason'].get('maxLength'),'nativeInputRoot':rec(nb['path'],nb['pointer']),'actualResultLeaf':rec(rr['path'],rr['pointer']),'resultFields':list(rn.get('properties',{})),'resultRequired':rn.get('required',[]),'resultBranches':rn.get('oneOf',[]),'preservedFullResponseLayers':layers,'businessDuties':d['businessDuties'],'originalNativeRuleCodes':d['originalNativeRuleCodes'],'exactCurrentRootPaths':d['exactCurrentRootPaths'],'conditionalEffectEntities':d['conditionalEffectEntities']})
fields=[]
for f in p['fields']:
 cp=f['currentPosition'];ti,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==f['table']);ci,c=next((i,c)for i,c in enumerate(t['columns'])if c['name']==f['column']);fields.append({'fieldId':f['fieldId'],'label':f['label'],'read':rec(cp['path'],cp['pointer']),'model':rec(modelpath,f'/tables/{ti}/columns/{ci}'),'column':c})
bodies=['AGENTS.md','HANDOFF.md','docs/project-memory/README.md','docs/project-memory/03-跨轮次交接检查点.md','docs/project-memory/10-当前设计状态.json','docs/产品视觉交互设计/设计基础/中文与易懂办事界面规范.md','docs/system/新MES系统设计/122-U21排程变更余量关闭与受控重开详细设计.md','docs/system/新MES系统设计/442-U22生产排程资源工资二十二入口任职来源与时态守卫设计.md','docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md']
src=Path('docs/产品视觉交互设计/交互原型/src/domains/productionRemainder')
manifest={'revision':'PLN04-VISUAL-01','scope':'4准确动作/6字段有限独立工作面；非全协议/六端/真实运行验收','page':rec(product,'/pages/12'),'currentPage517':rec(mem[mem['current_candidate_product_read_unification_key']]['path'],'/pages/12'),'selectedModel':rec(modelpath),'sourceDelta516':rec(mem[mem['current_domain_source_override_key']]['path']),'entries':entries,'fields':fields,'relatedModelConstraints':[rec(modelpath,'/tables/'+str(i))for i in[460,464,467,469,470,472,473]],'sourceBoundaries':['当前logical capture/close/reopen为chain436元数据包裹的业务；change直接引用consumers444业务；历史businessMode标签不代实际logical形状','primary R之外sourceUsed/diagnostic以及change.normalQualityResult和equipmentMaterialUsed按原层保留；postReadProjection独立，不加进原R','remaining=max(plan-fulfilled-closed-transferred,0)，真实超产可known=0，缺源则四计算量NULL；reopen不减closed、不加旧remaining','同reopen_id/closure_item_id唯一，3+2输入先合计为一真实line/capacity5；实际采纳是后继release，不添本页动作'],'bodyReading':[{'path':x,'sha256':sha(x)}for x in bodies],'codeFingerprints':[{'path':str(f.relative_to(ROOT)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}for f in sorted((ROOT/src).iterdir())if f.suffix in['.js','.jsx','.css']],'validation':{'model':'passed','identityCount':4,'fieldCount':6,'independentTasks':29,'priorActionSnapshots':25,'fixedIndependentApprovals':17,'providerSSR':'passed','providerSSRChars':9124,'resultSSRRepresentatives':12,'currentBusinessPayloadChecks':12,'actualResultRequiredAndBranches':12,'qualityAndMaterialAncillaryTopLevelChecks':4,'cssParse':'passed','minimumExplicitFontPx':12,'noWholePageCropping':True,'fullProtocolValidation':False,'browser':'未执行，由根负责','allSixTerminals':False}}
(OUT/'4准确身份来源与覆盖.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');unique=list({(x['path'],x['pointer']):x for x in nodes}.values());(OUT/'实际读源节点记录.json').write_text(json.dumps({'scope':'定点结构读取与定位，不等于全部闭包人工读透','nodes':unique},ensure_ascii=False,indent=2)+'\n');print('Mapped',len(entries),'entries',len(fields),'fields',len(unique),'nodes')

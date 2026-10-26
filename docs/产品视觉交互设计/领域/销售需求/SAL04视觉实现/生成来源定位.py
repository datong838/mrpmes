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
product='docs/产品可视化/原型/public/data/product.json';p=at(product,'/pages/3');mem=data('docs/project-memory/10-当前设计状态.json');modelpath=mem['working_model']['path'];model=data(modelpath)
native='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';env='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json';bound='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/boundary509/contracts/five-role.bundle.schema.json'
for f in[native,env,bound]:scan(data(f),f)
for a in p['actualActions']:
 f='docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/business.'+a['command']+'.schema.json';scan(data(f),f)
entries=[]
for a in p['selectedActions']:
 actual=next(x for x in p['actualActions']if x['unit']==a['unit']and x['av']==a['av']);sr=actual['selectedPosition'];assert at(sr['path'],sr['pointer'])['commandCode']==a['code'];d=a['detail'];inode,ib=uri(d['nativeInput']['uri']);nroot=pos(inode)
 for k in d['nativeInput']['resolvedInnerPath']:inode,ib=de(inode['properties'][k],ib)
 if'payload'in inode.get('properties',{}):inode,ib=de(inode['properties']['payload'],ib)
 rn,rb=uri(d['actualBusinessResult']['projectionUri'])
 for k in d['actualBusinessResult']['unwrapPath']:rn,rb=de(rn['properties'][k],rb)
 semref=d['domainSemanticReference'];sem=at(semref['path'],semref['pointer']);logical=at(env,'/$defs/logical-'+a['av']);bn,bb=de(logical['properties']['business'],logical);roles={role:rec(env,'/$defs/'+role+'-'+a['av'])for role in['transport','logical','execution','domain-response','response']}
 businessPayload=bn['properties']['business']['properties']['payload'];pr=sem.get('semanticDesign',{}).get('profile',{}).get('originalBinding',{})
 entries.append({'unit':a['unit'],'av':a['av'],'command':a['code'],'caller':actual['caller'],'selected':rec(sr['path'],sr['pointer']),'adopted515':rec(a['source']['path'],a['source']['pointer']),'semantic':rec(semref['path'],semref['pointer']),'currentRoles':roles,'currentBusinessB':pos(bn),'purePayloadRequired':businessPayload.get('required',[]),'purePayloadFields':list(businessPayload.get('properties',{})),'nativeInputRoot':nroot,'nativePayload':pos(inode),'nativeRequiredPayload':inode.get('required',[]),'branchPaths':d['nativeInput'].get('branchPaths',[]),'actualResultLeaf':pos(rn),'resultFields':list(rn.get('properties',{})),'resultRequired':rn.get('required',[]),'businessReview':d['businessReview'],'sourceTables':d.get('sourceSelected159Tables',[]),'exactPriorRoles':sem.get('exactRoles',[]),'currentProofPorts':pr.get('currentProofPorts'),'fixedPredicateCodes':pr.get('fixedPredicateCodes'),'nativeRuleCodes':pr.get('nativeRuleCodes')})
fields=[]
for f in p['fields']:
 cp=f['currentPosition'];ti,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==f['table']);ci,c=next((i,c)for i,c in enumerate(t['columns'])if c['name']==f['column']);fields.append({'fieldId':f['fieldId'],'label':f['label'],'read':rec(cp['path'],cp['pointer']),'model':rec(modelpath,f'/tables/{ti}/columns/{ci}'),'column':c})
bodies=['AGENTS.md','HANDOFF.md','docs/project-memory/README.md','docs/project-memory/03-跨轮次交接检查点.md','docs/project-memory/10-当前设计状态.json','docs/产品视觉交互设计/设计基础/中文与易懂办事界面规范.md','docs/system/新MES系统设计/04-销售客户报价订单与交付承诺.md','docs/system/新MES系统设计/361-U24D3订单关单重开承诺原量与完整契约设计.md','docs/system/新MES系统设计/362-U24D3订单确认变更应用批次原量与退役详细设计.md','docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','docs/system/新MES系统设计/446-U22销售客户工程四十九入口136来源与授权业务差异设计.md','docs/system/新MES系统设计/315-U22二十五岗位责任矩阵与销售六页详细设计.md','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md']
src=Path('docs/产品视觉交互设计/交互原型/src/domains/orderLifecycle')
manifest={'revision':'SAL04-VISUAL-01','scope':'5准确身份/6字段有限独立交互代表，非全协议/六端/真实服务验收','page':rec(product,'/pages/3'),'currentPage517':rec(mem[mem['current_candidate_product_read_unification_key']]['path'],'/pages/3'),'selectedModel':rec(modelpath),'sourceDelta516':rec(mem[mem['current_domain_source_override_key']]['path']),'entries':entries,'fields':fields,'relatedModelConstraints':[rec(modelpath,'/tables/649'),rec(modelpath,'/tables/651')],'sourceRules':{'frozenRequest':'原申请及完整批次变化通过requestContent和原签收快照保存；apply不接自由commitmentChanges','currentProofBoundary':'sourceContext/remainingContext等依各动作currentProofPorts由可信服务核，不给用户手填完整/通过；原impactContent仍保原档','arithmetic':'Q/F/C/R同原UOM，普通退回不减F，关闭观察不当增量，恢复先按原close聚合核未恢复界，退休保历史'},'bodyReading':[{'path':x,'sha256':sha(x)}for x in bodies],'codeFingerprints':[{'path':str(f.relative_to(ROOT)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}for f in sorted((ROOT/src).iterdir())if f.suffix in['.js','.jsx','.css']],'validation':{'model':'passed','identityCount':5,'fieldCount':6,'independentTasks':27,'fixedIndependentApprovals':15,'fixedOriginalRequests':11,'providerSSR':'passed','providerSSRChars':9523,'resultSSRRepresentatives':11,'pureBusinessPayloadFieldChecks':11,'actualResultTopLevelChecks':11,'closureRow18Fields':'passed','cssParse':'passed','minimumExplicitFontPx':12,'noWholePageCropping':True,'fullProtocolValidation':False,'browser':'未执行，由根负责','allSixTerminals':False}}
(OUT/'5准确身份来源与覆盖.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');unique=list({(x['path'],x['pointer']):x for x in nodes}.values());(OUT/'实际读源节点记录.json').write_text(json.dumps({'scope':'定点结构读取记录，不等全部闭包人工读透','nodes':unique},ensure_ascii=False,indent=2)+'\n');print('Mapped',len(entries),'entries',len(fields),'fields',len(unique),'nodes')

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
product='docs/产品可视化/原型/public/data/product.json';p=at(product,'/pages/4');mem=data('docs/project-memory/10-当前设计状态.json');modelpath=mem['working_model']['path'];model=data(modelpath)
native='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';env='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json';bound='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/boundary509/contracts/five-role.bundle.schema.json'
for f in[native,env,bound]:scan(data(f),f)
for a in p['actualActions'][:6]:
 f='docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/business.'+a['command']+'.schema.json';scan(data(f),f)
entries=[]
for a in p['selectedActions']:
 actual=next(x for x in p['actualActions']if x['unit']==a['unit']and x['av']==a['av']);sr=actual['selectedPosition'];assert at(sr['path'],sr['pointer'])['commandCode']==a['code'];d=a['detail'];inode,ib=uri(d['nativeInput']['uri']);nroot=pos(inode)
 for k in d['nativeInput']['resolvedInnerPath']:inode,ib=de(inode['properties'][k],ib)
 if'payload'in inode.get('properties',{}):inode,ib=de(inode['properties']['payload'],ib)
 rn,rb=uri(d['actualBusinessResult']['projectionUri'])
 for k in d['actualBusinessResult']['unwrapPath']:rn,rb=de(rn['properties'][k],rb)
 semref=d['domainSemanticReference'];sem=at(semref['path'],semref['pointer']);logical=at(env,'/$defs/logical-'+a['av']);bn,bb=de(logical['properties']['business'],logical);roles={role:rec(env,'/$defs/'+role+'-'+a['av'])for role in['transport','logical','execution','domain-response','response']}
 entries.append({'unit':a['unit'],'av':a['av'],'command':a['code'],'caller':actual['caller'],'selected':rec(sr['path'],sr['pointer']),'adopted515':rec(a['source']['path'],a['source']['pointer']),'semantic':rec(semref['path'],semref['pointer']),'currentRoles':roles,'currentBusinessB':pos(bn),'nativeInputRoot':nroot,'nativePayload':pos(inode),'requiredPayload':inode.get('required',[]),'branches':[{'action':v.get('properties',{}).get('action',{}).get('const'),'required':v.get('required',[])}for v in inode.get('oneOf',[])],'actualResultLeaf':pos(rn),'resultFields':list(rn.get('properties',{})),'resultRequired':rn.get('required',[]),'businessReview':d['businessReview'],'sourceTables':d.get('sourceSelected159Tables',[]),'exactPriorRoles':sem.get('exactRoles',[])})
fields=[]
for f in p['fields']:
 cp=f['currentPosition'];ti,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==f['table']);ci,c=next((i,c)for i,c in enumerate(t['columns'])if c['name']==f['column']);fields.append({'fieldId':f['fieldId'],'label':f['label'],'read':rec(cp['path'],cp['pointer']),'model':rec(modelpath,f'/tables/{ti}/columns/{ci}'),'column':c})
bodies=['AGENTS.md','HANDOFF.md','docs/project-memory/README.md','docs/project-memory/03-跨轮次交接检查点.md','docs/project-memory/10-当前设计状态.json','docs/产品视觉交互设计/设计基础/中文与易懂办事界面规范.md','docs/system/新MES系统设计/303-U21客户工程确认授权证据条件与正式应用完整产品方案.md','docs/system/新MES系统设计/304-U21客户工程确认状态事务与跨域适用详细设计.md','docs/system/新MES系统设计/306-U21客户工程确认端云操作原归档与有权读取完整契约.md','docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','docs/system/新MES系统设计/446-U22销售客户工程四十九入口136来源与授权业务差异设计.md','docs/system/新MES系统设计/315-U22二十五岗位责任矩阵与销售六页详细设计.md','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md']
repairs='docs/system/新MES系统设计/全波次设计附件/U21完整契约/sales446/四十九入口一百四十三真实根与条件修正逐项表.csv';src=Path('docs/产品视觉交互设计/交互原型/src/domains/customerEngineering')
manifest={'revision':'SAL05-VISUAL-01','scope':'10准确身份有限独立交互代表，非全协议/六端/真实服务验收','page':rec(product,'/pages/4'),'currentPage517':rec(mem[mem['current_candidate_product_read_unification_key']]['path'],'/pages/4'),'selectedModel':rec(modelpath),'sourceDelta516':rec(mem[mem['current_domain_source_override_key']]['path']),'entries':entries,'fields':fields,'sourceRules':{'caseRootRepairs':{'path':repairs,'sha256':sha(repairs),'lineRanges':['86-92','132-138']},'applyProofPorts':'coverage459 /variants/28/semanticDesign/profile/originalBinding/currentProofPorts; current pure B retains case/verificationId; native keeps expectedCaptureDigest/acceptanceApproval','descriptionDrift':'161 observation.claimed_decision说明写unresolved，实际CHECK与当前B均为unknown；本稿按B/CHECK保unknown，不改模型'},'bodyReading':[{'path':x,'sha256':sha(x)}for x in bodies],'codeFingerprints':[],'validation':{'model':'passed','identityCount':10,'fieldCount':4,'independentTasks':36,'fixedIndependentApprovals':19,'providerSSR':'passed','providerSSRChars':7499,'chineseResultSSRVariants':29,'actualResultTopLevelProjectionChecks':29,'cssParse':'passed','minimumExplicitFontPx':12,'noPageOverflowCropping':True,'fullProtocolValidation':False,'browser':'未执行，由根负责','allSixTerminals':False}}
manifest['codeFingerprints']=[{'path':str(f.relative_to(ROOT)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}for f in sorted((ROOT/src).iterdir())if f.suffix in['.js','.jsx','.css']]
(OUT/'10准确身份来源与覆盖.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');unique=list({(x['path'],x['pointer']):x for x in nodes}.values());(OUT/'实际读源节点记录.json').write_text(json.dumps({'scope':'定点结构读取记录，不等于全部闭包正文均已人工读透','nodes':unique},ensure_ascii=False,indent=2)+'\n');print('Mapped',len(entries),'entries',len(fields),'fields',len(unique),'nodes')

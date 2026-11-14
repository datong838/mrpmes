from pathlib import Path
import json,hashlib,copy
ROOT=Path.cwd();OUT=Path(__file__).parent
OFF=Path('docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选')
SYS=Path('docs/system/新MES系统设计'); U=SYS/'全波次设计附件/U25整轮审查'
pins={}
def load(p):
 p=Path(p); b=p.read_bytes();pins[str(p)]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'lines':len(b.splitlines())};return json.loads(b)
def ptr(d,s):
 for k in s.strip('/').split('/') if s else []: d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
def save(n,d): (OUT/n).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def node(p,s):d=load(p);return {'path':str(p),'pointer':s,**pins[str(p)],'node':ptr(d,s)}
chain=[node('docs/project-memory/10-当前设计状态.json','/working_model'),node('docs/project-memory/10-当前设计状态.json','/candidate_product_read517')]
for p,s in [(U/'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','/entries/90'),(U/'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json','/entries/90'),(U/'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json','/entries/33'),(U/'eventAdopt502/613领域单元仅48准确事件边界采用502.json','/rows/90'),(U/'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','/pages/17')]:chain.append(node(p,s))
save('selection-chain.json',chain);detail=chain[4]['node']; av=detail['actionVariantKey']
files=[U/'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json',U/'boundary509/contracts/five-role.bundle.schema.json',U/'native489/contracts/future139.entry.bundle.schema.json',SYS/'全波次设计附件/U21完整契约/operations437/contracts/business.quality.measurementAttempt.cancelBeforeStart--b2c33bcb.schema.json']
index={}
def walk(d,p,s=''):
 if isinstance(d,dict):
  if '$id' in d:index[d['$id']]=(d,p,s)
  for k,v in d.items():walk(v,p,s+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(d,list):
  for i,v in enumerate(d):walk(v,p,s+'/'+str(i))
for p in files:walk(load(p),str(p))
roots=['urn:mrpmes:envelope428:'+k+'-'+av for k in ['logical','transport','execution','response','event','domain-response']]
roots += [ptr(load(detail['nativeInput']['path']),detail['nativeInput']['pointer'])['$id']]
roots += [detail['selectedFiveRoles'][k]['sourceRole']['originalRole']['uri'] for k in ['response','event']]
reg={};sources={};seen=set();refs=[]
def scan(v,base):
 if isinstance(v,dict):
  if '$ref' in v: refs.append(v['$ref']);add((base+v['$ref']) if v['$ref'].startswith('#') else v['$ref'])
  for k,w in v.items():
   if k!='$defs':scan(w,base)
 elif isinstance(v,list):
  for w in v:scan(w,base)
def add(ref):
 if ref in seen:return
 seen.add(ref);uri,_,frag=ref.partition('#');d,p,s=index[uri]
 if uri not in reg:
  reg[uri]={k:copy.deepcopy(v) for k,v in d.items() if k!='$defs'};sources[uri]={'path':p,'pointer':s,**pins[p],'retainedPointers':[]};scan(reg[uri],uri)
 if frag:
  target=ptr(d,frag);cur=reg[uri];parts=frag.strip('/').split('/')
  for k in parts[:-1]:cur=cur.setdefault(k,{})
  cur[parts[-1]]=copy.deepcopy(target);sources[uri]['retainedPointers'].append(frag);scan(target,uri)
for r in roots:add(r)
checks=[]
for uri,data in reg.items():
 original=index[uri][0]; checks.append({'resource':uri,'baseSame':all(data[k]==v for k,v in original.items() if k!='$defs'),'retainedFragmentsSame':all(ptr(data,s)==ptr(original,s) for s in sources[uri]['retainedPointers'])})
save('cancel-five-role-catalog.json',{'kind':'original selected592 cancel closure; unused defs omitted; no ref rewrite','actionVariantKey':av,'roots':roots,'registry':reg,'sources':sources,'referenceTargetsVisited':sorted(seen),'runtimePermissionIssued':False})
save('catalog-finite-check.json',{'resourceCount':len(reg),'distinctReferenceCount':len(set(refs)),'resolvedTargetCount':len(seen),'originalSubtreeChecks':checks,'allSame':all(c['baseSame'] and c['retainedFragmentsSame'] for c in checks),'scope':'only original subtree identity and ref closure; no runtime, complete JSONSchema, SQL or business execution assertion'})
business=load(files[3]);native=ptr(load(detail['nativeInput']['path']),detail['nativeInput']['pointer']);save('exact-business-and-native.json',{'B':business,'nativeRequest':native,'resultNode':ptr(load(U/'boundary509/contracts/five-role.bundle.schema.json'),'/$defs/output-5d1eca6be5a506acfce2a405/$defs/nc8117c2635bb6a5da8f849b3/properties/result'),'difference':'cancel has 5 required fields, notStarted and fence original refs; no outcomes in public R'})

refs=[]
def allrefs(x):
 if isinstance(x,dict):
  if '$ref' in x:refs.append(x['$ref'])
  for v in x.values():allrefs(v)
 elif isinstance(x,list):
  for v in x:allrefs(v)
for v in reg.values():allrefs(v)
for ref in refs:
 u,_,frag=ref.partition('#');ptr(reg[u],frag)
r={k:'urn:mrpmes:envelope428:'+v+'-'+av for k,v in [('logical','logical'),('transport','transport'),('execution','execution'),('response','response'),('event','event'),('domainResponse','domain-response')]}
contract={'actionVariantKey':av,'commandCode':detail['commandCode'],'roots':r,'registry':reg,'sources':sources,'refs':refs,'boundary':{'exactSelected592Closure':True,'unusedDefsOmitted':True,'globalIssuer':False,'domainCommit':False}}
(OUT.parents[1]/'本地取消执行/cancelExecutionContracts.json').write_text(json.dumps(contract,ensure_ascii=False,indent=2)+'\n')
save('source-pins.json',pins)
save('catalog-finite-check.json',{'resources':len(reg),'literalRefs':len(refs),'allRefsResolve':True,'originalSubtreeChecks':checks,'allSame':all(c['baseSame'] and c['retainedFragmentsSame'] for c in checks),'scope':'source subtree/ref extraction only, not full JSONSchema or runtime'})
print({'resources':len(reg),'refs':len(refs)})

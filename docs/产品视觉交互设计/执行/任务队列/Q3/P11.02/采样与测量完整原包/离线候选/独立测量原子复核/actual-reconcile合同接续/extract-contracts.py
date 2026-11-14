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
for p,s in [(U/'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','/entries/92'),(U/'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json','/entries/92'),(U/'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json','/entries/35'),(U/'eventAdopt502/613领域单元仅48准确事件边界采用502.json','/rows/92'),(U/'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','/pages/17')]:chain.append(node(p,s))
save('selection-chain.json',chain);detail=chain[4]['node']; av=detail['actionVariantKey']
files=[U/'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json',U/'boundary509/contracts/five-role.bundle.schema.json',U/'native489/contracts/future139.entry.bundle.schema.json',SYS/'全波次设计附件/U21完整契约/operations437/contracts/business.quality.measurementAttempt.reconcileUnknown--b2c33bcb.schema.json']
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
save('reconcile-five-role-catalog.json',{'kind':'original selected592 reconcile closure; unused defs omitted; no ref rewrite','actionVariantKey':av,'roots':roots,'registry':reg,'sources':sources,'referenceTargetsVisited':sorted(seen),'runtimePermissionIssued':False})
save('catalog-finite-check.json',{'resourceCount':len(reg),'distinctReferenceCount':len(set(refs)),'resolvedTargetCount':len(seen),'originalSubtreeChecks':checks,'allSame':all(c['baseSame'] and c['retainedFragmentsSame'] for c in checks),'scope':'only original subtree identity and ref closure; no runtime, complete JSONSchema, SQL or business execution assertion'})
business=load(files[3]);native=ptr(load(detail['nativeInput']['path']),detail['nativeInput']['pointer']);save('exact-business-and-native.json',{'B':business,'nativeRequest':native,'resultNode':ptr(load(U/'boundary509/contracts/five-role.bundle.schema.json'),'/$defs/output-5d1eca6be5a506acfce2a405/$defs/n27d0021e7a3f70e4208d9792/properties/result'),'difference':'reconcile requires originalExecutionKey and non-null reconciliationApproval; no measurementInputRevisionIds in B'})
sem=load(U/'coverage459/395动作404精确原父三角色及137对齐职责.json')['variants'][92];save('semantic-actor-original.json',sem)
old=load(OFF/'独立测量事务角色复核/actual-outcome合同接续/161-full-nodes-and-raw-content-roles.json');modelp=old['model']['path'];model=load(modelp)
names=set(old['tables'])|{'domain_draft','domain_draft_revision','draft_dependency_snapshot','draft_dependency_snapshot_item','approval_command_binding','draft_validation_report','draft_validation_dependency_set','draft_validation_dependency_member','draft_validation_issue','approval_instance','approval_step','approval_route_node','user_account','employee','access_assignment_revision'}
tables={t['name']:{'pointer':'/tables/'+str(i),'table':t} for i,t in enumerate(model['tables']) if t['name'] in names};roles={}
for k,v in old['originalDomainRoles'].items():roles[k]={'path':v['path'],**pins.get(v['path'],{}),'schema':load(v['path'])};roles[k].update(pins[v['path']])
save('161-full-nodes-and-domain-roles.json',{'model':{'path':modelp,**pins[modelp]},'tables':tables,'originalDomainRoles':roles,'source84IsCurrent161Issuer':False})
for n in ['266-U21现场采样物理尝试样件保管复测与结果消费详细方案.md','267-U21样件生命周期十三实体逐件效果与真实控制桥整合.md','268-U21物理来源全字段封闭内容与实际检测人未知设计.md','269-U21采样物理尝试与样件处置十一公开契约设计.md','270-U21测量真实逐件效果未测量来源与复测结果选择设计.md']:
 p=SYS/n;b=p.read_bytes();pins[str(p)]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'lines':len(b.splitlines()),'readRange':'full'}
for n in ['本地测量工作单元3/physicalMeasurementUnit.mjs','本地测量工作单元3/actualOutcomeOriginalRegistry.mjs','本地测量工作单元3/outcomeAction.mjs','本地测量工作单元3/outcomeStorage.mjs','本地测量工作单元4/measurementActionCoordinator.mjs','physicalTransitions.mjs','来源/physicalSources.mjs']:
 p=OFF/n
 if p.exists():b=p.read_bytes();pins[str(p)]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'lines':len(b.splitlines())}
save('source-pins.json',pins)
print(json.dumps({'catalogResources':len(reg),'distinctRefs':len(set(refs)),'nodesSame':all(c['baseSame'] and c['retainedFragmentsSame'] for c in checks),'tables':len(tables),'sourcePins':len(pins)}))

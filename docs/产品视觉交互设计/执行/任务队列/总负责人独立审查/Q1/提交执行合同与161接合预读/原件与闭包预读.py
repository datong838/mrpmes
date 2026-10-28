from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).resolve().parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源';E=next(P.rglob('*f5c5ec03*.json'));pins={};h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def read(p):pins[str(p.relative_to(R))]=h(p);return json.loads(p.read_text())
def save(n,d):(O/n).write_text(json.dumps(d,ensure_ascii=False,indent=2))
def ptr(x,p):
 for k in p.lstrip('/').split('/')if p else []:x=x[int(k)]if isinstance(x,list)else x[k.replace('~1','/').replace('~0','~')]
 return x
entry=read(E);assert h(E)=='6acc8cec12a72d2de6bbc52030bd25621fb5d2aa0ef67b45093ef963cbc004e2';save('f5c5准确只读入口原件.json',entry);memory=read(R/'docs/project-memory/10-当前设计状态.json');modelrel=memory['working_model']['path'];m=read(R/modelrel);assert h(R/modelrel)=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';save('161确读原表节点.json',{'source':modelrel,'SHA':h(R/modelrel),'nodes':[{'pointer':'/tables/'+str(i),'node':m['tables'][i]}for i in [60,61,107,108,233,244,282,283,284,517]]})
# Trace the precise selected schema pins, not a code-name guess.
selection=[]
for x in entry['selectionChain']:
 pin=x['pin'];f=R/pin['path'];d=read(f);node=ptr(d,pin['pointer']);selection.append({'source':pin,'actualSHA':h(f),'SHAEqualsPin':h(f)==pin['sha256'],'nodeEqualsEntry':node==x['row'],'node':node})
save('516到515继承准确核.json',selection)
over=memory['candidate_source_column_deltas516'];d=read(R/over['path']);save('516当前目录权责原节点.json',{'source':over,'pointer':'/currentDirectorySourceAndWriters','node':d['currentDirectorySourceAndWriters']})
catp=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseContractCatalog.json';cat=read(catp);resources={x['resourceId']:x for x in cat['schemaResources']};origDocs={};matches=[]
for u,r in resources.items():
 p=R/r['pin']['path'];doc=origDocs.setdefault(str(p),read(p));node=ptr(doc,r['pin']['pointer']);matches.append({'uri':u,'pin':r['pin'],'actualSHA':h(p),'nodeEqualsPinnedCatalog':node==r['schema'],'fileSHAEqualsPin':h(p)==r['pin']['sha256']})
assert all(x['nodeEqualsPinnedCatalog']and x['fileSHAEqualsPin']for x in matches)
old='62d7c5b6c109b5a77e3e2d2b7d82ac1547cb45c24fb21adffedbf36e9bcde7b3';current=memory['working_model']['sha256'];direct={};deps={}
def walk(v,p=''):
 yield p,v
 if isinstance(v,dict):
  for k,x in v.items():yield from walk(x,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(v,list):
  for i,x in enumerate(v):yield from walk(x,p+'/'+str(i))
for u,r in resources.items():
 hits=[p for p,v in walk(r['schema'])if isinstance(v,str)and v==old]
 if hits:direct[u]={'pin':r['pin'],'constantPointers':hits}
 deps[u]={v['$ref'].split('#')[0]or u for _,v in walk(r['schema'])if isinstance(v,dict)and '$ref'in v}
changed=set(direct)
while True:
 nex=changed|{u for u,ds in deps.items()if ds&changed}
 if nex==changed:break
 changed=nex
roleAssessment=[]
for role,pin in entry['originalContract']['fiveRolePins'].items():
 u=pin['uri'];roleAssessment.append({'role':role,'URI':u,'inModelOrReverseFrontier':u in changed,'reason':'actual old model constant/ref propagation'if u in changed else'no old-model/ref dependency in this exact role; actual role byte/semantic conformity still required'})
save('原46资源与161模型依赖前沿.json',{'all46OriginalsRechecked':matches,'oldModelSHA':old,'currentModelSHA':current,'directModelResources':direct,'referenceReverseFrontier':sorted(changed),'fiveRoleAssessment':roleAssessment,'scope':'frontier in selected 46-resource graph, not proposed mass rewrite/new IDs; exact submit-only candidate must scope its own new resources'})
save('原B结果与五角色边界.json',entry['originalContract']);pinObservations=[{'path':x['path'],'historicalSHA':x['sha256'],'currentSHA':h(Path(x['path']))if Path(x['path']).exists()else None,'note':'f5c5 implementation pin is historical; canonical stage is WIP and not executed by this review'}for x in entry['pins']];save('历史实现pin与当前分责.json',pinObservations);save('起pin.json',pins);print('source pins',len(pins),'46 originals',len(matches),'direct model',len(direct),'reverse frontier',len(changed),'roles',[(x['role'],x['inModelOrReverseFrontier'])for x in roleAssessment])

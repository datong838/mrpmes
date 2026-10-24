# coding: utf-8
"""VIS334 fixed-import responsibility graph pins, not a command/result producer."""
import json,hashlib,sys
from pathlib import Path
R=Path(__file__).resolve().parents[3];V=R/'docs/产品可视化';P=V/'原型'
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def pin(p,ptr=''):return dict(path=p,sha256=sha(p),pointer=ptr)
cache={}
def resolve(r):
 assert sha(r['path'])==r['sha256']
 if r['path'] not in cache:cache[r['path']]=load(r['path'])
 d=cache[r['path']]
 for k in r.get('pointer','').split('/')[1:]:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
s=load('docs/project-memory/10-当前设计状态.json');product=load('docs/产品可视化/原型/public/data/product.json');assert product['model']==s['working_model'];resolve(product['model'])
forms=load('docs/产品可视化/原型/public/data/forms.json')['actions'];guides=load('docs/产品可视化/原型/public/data/result-guides.json')['actions'];bindings=[]
for code in ['import.preview','import.commitValidated']:
 a=next(a for a in product['actions'] if a['code']==code);e=next(e for e in product['entries'] if e['unitKey']==a['unit']);page=next(p for p in product['pages'] if p['pageId']=='ADM-02');surf=next(x for x in page['actualActions'] if x['unit']==a['unit']);f=next(x for x in forms if x['unit']==a['unit']);g=next(x for x in guides if x['unit']==a['unit']);assert f['selection']=='516-fixed-import-native.oneOf/1' and f['rootSource']['pointer'].endswith('/oneOf/1');assert surf['exposedAsButton'] and a['caller']=='interactive_main';ss=resolve(surf['selectedPosition']);assert ss['unitKey']==a['unit'] and ss['actionVariantKey']==a['av'];resolve(a['source']);bindings.append(dict(action=a,entry=e,surface=surf,form=f,guide=g,businessSchema=resolve(f['rootSource']),originalResponse=resolve(g['rootSource'])))
D=bindings[0]['action']['source']['path'];directory=load(D);deltas=[dict(reference=pin(D,'/minimalDeltas/'+str(i)),definition=directory['minimalDeltas'][i]) for i in range(3)]
routeSource=directory['minimalDeltas'][2]['actualCurrentRoutes'];routesRaw=resolve(routeSource);assert len(routesRaw)==61 and all(x['commandCode']!='energy.confirmReading' for x in routesRaw);routes=[]
for i,r in enumerate(routesRaw):
 a=next(a for a in product['actions'] if a['unit']==r['unitKey']);assert (a['code'],a['av'])==(r['commandCode'],r['actionVariantKey'])
 # Verify all explicit role pins as actual source nodes, without claiming all target-domain semantics read.
 for role,x in r['targetFiveSchemas'].items():resolve(x)
 routes.append(dict(unit=a['unit'],av=a['av'],code=a['code'],actionSource=a['source'],reference={**routeSource,'pointer':routeSource['pointer']+'/'+str(i)},targetRoles={k:{z:x[z] for z in ['path','sha256','pointer']} for k,x in r['targetFiveSchemas'].items()}))
prose=[]
for p,reading in [('docs/system/新MES系统设计/293-U21导入六版精确合同与平面多行组装完整设计.md','全文§1–7及自审补强；旧006/模型91为历史，原组装/血缘原则复用但不把旧key算法推广新目标'),('docs/system/新MES系统设计/512-完整写路径导入范围与能源工作流重复入口修正设计.md','§1–4完整；§5–6定位和后续MEM428/429补充，历史139/592非现行数量；本图按516＋502实际61来源')]:prose.append(dict(reference=pin(p),actualReading=reading))
refs={'directory':pin(D,'/families/IMPORT'),'preview':bindings[0]['form']['rootSource'],'commit':bindings[1]['form']['rootSource'],'preview_result':{**bindings[0]['guide']['rootSource'],'pointer':bindings[0]['guide']['rootSource']['pointer']+'/oneOf/1'},'commit_result':{**bindings[1]['guide']['rootSource'],'pointer':bindings[1]['guide']['rootSource']['pointer']+'/oneOf/1'},'routes':routeSource,'unknown_delta':deltas[0]['reference'],'fixed_delta':deltas[1]['reference'],'target_delta':deltas[2]['reference'],'assembly':prose[0]['reference'],'modes':prose[1]['reference']}
for ref in refs.values():
 if ref['path'].endswith('.json'):resolve(ref)
 else:assert sha(ref['path'])==ref['sha256']
data=dict(revision='VIS334-fixed-import-journey',modelSource=product['model'],selectionSource=product['source']['actions'],bindings=bindings,routes=routes,routeSource=routeSource,currentDeltas=deltas,prose=prose,references=refs,actualCalls=0,actualOutputAllowed=False)
text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';out=P/'src/fixed-import-journey-sources.json';proof=V/'核查/固定导入职责图来源验证.json';proofText=json.dumps(dict(revision=data['revision'],passed=True,modelSource=data['modelSource'],nodesBoundToActualCommands=2,generalRouteGuards=61,modeWarning='per_row原wire表示完整业务unit，不是单CSV物理行；不按60旧enum或全部代码开放',rawResponseUnchanged=True,currentDeltasMaterializedAsNewSchema=False,actualReading=prose,bindings=[dict(code=b['action']['code'],unit=b['action']['unit'],av=b['action']['av'],B=b['form']['rootSource'],R=b['guide']['rootSource'],selected=b['surface']['selectedPosition']) for b in bindings],routeSource=routeSource,sourceOutputSha256=hashlib.sha256(text.encode()).hexdigest(),generatorSha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),browserExecuted=False),ensure_ascii=False,indent=2)+'\n'
for p,t in [(out,text),(proof,proofText)]:
 if '--check' in sys.argv:assert p.read_text()==t,str(p)
 else:p.write_text(t)
print(json.dumps(dict(passed=True,actualCommands=2,routeGuards=61,checkOnly='--check' in sys.argv)))

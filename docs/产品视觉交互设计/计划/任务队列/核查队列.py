from pathlib import Path
import json,csv,re,collections,hashlib
O=Path(__file__).resolve().parent;R=O.parents[3]
def load(p):return json.loads(p.read_text())
j=load(O/'263子波任务队列.json');m=load(O/'冻结基线与分配.json');rows=j['rows'];base=list(csv.DictReader((O.parent/'子波次总表.csv').open(encoding='utf-8-sig')));errors=[]
if {r['id'] for r in rows}!={r['子波次'] for r in base}:errors.append('original IDs differ')
if len(rows)!=263 or len({r['id'] for r in rows})!=263:errors.append('count/duplicate')
if set(r['status'] for r in rows)-{'已完成','部分完成','待做'}:errors.append('invalid status')
for r in rows:
 for key in ['inputs','deliverable','acceptance','writeAllow','remaining','evidence','basis']:
  if not r[key]:errors.append([r['id'],key])
 for p in r['evidence']:
  if not (R/p).exists():errors.append(['missing evidence',p])
 if not (R/r['inputs']['originalSubplan']).exists():errors.append(['missing plan',r['id']])
for a in m['technicalSelections']:
 if hashlib.sha256((R/a['path']).read_bytes()).hexdigest()!=a['sha256']:errors.append(['authority drift',a['path']])
qids={r['id']:r['queue'] for r in rows};graph={r['id']:set() for r in rows};graph.update({f'P{i:02}':set() for i in range(27)})
for r in rows:
 graph[r['wave']].add(r['id'])
 for key in ['主波硬门槛','直接子波次前置']:
  for dep in re.findall(r'P\d{2}(?:\.[A-Z]?\d+)?',r['originalDependencies'][key]):
   if dep not in graph:errors.append(['unknown dependency',r['id'],dep])
   else:graph[r['id']].add(dep)
seen=set();visiting=set()
def visit(n):
 if n in visiting:errors.append(['cycle',n]);return
 if n in seen:return
 visiting.add(n)
 for dep in graph[n]:visit(dep)
 visiting.remove(n);seen.add(n)
for n in graph:visit(n)
# Cross-queue dependencies pointing to Q1 are integration/review, never peer waiting.
peer=[];review=[]
for r in rows:
 for dep in graph[r['id']]:
  if dep in qids and qids[dep]!=r['queue']:
   (review if 'Q1' in [r['queue'],qids[dep]] else peer).append([r['id'],dep])
if peer:errors.append(['peer waiting',peer])
owners=collections.defaultdict(list)
for q,v in m['queues'].items():
 for d in v['domains']:owners[d].append(q)
actual={p.name for p in (R/'docs/产品视觉交互设计/交互原型/src/domains').iterdir() if p.is_dir()}
if any(len(q)!=1 for q in owners.values()) or actual-set(owners):errors.append('domain ownership overlap/missing')
goals=[]
for n in range(1,6):
 f=O/f'模块{n}-交接与执行机制.md';g=load(O/f'模块{n}-Goal原文.json');goals.append(g['objective'])
 if g['objective'] not in f.read_text():errors.append(['goal handoff mismatch',n])
 if g['tokenBudget'] is not None:errors.append('unexpected budget')
 h=load(O/f"{'Q1' if n==5 else 'Q'+str(n+1)}-首包合同.json")
 if not (R/h['source']).exists():errors.append(['missing head source',h['source']])
 if len(h['commands'])<2:errors.append('head identity missing')
if len(set(goals))!=5:errors.append('duplicate goals')
result={'scope':'任务规划/目录与依赖静态核查；非产品业务验收或263全文合同读透','rows':len(rows),'originalIdsPreserved':not bool({r['id'] for r in rows}^{r['子波次'] for r in base}),'mainWaves':27,'statuses':dict(collections.Counter(r['status'] for r in rows)),'queues':dict(collections.Counter(r['queue'] for r in rows)),'dependencyNodes':len(graph),'dependencyEdges':sum(map(len,graph.values())),'sharedFoundationAndFinalGateEdges':len(review),'businessModulesQ2toQ5DirectWaitEdges':peer,'q1Executor':'模块5','finalGateReviewer':'总负责人','fiveModuleZeroDependencyClaim':False,'ownedDomains':len(owners),'goalsDistinct':len(set(goals))==5,'errors':errors,'pass':not errors}
(O/'逐项队列核查.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False));assert not errors

from pathlib import Path
import json,hashlib,sys
P=Path(__file__).resolve().parent;R=next(x for x in P.parents if (x/'HANDOFF.md').exists());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();load=lambda p:json.loads(p.read_text())
s=P/'标准工具复核';d=load(s/'修订3标准引擎复核结果.json');m=load(s/'修订3工具来源与版本.json');checks=[]
def check(n,v):assert v,n;checks.append({'name':n,'passed':True})
for p,h in m['currentToolSHA'].items():check('current tool SHA '+p,sha(R/p)==h)
check('result current script SHA',d['toolPins']['script']==sha(s/'standard_amendment3_review.py'))
check('result current bridge helper SHA',d['toolPins']['bridgeHelper']==sha(R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/standard_review.py'))
check('result current Node bridge SHA',d['toolPins']['bridgeNode']==sha(s/'node-pattern-bridge.mjs'))
for p,h in load(s/'修订3完整标准复核输入SHA.json').items():check('frozen standard input '+p,sha(R/p)==h)
check('76 schema actual dialect known',len(d['schemaChecks'])==76 and all(x['dialect']['known']for x in d['schemaChecks']))
check('check_schema native and bridged, constructors',all(x['nativeCheckSchema']['passed']and x['bridgedCheckSchema']['passed']and x['constructed']for x in d['schemaChecks']))
check('8206 refs no implicit retrieve',d['referenceLookup']['count']==8206 and not d['referenceLookup']['failures']and not d['implicitRetrieveAttempts'])
check('all15 teaching cases',len(d['cases'])==15 and all(c['matchedExpectation']for c in d['cases']))
check('14 actual table representatives restore R1 envelope shape',len(d['nonSpecEnvelopeCases'])==14 and all(c['amendment3Valid']and not c['amendment2Valid']for c in d['nonSpecEnvelopeCases']))
check('spec four controls',len(d['specEnvelopeControls'])==4 and all(c['matchedExpectation']for c in d['specEnvelopeControls']))
check('seven projection controls',len(d['physicalProjectionCases'])==7 and all(c['matchedExpectation']for c in d['physicalProjectionCases']))
check('deep ref retains ECMA bridge',d['bridgeWitness']['positive']and d['bridgeWitness']['trailingLFRejected'])
check('only3 formats',d['formatsEnabled']==['date','date-time','uuid'])
check('no source/report/runtime claims',not d['sourceComplete']and not d['reportAuthorized']and not d['runtimeAdopted']and not d['codecCompatibilityProven'])
for p in d['allOriginalSourceSHA']:check('standard source unchanged '+p['path'],sha(R/p['path'])==p['sha256'])
x={'scope':'current report/script/helper/input SHA and actual standard result recap only','passed':len(checks),'checks':checks,'schemaShapeAndFiniteSemanticsSeparated':True,'sourceComplete':False,'reportAuthorized':False};text=json.dumps(x,ensure_ascii=False,indent=2)+'\n';f=P/'标准工具最终回核.json'
if '--check'in sys.argv:assert f.read_text()==text
else:f.write_text(text)
print(json.dumps({'passed':len(checks),'standardCases':15,'qualification':False}))

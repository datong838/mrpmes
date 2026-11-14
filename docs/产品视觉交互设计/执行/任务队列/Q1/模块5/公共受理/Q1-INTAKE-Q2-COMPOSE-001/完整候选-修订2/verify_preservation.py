from pathlib import Path
import hashlib,json
P=Path(__file__).resolve().parent;ROOT=next(p for p in P.parents if (p/'HANDOFF.md').exists());OLD=P.parent/'完整候选';snap=json.loads((P/'修订2输入与旧包保全.json').read_text());h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();checks=[]
for v in snap['oldFiles']:checks.append({'kind':'old-package','path':str((OLD/v['file']).relative_to(ROOT)),'expected':v['sha256'],'actual':h(OLD/v['file'])})
for v in snap['rootOriginalRedPins']:checks.append({'kind':'root-original-red','path':v['path'],'expected':v['sha256'],'actual':h(ROOT/v['path'])})
tool=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';manifest=json.loads((tool/'工具与结果SHA.json').read_text());index={v['file']:v for v in manifest}
for name in ['Q2标准复核输入SHA.json','Q2标准引擎复核结果.json','q2_standard_review.py','standard_review.py']:
 v=index[name];checks.append({'kind':'old-standard-tool','path':str((tool/name).relative_to(ROOT)),'expected':v['sha256'],'actual':h(tool/name)})
for row in checks:row['matched']=row['expected']==row['actual']
standard=P/'标准工具复核';result=json.loads((standard/'修订2标准引擎复核结果.json').read_text());script=standard/'standard_amendment2_review.py';helper=tool/'standard_review.py';bridge=standard/'node-pattern-bridge.mjs';new_tool_consistent={'script':result['toolPins']['script']==h(script),'helper':result['toolPins']['bridgeHelper']==h(helper),'bridge':result['toolPins']['bridgeNode']==h(bridge)}
version_probe=next(c for c in result['physicalProjectionCases']if 'LF'in c['name']);assert version_probe['physicalVersionCodepoints']==[49,10]
value={'candidateAmendment':2,'checks':checks,'allOldArtifactsPreserved':all(x['matched']for x in checks),'newStandardScriptPinsCurrent':new_tool_consistent,'tailLFActualCodepoints':version_probe['physicalVersionCodepoints'],'originalRoot33And125Preserved':True,'adopted':False};(P/'旧包与首红最终保全.json').write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n');assert value['allOldArtifactsPreserved']and all(new_tool_consistent.values());print(json.dumps({'oldArtifacts':len(checks),'preserved':True,'standardToolPinsCurrent':True,'rootReviewStillRequired':True}))

from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[3];V=R/'docs/产品可视化';P=json.loads((V/'数据/现行产品与准确动作.json').read_text())
# Editorial review presentation choices, not a formal IAM or offline allowlist.
field={
'SAL-05':['customerConfirmation.recordResponse','customerConfirmation.verifyResponse','customerAuthority.recordClaim','customerAuthority.verifyClaim'],
'SHOP-01':['production.startExecution','production.changeExecutionPhase','production.finishExecution'],
'SHOP-02':['production.report.createDraft','production.report.reviseDraft','production.submitReport'],
'SHOP-03':['resource.recordActualObservation','resource.clearActualHold'],
'QLT-01':['quality.openInspection','quality.inspection.createDraft','quality.inspection.reviseDraft'],
'QLT-02':['quality.samplingCollection.record','quality.measurementAttempt.reserve','quality.measurementAttempt.recordStarted','quality.measurementAttempt.cancelBeforeStart','quality.measurementAttempt.recordOutcome','quality.measurementAttempt.reconcileUnknown','quality.samplePiece.transferCustody','quality.samplePiece.extendRetention','quality.samplePiece.dispose','quality.samplingCollection.resolveAvailability','quality.samplingCollection.appendAmendment','inspection.submitResult'],
'QLT-03':['quality.approveDisposition'],
'QLT-04':['qualityCase.register','qualityCase.submitMeasure','qualityCase.verifyEffectiveness'],
'MOLD-01':['mold.accept'],
'MOLD-02':['mold.prepareCustodyTransfer','mold.dispatchCustodyTransfer','mold.cancelPreparedCustodyTransfer','mold.reconcileCustody'],
'MOLD-03':['mold.recordUse','mold.createMaintenanceRequest','mold.reviseMaintenanceRequest','mold.startMaintenance','mold.completeMaintenance','mold.cancelMaintenanceRequest','mold.stopMaintenance'],
'WH-01':['receipt.registerTemporary','receipt.confirmActual','receipt.registerUnplanned'],
'WH-02':['inventory.moveLocation','inventory.issueReserved','inventory.returnMaterial','material.transferCustody'],
'WH-03':['inventory.recordPhysicalCount','inventory.recordDiscoveredCountLine','inventory.recordRecount','inventory.approveCount'],
'WH-04':['delivery.postShipment','delivery.postPieceShipment'],
'WH-05':['transport.event.record','transport.event.admit','return.receiveIsolated'],
'FIN-01':['commercial.approveAllowance'],
'FIN-04':['fundPlan.approve','fundPlan.returnForRevision'],
'EQ-01':['equipment.recordCommissioning'],
'EQ-02':['maintenance.createDraft','maintenance.reviseDraft','maintenance.registerDraft','maintenance.report','maintenance.assign','maintenance.acceptAssignment','maintenance.declineAssignment','maintenance.startWork','maintenance.recordPartUse','maintenance.submitCompletion','maintenance.stopWork'],
'EQ-03':['maintenance.recordAcceptance','equipment.restoreAccepted'],
'ENE-01':['energy.reading.observe','energy.reading.confirm','energy.reading.correct','energy.reading.withdraw'],
'DOC-01':['file.requestReadGrant'],
'DOC-02':['wiki.acknowledgeRead'],
'MGT-02':['improvement.acceptResponsibility','improvement.declineResponsibility','improvement.submitMeasureResult','improvement.verify']}
touchPages={'SHOP-01','SHOP-02','SHOP-03','QLT-02','MOLD-02','MOLD-03','WH-01','WH-02','WH-03','WH-04','EQ-02','EQ-03','ENE-01'}
# Independent approval and management transfer preparation remain mobile tasks, not workstation production input.
touchExcluded={'inventory.approveCount','equipment.restoreAccepted','maintenance.assign','quality.measurementAttempt.reconcileUnknown','quality.samplePiece.extendRetention','quality.samplePiece.dispose','quality.samplingCollection.appendAmendment'}
byUnit={a['unit']:a for a in P['actions']};pageByUnit={}
for page in P['pages']:
 for a in page['actualActions']:pageByUnit.setdefault(a['unit'],[]).append((page,a))
for pageId,codes in field.items():
 page=next(p for p in P['pages'] if p['pageId']==pageId)
 available={byUnit[a['unit']]['code'] for a in page['actualActions'] if a.get('exposedAsButton')}
 assert set(codes)<=available,(pageId,set(codes)-available)
rows=[]
for index,a in enumerate(P['actions']):
 locations=pageByUnit.get(a['unit'],[]);human=any(v.get('exposedAsButton') for _,v in locations) and a['caller'] in ['interactive_main','interactive_subtask']
 mobile=human and any(a['code'] in field.get(p['pageId'],[]) for p,_ in locations)
 touch=human and any(p['pageId'] in touchPages and a['code'] in field.get(p['pageId'],[]) and a['code'] not in touchExcluded for p,_ in locations)
 rows.append({'unit':a['unit'],'av':a['av'],'code':a['code'],'pages':[p['pageId'] for p,_ in locations],'desktop':human,'web':human and a['code']!='mold.receiveCustodyTransfer','mobile':mobile,'touch':touch,'management':False,'edge':False,'nativeDesktopOnly':a['code']=='mold.receiveCustodyTransfer','sourcePointer':'/actions/'+str(index)+'/source'})
sources=[]
for name in ['30-字段权限状态与责任矩阵.md','31-全域页面组件与交互合同.md','75-U18桌面客户端与AI工作空间详细方案.md','77-U18端云数据归属离线设备与安全生命周期.md']:
 p=R/'docs/system/新MES系统设计'/name;sources.append({'path':str(p.relative_to(R)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reading':'全文复读；历史模型数字不覆盖10现行161'})
output={'revision':'VIS-0001','kind':'前端展示编排候选，不是正式终端权限/业务白名单','basis':'30/31/75/77与各已读域岗当前准确职责；本端子任务集合是待产品评审的展示取舍，不宣称原文逐条正式授予终端权。完整业务能力保留专业端。','sources':sources,'unitSourceData':{'path':'docs/产品可视化/数据/现行产品与准确动作.json','sha256':hashlib.sha256((V/'数据/现行产品与准确动作.json').read_bytes()).hexdigest(),'meaning':'逐row的sourcePointer准确指向同unit原出处；不重复复制613份来源路径'},'offlineFormalAllowlist':[],'runtimeAdmission':False,'roleMatrixComplete':False,'rows':rows}
(V/'原型/src/terminal-design.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'units':len(rows),'mobileTaskCandidates':sum(r['mobile'] for r in rows),'touchTaskCandidates':sum(r['touch'] for r in rows),'runtimeAdmission':False},ensure_ascii=False))

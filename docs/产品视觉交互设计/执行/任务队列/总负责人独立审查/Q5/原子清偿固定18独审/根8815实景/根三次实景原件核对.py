from pathlib import Path
import json,hashlib
from decimal import Decimal
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');p=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/原子清偿固定18独审/根8815实景';checks=[]
def ck(n,v):
 checks.append({'name':n,'pass':bool(v)});assert v,n
sha=lambda raw:hashlib.sha256(raw).hexdigest()
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
names=['首件完整原件-办理后页面原文.json','第二件反向7-页面完整原文.json','第三件新收入退款11-页面完整原文.json'];ds=[json.loads((p/n).read_text()) for n in names]
for i,d in enumerate(ds):
 e=d['effect'];res=e['result'];ck(f'{i} actual full B digest',sha(canon(d['business']))==d['requestDigest']==e['requestDigest']);ck(f'{i} actual response digest',sha(canon(e['response']))==e['responseDigest']);ck(f'{i} snapshot same original request/response',e['snapshotBody']['request']==d['business'] and e['snapshotBody']['response']==e['response'])
 ck(f'{i} payment immutable version',res['paymentVersion']=='9007199254742093' and e['budgetAfter']['afterBudgetSnapshot']['payment']['paymentVersionAdvanced'] is False)
 ck(f'{i} no bank command or second effect',e['recipientOutcome']['bankCommandSent'] is False and e['recipientOutcome']['replayedAsNewEffect'] is False)
 ck(f'{i} native/global boundary retained',e['nativeSourceUsedGatesPassed'] is False and e['budgetAfter']['nativeExecutionAuthorized'] is False and e['budgetAfter']['newGlobalCommittedReadViewAsserted'] is False and e['budgetAfter']['futureAllowanceGranted'] is False)
 ck(f'{i} all actual document bodies hash',all(sha(canon(x['body']))==x['reference']['digest'] for x in e['documents']))
 ck(f'{i} actual allocation full37 columns',all(len(x)==37 for x in e['objects']['payroll_payment_allocation']))
 ck(f'{i} actual control full17 columns',all(len(x)==17 for x in e['objects']['payroll_liability_control']))
first,rev,refund=[d['effect'] for d in ds]
ck('root own35+15 not author50+20', [x['payrollAmount'] for x in first['result']['matches']]==['35.0000','15.0000'])
ck('first original payment budget2950',first['budgetAfter']['afterBudgetSnapshot']['payment']['remainingAmount']=='2950.0000')
oldStatement='19100000-0000-4000-8000-000000000900';oldAllocation='19300000-0000-4000-8000-000000000033';oldPayment='19100000-0000-4000-8000-000000000903'
for e,kind,amount in [(rev,'reverse','7.0000'),(refund,'refund','11.0000')]:
 m=e['result']['matches'][0];ck(kind+' keeps actual original statement/allocation',m['statementId']==oldStatement and m['originalAllocationId']==oldAllocation and m['kind']==kind and m['payrollAmount']==amount)
ck('reverse7 releases original payment7',rev['result']['paymentId']==oldPayment and rev['budgetAfter']['afterBudgetSnapshot']['payment']['remainingAmount']=='7.0000')
ck('refund11 consumes independent incoming leaving9',refund['result']['paymentId']!=oldPayment and refund['budgetAfter']['afterBudgetSnapshot']['payment']['remainingAmount']=='9.0000')
rows=refund['dataAfter']['payrollAllocations'];used=sum((Decimal(x['payment_amount'])*(-1 if x['allocation_kind']=='reverse' else 1) for x in rows if x['payment_id']==oldPayment),Decimal(0));ck('refund does not release old outgoing',Decimal(70)-used==Decimal(7))
rootPaid=sum((Decimal(x['payroll_amount'])*(1 if x['allocation_kind']=='allocate' else -1) for x in rows if x['liability_root_id']==oldStatement),Decimal(0));ck('current root net paid87',rootPaid==Decimal(87));ck('three commands only5 allocation facts including original',len(rows)==5)
raw0=(p/names[0]).read_bytes();raw1=(p/'首件完整原件-反向退款后页面原文.json').read_bytes();ck('first full original exact bytes after both successors',raw0==raw1 and len(raw0)==778608)
index=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.03/02-原发布责任与原款清偿核实/当前有界交稿证据索引.json';doc=json.loads(index.read_text())
for x in doc['evidencePins']:
 q=R/x['path'];ck('author sealed evidence '+q.name,sha(q.read_bytes())==x['sha256'])
(p/'根三次实景原件独立重算.json').write_text(json.dumps({'checks':checks,'pass':True,'source':'three independently produced root actual UI originals, amounts35+15/reverse7/refund11, not author or reviewer ledger','sourceBytes':[{'name':n,'bytes':(p/n).stat().st_size,'sha256':sha((p/n).read_bytes())} for n in names],'firstOriginalByteSHA256':sha(raw0),'authorEvidenceIndexSHA256':sha(index.read_bytes()),'authorEvidencePinsVerified':len(doc['evidencePins']),'scope':'actual archived root UI content/hash/budget/parent verification; no fake owner recreation or native/SQL claim'},ensure_ascii=False,indent=2)+'\n')
print('root own actual UI checks',len(checks),'passed;author37pins',len(doc['evidencePins']))

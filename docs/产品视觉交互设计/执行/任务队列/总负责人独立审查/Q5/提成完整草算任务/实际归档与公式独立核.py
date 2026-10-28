from pathlib import Path
import json,hashlib
from decimal import Decimal,ROUND_HALF_UP
R=Path.cwd();O=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/提成完整草算任务';A=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/02-提成完整来源与原生草算/实际浏览器';checks=[]
def ck(name,cond):
 assert cond,name
 checks.append({'name':name,'ok':True})
def load(n):return json.loads((A/n).read_text())
for file,total in zip(['04-计提完整原件.json','08-预计兑现完整原件.json','11-新费用计提完整原件.json','14-新费用预计兑现完整原件.json'],['3315.0000','2576.0000','3295.0000','2560.0000']):
 o=load(file);f=o['prepared']['source'];sum_=Decimal(0);interest=sum(Decimal(d['roundedInterest']) for d in f['interest']['sourceArchive']['body']['days']);fees=sum(Decimal(e['amount']) for e in f['expenses']);ratio=(sum(Decimal(a['allocated_amount']) for a in f['settlement']['allocations'])-sum(Decimal(a['document_amount']) for a in f['settlement']['reversals']))/Decimal(f['settlement']['originalDebtTotal'])
 for l in f['financialLines']:
  d=next(d for d in f['financialDocuments'] if d['id']==l['document_id']);neg=d['document_kind']=='credit_note';sgn=-1 if neg else 1;c=next(c for c in f['costInputs'] if c['sourceFinancialLineId']==l['id']);revenue=sgn*Decimal(l['net_amount']);profit=revenue-sgn*sum(Decimal(c[k]) for k in ['material','process','carriage'])-(0 if neg else fees+interest);factor=ratio if not neg and o['attempt']['nativeRequest']['payload']['purpose']=='payout_estimate' else 1
  sum_+=(revenue*Decimal(f['policy']['turnover_rate'])*factor).quantize(Decimal('.0001'),rounding=ROUND_HALF_UP)+(profit*Decimal(f['policy']['maximum_profit_rate'])*factor).quantize(Decimal('.0001'),rounding=ROUND_HALF_UP)
 ck(file+'独立Decimal公式',format(sum_,'.4f')==total==o['attempt']['result']['totalAmount'])
for file,i in [('03-计提实际unknown.json',0),('05-预计兑现实际unknown.json',1),('06-旧计提键未清预计兑现unknown.json',1)]:
 x=load(file);ck(file+'五NULL原包',x['attempts'][i]['status']=='unknown' and all(x['attempts'][i][k] is None for k in ['result','resultDigest','receiptId','response','responseDigest']) and x['current']['latestRun'] is None)
x=load('15-撤来源DOM.json');ck('撤来源真实DOM无来源表与prepared',x['preparedCount']==0 and x['sourceTables']==0)
for file in ['16-撤结果读取DOM.json','18-本人用途无内部提成DOM.json']:
 x=load(file);ck(file+'遮蔽',not x['amountPresent'] and not x['personNamePresent'] and x['current']==0 and x['originals']==0 and x['tables']==0)
ck('恢复读实际按钮仍禁',load('17-恢复读不授写.json')['prepareDisabled'])
ck('历史四版跨用途恢复不改',load('13-四版草算已冻结.json')==load('19-用途与权限恢复原草算不变.json')==load('24-切回提成四版原件不变.json'))
W=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/01-工资完整来源与草算原包/实际浏览器'
print([p.name for p in W.glob('*json')][:8]);w=load('23-工资两版原件仍在.json');ck('旧工资23逐值等原08，不运行工资',w==json.loads((W/'08-争议草算原键found.json').read_text()))
(O/'实际归档与公式独立首证.json').write_text(json.dumps({'checks':checks,'scope':'archive not fresh browser'},ensure_ascii=False,indent=2))
print('checks',len(checks))

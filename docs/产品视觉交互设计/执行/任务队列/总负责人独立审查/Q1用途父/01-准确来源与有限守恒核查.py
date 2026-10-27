from pathlib import Path
import json,hashlib
from decimal import Decimal
ROOT=Path(__file__).resolve().parents[6]
OUT=Path(__file__).parent
S=Path('docs/system/新MES系统设计')
U=S/'全波次设计附件/U25整轮审查'
paths={
 'model':Path('docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'),
 'rootExcerpt':Path('docs/产品视觉交互设计/执行/任务队列/Q1/公共前置接管/普通核销用途父与估值准确来源.json'),
 'rootProposal':Path('docs/产品视觉交互设计/执行/任务队列/Q1/公共前置接管/D-Q1-FIN-001-普通核销用途专用父缺口.md'),
 'R510':U/'financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json',
 'producer510':U/'financeContracts510/P1-结算票据日息契约/字段真实物理出处与19具名服务职责.json',
 'sources512':U/'financeNative512/P1-结算票据日息精确来源/19准确原身份159来源与七治理消费映射512.json',
 'rows512':U/'financeNative512/P1-结算票据日息精确来源/159准确类型来源阶段与七治理自包含.bundle.schema.json',
 'writer513':U/'financeJoint513/P1-结算票据日息写者协议/19准确命令内部写者与事务协议.json',
 'roles514':U/'financeRoles514/P1-结算票据日息端云岗位/19入口端云事件与FIN岗位联合设计514.md',
 'business377':S/'377-U24D2工资原责任业务唯一与付款用途模型115整合设计.md',
 'business378':S/'378-U24D2工资付款五操作模型115来源用途联动与规则绑定设计.md',
 'business499':S/'499-费用生命周期付款用途与票据事实统一设计.md',
 'origin378':S/'全波次设计附件/U24逐栏输出/payroll378/contracts/purpose.origin.schema.json',
 'plan378':S/'全波次设计附件/U24逐栏输出/payroll378/contracts/purpose.reconciliation.plan.schema.json',
 'partition378':S/'全波次设计附件/U24逐栏输出/payroll378/contracts/purpose.source.partition.schema.json',
}
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
before={k:{'path':str(p),'sha256':sha(p)} for k,p in paths.items()}
def read(k):return json.loads((ROOT/paths[k]).read_text())
m=read('model'); tables={t['name']:t for t in m['tables']}; excerpt=read('rootExcerpt');w=read('writer513');s=read('sources512');r=read('R510')['$defs'];rows=read('rows512')['$defs'];p=read('producer510');o=read('origin378');plan=read('plan378');part=read('partition378')
checks=[]
def ck(name,value):
 checks.append({'name':name,'passed':bool(value)})
 if not value: raise AssertionError(name)
for name,t in excerpt['tables'].items():ck('根摘录逐值等于当前161:'+name,t==tables[name])
ck('根513摘录逐值等于实际protocols5/6',excerpt['writer']['protocols']==w['protocols'][5:7])
e=tables['payment_use_event']; sc=tables['payment_use_scope']; orig=e['check_constraints'][0]['expression']; modes=e['check_constraints'][1]['expression']
ck('原CHECK仅两个具名origin分支',"origin_kind='trade_settlement'" in orig and "origin_kind='bill_event'" in orig and orig.count('origin_kind=')==2)
ck('scope不能无current_event出生',next(c for c in sc['columns'] if c['name']=='current_event_id')['nullable'] is False)
ck('direct不得占mirror核销链接',"allocation_mode='direct_use' AND amount_payment>0 AND settlement_allocation_id IS NULL" in modes)
ck('原typed origin合同只有两个父', [x['properties']['kind']['const'] for x in o['oneOf']]==['trade_settlement','bill_event'])
ck('partition仍强引用原origin而非任意父',part['properties']['origin']['$ref']==o['$id'])
ck('旧零changes仍要求完整覆盖档',plan['properties']['changes']['minItems']==0 and {'priorPurposeSet','originCoverage','remainingMirrorsAfter','closureCompleteness'}<=set(plan['required']))
avs=['AV458-63433c9e155a12dc1973','AV458-428b6b1170d98dba2de6']
selected=[]
for idx,av in zip([5,6],avs):
 rr=r['R-'+av];variant=next(x for x in rr.get('oneOf',[rr]) if 'purposeChanges' in x.get('properties',{})) if 'purposeChanges' not in rr.get('properties',{}) else rr
 pc=variant['properties']['purposeChanges'];pc=r[pc['$ref'].split('/')[-1]] if '$ref' in pc else pc
 ck(av+' R的0..500只是形状',pc['minItems']==0 and pc['maxItems']==500)
 slots=[x for x in s['slots'] if x['actionVariantKey']==av and x['table'] in ['payment_use_scope','payment_use_event']]
 ck(av+'两真实来源零行也须完整',len(slots)==2 and all('零行仍须证明完整' in x['condition'] for x in slots))
 ws=rows['write-set-'+av]
 ck(av+'写集存在两用途数组但无minItems1',all(k in ws['required'] and ws['properties'][k].get('minItems',0)==0 for k in ['payment_use_scope','payment_use_event']))
 selected.append({'unit':s['units'][idx],'purposeSlots':slots,'producer':p['producers'][idx],'writer':w['protocols'][idx],'R':rr,'purposeChanges':pc,'writeSet':ws})
# A finite semantic witness, not production execution or proof about either Q5 fixture.
def budget(net,direct,wage):return Decimal('100')-Decimal(net)-Decimal(direct)-Decimal(wage)
ck('持续用途:取消前余10',budget('60','0','30')==10)
ck('持续用途:取消30净核销30+direct30后仍余10',budget('30','30','30')==10)
ck('错误删持续direct会错释30额度为余40',budget('30','0','30')==40)
ck('已确证无独立用途:同算式余40可合法但并非银行余额',budget('30','0','30')==40)
after={k:sha(p) for k,p in paths.items()}
ck('15源前后SHA稳定',all(before[k]['sha256']==after[k] for k in before))
result={'scope':'独立只读源合同/模型对照与Decimal有限语义见证；未执行finance/SQL/服务/浏览器，不证明Q5实际fixture来源完整。','pins':before,'checks':checks,'count':len(checks),'tables':{k:tables[k] for k in ['payment_use_scope','payment_use_event','settlement_allocation']},'originSchema378':o,'reconciliationPlan378':plan,'selected':selected,'arithmetic':{'persistentPurposeBefore':'10','persistentPurposeAfterCancellation':'10','wrongDroppedPurposeAfter':'40','provenAbsentIndependentPurposeAfter':'40','unknownPurpose':'必须保持unknown，未以0计算'}}
(OUT/'02-准确来源与有限守恒核查结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':len(checks),'passed':sum(x['passed'] for x in checks),'pinsStable':True},ensure_ascii=False))

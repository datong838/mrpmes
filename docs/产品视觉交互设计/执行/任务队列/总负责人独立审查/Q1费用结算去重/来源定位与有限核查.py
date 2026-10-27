from pathlib import Path
import json,hashlib,sys
r=Path.cwd();o=r/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1费用结算去重';base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
records=[];pins={};checks=[]
def read(p):
 b=(r/p).read_bytes();s=hashlib.sha256(b).hexdigest();assert pins.get(p,s)==s;pins[p]=s;return json.loads(b)
def get(p,ptr):
 x=read(p)
 for k in ptr.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 records.append(dict(path=p,sha256=pins[p],pointer=ptr,original=x));return x
def text(p,needle):
 b=(r/p).read_bytes();pins[p]=hashlib.sha256(b).hexdigest();lines=b.decode().splitlines();a=[dict(line=i+1,text=t) for i,t in enumerate(lines) if needle in t];assert a;records.append(dict(path=p,sha256=pins[p],contains=needle,originalLines=a))
def check(n,v):assert v,n;checks.append(dict(name=n,status='pass'))
memory='docs/project-memory/10-当前设计状态.json';m=read(memory)
model=m[m['current_candidate_model_key']]['path'];selection=m[m['current_candidate_submission_selection_key']]['path'];read(model);read(selection)
check('current model pin',pins[model]==m[m['current_candidate_model_key']]['sha256']);check('current selection pin',pins[selection]==m[m['current_candidate_submission_selection_key']]['sha256'])
for i in [214,396,398,401]:get(selection,'/entries/'+str(i))
base515=read(selection)['base515'];check('515 basis pin',hashlib.sha256((r/base515['path']).read_bytes()).hexdigest()==base515['sha256'])
for i in [0,39]:
 s=get(base515['path'],'/overrides/'+str(i))['selectedDetailedDesign'];check('selected514 pin '+str(i),hashlib.sha256((r/s['path']).read_bytes()).hexdigest()==s['sha256']);e=get(s['path'],s['pointer'])
 for k in ['business','actualResult','sourceAndTransaction']:
  ref=e[k];check(k+' selected ref '+str(i),hashlib.sha256((r/ref['path']).read_bytes()).hexdigest()==ref['sha256']);get(ref['path'],ref['pointer'])
joint=base+'financeJoint513/主代理端云角色与联合审查/54入口最小写者与写前接合联合候选513.json'
for i in [0,39]:
 e=read(joint)['entries'][i]
 for k in ['mapping','writerProtocol513']:
  ref=e[k];get(ref['path'],ref['pointer'])
p1=base+'financeNative512/P1-结算票据日息精确来源/19准确原身份159来源与七治理消费映射512.json'
for i in [1,6,7,16,17]:get(p1,'/slots/'+str(i))
prod=base+'financeContracts510/P1-结算票据日息契约/字段真实物理出处与19具名服务职责.json';get(prod,'/producers/0')
wp=base+'financeJoint513/P2-计划成本费用写者协议/共同祖先五协议与跨域具名writer精确边513.json';get(wp,'/protocols/3')
for i in [80,81,82,89,827,828]:get(model,'/tables/'+str(i))
expense=read(model)['tables'][89];check('external and employee posted keep actual debt FK',any("status NOT IN ('posted','reversed') OR financial_document_id IS NOT NULL" in c['expression'] for c in expense['check_constraints']))
check('billing source not unique globally by expense',['tenant_id','expense_document_id'] not in read(model)['tables'][82]['unique'])
p2=base+'financeJoint513/P2-计划成本费用写者协议/28准确入口全写者预算期间与写前消费目录513.json';entry=read(p2)['entries'][20]
check('selected named producer present','expense.financialDisposition' in entry['designedInternalProducers']);check('selected bridge conditional write present',any(x['table']=='billing_source' for x in entry['sameTransactionWrites']))
b=base+'financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json';B=read(b)['$defs']['B-AV458-7ed712f1e937cfca8766'];check('trade B partner required','partnerId' in B['properties']['payload']['required']);check('expense source only normal settlement side','expense' in B['properties']['payload']['oneOf'][0]['properties']['sources']['items']['properties']['sourceKind']['enum'] and 'expense' not in B['properties']['payload']['oneOf'][1]['properties']['sources']['items']['properties']['sourceKind']['enum'])
for p,n in [('docs/system/新MES系统设计/109-U21内部费用员工报销与资金对手方详细契约.md','expense.approvePost'),('docs/system/新MES系统设计/109-U21内部费用员工报销与资金对手方详细契约.md','既有settlement.confirmSources'),('docs/system/新MES系统设计/432-U22费用三意图约束修正与受控撤销替代完整设计.md','expense.approvePost'),('docs/system/新MES系统设计/432-U22费用三意图约束修正与受控撤销替代完整设计.md','已付100'),('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P2-计划成本费用写者协议/计划成本费用全写者最小共同协议513.md','同事务效力'),('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P2-计划成本费用写者协议/计划成本费用全写者最小共同协议513.md','none_internal/retain')]:text(p,n)
for p in ['docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/04-费用资格与财务调整/费用来源重复债务差异.md',base+'financeContracts510/P2-计划成本期间费用契约/28准确身份字段生产者与157模型映射510.json']:
 pins[p]=hashlib.sha256((r/p).read_bytes()).hexdigest()
for p,s in pins.items():check('read bytes stable '+p,hashlib.sha256((r/p).read_bytes()).hexdigest()==s)
result=dict(scope='current selected finite contract review; no runtime/SQL/schema-engine claim',sources=[dict(path=p,sha256=s) for p,s in pins.items()],records=records,checks=checks,notGlobalNegativeProof=True)
f=o/'准确原节点与SHA.json'
if '--check' in sys.argv:
 old=json.loads(f.read_text());assert old==result;print(json.dumps(dict(sourceFiles=len(pins),records=len(records),checks=len(checks),equalToSaved=True)))
else:f.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(sourceFiles=len(pins),records=len(records),checks=len(checks))))

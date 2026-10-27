from pathlib import Path
import json,hashlib,sys
r=Path.cwd();o=Path(__file__).resolve().parent;records=[];pins={};checks=[]
def read(p):
 b=(r/p).read_bytes();s=hashlib.sha256(b).hexdigest();assert pins.get(p,s)==s;pins[p]=s;return json.loads(b)
def node(p,ptr):
 x=read(p)
 for k in ptr.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 records.append(dict(path=p,sha256=pins[p],pointer=ptr,original=x));return x
def check(name,b):assert b,name;checks.append(dict(name=name,status='pass'))
def quote(p,s):
 b=(r/p).read_bytes();pins[p]=hashlib.sha256(b).hexdigest();a=[dict(line=i+1,text=x) for i,x in enumerate(b.decode().splitlines()) if s in x];assert a;records.append(dict(path=p,sha256=pins[p],contains=s,lines=a))
mem='docs/project-memory/10-当前设计状态.json';m=read(mem);sel=m[m['current_candidate_submission_selection_key']];check('memory current selection pin',hashlib.sha256((r/sel['path']).read_bytes()).hexdigest()==sel['sha256']);s=read(sel['path']);base=s['base515'];check('exact 515 inherited pin',hashlib.sha256((r/base['path']).read_bytes()).hexdigest()==base['sha256'])
entries=[]
for i,j in [(75,147),(76,148),(77,149)]:
 node(sel['path'],'/entries/'+str(i));v=node(base['path'],'/overrides/'+str(j));a=v['selectedDetailedDesign'];check('515 selected P2 exact bytes '+str(i),hashlib.sha256((r/a['path']).read_bytes()).hexdigest()==a['sha256']);e=node(a['path'],a['pointer']);entries.append(e);b=e['exactBusinessContent'];node(b['path'],b['pointer']);n=e['nativeInput'];node(n['path'],n['pointer'])
 for k,ref in e['selectedFiveRoles'].items():node(ref['path'],ref['pointer'])
q='docs/产品视觉交互设计/执行/任务队列/Q3/P11.01/质量计划完整原包/准入材料核对/';p=q+'准入源角色与58表必要字段.json';a=read(p)
for k,v in a['samplingMethodRoles'].items():
 d=read(v['path']);check('eight role original bytes/id '+k,pins[v['path']]==v['sha256'] and d['$id']==v['schemaId'])
for c in a['checker6_5RoleArtifacts']:
 for k,v in c['roles'].items():
  d=read(v['path']);check('6.5 exact role bytes '+c['checkerCode']+'/'+k,pins[v['path']]==v['sha256'] and d['$id']==v['schemaId'])
cap=a['quality58Capture']['path'];d=read(cap);node(cap,'/properties/authorizationObservation');node(cap,'/properties/bodies/required');node(cap,'/properties/parameters');node(cap,'/properties/derivedPlans')
check('58 real capture tables',len(d['properties']['sources']['properties'])==58)
for x in a['quality58Tables']:
 z=d['properties']['sources']['properties'][x['table']]['items'];check('original exact fields '+x['table'],list(z['properties'])==x['allFields'] and z['required']==x['requiredFields'])
check('1175 original fields',sum(len(x['allFields']) for x in a['quality58Tables'])==1175)
registry='docs/system/新MES系统设计/全波次设计附件/U21完整契约/U21工程五检查器签发与来源登记.json';hist=node(registry,'/historical_checkers_before_formula7');node(registry,'/profile_selection');check('five 6.5 historical target explicitly engineering publish',len(hist)==5 and all(x['revision_code']=='6.5' and x['target_command_code']=='engineering.publishDraftBundle' for x in hist))
# Match each historical binding role file, not a guessed common v6r5 filename.
for x in hist:
 local=next(z for z in a['checker6_5RoleArtifacts'] if z['checkerCode']==x['checker_code'])
 for k in ['parameter','capture','comparison','result']:check('historical manifest exact match '+x['checker_code']+'/'+k,local['roles'][k]['path'].endswith(x[k+'_schema']))
native=entries[2]['nativeInput']['path'];ptr='/$defs/8e338d4a82047ca645fd4eb3/$defs/n78aefdc9b874e804a5ae1323';n=node(native,ptr);pub=node(entries[2]['exactBusinessContent']['path'],entries[2]['exactBusinessContent']['pointer']+'/properties/payload');check('logical exactly five business fields',set(pub['required'])=={'draft','contentDigest','validationReportId','scopePolicyRevisionId','effectiveAt'} and pub['additionalProperties'] is False)
check('native requires payload dependency and top approval only internally','dependencySnapshotId' in n['properties']['payload']['required'] and 'approvalRef' in n['required'] and 'approvalRef' not in pub['properties'])
check('original capture has four bodies',d['properties']['bodies']['required']==['spec','route','bom','quality']);purpose=d['properties']['authorizationObservation']['properties']['processingPurpose'];check('quality purpose relabel is not valid original role',purpose['const']=='engineering.bundle.validation' and purpose['const']!='quality.plan.publish')
# Finite counterexamples: exact selected metadata mismatch; no fake report/approval instances.
probes=[dict(name='copy6.5 engineering target as standalone without new consumer mapping',sourceTarget=hist[0]['target_command_code'],requestedConsumer='quality.publishDraftPlan',originalTargetEqual=hist[0]['target_command_code']=='quality.publishDraftPlan',requiredOutcome='incomplete until independently adopted mapping'),dict(name='delete other three capture members',required=d['properties']['bodies']['required'],provided=['quality'],originalRequiredSatisfied=set(d['properties']['bodies']['required'])<= {'quality'},requiredOutcome='schema violation; cannot produce original capture'),dict(name='relabel capture processing purpose',original=purpose['const'],replacement='quality.plan.publish',equal=False,requiredOutcome='original const rejects'),dict(name='report passed does not supply method birth/T approval/publisher authority',requiredIndependentMaterials=['method_birth_archive_and_approval','same_T_report_and_dependency','same_T_limited_approval','current_publisher_observation'],provided=['report_outcome_passed'],requiredOutcome='incomplete, never publish'),dict(name='copied M5 compose planned record',provided='planned/reportInstances=[]',required='actual same-T parameter/capture/comparison/result report and original response',equal=False,requiredOutcome='incomplete')]
for f,s0 in [('95-U21草稿正式转换与审批处置详细契约.md','独立模式只允许'),('260-U21工程质量检查器方法原来源与无未来身份草稿计划.md','整报告汇总必须核'),('260-U21工程质量检查器方法原来源与无未来身份草稿计划.md','原binding已consumed'),('261-U21方法绑定出生片段整包五版与来源只读联动.md','checkerRevisionCode=6.5'),('302-U21公式第三版编制BOM检查发布与原读取整组设计.md','旧workflow.5与旧checker'),('309-U21客户确认工程四操作同版发布与原结果设计.md','policy实际解析选择customer8'),('264-U21方法引用全草稿路径唯一与固定出生链案例.md','五检查器6.5同包报告')]:quote('docs/system/新MES系统设计/'+f,s0)
for f in ['本次读源指纹.json','具名已有可用来源与待供项+最小合同.md']:
 b=(r/(q+f)).read_bytes();pins[q+f]=hashlib.sha256(b).hexdigest()
for p,s0 in pins.items():check('source stable '+p,hashlib.sha256((r/p).read_bytes()).hexdigest()==s0)
out=dict(scope='finite selected-source and original role/purpose/target audit; not checker execution or global negative proof',sources=[dict(path=p,sha256=s0) for p,s0 in pins.items()],nodes=records,checks=checks,probes=probes,versionConclusion='selected standalone publish does not bind exact checker set; 6.5 compatible method-chain artifacts have explicit engineering publish target, mixed7/8 not automatically selected',runtimeExecuted=False)
f=o/'准确采用原节点与用途反例.json'
if '--check' in sys.argv:check('saved evidence equal',json.loads(f.read_text())==out)
else:f.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(files=len(pins),nodes=len(records),checks=len(checks),probes=len(probes),stable=True),ensure_ascii=False))

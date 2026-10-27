from pathlib import Path
import json,hashlib,copy,subprocess
from decimal import Decimal as D
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-003-普通核销用途父候选';O=Path(__file__).parent
read=lambda p:json.loads(p.read_bytes());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest=read(P/'15源后核与交审SHA.json');paths=[]
for x in manifest['sourceAfter']:
 p=R/x['path'];assert sha(p)==x['sha256'];paths.append(p)
for x in manifest['files']:
 p=P/x['file'];assert sha(p)==x['sha256'];paths.append(p)
paths+=list(P.glob('*'));paths+=[R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1用途父/03-普通核销用途父精确裁定.md',R/'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/06-独立用途来源条件/条件分支与交稿.md',R/'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/06-独立用途来源条件/六分支模型证据.json']
paths=sorted(set(p for p in paths if p.is_file()));before=[{'path':str(p),'sha256':sha(p)}for p in paths]
if not (O/'起点指纹.json').exists():
 (O/'起点指纹.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');snap=O/'起点源字节';snap.mkdir(exist_ok=True)
 for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
else:assert before==read(O/'起点指纹.json'),'source drift stop'
# Original finite tests read source, redirect ONLY report output. No source or author evidence write.
code=(P/'verify_design_candidate.py').read_text().replace("(P/'分组自审与有限场景.json').write_text",f"(Path({str(O/'作者断言输出隔离.json')!r})).write_text")
env={'__file__':str(P/'verify_design_candidate.py'),'__name__':'isolated_original_checks'};exec(compile(code,str(P/'verify_design_candidate.py'),'exec'),env)
checks=[]
def ck(n,b):
 assert b,n;checks.append({'name':n,'passed':True})
def exact(a,b):
 if type(a)is not type(b):return False
 if isinstance(a,dict):return a.keys()==b.keys()and all(exact(a[k],b[k])for k in a)
 if isinstance(a,list):return len(a)==len(b)and all(exact(x,y)for x,y in zip(a,b))
 return a==b
model=read(R/manifest['sourceAfter'][0]['path']);tables={t['name']:t for t in model['tables']};delta=read(P/'161-model-delta.proposal.json');current=read(P/'exact-current-source-and-callers.json')
for x in current['current161Tables']:
 t=model
 for k in x['pointer'].strip('/').split('/'):t=t[int(k)]if isinstance(t,list)else t[k]
 ck('原表逐类型深等 '+t['name'],exact(t,x['definition']))
ck('深等不能把bool当number',not exact(True,1))
event=tables['payment_use_event'];ck('check0原文完整',delta['replaceOnlyCheck0']['before']==event['check_constraints'][0]['expression']);ck('其余全部CHECK完整保',exact(delta['keepOtherChecksByteEquivalent'],event['check_constraints'][1:]));fk=delta['addForeignKey'];ck('五列目标确为同序现有unique',fk['target_columns'] in tables['settlement_allocation']['unique']);src={c['name']:c for c in event['columns']};src['origin_allocation_id']=delta['addColumn'];dst={c['name']:c for c in tables['settlement_allocation']['columns']}
for a,b in zip(fk['columns'],fk['target_columns']):ck('FK type '+a,src[a]['type']==dst[b]['type'])
ck('新源父和mirror列分开',fk['columns'][1]=='origin_allocation_id'and 'settlement_allocation_id'not in fk['columns']);ck('未添加origin全局唯一',delta['noNewTargetUniqueRequired']is True and 'addUnique'not in delta)
for name,key,index in [('producer510','producer',5),('producer510','producer',6),('writer513','writer',5),('writer513','writer',6)]:
 p=next(R/x['path']for x in manifest['sourceAfter']if x['key']==name);obj=read(p);field='producers'if name=='producer510'else'protocols';ck(f'准确原{key} {index}',exact(current['originalCallers'][index-5][key],obj[field][index]))
ck('原origin只两种父未改',len(current['originalOrigin378']['oneOf'])==2)
files={p.name:read(p)for p in P.glob('*.schema.json')};ids={s['$id']for s in files.values()};refs=[]
def walk(x):
 if isinstance(x,dict):
  if '$ref'in x:refs.append(x['$ref'])
  for v in x.values():walk(v)
 elif isinstance(x,list):
  for v in x:walk(v)
for name,s in files.items():walk(s);ck('封闭根 '+name,s['type']=='object'and s['additionalProperties']is False and set(s['required'])==set(s['properties']))
ck('七Schema ID不重',len(ids)==7);ck('全部实际ref闭合',all(x in ids for x in refs))
valid=env['valid'];source=copy.deepcopy(env['source']);plan=copy.deepcopy(env['plan']);negative=copy.deepcopy(env['negative'])
ck('普通来源结构正控',valid('ordinary-source.local.schema.json',source));ck('原核销全列准确全集',set(files['allocation-original-row.local.schema.json']['properties'])=={c['name']for c in tables['settlement_allocation']['columns']})
for label,fn in [('自由flags',lambda x:x.update(approved=True)),('假trade父',lambda x:x['origin'].update(tradeSettlementId='11111111-1111-4111-8111-000000000001')),('缺真实原allocation',lambda x:x.pop('existingOriginalAllocation')),('反向冒原父',lambda x:x['existingOriginalAllocation'].update(reversal_of_id='11111111-1111-4111-8111-000000000001'))]:
 x=copy.deepcopy(source);fn(x);ck('Schema拒 '+label,not valid('ordinary-source.local.schema.json',x))
# Independent arithmetic/identity witnesses: requirements only, not a candidate runtime decoder.
components=[('ECON-A','C1',D('30')),('ECON-A','C2',D('30'))];ck('合法分次同源分量累计60可容',len({(s,c)for s,c,a in components})==2 and sum(a for s,c,a in components)==D('60'));ck('同事实重导不能多占量',len({(s,c)for s,c,a in components+[components[0]]})==2);ck('原100净60工资30余10',D('100')-D('60')-D('30')==10);ck('取消30仍用途占30余10',D('100')-D('30')-D('30')-D('30')==10);ck('完整负源另案余40非退款',D('100')-D('30')-D('30')==40)
for mode,amount,mirror,allowed in [('direct_use','30.0000',None,True),('direct_use','30.0000',source['origin']['originAllocationId'],False),('settlement_mirror','30.0000',None,False),('withdrawn','30.0000',None,False),('withdrawn','0.0000',None,True)]:
 x=copy.deepcopy(plan);x['changes'][0].update(allocationMode=mode,amountPayment=amount,mirrorSettlementAllocationId=mirror);ck('plan形状 '+mode+' '+amount+' '+str(mirror),valid('ordinary-reconciliation-plan.local.schema.json',x)==allowed)
x=copy.deepcopy(plan);x['changes'][0].update(existingScopeId=None,expectedScopeVersion=None,previousEventId=None);ck('真正新scope描述无假旧CAS',valid('ordinary-reconciliation-plan.local.schema.json',x))
# Declared shape-only limits are observed, never counted as successful evidence.
limits=[]
x=copy.deepcopy(source);x['existingOriginalAllocation']['payment_id']='11111111-1111-4111-8111-00000000ffff';limits.append({'case':'wrong-parent UUID retains structural validity; decoder must compare actual parent','schemaAccepts':valid('ordinary-source.local.schema.json',x)})
x=copy.deepcopy(negative);x['predicateCaptures'][2]['actualCount']=None;limits.append({'case':'NULL count is representable incomplete input, cannot assert complete negative','schemaAccepts':valid('complete-negative-coverage.local.schema.json',x)})
x=copy.deepcopy(plan);x['changes'][0]['amountPayment']='0.0000';limits.append({'case':'direct zero structure accepted, original SQL CHECK/writer must reject','schemaAccepts':valid('ordinary-reconciliation-plan.local.schema.json',x)})
ck('未冒当前采用/新UnitAV',current['publicUnit']is None and current['publicAV']is None and manifest['adopted']is False)
(O/'独立有限结果.json').write_text(json.dumps({'scope':'design/source identity/Schema structure and separate Decimal witnesses, not runtime classification/consumer/SQL','total':len(checks),'checks':checks,'observedShapeOnlyLimits':limits,'refCount':len(refs)},ensure_ascii=False,indent=2)+'\n')
end=[{**x,'afterSha256':sha(Path(x['path'])),'stable':sha(Path(x['path']))==x['sha256']}for x in before];assert all(x['stable']for x in end),'source drift stop';(O/'终点指纹.json').write_text(json.dumps(end,ensure_ascii=False,indent=2)+'\n');print({'independent':len(checks),'stable':len(end),'limits':limits})

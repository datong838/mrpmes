# coding: utf-8
"""VIS330 independent cost publication HTML teaching pins; never produces commands."""
import json,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化';SRC=V/'原型/src'
def load(p):return json.loads((ROOT/p).read_text())
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def resolve(r):
 assert sha(r['path'])==r['sha256'],r
 d=load(r['path'])
 for k in r.get('pointer','').split('/')[1:]:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
def ref(p,ptr=''):return dict(path=p,sha256=sha(p),pointer=ptr)
p=load('docs/产品可视化/原型/public/data/product.json');state=load('docs/project-memory/10-当前设计状态.json');model=load('docs/产品可视化/原型/public/data/model.json');assert p['model']==model['source'];assert p['model']['path']==state['working_model']['path'];resolve(p['model'])
a=next(x for x in p['actions'] if x['code']=='cost.publishApproved');assert a['unit']=='UNIT515-bb234b7d0768d9ce71969a13' and a['av']=='AV458-b14135a1b37c324258be' and a['caller']=='interactive_main'
e=next(x for x in p['entries'] if x['unitKey']==a['unit']);pg=next(x for x in p['pages'] if x['pageId']=='FIN-05');surface=next(x for x in pg['actualActions'] if x['unit']==a['unit']);assert surface['exposedAsButton'];selection=resolve(surface['selectedPosition']);assert selection['unitKey']==a['unit'] and selection['actionVariantKey']==a['av'];resolve(a['source'])
f=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==a['unit']);g=next(x for x in load('docs/产品可视化/原型/public/data/result-guides.json')['actions'] if x['unit']==a['unit']);B=resolve(f['rootSource']);R=resolve(g['rootSource']);assert f['selection']=='business' and f['rootSource']==a['detail']['business'] and g['rootSource']==a['detail']['actualResult'];assert R['properties']['kind']['const']=='published_frozen_result'
positions=[]
def walk(n,r,path,side):
 positions.append(dict(key=side+':'+path,path=path,reference=r,schema=n))
 for k,v in n.get('properties',{}).items():walk(v,dict(r,pointer=r['pointer']+'/properties/'+k),(path+'.' if path else '')+k,side)
 for op in ['oneOf','anyOf']:
  for i,v in enumerate(n.get(op,[])):walk(v,dict(r,pointer=r['pointer']+'/'+op+'/'+str(i)),path+'#'+op+str(i),side)
walk(B,f['rootSource'],'','input');walk(R,g['rootSource'],'','result')
for x in f['fields']:assert resolve(x['source'])==next(z['schema'] for z in positions if z['key']=='input:'+x['path'])
archive=load('docs/产品可视化/原型/src/cost-archive-reference-input-sources.json');requirements={k:dict(reference=archive[k],schema=resolve(archive[k])) for k in ['resultDigestRequirement','headRequirement']}
prose=[]
for path,section in [
 ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P2-计划成本期间费用契约/服务职责与多状态结果510.md','全文：纯业务输入/实际服务批准/多状态结果/成本发布/原未知恢复；历史157不作现行模型'),
 ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P2-计划成本费用写者协议/计划成本费用全写者最小共同协议513.md','全文§1–8；重点§3期间、§5五源与净替换、§6费用真实claim'),
 ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeNative512/P2-计划成本费用精确来源/具名解码与七治理实际消费职责512.md','本批回读§1、§2.1、§2.2：缺源非空/原档来源与今日头分责；其余未逐段深读')]:
 prose.append(dict(ref(path),section=section))
data=dict(revision='VIS330-isolated-cost-publish-task',modelSource=p['model'],binding=dict(action=a,entry=e,surface=surface),form=f,guide=g,businessSchema=B,resultSchema=R,positions=positions,requirements=requirements,prose=prose,actualOutputAllowed=False)
scenes=[('normal','正常：当前范围净替换'),('head_changed','当前发布头已变化'),('source_changed','原经济来源已变化'),('watermark_only','只有观察水位变化'),('missing','今日必要来源缺失'),('period_closed','期间已封存'),('denied','当前用途无读取权'),('unknown','结果未知：保留本教学结论')]
archives=[]
for key,scope,amount,title,version in [('replace50','current','50.0000','原档甲 · 当前范围新贡献50','17'),('replace70','current','70.0000','原档乙 · 当前范围新贡献70','23'),('first50','absent','50.0000','原档丙 · 首次范围新贡献50','31')]:
 row=dict(key=key,scope=scope,amount=amount,title=title,calculationAlias='计算原件：'+key,calculationVersion=version,contextRowAlias='上下文业务行：'+key,scopeAlias='范围甲' if scope=='current' else '范围丙',periodAlias='十月期间教案',periodVersion='9',complete=True)
 for role in ['context','result','scopeEvidence']:
  body='独立固定教学字节，不是正式成本Schema正文。\n'+key+' / '+role+' / 同一原计算 / '+amount+' / '+scope+'\n'
  row[role]=dict(alias={'context':'上下文文档','result':'结果文档','scopeEvidence':'范围依据文档'}[role]+'：'+key,schemaAlias='原内容Schema修订教学别名：'+role,bodyBytes=body,digest=hashlib.sha256(body.encode()).hexdigest(),documentRole={'context':'cost_frozen_context','result':'cost_frozen_result','scopeEvidence':'cost_scope_evidence'}[role])
 archives.append(row)
examples=dict(revision=data['revision'],anonymousTeachingOnly=True,formalPayload=False,archives=archives,scenes=[dict(id=i,title=t) for i,t in scenes],budget='100.0000',otherScopes='40.0000',oldCurrent='60.0000',sampleInputs=dict(businessDate='2026-10-24',publishedOn='2026-10-24',effectiveAt='2026-10-24T09:30:00+08:00',reason='用同一经济范围的新冻结结果替换旧贡献'),fiveSources=[dict(id=i,title=t,status=s) for i,t,s in [('material','材料','本固定教案有据不在范围'),('labor','人工','本固定教案有据不在范围'),('energy','能源','本固定教案有据不在范围'),('subcontract','委外','本固定教案有据不在范围'),('overhead','费用与期初连续性','单一原费用经济分量；跨期引用不增加预算')]],observedCurrentHead=dict(scopeAlias='范围甲',version='5',publicationAlias='原发布事件教学别名',calculationAlias='旧计算教学别名',resultDigestAlias='旧结果摘要教学别名'),limits=['仅一原币经济分量的合成对照；各原档是互不叠加的独立截点，非同时存在于一套预算全集；不实现五源collector、规范范围摘要、正式比较器或费用占用事务','所有金额是教案冻结字节所述贡献，不是B允许填写的新增金额','无真实UUID/批准/receipt/key；教案不是可提交payload'])
outputs={SRC/'cost-publish-task-review-sources.json':data,SRC/'cost-publish-task-review-teaching-data.json':examples}
for path,value in list(outputs.items()):outputs[path]=json.dumps(value,ensure_ascii=False,indent=2)+'\n'
proof=dict(revision=data['revision'],passed=True,unit=a['unit'],av=a['av'],B=f['rootSource'],R=g['rootSource'],model=p['model'],selection=surface['selectedPosition'],actualReading=prose,inputPositions=len([x for x in positions if x['key'].startswith('input:')]),resultPositions=len([x for x in positions if x['key'].startswith('result:')]),branchCount=len(f['branches']),generatorSha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),outputs=[dict(path=str(x.relative_to(ROOT)),sha256=hashlib.sha256(s.encode()).hexdigest()) for x,s in outputs.items()],browserExecuted=False,backendExecuted=False)
outputs[V/'核查/成本发布任务演练来源验证.json']=json.dumps(proof,ensure_ascii=False,indent=2)+'\n'
for path,s in outputs.items():
 if '--check' in sys.argv:assert path.read_text()==s,str(path)
 else:path.write_text(s)
print(json.dumps(dict(passed=True,inputPositions=proof['inputPositions'],resultPositions=proof['resultPositions'],archives=len(archives),scenes=len(scenes),checkOnly='--check' in sys.argv)))

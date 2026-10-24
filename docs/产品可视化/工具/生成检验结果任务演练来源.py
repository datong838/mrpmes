#!/usr/bin/env python3
"""Pin one quality result submission lesson, no business Schema or runtime writes."""
import json,hashlib
from pathlib import Path
R=Path(__file__).resolve().parents[3]
O=R/'docs/产品可视化/原型/src/inspection-result-task-review-sources.json';E=R/'docs/产品可视化/核查/VIS330-检验结果任务演练来源.json';checks=[]
def req(ok,s):
 if not ok:raise ValueError(s)
 checks.append(s)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ptr(o,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');o=o[int(k)] if isinstance(o,list) else o[k]
 return o
def checked(ref):
 req(sha(ref['path'])==ref['sha256'],'actual source SHA '+ref['path']);return ptr(load(ref['path']),ref.get('pointer',''))
s=load('docs/project-memory/10-当前设计状态.json');req(s['working_model']['version']=='161-integrated516','current exact161');checked(s['working_model'])
p=load('docs/产品可视化/原型/public/data/product.json');u='UNIT515-8302c0dde39d23d627ff026d';av='AV458-89068fbf8cdd1fbf5671';a=next(x for x in p['actions'] if x['unit']==u);req(a['av']==av and a['code']=='inspection.submitResult' and a['caller']=='interactive_main','exact existing action');page=next(x for x in p['pages'] if x['pageId']=='QLT-02');surface=next(x for x in page['actualActions'] if x['unit']==u);req(surface['exposedAsButton'] and surface['caller']=='interactive_main','current actual exposed surface');entry=checked(surface['selectedPosition']);req(entry['unitKey']==u and entry['actionVariantKey']==av and entry['runtimePermissionIssued'] is False,'design not runtime permission')
f=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==u);req(f['av']==av and f['selection']=='exactBusinessContent','current exact B projection');b=checked(f['rootSource']);r=next(x for x in load('docs/产品可视化/原型/src/quality-result-sources.json') if x['unit']==u);checked(r['rootSource']);req(r['av']==av and r['code']==a['code'],'exact existing result');positions=[]
def walk(o):
 for field in o.get('fields',[]):checked(field['source']);positions.append(field)
 for branch in o.get('branches',[]):
  req(branch['kind']!='depth-limit','no new control depth expansion');req(checked(branch['source'])[branch['kind']]==branch['schema'],'original branch '+branch['at'])
  for variant in branch.get('variants',[]):walk(variant)
walk(f)
refs=[{'key':'business','title':'完整检验结果提交正文','reference':f['rootSource']},{'key':'result','title':'真实结果与逐用途映射定义','reference':r['rootSource']},{'key':'surface','title':'当前岗位准确入口','reference':surface['selectedPosition']}]
for key,path in [('measurements','/properties/business/properties/payload/properties/measurements'),('missing','/properties/business/properties/payload/properties/missingItems'),('na','/properties/business/properties/payload/properties/notApplicableItems'),('choices','/properties/business/properties/payload/properties/resultChoices'),('correction','/properties/business/properties/payload/properties/correctionRef')]:
 ref={**f['rootSource'],'pointer':path};checked(ref);refs.append({'key':key,'title':key,'reference':ref})
prose=[]
for name,scope in [('271-U21现代检验结果提交人工来源缺样与选择完整契约.md','full sections1-6 and closing source/kind/eligibility, read in330 audit'),('全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','sections2/6-7/10-11; no whole63 task validation claim')]:
 path='docs/system/新MES系统设计/'+name;prose.append({'path':path,'sha256':sha(path),'actualReading':scope});refs.append({'key':'prose'+str(len(prose)),'title':name,'reference':{'path':path,'sha256':sha(path),'pointer':''}})
schema_keys={'business','result','measurements','missing','na','choices','correction'}
for ref in refs:
 if ref['key'] in schema_keys:
  node=checked(ref['reference']);req(isinstance(node,dict),'original schema object '+ref['key']);ref['schema']=node
req(sum('schema' in x for x in refs)==7,'seven exact schema snapshots; no prose or surface schema')
teaching=load('docs/产品可视化/原型/src/inspection-result-task-review-teaching-data.json');req(len(teaching['cases'])==7 and len({x['id'] for x in teaching['cases']})==7,'seven independent fixed cases')
out={'teachingCases':teaching['cases'],'modelSource':s['working_model'],'guard':{'action':a,'surface':surface,'pageId':'QLT-02','handoffPageId':'QLT-03'},'B':f['rootSource'],'R':r['rootSource'],'refs':refs,'positions':[{'path':x['path'],'source':x['source']} for x in positions],'actualReading':prose,'lessonOnly':True,'noRuntimePermissionIssued':True};O.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');E.write_text(json.dumps({'status':'FINITE_SOURCE_PINNING_NOT_LESSON_BROWSER_OR_BUSINESS_VALIDATION','finiteChecks':len(checks),'checks':checks,'units':1,'baseFields':len(f['fields']),'recursivePositions':len(positions),'source':{'B':out['B'],'R':out['R']},'actualReading':prose,'output':{'path':str(O.relative_to(R)),'sha256':sha(str(O.relative_to(R)))},'sharedOrSchemaChanged':False,'browserExecuted':False},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'finiteChecks':len(checks),'positions':len(positions)}))

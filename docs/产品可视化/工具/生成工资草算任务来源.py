#!/usr/bin/env python3
"""VIS334: exact one-task source pinning; no product/Schema/model mutation."""
import json,hashlib
from pathlib import Path
R=Path(__file__).resolve().parents[3]
D=R/'docs/产品可视化'; O=D/'原型/src/payroll-calculation-task-review-sources.json'; E=D/'核查/VIS334-工资草算任务来源.json'; checks=[]
def req(ok,msg):
 if not ok: raise ValueError(msg)
 checks.append(msg)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ptr(x,p):
 for key in p.split('/')[1:]:
  key=key.replace('~1','/').replace('~0','~');x=x[int(key)] if isinstance(x,list) else x[key]
 return x
def checked(ref):
 req(sha(ref['path'])==ref['sha256'],'original bytes '+ref['path']);return ptr(load(ref['path']),ref.get('pointer',''))
s=load('docs/project-memory/10-当前设计状态.json');req(s['working_model']['version']=='161-integrated516','current explicit161');checked(s['working_model'])
u='UNIT515-e6a720a0534a45eec78a90bf';av='AV458-5bfe7d4f5b44bfc77cd8'
selection=s[s['current_candidate_submission_selection_key']];selected=checked(selection);i=next(i for i,x in enumerate(selected['entries']) if x['unitKey']==u);entry=selected['entries'][i];req(entry['actionVariantKey']==av and entry['futureMode']=='interactive_main' and entry['runtimePermissionIssued'] is False,'exact candidate not runtime')
p=load('docs/产品可视化/原型/public/data/product.json');a=next(x for x in p['actions'] if x['unit']==u);page=next(x for x in p['pages'] if x['pageId']=='HR-02');surface=next(x for x in page['actualActions'] if x['unit']==u);req(a['av']==av and a['code']=='payroll.calculateDraft' and a['caller']=='interactive_main','exact payroll action');req(surface['exposedAsButton'] and surface['av']==av,'actual visible surface');checked(a['source']);req(checked(surface['selectedPosition'])==entry,'actual surface current entry')
f=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==u);req(f['av']==av and f['selection']=='pins.nativeInput.businessProjection','exact selected B projection');b=checked(f['rootSource']);rref=a['detail']['pins']['actualResponse'];response=checked(rref);req(len(f['fields'])==14 and not f['branches'],'fourteen positions no branch')
positions=[]
for field in f['fields']:
 node=checked(field['source']);positions.append({'path':field['path'],'source':field['source'],'schema':node})
req('uniqueItems' not in b['properties']['payload']['properties']['employeeIds'] and 'uniqueItems' not in b['properties']['payload']['properties']['wageRuleRevisionIds'],'no invented uniqueItems')
refs=[{'key':'business','title':'本次工资草算输入','reference':f['rootSource'],'schema':b},{'key':'result','title':'草算结果与原回执','reference':rref,'schema':response},{'key':'surface','title':'当前薪资岗准确任务','reference':surface['selectedPosition']}]
for pos in positions:refs.append({'key':pos['path'],'title':pos['path'],'reference':pos['source'],'schema':pos['schema']})
prose=[]
for name,scope in [('12-人事组织工时薪资与岗位.md','Full text previously reviewed, current sections1-5 reread for334'),('岗位与域详细设计/12-人事薪资岗位流程页面字段细化.md','Full text; U4-12-02 and03 duties used'),('全波次设计附件/U25整轮审查/domainReview515/P3-人员工资21/人员工资稳定责任二十一入口收束设计515.md','Full text reread334, sections1/3/4/5/6/7 used'),('347-U24D3工资计算与AI价格快照嵌套语义设计.md','Full text reread334; payroll section used, not AI implementation'),('88-U21商业模具人员资产能源经营专用契约.md','API053 and start API054 only; old version types not current B'),('101-U21工资成本资金分配与规则查询详细协议.md','First65 lines including privacy/list-detail parents and reading boundaries'),('318-U22财务人事设备能源与平台经营二十三页详细设计.md','HR01-HR03 only')]:
 path='docs/system/新MES系统设计/'+name;ref={'path':path,'sha256':sha(path),'pointer':''};prose.append({**ref,'actualReading':scope});refs.append({'key':'prose'+str(len(prose)),'title':name,'reference':ref})
t=load('docs/产品可视化/原型/src/terminal-design.json');terminal=next(x for x in t['rows'] if x['unit']==u);req(terminal['desktop'] and terminal['web'] and not any(terminal[x] for x in ['mobile','touch','management','edge']),'desktop web candidates only');req(t['offlineFormalAllowlist']==[],'formal offline allowlist remains empty')
teaching=load('docs/产品可视化/原型/src/payroll-calculation-task-review-teaching-data.json');req(len(teaching['cases'])==6 and len(teaching['roles'])==6,'six bounded cases and six roles')
out={'modelSource':s['working_model'],'action':a,'page':page,'surface':surface,'terminal':terminal,'form':f,'B':f['rootSource'],'R':rref,'refs':refs,'positions':positions,'actualReading':prose,'teaching':teaching,'runtimePermissionIssued':False}
O.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');E.write_text(json.dumps({'status':'FINITE_SOURCE_PINNING_NOT_RUNTIME_OR_BROWSER','finiteChecks':len(checks),'checks':checks,'units':1,'positions':14,'branches':0,'schemaRefs':16,'prose':prose,'output':{'path':str(O.relative_to(R)),'sha256':sha(str(O.relative_to(R)))},'originalChanged':False,'browserExecuted':False},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'positions':len(positions)}))

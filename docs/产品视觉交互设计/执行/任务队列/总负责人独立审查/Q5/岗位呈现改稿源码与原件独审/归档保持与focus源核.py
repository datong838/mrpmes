import pathlib,json,hashlib,uuid
r=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');o=pathlib.Path(__file__).parent;e=r/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/10-岗位主视图与结果回引';b=e/'实际浏览器';rows=[];pins={}
def read(p):
 data=p.read_bytes();pins[str(p.relative_to(r))]=hashlib.sha256(data).hexdigest();return json.loads(data)
def ck(n,v,d=None):rows.append({'name':n,'pass':bool(v),'detail':d})
a=read(b/'01-改稿前活任职原件.json');z=read(b/'02-改稿后活任职原件.json');last=read(b/'20-原Web任务进度焦点与原件.json');ck('旧tab9八类实际原文完整键集',set(a)==set(z)==set(last['originals'])and len(a)==8)
for k,v in a.items():ck('原八原文逐字01=02=20 '+k,v==z[k]==last['originals'][k],{'rawSHA':hashlib.sha256(v.encode()).hexdigest()})
oldw=r/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/01-工资完整来源与草算原包/实际浏览器/08-争议草算原键found.json';oldc=r/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/02-提成完整来源与原生草算/实际浏览器/13-四版草算已冻结.json';w=read(b/'24-改稿后工资两版不变.json');c=read(b/'23-改稿后提成四版不变.json');ck('工资2完整原文投影未变',w==read(oldw)and len(w['runs'])==2);ck('提成4完整原文投影未变',c==read(oldc)and len(c['runs'])==4)
sep=read(b/'采集分界与案例身份.json');ck('新tab13与旧tab9明确分界',sep['oldTab9']['oldEmployeeId']!='8f9b32da-c07c-4b18-87ae-0f96c3cca26c')
published=read(b/'10-独立UI案例已发布原件.json')
for fn in ['10g-恢复后原发布不变.json','13-再进档案原发布不变.json']:
 x=read(b/fn);ck(fn+'原两R和当前未变',x['originals']==published['originals']and x['current']==published['current'])
withdraw=read(b/'10d-撤依据不露原部门.json');ck('归档依据撤读仅documents门原B-R责任分列',withdraw['departmentEvidence']=={'department':None,'originalInput':None,'restrictedOriginals':True}and all(x['documents']is None and x['restrictedOriginals']for x in withdraw['originals']))
red=read(b/'10a-缺源步骤首红.json');fixed=read(b/'10b-缺源步骤修后.json');ck('原缺源导引真首红保/修后有限对应',red['current']['kind']=='incomplete'and'前往独立复核'in red['nextStep']and'来源未齐'in fixed['nextStep']);unknown=read(b/'15-独立归口例unknown焦点.json');found=read(b/'16-查原键返回同条结果焦点.json');ck('归档unknown与查询确同keyarticle',unknown['activeTag']==found['activeTag']=='ARTICLE'and unknown['activeAttemptKey']==found['activeAttemptKey']);normal=read(b/'17-正常保存后焦点回当前步骤.json');ck('归档normal清准备后焦点下一步',normal['activeTag']=='DIV'and normal['activeClass']=='people-next-step'and normal['preparedCount']==0)
old=(e/'实施前源码/PeopleQualificationsWorkspace.jsx').read_text();current=(o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/PeopleQualificationsWorkspace.jsx').read_text();ck('Legacy完整函数及其后字节同',old[old.index('function LegacyPeopleQualificationsWorkspace'):]==current[current.index('function LegacyPeopleQualificationsWorkspace'):])
panel=(o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/EmployeeArchiveCasePanel.jsx').read_text();ck('normal与unknown焦点意图在业务返回后仅标记/clear',"latest.status==='unknown'?{area:'history',key:latest.key}:{area:'next'}"in panel and'set(n);clear();'in panel);ck('同键article按新DOM data key定位/无隐式查询',"querySelectorAll('[data-employee-attempt-key]')"in panel and'el.dataset.employeeAttemptKey===request.key'in panel);ck('共享helper纯scroll焦点不发业务',not any(k in (o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peoplePresentation.mjs').read_text()for k in ['execute','prepare','lookup','register']))
flow=(o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/PeopleFlowPanel.jsx').read_text();ck('根待呈现意见仍在：不冒模型缺陷','不预设control=NULL或版本0'in flow)
result={'scope':'saved actual evidence only, not this reviewer browser/AX capture; exact source focus paths plus archive invariance','pass':sum(x['pass']for x in rows),'fail':sum(not x['pass']for x in rows),'rows':rows,'sourcePins':pins,'separation':sep}
f='归档保持与focus源核-'+str(uuid.uuid4())+'.json'
with(o/f).open('x')as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail'],'failed':[x for x in rows if not x['pass']]},ensure_ascii=False))

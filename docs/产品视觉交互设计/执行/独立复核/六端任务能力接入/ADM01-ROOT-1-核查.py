"""Focused ADM01 source/role/read/writer-gap evidence; only own JSON is written."""
import hashlib,json,csv,sys
from pathlib import Path
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};sources={}
def read(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);sources[p]=hashlib.sha256(b).hexdigest()
 return cache[p]
def pin(p,q=''):
 read(p);return dict(path=p,pointer=q,sha256=sources[p])
def textpin(p,quote):
 b=(ROOT/p).read_bytes();t=b.decode('utf-8-sig');assert quote in t;sources[p]=hashlib.sha256(b).hexdigest()
 return dict(path=p,line=t[:t.index(quote)].count('\n')+1,quote=quote,sha256=sources[p])
def at(d,q):
 for k in q.removeprefix('#').split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)] if isinstance(d,list) else d[k]
 return d
m=read('docs/project-memory/10-当前设计状态.json');pp=m[m['current_candidate_product_read_unification_key']]['path'];p=read(pp)
sp=m[m['current_candidate_submission_selection_key']]['path'];s=read(sp)
bp=m[m['current_candidate_product_read_unification_key']]['readBinding']['path'];b=read(bp)
modelp=m['working_model']['path'];model=read(modelp)
pi,page=next((i,x) for i,x in enumerate(p['pages']) if x['pageId']=='ADM-01')
assert pi==49 and page['name']=='账号角色范围与限时委托' and page['roleViews']==['KBV-24'] and len(page['actualActions'])==25
base='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/'
mp=base+'02-25岗位六端入口矩阵.json';matrix=read(mp);roles=[(i,r) for i,r in enumerate(matrix['roles']) if 'ADM-01' in r['entryPoints']['expert']['pageIds']]
assert [(r['roleId'],r['viewId']) for i,r in roles]==[('ROLE-24','KBV-24')]
cp=base+'03-613准确动作渠道边界.json';channels=read(cp)
actions=[];dp=None
for i,a in enumerate(page['actualActions']):
 j,e=next((j,e) for j,e in enumerate(s['entries']) if (e['unitKey'],e['actionVariantKey'])==(a['unit'],a['av']))
 assert e['commandCode']==a['command'] and e['futureMode']==a['caller']=='interactive_main' and e['runtimePermissionIssued'] is False
 ref=at(s,e['localOverridePointer'])['detailedDesign'];d=at(read(ref['path']),ref['pointer']);dp=ref['path']
 assert (d['unitKey'],d['actionVariantKey'],d['commandCode'])==(a['unit'],a['av'],a['command'])
 ci,c=next((j,c) for j,c in enumerate(channels['actions']) if c['unit']==a['unit'] and c['av']==a['av'])
 assert c['evidenceStatus']=='SELECTED_ROOTS_NO_EXPLICIT_CHANNEL' and not c['channelMatches']
 roots=[]
 for role,r in c['inspectedRoleRoots'].items():
  rpin=r['source'];node=at(read(rpin['path']),rpin['pointer']);assert sources[rpin['path']]==rpin['sha256']
  roots.append(dict(role=role,source=pin(rpin['path'],rpin['pointer']),externalReferencesNotFollowed=r['externalReferencesNotFollowed']))
 actions.append(dict(**a,selection=pin(sp,f'/entries/{j}'),currentDetailed=pin(ref['path'],ref['pointer']),currentObligations=d['currentObligations'],actualEffect=d['actualEffect'],
  businessOriginal=pin(d['businessOriginal']['path'],d['businessOriginal']['pointer']),businessRequired=at(read(d['businessOriginal']['path']),d['businessOriginal']['pointer']).get('required'),
  sourceSelection=d['sourceSelection'],runtimePermissionIssued=False,roleViewNotACL=True,channelEvidence=pin(cp,f'/actions/{ci}'),historicalRoleRoots=roots,
  channelConclusion='限定历史角色根没有明确渠道标签；外部未追引用保留。当前共同字段覆盖不物化为本包新wire；不发六端许可。'))
assert len(actions)==25
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def resolve(u):
 resource,_,frag=u.partition('#')
 for k,n in reader['$defs'].items():
  if n.get('$id')==resource:
   q='/$defs/'+k+frag;return q,at(reader,q)
 raise KeyError(u)
raw={k:resolve(u) for k,u in page['reads'].items()};reqq,req=raw['request'];resq,res=raw['response'];rqq,rq=raw['relatedRequest'];rrq,rr=raw['relatedResponse']
assert req['properties']['purpose']=={'const':'current_workbench'} and res['properties']['executionAuthorized']=={'const':False}
hints=res['properties']['actionHints']['items']['oneOf'];assert len(hints)==25 and all(x['properties']['executionAuthorized']=={'const':False} for x in hints)
assert {x['properties']['actionVariantKey']['const'] for x in hints}=={a['av'] for a in actions}
assert len(rq['oneOf'])==2 and len(rr['oneOf'])==3
programs=[]
for i,q in enumerate(rq['oneOf']):
 code=q['properties']['programCode']['const'];j,r=next((j,r) for j,r in enumerate(rr['oneOf']) if r['properties'].get('programCode',{}).get('const')==code)
 programs.append(dict(programCode=code,rootTable=q['properties']['root']['properties']['tableCode']['const'],fields=list(r['properties']['rows']['items']['properties']['cells']['properties']),request=pin(rp,rqq+f'/oneOf/{i}'),response=pin(rp,rrq+f'/oneOf/{j}'),standalonePurposeField='purpose' in q['properties'],timeFields=['asOf','readViewId'],completeness=['complete','countKnown','count','cursor','sourceUsed']))
assert set(rr['oneOf'][2]['properties'])=={'state','safeReasonCode'}
fields=[]
for fid in page['fieldRange']['fieldIds']:
 i,f=next((i,f) for i,f in enumerate(b['fields']) if f['pageId']=='ADM-01' and f['fieldId']==fid)
 fields.append(dict(fieldId=fid,table=f['table'],column=f['column'],type=f['type'],nullable=f['nullable'],source=pin(bp,f'/fields/{i}'),readerCell=pin(rp,resq+'/properties/rows/items/properties/cells/properties/'+fid)))
assert [(f['table'],f['column']) for f in fields]==[('employee','id'),('access_authority_control','version'),('access_authority_control','state')]
modelEvidence={}
for name in ['authorization_delegation','access_authority_control','access_authority_event','emergency_access_request','emergency_access_grant']:
 i,t=next((i,t) for i,t in enumerate(model['tables']) if t['name']==name)
 modelEvidence[name]=dict(source=pin(modelp,f'/tables/{i}'),checks=t['check_constraints'],foreignKeys=t['foreign_keys'],requiredColumns=[c['name'] for c in t['columns'] if not c['nullable']])
event=modelEvidence['access_authority_event'];control=modelEvidence['access_authority_control']
assert 'current_event_id' in control['requiredColumns'] and any('version>0' in c['expression'] for c in control['checks'])
assert any('event_no=1' in c['expression'] and 'from_state IS NULL' in c['expression'] for c in event['checks'])
assert any("operation='initialize' AND to_state='pending'" in c['expression'] for c in event['checks'])
assert any("'grant','resume','approve'" in c['expression'] for c in event['checks'])
sysdir='docs/system/新MES系统设计/';auth=sysdir+'全波次设计附件/U21完整契约/auth416/'
transitionp=auth+'当前效力固定迁移与新条款前置条件.csv';bb=(ROOT/transitionp).read_bytes();sources[transitionp]=hashlib.sha256(bb).hexdigest();trans=list(csv.DictReader(bb.decode('utf-8-sig').splitlines()))
assert next(t for t in trans if t['operation']=='initialize')['to_state']=='pending'
assert next(t for t in trans if t['operation']=='grant')['from_states']=='pending/revoked/expired/suspended/active'
assert next(t for t in trans if t['operation']=='approve')['from_states']=='pending'
semanticp=sysdir+'全波次设计附件/U25整轮审查/coverage459/395动作404精确原父三角色及137对齐职责.json';semantic=read(semanticp)
focus=[]
for idx,code in [(348,'delegation.grantLimited'),(370,'access.emergency.approve')]:
 sem=semantic['variants'][idx];assert sem['commandCode']==code
 exact=[]
 for role in sem['exactRoles']:
  n=read(role['path']);assert sources[role['path']]==role['sha256'];exact.append(dict(role=role['role'],source=pin(role['path']),required=n.get('required')))
 a=next(x for x in actions if x['command']==code)
 if code=='delegation.grantLimited':
  assert 'delegation' not in a['businessRequired'] and 'grantorAssignmentControl' in a['businessRequired']
  gap='B输入是现有grantorAssignmentControl/sourceAssignmentRevision/grantee等，不含现有delegation control。516 sourceSelection却要求delegation当前target，通用新owner分支只列publish/assign/publishTerms，未精确说明grantLimited首生/absence/事件序列。'
 else:
  assert 'requestControl' in a['businessRequired'] and 'grantControl' not in a['businessRequired']
  gap='B含真实既有request/requestControl，516读取owner是emergency_request；批准产生新grant，但未给该新grant control首生事件/与请求control事件的分别写入算法。'
 focus.append(dict(command=code,selected=a['selection'],detailed=a['currentDetailed'],semantic=pin(semanticp,f'/variants/{idx}'),originalContracts=exact,gap=gap,exactSelectedBirthWriterLocated=False,scope='仅本包逐项读415/416正文、迁移CSV、准确516 P3与family writer/sourceSelection、coverage459及auth416原三角色、161相关五表；未穷尽每个历史文件或运行实现'))
textEvidence=[]
for path,quote in [(sysdir+'415-BP405角色当前权限代理与紧急授权生命周期详细方案.md','initialize只pending，publish/grant/resume/approve扩大或恢复权限必须真实独立批准'),(sysdir+'415-BP405角色当前权限代理与紧急授权生命周期详细方案.md','employee限定固定真实员工，不把“grantor本人”代理给grantee后自动变成“grantee本人”。'),(sysdir+'416-BP405权限生命周期完整契约当前图与模型整合设计.md','不批准未来grant。'),(sysdir+'416-BP405权限生命周期完整契约当前图与模型整合设计.md','bootstrap不算普通业务命令')]:textEvidence.append(textpin(path,quote))
commonp=sysdir+'全波次设计附件/U25整轮审查/domainReview516/README.md';textEvidence.append(textpin(commonp,'复用当前单一领域writer、真实领域事实/必要控制、签收snapshot及outbox同事务。'))
proposed=dict(status='MINIMAL_DESIGN_CANDIDATE_FOR_ROOT_ADOPTION_NOT_EXISTING_SELECTED_ALGORITHM',modelChangeRequired=False,newPublicActionRequired=False,
 invariant='不得以DB CHECK没禁止首event1 grant/approve为产品许可；不initialize直接active，不造version0/head空值、未来客户端UUID、万能bootstrap或第26人工按钮。',
 commonSteps=['锁外固定真实原B/意图和独立批准，按既有资源顺序保护domain/principal/source assignment/role/policy等既存祖先及完整查询；不新造全租户锁平台。','在同原领域TX下核完整七集合/当前deny/自然人独立性/范围和最早截止，真实absence/原key/重复请求由已有祖先与完整谓词保护；锁后新语句重读，不拿future owner作前置已有源。','服务在TX生成真实owner/control/event身份；先持久initialize event_no=1、from_state/previous=NULL、to=pending，再同根event_no=2、previous=event1、from=pending、operation=grant或approve、to=active；最终control.version=2/state=active/head=event2，同根deferred FK完整。','扩大事件保真实approval_binding/approval及source/reason/receipt；按现有真实父推进受影响principal/domain等当前控制及必要invalidation，单receipt snapshot/outbox同TX。中间pending不外泄为另一轮已授权。','返回实际created/最终changedControls/全部真实eventIds；回执存原布局与版本。unknown沿原key只查原结果，今天失权不泄露，不重建第二份owner。'],
 delegationSpecific='新delegation同源grantor正常assignment/当前条款，六列齐＋旧status/version/revoked_at同TX投影，固定grantor员工self范围；先有真实owner再initialize pending，随后grant active。已有delegation后继另按真实head/CAS，不把新建算法套给旧已过期事实。',
 emergencySpecific='真实request保持原ID/expectedVersion；以请求根pending→active的approve后继消费该次批准，另生成新grant/control并在该新根initialize pending→approve active。request根与grant根事件不可共用control/event。完整已批准grant集合/当前request状态＋原key保护不得重复授予；明确是否允许多grant须沿受准政策，不仅凭缺unique猜可多发。',
 requiredFiniteWitnesses=['无未来owner输入的首建，最终head/version/事件previous同父且真实批准齐','直接initialize active、伪version0及缺initialize的首次扩大按产品守卫拒绝','grantor self员工不随grantee切换；新deny/源失权/窗截止即时拒绝','同自然人别名自批拒绝；请求根和grant根分别CAS与两组事件','unknown重查不再建owner/event或重复占用，今天读取仍裁权','created/changedControls/eventIds须回真实提交身份，失败TX不留半根'],
 acceptance='根应明确采候选后再让原作者实现并独立核；本包不声称已补主设计或selected writer、不修改原Schema/161。')
result=dict(revision='ADM01-ROOT-1',status='FOCUSED_SOURCE_ORGANIZATION_AND_WRITER_GAP_REVIEW',pageId='ADM-01',name=page['name'],selectedPage=pin(pp,'/pages/49'),
 role=dict(roleId='ROLE-24',viewId='KBV-24',name=roles[0][1]['name'],source=pin(mp,f'/roles/{roles[0][0]}'),sixClients=roles[0][1]['sixClients'],organizationNotACL=True),
 roleBoundary='技术/安全管理员只能看受准账号、角色范围、变更和阻断解释；不默认薪资、底价、银行资金、KMS、数据库SQL或全租户。普通本人读取/受益申请/可授治理/独立批准/事后复核/内部worker是不同资格，不凭一个role selector合并。',
 actionCounts=dict(interactive_main=25,interactive_subtask=0,pageRegisteredInternalStage=0),actionGroups=[dict(name='有限委托',indices=[0,1],count=2),dict(name='角色与派任',indices=list(range(2,14)),count=12),dict(name='主体状态',indices=[14,15],count=2),dict(name='访问策略',indices=list(range(16,21)),count=5),dict(name='紧急访问',indices=list(range(21,25)),count=4)],actions=actions,
 commonCurrentSource=dict(source=pin(dp,'/commonCurrentVsHistorical'),rule=read(dp)['commonCurrentVsHistorical'],familyWriterSource=pin(dp,'/families/IAM/producerAndWriter'),familyWriter=read(dp)['families']['IAM']['producerAndWriter'],meaning='按当前共同typed business/单receipt snapshot边界复用；不是139套平台，不把原五角色或旧source139只换SHA当161准入。'),
 fields=fields,readContracts=[dict(role=k,uri=page['reads'][k],source=pin(rp,q),required=n.get('required')) for k,(q,n) in raw.items()],
 reading=dict(purpose='current_workbench',roots=page['roots'],timeFields=['asOf','knowledgeCut','readViewId'],completeness=['complete','consistency','missingReasons','permissionGeneration','readerBindingDecision'],executionAuthorized=False,all25HintExecutionAuthorized=False,programs=programs,nonVisible=pin(rp,rrq+'/oneOf/2'),nonVisibleSchema=rr['oneOf'][2],
  boundary='4读角色是主请求/响应与关联请求/响应；2关联程序不是2执行命令。员工id不授该人薪资/个人代理权；control version/state不是完整图许可。masked/unknown等不冒零；countKnown=false时NULL；scope原件/七集合/动态组织/ACL/向量完整性由受准服务核。'),
 commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),knowledge=page['knowledge'],reports=page['reports'],
 outputAIBoundary='RPT021审计按actor/action/time/entity真实记录、changes逐字段脱敏；知识/AI解释受准SOP，不下载完整图/私有raw/receipt/工资银行KMS；AI续检索/工具调用另核原用户与服务交集。',
 delegationBoundary='一跳grantor真实正常assignment来源，scope/字段/entry/purpose/时窗求交，原self员工固定；不转授代理或紧急grant。失权/到期即时限制路径，不等ACK；撤一路不伪称所有正常路径失权。',
 emergencyBoundary='request不授权；真实独立自然人审批，scope≤请求与可授上限、有限窗/次数/复核期。显式deny、本人隔离、原业务批准/资金质量守恒继续核。每真实use含unknown保守计占，read/export/AI不伪command receipt；复核人独立于受益与原批准。',
 sixClientBoundary='ROLE24/interactive_main/知识或管理员菜单不是六端实许可。桌面专业治理适用建议与Web/移动有界审阅、共享触摸/经营大屏/设备非日常治理入口建议均不替当前动作准入；有限根无标签不自动禁或全开。',
 navigationRecommendation=dict(fullName=page['name'],shortRailLabel='权限',section='管理：账号角色范围治理，与规则/导入和审计恢复相邻；最终顺序root裁定',description='核对账号角色、对象范围和有效期限，办理有限委托与独立紧急审批。',tooltip='岗位视图不授业务权限；限时委托不改本人身份，紧急访问不绕原审批与领域约束。',sections=['角色与派任','策略与范围','限时委托','紧急申请与复核','当前权源解释']),
 birthWriterReview=dict(textEvidence=textEvidence,transitionSource=dict(path=transitionp,sha256=sources[transitionp]),fixedTransitions=trans,modelEvidence=modelEvidence,focus=focus,
  conflictClassification='PRODUCT_TRANSITION_VS_UNSPECIFIED_FIRST_OWNER_WRITER_NOT_DB_INVALIDITY_PROOF',
  checkVsSemantic='event_no=1/fromNULL与grant/approve→active各CHECK字面可同时满足；CHECK没有把首生唯一限定initialize。415/416迁移却要求initialize none→pending、grant/approve从pending等既有状态。不能由数据库可存反推产品已授合法首生路径。',candidate=proposed),
 verification=dict(ok=True,cases=['准确517页49/25 UnitAV逐516选择','25主任务全runtimePermissionIssued=false且当前role仅KBV24','3字段/四读角色/2关联程序/25hint=false','25限定历史角色根无明确渠道标签','415/416迁移与161 control/event/owner强父准确定位','两selected原B无未来新owner输入、首生writer缺口明确分列','候选initialize→扩大同TX不冒既定实现'],browserExecuted=False,realIAMOrDBWriterExecuted=False,scope='有限当前来源/组织与设计缺口核查；不验全Schema闭包、企业权限或候选算法运行'),sourceSha256=sources)
target=OUT/'ADM01-ROOT-1-岗位读取与首生边界.json'
if '--check' in sys.argv:
 old=json.loads(target.read_text())
 for z in [old,result]:z['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result,'selected evidence changed; review before regenerating'
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

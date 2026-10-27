"""115 exact ADM02 identities and disjoint 56/12/5/42 source organization.
Only own prefixed JSON is generated; --check is read-only, not business acceptance.
"""
import hashlib,json,sys
from pathlib import Path
from collections import Counter
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};sources={}
def read(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);sources[p]=hashlib.sha256(b).hexdigest()
 return cache[p]
def pin(p,q=''):
 read(p);return dict(path=p,pointer=q,sha256=sources[p])
def at(d,q):
 for k in q.removeprefix('#').split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)] if isinstance(d,list) else d[k]
 return d
def textpin(p,quote):
 b=(ROOT/p).read_bytes();t=b.decode();assert quote in t;sources[p]=hashlib.sha256(b).hexdigest()
 return dict(path=p,line=t[:t.index(quote)].count('\n')+1,quote=quote,sha256=sources[p])
m=read('docs/project-memory/10-当前设计状态.json');pp=m[m['current_candidate_product_read_unification_key']]['path'];p=read(pp)
sp=m[m['current_candidate_submission_selection_key']]['path'];s=read(sp)
bp=m[m['current_candidate_product_read_unification_key']]['readBinding']['path'];bindings=read(bp)
modelp=m['working_model']['path'];model=read(modelp);modelmap={t['name']:i for i,t in enumerate(model['tables'])}
pi,page=next((i,x) for i,x in enumerate(p['pages']) if x['pageId']=='ADM-02')
assert pi==50 and page['name']=='受控配置导入与终端同步' and page['roleViews']==['KBV-24']
files={'ruleDrafts':'docs/产品视觉交互设计/领域/平台治理/ADM02规则编制视觉实现/56准确来源定位.json','masterImports':'docs/产品视觉交互设计/交互原型/src/domains/masterImports/actions.json','terminalGovernance':'docs/产品视觉交互设计/交互原型/src/domains/terminalGovernance/actions.json'}
delivered={};deliverySources={}
for name,path in files.items():
 d=read(path);rows=d['entries'] if isinstance(d,dict) else d
 assert len(rows)=={'ruleDrafts':56,'masterImports':12,'terminalGovernance':5}[name]
 deliverySources[name]=pin(path)
 for i,a in enumerate(rows):
  k=(a['unit'],a['av']);assert k not in delivered;delivered[k]=dict(module=name,source=pin(path,('/entries' if isinstance(d,dict) else '')+f'/{i}'))
base='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/'
cp=base+'03-613准确动作渠道边界.json';channels=read(cp)
mp=base+'02-25岗位六端入口矩阵.json';matrix=read(mp);roles=[(i,r) for i,r in enumerate(matrix['roles']) if 'ADM-02' in r['entryPoints']['expert']['pageIds']]
assert [(r['roleId'],r['viewId']) for i,r in roles]==[('ROLE-24','KBV-24')]
def group(d):
 f=d['family'];c=d['commandCode']
 if f=='DRAFT':return 'draft10'
 if f=='QUALITY_STAGE':return 'qualityInternal4'
 if f=='SIMULATION':return 'simulation9'
 if c.startswith(('rule.publisherKey.','rule.capabilityProfile.')):return 'trustFormal4'
 if c.startswith('rule.profileAdoption.'):return 'profileAdoption3'
 if c.startswith('rule.scenarioSuite.'):return 'scenarioSuite3'
 return 'nativeLifecycle9'
actions=[];dp=None;seen=set()
for i,a in enumerate(page['actualActions']):
 k=(a['unit'],a['av']);assert k not in seen;seen.add(k)
 j,e=next((j,e) for j,e in enumerate(s['entries']) if (e['unitKey'],e['actionVariantKey'])==k)
 assert e['commandCode']==a['command'] and e['futureMode']==a['caller'] and e['runtimePermissionIssued'] is False
 ref=at(s,e['localOverridePointer'])['detailedDesign'];d=at(read(ref['path']),ref['pointer']);dp=ref['path']
 assert (d['unitKey'],d['actionVariantKey'],d['commandCode'],d['callerMode'])==(*k,a['command'],a['caller'])
 source_rule_pointer=ref['pointer']+('/sourceSelection' if 'sourceSelection' in d else '/currentHistoryConditionalPredicate')
 if 'businessOriginal' not in d:
  assert a['command'] in ['rule.shipmentPolicy.createDraft','rule.shipmentPolicy.reviseDraft']
  author=next(x for x in read(files['ruleDrafts'])['entries'] if (x['unit'],x['av'])==k)
  d=dict(d,businessOriginal=author['businessPin'],responseOriginal=author['responsePin'],family='SHIPMENT_AUTHOR',
   businessFieldIndex=[dict(pointer='',fields=d['originalBusinessFields'])],responseFieldIndex=[dict(pointer='/properties/result',fields=d['originalResultFields'])],
   semanticSource=d['identitySource'],sourceSelection=dict(predicate=d['currentHistoryConditionalPredicate'],source='P1当前职责；domainWrites是输出表，不当未来必读输入',alwaysCurrent=[]),
   currentObligations=d['currentHistoryConditionalPredicate'],actualEffect=d['transactionAndEffect'])
 bi=d['businessOriginal'];ri=d['responseOriginal'];bn=at(read(bi['path']),bi['pointer']);rn=at(read(ri['path']),ri['pointer'])
 assert sources[bi['path']]==bi['sha256'] and sources[ri['path']]==ri['sha256']
 ci,c=next((ci,c) for ci,c in enumerate(channels['actions']) if (c['unit'],c['av'])==k)
 assert c['evidenceStatus']=='SELECTED_ROOTS_NO_EXPLICIT_CHANNEL' and not c['channelMatches']
 for ro in c['inspectedRoleRoots'].values():
  ref0=ro['source'];at(read(ref0['path']),ref0['pointer']);assert sources[ref0['path']]==ref0['sha256']
 ss=d['sourceSelection'];tn=list(dict.fromkeys(ss.get('alwaysCurrent',[])+ss.get('targetCurrent',[])))
 assert set(tn)<=set(modelmap)
 old=delivered.get(k)
 actions.append(dict(pageIndex=i,selectionIndex=j,**a,selected=pin(sp,f'/entries/{j}'),currentDetailed=pin(ref['path'],ref['pointer']),family=d['family'],variantBoundary=d.get('variantBoundary'),
  assignedModule=old['module'] if old else 'configurationGovernance',existingDelivery=old['source'] if old else None,dependencyGroup=group(d) if not old else None,
  B=dict(source=pin(bi['path'],bi['pointer']),rootRequired=bn.get('required'),fieldIndex=d['businessFieldIndex']),R=dict(source=pin(ri['path'],ri['pointer']),rootRequired=rn.get('required'),fieldIndex=d['responseFieldIndex']),
  semanticSource=d['semanticSource'],sourceSelectionSource=pin(ref['path'],source_rule_pointer),sourceSelection=ss,
  declaredAlwaysAndTargetTables=[dict(table=t,source=pin(modelp,f'/tables/{modelmap[t]}')) for t in tn],
  declaredTablesCaveat='这是516声明always/target表，不等本次实际全量读取或无条件读取；按B目标/状态与具名源取最小集，新生/草稿分支不得被泛化always误要求未来正式对象。',
  currentObligations=d['currentObligations'],actualEffect=d['actualEffect'],runtimePermissionIssued=False,
  channelEvidence=pin(cp,f'/actions/{ci}'),channelStatus=c['evidenceStatus'],externalReferencesNotFollowed={r:x['externalReferencesNotFollowed'] for r,x in c['inspectedRoleRoots'].items()},
  channelConclusion='限定历史角色根无明确渠道标签；外部未追引用保留，共同字段覆盖不冒完整新wire或端许可。'))
assert len(actions)==115 and set(delivered)<=seen
remaining=[a for a in actions if a['assignedModule']=='configurationGovernance']
assert len(remaining)==42 and Counter(a['dependencyGroup'] for a in remaining)=={'draft10':10,'nativeLifecycle9':9,'trustFormal4':4,'profileAdoption3':3,'scenarioSuite3':3,'qualityInternal4':4,'simulation9':9}
counts=Counter(a['caller'] for a in actions);assert counts=={'interactive_main':4,'interactive_subtask':107,'composed_internal_stage':4}
assert Counter(a['caller'] for a in remaining)=={'interactive_subtask':38,'composed_internal_stage':4}
assert all(a['exposedAsButton'] is False for a in actions if a['caller']=='composed_internal_stage')
drafts=[a for a in remaining if a['dependencyGroup']=='draft10'];assert Counter(a['command'] for a in drafts)=={f'draft.{c}':2 for c in ['cancelEditable','reviewApproval','submitForApproval','validateCurrent','withdrawApproval']}
for code in {a['command'] for a in drafts}:
 pair=[a for a in drafts if a['command']==code];assert {a['variantBoundary'] for a in pair}=={'ordinary_exact_dispatch_only','quality_only'} and pair[0]['B']['source']!=pair[1]['B']['source']
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def resolve(u):
 resource,_,frag=u.partition('#')
 for k,n in reader['$defs'].items():
  if n.get('$id')==resource:
   q='/$defs/'+k+frag;return q,at(reader,q)
 raise KeyError(u)
raw={k:resolve(u) for k,u in page['reads'].items()};resq,res=raw['response'];rqq,rq=raw['relatedRequest'];rrq,rr=raw['relatedResponse']
assert raw['request'][1]['properties']['purpose']=={'const':'current_workbench'} and res['properties']['executionAuthorized']=={'const':False}
hints=res['properties']['actionHints']['items']['oneOf'];assert len(hints)==2 and all(h['properties']['executionAuthorized']=={'const':False} for h in hints)
assert {h['properties']['actionVariantKey']['const'] for h in hints}=={a['av'] for a in actions if a['command'] in ['import.preview','import.commitValidated']}
programs=[]
for i,q in enumerate(rq['oneOf']):
 code=q['properties']['programCode']['const'];j,r=next((j,r) for j,r in enumerate(rr['oneOf']) if r['properties'].get('programCode',{}).get('const')==code)
 programs.append(dict(programCode=code,rootTable=q['properties']['root']['properties']['tableCode']['const'],fields=list(r['properties']['rows']['items']['properties']['cells']['properties']),request=pin(rp,rqq+f'/oneOf/{i}'),response=pin(rp,rrq+f'/oneOf/{j}')))
fields=[]
for fid in page['fieldRange']['fieldIds']:
 i,f=next((i,f) for i,f in enumerate(bindings['fields']) if f['pageId']=='ADM-02' and f['fieldId']==fid)
 fields.append(dict(fieldId=fid,table=f['table'],column=f['column'],type=f['type'],nullable=f['nullable'],source=pin(bp,f'/fields/{i}')))
assert len(fields)==2
sysdir='docs/system/新MES系统设计/';domain=read(dp)
familyEvidence={f:dict(source=pin(dp,'/families/'+f),definition=domain['families'][f]) for f in ['DRAFT','RULE_LIFECYCLE','QUALITY_STAGE','SIMULATION']}
semantics=[textpin(sysdir+'全波次设计附件/U25整轮审查/domainReview516/P3-平台身份导入纠正139/平台身份导入纠正与临时占用139入口收束设计516.md','普通五动作和质量Obligation/ExemptionScope五动作各有准确AV。'),textpin(sysdir+'291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','转换只生成native revision.status=draft及真实control.phase=draft，没有业务binding、没有发布状态、没有免检许可或库存效力。'),textpin(sysdir+'289-U21原生规则九生命周期双版本与四评估报告完整合同.md','部分approve只步骤/实例及native resolution/CAS推进'),textpin(sysdir+'161-U21独立信任治理六项公开契约与原回执设计.md','操作特定数据全部取批准固定正文，不能另传sourceDocument、targetControl或bootstrap码替换。'),textpin(sysdir+'323-U23模拟治理九操作精确合同与三读取设计.md','create仅写草稿'),textpin(sysdir+'324-U23模拟治理草稿五生命周期精确分支与送审来源设计.md','cancel僅' if False else 'cancel仅可编辑、无活动审批/未转换')]
# Source-derived groups; table vocabularies are conditional business responsibilities,
# never a license to collect every table in a group or to require unborn objects.
groupTables={
 'draft10':['domain_draft','domain_draft_revision','domain_draft_reference','draft_dependency_snapshot','draft_dependency_snapshot_item','draft_validation_report','draft_validation_dependency_set','draft_validation_dependency_member','approval_instance','approval_step','approval_command_binding','draft_resolution','draft_materialization_claim','draft_conversion'],
 'nativeLifecycle9':['business_rule_definition','business_rule_revision','rule_revision_control','rule_evaluation_run','rule_evaluation_case','rule_scenario_suite_revision','rule_scenario_case','rule_submission','rule_approval_binding','rule_resolution','rule_resolution_binding_transition','business_rule_binding','approval_instance','approval_step'],
 'trustFormal4':['domain_draft','domain_draft_revision','draft_dependency_snapshot','draft_validation_report','approval_command_binding','draft_materialization_claim','draft_conversion','rule_trust_governance_execution','rule_publisher_key_revision','rule_publisher_key_control','rule_capability_profile_revision','rule_capability_profile_control','rule_profile_required_case','rule_profile_status_resolution'],
 'profileAdoption3':['business_rule_definition','domain_draft','domain_draft_revision','draft_dependency_snapshot','draft_validation_report','approval_command_binding','draft_materialization_claim','draft_conversion','rule_definition_profile_adoption','rule_capability_profile_revision','rule_capability_profile_control','rule_publisher_key_revision','rule_publisher_key_control'],
 'scenarioSuite3':['business_rule_definition','domain_draft','domain_draft_revision','draft_dependency_snapshot','draft_validation_report','approval_command_binding','draft_materialization_claim','draft_conversion','rule_scenario_suite_revision','rule_scenario_case'],
 'qualityInternal4':domain['families']['QUALITY_STAGE']['sourceTableVocabulary']+['business_subject'],
 'simulation9':domain['families']['SIMULATION']['sourceTableVocabulary']+['business_subject']}
groups={}
for g,tables in groupTables.items():
 assert set(tables)<=set(modelmap),set(tables)-set(modelmap)
 groups[g]=dict(count=sum(a['dependencyGroup']==g for a in remaining),selectionIndices=[a['selectionIndex'] for a in remaining if a['dependencyGroup']==g],
  conditionalTableVocabulary=[dict(table=t,source=pin(modelp,f'/tables/{modelmap[t]}')) for t in dict.fromkeys(tables)],
  sourceContract='每行B/R/semanticSource和当前sourceSelection是具体入口依据；此组表是读写责任词汇，非全量collector、全部必读或真实已写证明。')
result=dict(revision='ADM02-ROOT-1',status='EXACT_IDENTITY_PARTITION_AND_FOCUSED_SOURCE_REVIEW_NOT_PRODUCT_ACCEPTANCE',pageId='ADM-02',name=page['name'],page=pin(pp,'/pages/50'),
 partition=dict(total=115,ruleDrafts=56,masterImports=12,terminalGovernance=5,configurationGovernance=42,identityKey=['unit','av'],disjoint=True,deliverySources=deliverySources,scope='已交来源声明集合，不冒根已接入或全业务验收'),
 callerCounts=dict(counts),remainingCallerCounts=dict(Counter(a['caller'] for a in remaining)),internalStageButtonCount=0,
 countCorrection='准确差集DRAFT为10=5 code×普通/质量两个AV；若说draft8则遗漏cancelEditable两身份。115-56-12-5=42。',
 role=dict(roleId='ROLE-24',viewId='KBV-24',name=roles[0][1]['name'],source=pin(mp,f'/roles/{roles[0][0]}'),sixClients=roles[0][1]['sixClients'],organizationNotACL=True),
 commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),commonSource=pin(dp,'/commonCurrentVsHistorical'),commonRule=domain['commonCurrentVsHistorical'],fields=fields,
 readContracts=[dict(role=k,uri=page['reads'][k],source=pin(rp,q),required=n.get('required')) for k,(q,n) in raw.items()],
 reading=dict(purpose='current_workbench',timeFields=['asOf','knowledgeCut','readViewId'],completeness=['complete','consistency','missingReasons','permissionGeneration','readerBindingDecision'],programs=programs,executionAuthorized=False,actionHintCount=2,allHintsFalse=True,internal4NotHints=True,selected115VsLegacy2Hints='517当前115入口组织，所指511原主读仅2个导入hint；其余缺本读hint不证明禁用或运行许可，不能假装全115已物化到读Schema。',hidden=pin(rp,rrq+'/oneOf/'+str(len(rr['oneOf'])-1)),
  boundary='两字段不是115所有B字段；四读角色是主/关联请求响应，不是四个命令。关联masked/unknown不泄root/计数；countKnown=false为NULL，旧511读模型身份不只换SHA冒当前161服务。'),
 actions=actions,remainingActionRefs=[dict(unit=a['unit'],av=a['av'],selectionIndex=a['selectionIndex'],dependencyGroup=a['dependencyGroup'],matrixPointer='/actions/'+str(a['pageIndex'])) for a in remaining],
 dependencyGroups=groups,familyEvidence=familyEvidence,semanticEvidence=semantics,
 boundaries=dict(ordinaryQuality='同code两AV按variantBoundary和各自B/R分开，ordinary只接受准draftType，437模拟3type只扩普通五AV；quality仅Obligation/ExemptionScope，不能按字符串泛化。',
  materialization='四质量composed内部阶段沿质量外层任务与同receipt/claim，不普通治理按钮；物化只转原生待审，不发布、生效免检或写库存。',
  trust='批准冻结治理草稿/真实信任根/签包与当前key/control，四formal注册/撤回不接临时换包；注册信任能力不等发布所有业务规则。',
  reports='validation、business simulation、scope_conflict、retirement_impact独立kind/purpose/原IO/完整案例及当前资格；HTTP完成或历史passed不等全部批准/当前可发布。',
  simulation='六create/revise只三草稿，三formal register/revoke/adopt才产生具名真实结果，永久claim；fixed profile不造CAS，control才有lifecycle_version。sourceCollectorRegistryAdopted=false不靠换SHA称已装配。',
  sourceSelectionCaveat='P3若给RULE_LIFECYCLE通用always三表，不把它强套trust/suite/adoption新草稿为未来rule/control输入；沿原B/R/具名target选择真实所需并保缺项，不默造未来ID。',
  roleAndAI='普通管理员不默认薪资资金SQL或全部领域参数，知识/AI仅受权解释起草不自签注册/批准/执行；范围/过滤/计数/导出/AI先当前IAM/ACL与原领域裁权。',
  channels='115限定历史角色根均无明确渠道标签；旧根/外部引用和当前共同字段分开。interactive_main/subtask/internal是职责，不是桌面/Web/移动/触摸/经营/设备实许可，缺字段不自动禁或全开。'),
 navigationRecommendation=dict(fullName=page['name'],shortRailLabel='配置',workspaceCountAdded=0,section='管理，沿已有ADM02一个工作区',
  tabs=['规则编制（已交56）','主资料与导入（已交12）','终端与消息（已交5）','草稿与批准','规则评估与发布','信任与能力采用','场景与模拟治理'],
  internalPresentation='质量四内部阶段只在原外层任务或本工作区受权诊断展示；不立普通按钮，不造57工作区。',description='按真实对象编制配置、核验与批准，办理有权导入和终端同步；草稿、能力注册与实际生效分开。'),
 verification=dict(ok=True,cases=['115 UnitAV逐516/517/B/R指纹定位','56/12/5互斥且差集42','115 caller4main107subtask4internal及42=38subtask4internal','DRAFT五code双AV10无合并','2字段/4读取/原读仅2导入hint false且4内部非按钮','42分七依赖组和当前161真实表定位','115有限渠道证据无标签及外部未追限制'],browserExecuted=False,realIAMOrDomainWriterExecuted=False,semanticReadScope='逐项身份/B/R字段与当前来源规则定位；重点289/291/161/323/324及516 P3。未逐项115深层Schema闭包、28企业族公式和全部领域源语义全审，不冒运行许可。'),sourceSha256=sources)
handoff=dict(status='PRECISE_IDENTITY_HANDOFF_NOT_RUNTIME_ACCEPTANCE',pageSource=pp,selectionSource=sp,subtraction=dict(total=115,ruleDrafts=56,masterImports=12,terminalGovernance=5,remaining=42),countCorrection=result['countCorrection'],actions=[dict(pageIndex=a['pageIndex'],selectionIndex=a['selectionIndex'],unit=a['unit'],av=a['av'],command=a['command'],caller=a['caller'],detail=a['currentDetailed'],family=a['family'],variantBoundary=a['variantBoundary'],dependencyGroup=a['dependencyGroup'],B=a['B']['source'],R=a['R']['source'],sourceSelection=a['sourceSelection'],currentObligations=a['currentObligations'],actualEffect=a['actualEffect']) for a in remaining])
for name,obj in [('ADM02-ROOT-1-115准确矩阵.json',result),('ADM02-ROOT-1-剩余42交接清单.json',handoff)]:
 target=OUT/name
 if '--check' in sys.argv:
  old=json.loads(target.read_text())
  for z in [old,obj]:z.get('sourceSha256',{}).pop('docs/project-memory/10-当前设计状态.json',None)
  assert old==obj,'source changed: '+name
 else:target.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

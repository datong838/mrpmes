"""Focused MGT02 role/action/read organization; no UI/business execution.

Only writes its MGT02-prefixed JSON here. --check reads and compares evidence.
"""
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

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

mem=read('docs/project-memory/10-当前设计状态.json')
pp=mem[mem['current_candidate_product_read_unification_key']]['path'];product=read(pp)
sp=mem[mem['current_candidate_submission_selection_key']]['path'];selection=read(sp)
bp=mem[mem['current_candidate_product_read_unification_key']]['readBinding']['path'];bindings=read(bp)
pi,page=next((i,p) for i,p in enumerate(product['pages']) if p['pageId']=='MGT-02')
assert pi==53 and page['roleViews']==['KBV-25'] and len(page['actualActions'])==15
mp='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/02-25岗位六端入口矩阵.json';matrix=read(mp)
roles=[(i,r) for i,r in enumerate(matrix['roles']) if 'MGT-02' in r['entryPoints']['expert']['pageIds']]
assert [(r['roleId'],r['viewId']) for i,r in roles]==[('ROLE-25','KBV-25')]
labels=['登记改进事项','新建完整计划草稿','修订完整计划草稿','发布已批准计划','提出责任邀约','本人接受责任','本人拒绝邀约','提交实际措施结果','关联已发生的领域结果','记录同口径指标比较','完整提交独立验证','独立人员验证','按当前验证与批准关闭','有据取消并承接未完义务','有据开启新周期']
actions=[];domain_path=None
for i,a in enumerate(page['actualActions']):
    j,e=next((j,e) for j,e in enumerate(selection['entries']) if e['unitKey']==a['unit'] and e['actionVariantKey']==a['av'])
    assert e['commandCode']==a['command'] and e['futureMode']==a['caller']=='interactive_main' and not e['runtimePermissionIssued']
    override=at(selection,e['localOverridePointer']);ref=override['detailedDesign'];d=at(read(ref['path']),ref['pointer'])
    assert (d['unitKey'],d['actionVariantKey'],d['commandCode'])==(a['unit'],a['av'],a['command'])
    domain_path=ref['path']
    actions.append(dict(unit=a['unit'],av=a['av'],command=a['command'],caller=a['caller'],label=labels[i],
        selected=pin(sp,f'/entries/{j}'),pageSource=pin(pp,f'/pages/{pi}/actualActions/{i}'),currentDetailedDesign=pin(ref['path'],ref['pointer']),
        currentRuntimePermissionIssued=False,roleViewIsNotACL=True,purpose=d['purpose'],
        currentHistoryConditionalPredicate=d['currentHistoryConditionalPredicate'],roleOutput=d['roleOutput'],transactionAndEffect=d['transactionAndEffect'],
        adoptionDisposition=d['adoptionDisposition'],wireMeaning='originalFiveRoles只作原根追溯；当前共同字段按本目录shared514Rule覆盖，不冒新wire已生成或端准入'))
domain=read(domain_path)
assert all('markEvidenceStale' not in a['command'] for a in actions)
assert Counter(a['caller'] for a in actions)=={'interactive_main':15}
assert {e['actionVariantKey'] for e in selection['entries'] if e.get('pageId')=='MGT-02'}=={a['av'] for a in actions}
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def resolve(u):
    resource,_,frag=u.partition('#')
    for k,n in reader['$defs'].items():
        if n.get('$id')==resource:
            q='/$defs/'+k+frag;return q,at(reader,q)
    raise KeyError(u)
raw={k:resolve(u) for k,u in page['reads'].items()}
reqptr,req=raw['request'];resptr,res=raw['response'];rqptr,rq=raw['relatedRequest'];rrptr,rr=raw['relatedResponse']
assert req['properties']['purpose']=={'const':'current_workbench'}
assert res['properties']['executionAuthorized']=={'const':False}
hints=res['properties']['actionHints']['items']['oneOf']
assert {h['properties']['actionVariantKey']['const'] for h in hints}=={a['av'] for a in actions}
assert all(h['properties']['executionAuthorized']=={'const':False} for h in hints)
assert len(rq['oneOf'])==4 and len(rr['oneOf'])==5
programs=[]
for i,q in enumerate(rq['oneOf']):
    qp=q['properties'];code=qp['programCode']['const']
    j,r=next((j,r) for j,r in enumerate(rr['oneOf']) if r['properties'].get('programCode',{}).get('const')==code)
    assert 'purpose' not in qp and q['additionalProperties'] is False
    programs.append(dict(programCode=code,rootTable=qp['root']['properties']['tableCode']['const'],
        fields=list(r['properties']['rows']['items']['properties']['cells']['properties']),
        requestSource=pin(rp,rqptr+f'/oneOf/{i}'),responseSource=pin(rp,rrptr+f'/oneOf/{j}'),
        hasStandalonePurpose=False,timeFields=['asOf','readViewId'],
        completenessControls=['complete','countKnown','count','cursor','sourceUsed'],
        mappingRole='固定受权读取/关联；不代表原域执行'))
hidden=rr['oneOf'][4];assert set(hidden['properties'])=={'state','safeReasonCode'}
field_rows=[];cells=res['properties']['rows']['items']['properties']['cells']['properties']
for fid in page['fieldRange']['fieldIds']:
    i,f=next((i,f) for i,f in enumerate(bindings['fields']) if f['pageId']=='MGT-02' and f['fieldId']==fid)
    field_rows.append(dict(fieldId=fid,table=f['table'],column=f['column'],nullable=f['nullable'],currentBinding=pin(bp,f'/fields/{i}'),
                           readerCell=pin(rp,resptr+'/properties/rows/items/properties/cells/properties/'+fid),
                           boundary='原域状态只按真实typed主体/当前用途读；当前任务头/周期与原结果关联分别保留'))
assert len(field_rows)==13 and sum(f['nullable'] for f in field_rows)==3
lookups=[]
for i,x in enumerate(bindings['typedDirectoryLookups']):
    if x['program'] in {p['programCode'] for p in programs}:
        lookups.append(dict(source=pin(bp,f'/typedDirectoryLookups/{i}'),definition=x))
assert {x['definition']['expectedKind'] for x in lookups}=={'quality_case','maintenance_order'}
for name in ['417-BP405跨域改进任务责任措施结果与独立验证详细方案.md',
             '418-BP405改进任务完整合同领域原结果与模型整合设计.md',
             '425-BP405八域原结果当前有效性与改进任务联合契约设计.md']:
    p='docs/system/新MES系统设计/'+name;sources[p]=hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
for p in ['docs/产品视觉交互设计/领域/经营管理/MGT02视觉实现/README.md',
          'docs/产品视觉交互设计/领域/经营管理/MGT02视觉实现/15身份覆盖与责任边界.md']:
    sources[p]=hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
result=dict(revision='MGT02-ROOT-1',status='FOCUSED_ORGANIZATION_AND_READING_EVIDENCE_FOR_ROOT_REVIEW',
    pageId='MGT-02',name=page['name'],selectedPage=pin(pp,f'/pages/{pi}'),
    role=dict(roleId='ROLE-25',viewId='KBV-25',name=roles[0][1]['name'],source=pin(mp,f'/roles/{roles[0][0]}'),organizationNotACL=True,
              actualResponsibleActors='计划提出人/协调人、被邀约真实employee、措施实际完成人和独立验证人分别核；ROLE25不替这些事实'),
    actionCounts=dict(interactive_main=15,interactive_subtask=0,registeredComposedInternalStageOnThisPage=0),actions=actions,
    internalServiceDuty=dict(name='improvement.markEvidenceStale',current15HumanEntry=False,registeredNewAVByThisPackage=False,manualButtonRecommended=False,
        evidence='418正文§3/§6及425正文§5：受准服务按真实失效事件和当前源CAS置review_required，保已关闭历史；普通查看无权不等全局失效'),
    sharedCurrentFieldRule=dict(source=pin(domain_path,'/shared514Rule'),rule=domain['shared514Rule'],
        implication='按当前共同字段＋真实B/源/守卫承接；原根存在/缺submissionChannel不签发六端运行许可'),
    fields=field_rows,readContracts=[dict(role=k,uri=page['reads'][k],source=pin(rp,q),required=n.get('required')) for k,(q,n) in raw.items()],
    reading=dict(purpose='current_workbench',root='improvement_task',timeFields=['asOf','knowledgeCut','readViewId'],
                 completenessFields=['complete','consistency','missingReasons','permissionGeneration'],programs=programs,
                 pageExecutionAuthorized=False,all15HintsExecutionAuthorized=False,
                 nonVisibleSource=pin(rp,rrptr+'/oneOf/4'),nonVisibleSchema=hidden,typedDirectoryLookups=lookups,
                 oldWireBoundary='511原139读Schema与517/161当前绑定分别保留，不只换SHA冒完整读取服务'),
    originalDomainBoundary=dict(qualityMaintenance='两个status是固定typed目录的当前有权读取；不是质量放行/客诉关闭/维修完工/复机命令',
        resultLink='已发生的原receipt snapshot＋准确command revision/schema/digest＋稳定result_key＋同真实subject；关联失败只处理关联原key，不重新执行原库存/工资/付款/设备',
        threeConclusions='当时原结果、当前相对冻结标准的有效性、独立verification分别保存，completed不直接变verified/closed',
        representative='当前稿只选IMP-DOM-01车次关闭一类具名原件；本案未涉quality/maintenance时不造status，不能当八域解码全验'),
    taskBoundary=dict(stableRoot='现有专用improvement_task/task_no，不新建通用跨域执行器或其它领域账',
        registration='注册只引用已存在的sourceSubject；不要求未来task/plan/assignment或原域结果UUID',
        planning='完整计划/mandatory/标准冻结；新稿/改稿不继承旧批准，新计划待采用不先切旧主责',
        responsibility='offered/已通知/已读不是accepted；本人真实employee接责，交接后本周期旧实际主责仍纳独立性排除',
        measure='claimed_complete/partial/blocked/unknown是申报，不代原域结果；manual/analysis不冒domain receipt',
        verification='完整mandatory及当前有效原结果/比较后独立人pass/fail/inconclusive；pass后关闭仍需本意图独立批准',
        reopen='有据新cycle并清当前plan/assignment/verification三头；旧事实/期限/pass保历史，不复活旧批准或计划',
        sourceInvalidation='有真实受准失效依据才全局置review_required；普通个人缺读取权只masked/unknown'),
    commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),knowledge=page['knowledge'],reports=page['reports'],
    reportKnowledgeBoundary='KB-D11/KB-R25等是平台治理/岗位知识组织，不授源事实/执行权；RPT008只关联导航不自动JOIN客诉或冒改进全量完成率',
    sixClientBoundary='ROLE25/interactive_main/菜单或知识视图不授桌面Web移动触摸大屏设备运行许可；精确端入口/本人认证/用途与原领域权限仍待当前准入核，AI不代接责/批准/独立验证',
    navigationRecommendation=dict(fullName=page['name'],shortRailLabel='改进',
        description='把已知问题按计划、责任、措施和独立验证逐步跟进，关联已发生的领域结果并保留原历史。',
        tooltip='邀约、接责、措施、原结果和验证分开；关联只引用真实原件，不替代质量、维修、工资或资金办理。',
        sections=['计划与责任','措施与原结果','独立验证','关闭与新周期','原结果历史'],
        noUniversalExecution='不加一键完成/自动代办原域/手工标证据失效按钮',hashDecision='具体hash由root核App决定，本包不注册或改路由'),
    verification=dict(ok=True,cases=['页53 ROLE25当前组织与原矩阵相符','15 Unit/AV逐516选择和本域详细源一致且全main无运行授权','13字段当前绑定与三可空头保持',
        '四读取和四固定关联程序精确定位','15读hint均executionAuthorized=false','质量维修是typed目录非旧390FK/原域执行','服务失效职责不冒第16人工入口','514覆盖与原五角色历史边界明确'],
        browserExecuted=False,runtimeIAMOrDomainActionTested=False),sourceSha256=sources)
target=OUT/'MGT02-ROOT-1-岗位读取与导航建议.json'
if '--check' in sys.argv:
    old=json.loads(target.read_text())
    for snap in [old,result]:snap['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
    assert old==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

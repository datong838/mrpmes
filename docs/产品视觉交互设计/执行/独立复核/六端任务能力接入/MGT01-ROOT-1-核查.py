"""MGT01 role/read/terminal organization evidence, no business execution.

Writes only MGT01-prefixed JSON here. --check is read-only.
"""
import csv
import hashlib
import json
import sys
from pathlib import Path

ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes')
OUT=Path(__file__).resolve().parent
cache={};sources={}


def read(p):
    if p not in cache:
        b=(ROOT/p).read_bytes();cache[p]=json.loads(b);sources[p]=hashlib.sha256(b).hexdigest()
    return cache[p]


def pin(p,ptr=''):
    read(p)
    return dict(path=p,pointer=ptr,sha256=sources[p])


def at(d,p):
    for k in p.removeprefix('#').split('/')[1:]:
        k=k.replace('~1','/').replace('~0','~')
        d=d[int(k)] if isinstance(d,list) else d[k]
    return d


mem=read('docs/project-memory/10-当前设计状态.json')
pp=mem[mem['current_candidate_product_read_unification_key']]['path'];product=read(pp)
sp=mem[mem['current_candidate_submission_selection_key']]['path'];selection=read(sp)
bp=mem[mem['current_candidate_product_read_unification_key']]['readBinding']['path'];bindings=read(bp)
pi,page=next((i,p) for i,p in enumerate(product['pages']) if p['pageId']=='MGT-01')
assert pi==52 and page['roleViews']==['KBV-25'] and page['actualActions']==[]
assert [e for e in selection['entries'] if e.get('pageId')=='MGT-01']==[]
mp='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/02-25岗位六端入口矩阵.json';matrix=read(mp)
roles=[(i,r) for i,r in enumerate(matrix['roles']) if 'MGT-01' in r['entryPoints']['expert']['pageIds']]
assert [(r['roleId'],r['viewId']) for i,r in roles]==[('ROLE-25','KBV-25')]
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def resolve(u):
    resource,_,frag=u.partition('#')
    for k,n in reader['$defs'].items():
        if n.get('$id')==resource:
            ptr='/$defs/'+k+frag
            return ptr,at(reader,ptr)
    raise KeyError(u)
raw={role:resolve(u) for role,u in page['reads'].items()}
reqptr,req=raw['request'];resptr,res=raw['response'];relqptr,relq=raw['relatedRequest'];relrptr,relr=raw['relatedResponse']
assert req['properties']['purpose']=={'const':'current_workbench'}
assert res['properties']['executionAuthorized']=={'const':False}
assert res['properties']['actionHints']=={'type':'array','items':False,'minItems':0,'maxItems':0}
assert res['properties']['readerBindingDecision']['properties']['executionAuthorized']=={'const':False}
assert len(relq['oneOf'])==1 and len(relr['oneOf'])==2
q=relq['oneOf'][0];r=relr['oneOf'][0];hidden=relr['oneOf'][1]
assert q['properties']['programCode']=={'const':'REL461-self-MGT-01-exposure_snapshot_context'}
assert 'purpose' not in q['properties'] and q['additionalProperties'] is False
assert set(hidden['properties'])=={'state','safeReasonCode'}
modelpath=mem['working_model']['path'];model=read(modelpath)
table=model['tables'][686];assert table['name']=='exposure_snapshot_context'
field_rows=[]
cells=res['properties']['rows']['items']['properties']['cells']['properties']
for fid,fieldIndex,columnIndex in [('F405-087',541,14),('F405-088',542,15)]:
    f=bindings['fields'][fieldIndex];col=table['columns'][columnIndex]
    assert f['pageId']=='MGT-01' and f['fieldId']==fid and f['table']==table['name'] and f['column']==col['name']
    assert not f['nullable'] and not col['nullable'] and f['type']=='timestamptz'
    cell=cells[fid];visible=cell['oneOf'][0];unread=cell['oneOf'][1]
    assert visible['properties']['value']['format']=='date-time'
    assert set(unread['properties'])=={'state','safeReasonCode'}
    field_rows.append(dict(fieldId=fid,column=f['column'],type=f['type'],nullable=False,
                           currentBinding=pin(bp,f'/fields/{fieldIndex}'),currentPhysicalColumn=pin(modelpath,f'/tables/686/columns/{columnIndex}'),
                           readerCell=pin(rp,resptr+'/properties/rows/items/properties/cells/properties/'+fid),visibleRequired=visible['required'],
                           hiddenStates=unread['properties']['state']['enum'],hiddenProperties=list(unread['properties'])))
metric_path='docs/产品视觉交互设计/领域/经营管理/MGT01视觉实现/9类代表指标与来源覆盖.csv'
sources[metric_path]=hashlib.sha256((ROOT/metric_path).read_bytes()).hexdigest()
metric_rows=list(csv.DictReader((ROOT/metric_path).open(encoding='utf-8-sig')))
assert len(metric_rows)==9
report_rows=[]
assert len(page['reports'])==22
for rid in page['reports']:
    i,d=next((i,d) for i,d in enumerate(product['reports']) if d['reportId']==rid)
    report_rows.append(dict(reportId=rid,name=d['name'],source=pin(pp,f'/reports/{i}'),
                            meaning='本页受权导航/独立比较的设计目录，不证明Dataset/job/artifact已生成或当前可下载'))
for p in ['docs/system/新MES系统设计/405-U22经营平台二十三页当前效力权限与读源详细复核.md',
          'docs/system/新MES系统设计/511-岗位报表知识与139读取统一候选设计.md',
          'docs/产品视觉交互设计/领域/经营管理/MGT01视觉实现/README.md',
          'docs/产品视觉交互设计/领域/经营管理/MGT01视觉实现/操作脚本与读源.md',
          'docs/产品视觉交互设计/交互原型/src/domains/managementOverview/overviewModel.js']:
    sources[p]=hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
result=dict(revision='MGT01-ROOT-1',status='FOCUSED_ORGANIZATION_AND_READING_EVIDENCE_FOR_ROOT_REVIEW',
    selectedPage=pin(pp,f'/pages/{pi}'),pageId=page['pageId'],name=page['name'],
    role=dict(roleId='ROLE-25',viewId='KBV-25',name=roles[0][1]['name'],source=pin(mp,f'/roles/{roles[0][0]}'),
              organizationNotGrant=True,scope='受准主体/工厂/对象/字段/用途；厂长或经营角色不默认看全员工资/银行/全部部门',
              allRoleActionReferencesAreNotMGT01Actions=True),
    formalActions=dict(mainCount=0,subtaskCount=0,selected516EntryCount=0,source=pin(pp,f'/pages/{pi}/actualActions'),
                      executionAuthorized=False,actionHints=[]),
    roots=page['roots'],fields=field_rows,
    readContracts=[dict(role=role,uri=page['reads'][role],source=pin(rp,ptr),required=n.get('required')) for role,(ptr,n) in raw.items()],
    mainRead=dict(purpose='current_workbench',scopeAndReaderBinding=req['properties']['scope'],
                  timeFields=['asOf','knowledgeCut','readViewId'],completenessFields=['complete','consistency','missingReasons','permissionGeneration'],
                  rootExecutionAuthorized=False,readerBindingDecisionExecutionAuthorized=False,
                  actualCrossDomainAtomicSnapshotProven=False),
    relatedRead=dict(programCode=q['properties']['programCode']['const'],requestSource=pin(rp,relqptr+'/oneOf/0'),responseSource=pin(rp,relrptr+'/oneOf/0'),
                     root='exposure_snapshot_context',fieldIds=list(r['properties']['rows']['items']['properties']['cells']['properties']),
                     requestHasStandalonePurpose=False,timeFields=['asOf','readViewId'],
                     resultControls={k:r['properties'][k] for k in ['complete','countKnown','count','cursor','sourceUsed']},
                     hiddenBranch=dict(source=pin(rp,relrptr+'/oneOf/1'),schema=hidden),
                     meaning='仅上下文两字段的固定关联读取，不是九指标/22输出的全量取数或生成接口'),
    temporalMeaning=dict(businessAsOf='所选业务事件/状态读取的业务截止',knowledgeCut='截至何时已知/已纳入的来源；迟到原件会形成新独立知识截点',
                         lateKnowledge='同业务截止的新知悉读取不能覆盖旧冻结结果；每指标另带真实窗口/时点及源版',
                         noUniversalContext='两核心字段属于所选敞口上下文，不把共同标签冒所有领域同一原子快照'),
    unitAndCompletenessRules=['时点存量/期间流量/草算期间分开；原粒度/单位/币种/实际或预测/正式阶段分别声明',
                             '跨币、风险吨/实物吨、代管/自有、重叠权利/区间不能直接相加或相减',
                             '完整有权子范围仍不是企业全集；分页行数或cursor空不自证全量',
                             '真实0/零分母/不适用/unknown/缺源/stale/无权分开；缺源不补0，零分母不画0%',
                             '完整合计先由准确独立源归约；不能把局部卡片或九代表当全企业KPI'],
    comparisonRules=dict(priorSource='需独立前期冻结原件，不能用当前数据重拼旧期',
                          sameContextDimensions=['scope','unit/currency','metricRevision','definition','grain','basis/actual-simulated-calculated stage','windowKind'],
                          bothSourcesComplete=True,declaredAsOfAndKnowledgeCutRequired=True,
                          notComparable='不同币/范围/分母/粒度/定义/阶段，或未获可比前期原件时明确不可比/不适用，不猜趋势',
                          causalInference='同口径变化只描述变化，不证明改进措施因果、财务收益或到账'),
    representativeMetrics=dict(count=9,source=dict(path=metric_path,sha256=sources[metric_path]),rows=metric_rows,
                               scope='独立有据合成阅读代表；不是已登记企业指标全集、所有底层表/算法或完整22输出'),
    outputDirectory=dict(count=22,source=pin(pp,f'/pages/{pi}/reports'),reports=report_rows,
                         pipeline=pin(pp,'/commonOutput517'),formalArtifactCreatedByThisPage=False,
                         boundary='目录/导航/比较不生成Dataset、job、attempt、artifact或打印；完整产物ready与当前下载授权/独立native执行各自核'),
    aiKnowledge=dict(source=pin(pp,'/commonKnowledge517'),aiMay='解释当前获权事实/口径、引用制度、准备草案或模拟',
                      aiMustNot='用Wiki补实时库存工资金额、补unknown、代独立批准/测量/付款/放行或自动发交易',
                      currentDisclosure='当前代表稿没有真实AI查询/Provider调用；给模型前按对象/字段/用途/源ACL裁剪，不能发整个经营会话'),
    sixClientRecommendation=dict(desktop='专业只读研判/来源/比较；需精确当前读取许可',web='获权只读协同；同组件不授读取或原生能力',
        mobile='有限获权异常/责任/口径摘要及安全返回，非缩全经营矩阵',touch='必要获权当班摘要候选，不当完整经营批准入口',
        management='个人获权经营下钻与公共大屏最小安全聚合分开，不复制个人高权限',deviceSync='来源/处理/unknown观察，不能新增交易/付款/设备控制',
        roleViewOrTerminalNameIsNotPermission=True,currentRuntimeAdmissionIssued=False,sixClientAccepted=False),
    commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),
    navigationRecommendation=dict(fullName=page['name'],shortRailLabel='经营',parentLabelCandidate='报表与经营',
        description='先核口径、业务截止和知悉截止，再按获权来源比较指标、解释风险与责任。',
        tooltip='只读查看同口径指标、来源与未完责任；子范围、缺源和未知单列，输出目录不代表文件已生成。',
        sections=['指标与口径','来源与比较','输出目录'],readOnlyLabel='只读研判',
        taskGoal='从一项风险追到获权真实来源与责任',hashDecision='由root核当前App决定，本包不注册或改路由'),
    wireBoundary='当前517明确采用511/139原读角色与161准确字段绑定；不把只换modelSha冒新完整wire/collector/resolver或运行服务',
    verification=dict(ok=True,cases=['ROLE25/KBV25当前组织与原矩阵一致不授ACL','当前517/516 MGT01均0正式动作','四读角色URI精确定位且主R/hint不授权',
        '541/542真实161686表双截止非空且隐藏无原值','关联仅一个双截止程序不是经营取数大全','22输出目录与九代表范围分开','比较与AI输出边界有当前正文/代码来源'],
        browserExecuted=False,runtimeACLOrReadServiceTested=False),sourceSha256=sources)
target=OUT/'MGT01-ROOT-1-岗位读取与导航建议.json'
if '--check' in sys.argv:
    stored=json.loads(target.read_text())
    for snap in [stored,result]:snap['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
    assert stored==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

"""Bounded source-backed UI routing recommendations; never an IAM grant.

Only writes this directory. --check reads stored products and validates against
the live sources without rewriting any file. Run from repository root.
"""
import csv
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = Path('/Users/ddt/work/projects/aiagent/mrpmes')
cache = {}
pins = {}


def sha(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def read(path):
    if path not in cache:
        cache[path] = json.loads((ROOT / path).read_text())
        pins[path] = sha(path)
    return cache[path]


def node(path, pointer=''):
    d = read(path)
    for k in pointer.removeprefix('#').split('/')[1:]:
        k = k.replace('~1', '/').replace('~0', '~')
        d = d[int(k)] if isinstance(d, list) else d[k]
    return d


def pin(path, pointer=''):
    read(path)
    return dict(path=path, pointer=pointer, sha256=pins[path])


def dump(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def csvrows(path):
    pins[path] = sha(path)
    return list(csv.DictReader((ROOT / path).open(encoding='utf-8-sig')))


ROLE_KEYS = ['selectedFiveRoles', 'fiveSchemaRoles', 'fiveRoles', 'fiveRolePins', 'originalFiveRoles']


def rolepins(d):
    for k in ROLE_KEYS:
        if isinstance(d.get(k), dict):
            return d[k]
    for key in ['originalIdentity', 'roleAndJobContribution']:
        ref = d.get(key)
        if isinstance(ref, dict) and ref.get('path') and ref.get('pointer'):
            p = node(ref['path'], ref['pointer'])
            for k in ROLE_KEYS:
                if isinstance(p.get(k), dict):
                    return p[k]
    return {}


def channel_scan(path, pointer):
    """Inspect only the selected root/inline branches and locally referenced nodes.

    Do not traverse unrelated $defs or turn an if predicate into a global enum.
    Raw matches retain their branch pointer; only the exact originContext channel
    property in a selected logical root is an effective outer enum below.
    """
    found = []
    unresolved = []
    seen = set()

    def walk(v, ptr):
        if not isinstance(v, (dict, list)):
            return
        if isinstance(v, list):
            for i, x in enumerate(v):
                walk(x, ptr + '/' + str(i))
            return
        if '$ref' in v:
            ref = v['$ref']
            if ref.startswith('#/') and ref not in seen:
                seen.add(ref)
                walk(node(path, ref), ref[1:])
            elif not ref.startswith('#/'):
                unresolved.append(dict(at=ptr, ref=ref))
        for k, x in v.items():
            q = ptr + '/' + k.replace('~', '~0').replace('/', '~1')
            if k in ['submissionChannel', 'trustedEntryChannel', 'entryChannel'] and isinstance(x, dict):
                found.append(dict(source=pin(path, q), node=x, conditionalBranch=any(t in q for t in ['/if/', '/then/', '/else/', '/oneOf/', '/anyOf/'])))
            if k not in ['$defs', 'definitions']:
                walk(x, q)

    walk(node(path, pointer), pointer)
    return found, unresolved


MEM = 'docs/project-memory/10-当前设计状态.json'
mem = read(MEM)
pins[mem['working_model']['path']] = sha(mem['working_model']['path'])
assert pins[mem['working_model']['path']] == mem['working_model']['sha256']
SELECTION = mem[mem['current_candidate_submission_selection_key']]['path']
PRODUCT = mem[mem['current_candidate_product_read_unification_key']]['path']
selection = read(SELECTION)
product = read(PRODUCT)
INDEX = 'docs/产品可视化/原型/public/data/product.json'
index = read(INDEX)
P120 = 'docs/产品视觉交互设计/领域/资源质量终端证据/120动作终端渠道逐项证据.json'
P99 = 'docs/产品视觉交互设计/领域/供应仓储终端证据/99动作终端与本人设备证据.json'
old120 = read(P120)['entries']
old99 = read(P99)['rows']
chain_src = 'docs/产品视觉交互设计/执行/独立复核/恢复意图到新排程衔接/准确动作表与模型读取定位.json'
chain = read(chain_src)
SUPPLEMENT = str((OUT / '06-75角色组合与首链深层证据.json').relative_to(ROOT))
supplement = read(SUPPLEMENT)
supplement75 = {(r['unit'], r['av']): (i, r) for i, r in enumerate(supplement['composedRoleEvidence'])}
supplement_chain = {(r['unit'], r['av']): (i, r) for i, r in enumerate(supplement['firstChainDeeperEvidence'])}
role_src = 'docs/产品视觉交互设计/设计基础/P02-25岗位首任务与工作区组织候选.csv'
roles = csvrows(role_src)
audit_src = 'docs/产品视觉交互设计/执行/独立复核/六端与整件事导航/02-25岗位入口与具体缺口.csv'
audit = {r['岗位ID']: r for r in csvrows(audit_src)}
coverage_src = 'docs/产品视觉交互设计/执行/05-全工作区实际交付范围.json'
coverage = {r['pageId']: r for r in read(coverage_src)['rows']}
for path in ['docs/system/新MES系统设计/02-业务域岗位与工作台设计.md',
             'docs/system/新MES系统设计/75-U18桌面客户端与AI工作空间详细方案.md',
             'docs/system/新MES系统设计/77-U18端云数据归属离线设备与安全生命周期.md',
             'docs/产品视觉交互设计/设计基础/P02-整件事任务导航与六端结构草案.md',
             'docs/产品视觉交互设计/执行/独立复核/六端与整件事导航/00-独立复核结论与根优先工作项.md',
             'docs/产品视觉交互设计/领域/资源质量终端证据/120项渠道证据结论与缺口.md',
             'docs/产品视觉交互设计/领域/供应仓储终端证据/证据解释与需协调者裁定.md']:
    pins[path] = sha(path)

selected = {(r['unitKey'], r['actionVariantKey']): (i, r) for i, r in enumerate(selection['entries'])}
e120 = {(r['unitKey'], r['actionVariantKey']): (i, r) for i, r in enumerate(old120)}
e99 = {(r['unit'], r['av']): (i, r) for i, r in enumerate(old99)}
pages = {r['pageId']: (i, r) for i, r in enumerate(product['pages'])}
assert len(index['actions']) == 613
actions = []

for a in index['actions']:
    identity = (a['unit'], a['av'])
    pos, selected_entry = selected[identity]
    assert selected_entry['commandCode'] == a['code']
    detail_ref = a['source']
    detail = node(detail_ref['path'], detail_ref.get('pointer', ''))
    assert detail.get('unitKey') == a['unit']
    assert detail.get('actionVariantKey', detail.get('variantKey')) == a['av']
    roots = rolepins(detail)
    scanned = {}
    matches = []
    for name in ['logicalRequest', 'transport', 'execution']:
        r = roots.get(name)
        if not isinstance(r, dict) or not r.get('path'):
            continue
        pointer = r.get('pointer', '')
        n = node(r['path'], pointer)
        fs, us = channel_scan(r['path'], pointer)
        matches.extend(dict(role=name, **f) for f in fs)
        scanned[name] = dict(source=pin(r['path'], pointer), rootProperties=list(n.get('properties', {})), rootRequired=n.get('required', []), externalReferencesNotFollowed=us)
    outer = None
    logical = roots.get('logicalRequest', {})
    if isinstance(logical, dict) and logical.get('path'):
        n = node(logical['path'], logical.get('pointer', ''))
        outer = n.get('properties', {}).get('originContext', {}).get('properties', {}).get('submissionChannel', {}).get('enum')
    inherited = None
    personal = []
    import_scope = None
    if identity in e120:
        i, evidence = e120[identity]
        assert evidence['channelEnum'] == outer
        inherited = pin(P120, f'/entries/{i}')
        personal = evidence.get('knownIdentityDeviceRestrictions', [])
    if identity in e99:
        i, evidence = e99[identity]
        inherited = pin(P99, f'/rows/{i}')
        personal = dict(person=evidence['personConclusion'], device=evidence['deviceConclusion'])
        import_scope = evidence['importEvidence']
    status = 'OUTER_LOGICAL_CHANNEL_ENUM' if outer else 'PRIVATE_OR_CONDITIONAL_CHANNEL_LABELS_ONLY' if matches else 'SELECTED_ROOTS_NO_EXPLICIT_CHANNEL' if scanned else 'ROLE_ROOTS_NOT_EXTRACTED'
    composed = None
    deeper = None
    if identity in supplement75:
        i, sc = supplement75[identity]
        assert not scanned and not sc['composition']['concreteCurrentWireSchemaFound']
        status = 'CURRENT_COMPOSED_ROLE_FIELDS_NO_CONCRETE_WIRE_SCHEMA'
        composed = dict(source=pin(SUPPLEMENT, f'/composedRoleEvidence/{i}'), composition=sc['composition'],
                        deeperChannelMatchCount=len(sc['boundedRecursiveEvidence']['channelMatches']),
                        unresolvedReferences=sc['boundedRecursiveEvidence']['unresolvedReferences'], maxDepth=sc['boundedRecursiveEvidence']['maxDepth'])
    if identity in supplement_chain:
        i, sc = supplement_chain[identity]
        deeper = dict(source=pin(SUPPLEMENT, f'/firstChainDeeperEvidence/{i}'),
                      channelMatchCount=len(sc['boundedRecursiveEvidence']['channelMatches']),
                      unresolvedReferenceCount=len(sc['boundedRecursiveEvidence']['unresolvedReferences']),
                      depthStopCount=len(sc['boundedRecursiveEvidence']['depthStops']), maxDepth=sc['boundedRecursiveEvidence']['maxDepth'])
    actions.append(dict(unit=a['unit'], av=a['av'], command=a['code'], caller=a['caller'],
                        selected=pin(SELECTION, f'/entries/{pos}'), selectedDetail=pin(detail_ref['path'], detail_ref.get('pointer', '')),
                        evidenceStatus=status, outerLogicalChannels=outer, channelMatches=matches,
                        inspectedRoleRoots=scanned, composedRoleEvidence=composed, deeperReferencedSchemaEvidence=deeper, inheritedEvidence=inherited, identityAndDeviceEvidence=personal,
                        exactImportTargetEvidence=import_scope, runtimePermissionIssued=False,
                        clientProductAdmission='REQUIRES_CURRENT_ENTRY_AUTHORIZATION_AND_ROOT_DECISION',
                        limitation='只定位准确角色根/内联及本文件local ref；外部来源/认证/IAM/原生完整闭包未全审，未声明不等全端许可或全端禁止。'))

byid = {(a['unit'], a['av']): a for a in actions}
STATES = dict(SUITABLE_UI='适合该端任务呈现；不授正式动作许可', LIMITED_UI='只呈现明确有限任务/补证/跳转', NOT_TASK_CLIENT='此端不承载该岗普通人工编制/批准', PENDING='准确端入口或合同证据待根裁定')
TERMINALS = ['desktop', 'web', 'touch', 'mobile', 'management', 'deviceSync']

# Per-role product recommendations. Formal actions always retain per-identity
# evidence above; these values cannot be used as action enablement flags.
role_notes = {
 'ROLE-01': ('需求/报价/订单及原客户范围', '客户交期摘要、获权附件与交接；复杂报价回专业端'),
 'ROLE-02': ('订单/承诺分量、工程答复及交付原件', '交付异常跟进与原对象责任，不能改已出库事实'),
 'ROLE-03': ('待审报价修订/商业变更/原批准', '审阅摘要与跳转；批准仍核独立身份/渠道'),
 'ROLE-04': ('规格/图纸/路线/BOM草稿与固定工程版', '图纸查阅/现场补证；专业矩阵编制回桌面'),
 'ROLE-05': ('完整工程包、工艺偏离与试样原结果', '审阅/风险协调；发布不借客户端名称免批准'),
 'ROLE-06': ('工单/恢复意图/冻结输入/候选/正式安排', '获权安排和阻断摘要；仿真/正式采纳分步'),
 'ROLE-07': ('正式任务、现场阻断、原占用和调整范围', '当班异常协调；不以管理身份绕质量/期间'),
 'ROLE-08': ('真实assignment、实际人/班次/资源及原结果', '当前任务与现场少输入；代录与实际员工分栏'),
 'ROLE-09': ('当前获权任务、受控图纸、原实绩和单位', '当前任务记录/补证；不显示客户底价/工价'),
 'ROLE-10': ('样本/炉次、标准版、原观察及仪器', '现场原值/照片证据；不让采样自动变判定/放行'),
 'ROLE-11': ('判定/隔离分量、处置批准、措施验证', '获权处置摘要与核验；责任人不自验'),
 'ROLE-12': ('模具资产/实际交接/当前保管头/资格', '现场交接读取与补证；接收本人签认保桌面限制'),
 'ROLE-13': ('申请分量/供应商/报价修订/采购草稿', '催交与交期异常；复杂编制回专业端'),
 'ROLE-14': ('委外协议/派出/分次回收/物理分支', '在外异常和原分量协调；不重复实收扣料'),
 'ROLE-15': ('实物批次/库位/物权保管/原事件/盘点', '扫码定位、实测/受领证据，当前人不冒真实计量者'),
 'ROLE-16': ('发货通知/真实拣配出库/运单/签收', '现场装运/签收材料；签署角色声明不冒客户身份'),
 'ROLE-17': ('来源行/币税/结算/发票/容量', '获权结算异常摘要；资金/身份信息按目的脱敏'),
 'ROLE-18': ('真实账户安全显示/款项/成功行/核销', '待办和原回执摘要；登记不发银行转账'),
 'ROLE-19': ('实际成本/期间/余额/范围和冻结水位', '期间阻断与资金风险摘要；禁止离线核销/重开'),
 'ROLE-20': ('任职/工时/政策/工资批次/本人申诉', '本人或明确代办的有限摘要，工资明细不共用缓存'),
 'ROLE-21': ('报障/维修邀约/实际劳动备件/独立验收', '现场记录与获权补证；接受/拒绝邀约本人桌面限定'),
 'ROLE-22': ('表计/倍率绑定版/原读数/分摊来源', '原读数/异常补证；设备原事件与正式观察分阶段'),
 'ROLE-23': ('文件修订/固定成员/受派审核/输出attempt', '获权阅读/审核概要；文件ACL与业务ACL相交'),
 'ROLE-24': ('角色范围/规则修订/终端设备/原审计', '获权告警和恢复进度；不默认看工资银行原文'),
 'ROLE-25': ('指标口径/双截止/完整性/来源与责任', '经营异常下钻；可见子集不冒全企，不能直改事实'),
}
TOUCH_ROLES = {'ROLE-08', 'ROLE-09', 'ROLE-10', 'ROLE-12', 'ROLE-15', 'ROLE-16', 'ROLE-21', 'ROLE-22'}
CHAIN_ROLES = {'ROLE-06': '准备恢复、新冻结/仿真及独立获批后新采纳；读取真实新安排', 'ROLE-07': '协调恢复及发布的独立审批/异常责任，不借角色模板免独立性', 'ROLE-08': '查真实新assignment，重新核当前资源和实际人员，再登记实际开始', 'ROLE-09': '获权实际员工参与现场核对，不从登录人猜实际员工'}
role_matrix = []
for i, r in enumerate(roles):
    rid = r['roleId']; view = r['现行组织视图']; page_ids = r['现行关联工作区'].split(';')
    current_pages = [p['pageId'] for p in product['pages'] if view in p['roleViews']]
    assert set(page_ids) == set(current_pages), (rid, page_ids, current_pages)
    objects, mobile_note = role_notes[rid]
    action_ids = sorted({(a['unit'], a['av']) for page_id in page_ids for a in pages[page_id][1]['actualActions']})
    channel_summary = dict(Counter(byid[k]['evidenceStatus'] for k in action_ids))
    terminals = {}
    for t in TERMINALS:
        state = 'SUITABLE_UI' if t == 'desktop' else 'LIMITED_UI'
        purpose = {'desktop': '专业任务/对象/熟手工作区，保键盘/单位/版本与逐行结果', 'web': '获权对象的审阅、协作及适用编制；原生缺失转绑定终端', 'touch': '当前人→当前任务→对象识别→少量核对→结果及交班', 'mobile': mobile_note, 'management': '只读获权口径/责任摘要；大屏与个人分析下钻分开', 'deviceSync': '原事件/附件/打印attempt及同步结果观察，不是人工正式动作执行端'}[t]
        if t == 'touch' and rid not in TOUCH_ROLES:
            state = 'NOT_TASK_CLIENT'; purpose = '本岗首任务不以共享触摸作专业编制/批准入口；可在获权范围读必要交接'
        if t == 'management' and rid == 'ROLE-25':
            state = 'SUITABLE_UI'
        if t == 'deviceSync' and rid not in {'ROLE-08','ROLE-09','ROLE-10','ROLE-12','ROLE-15','ROLE-16','ROLE-21','ROLE-22','ROLE-23','ROLE-24'}:
            state = 'NOT_TASK_CLIENT'
        terminals[t] = dict(uiSuitability=state, taskPurpose=purpose, formalActionAdmission='PER_ACTION_PENDING_CURRENT_ENTRY_AUTHORITY', runtimeGrant=False)
    role_matrix.append(dict(roleId=rid, name=r['岗位'], viewId=view, libraryId=index['roles'][rid]['libraryId'],
        source=pin(PRODUCT), sourceViewPages=[pin(PRODUCT, f'/pages/{pages[p][0]}/roleViews') for p in page_ids], candidateSource=dict(path=role_src, row=i+2, sha256=pins[role_src]),
        entryPoints=dict(task=dict(goal=r['首个办事目标候选'], preparation=r['开始前重点'], requiredEvidence=r['必须保持的效力边界']),
                         object=dict(description=objects, requiredContext=['tenant','actor','purpose','objectRef','objectVersion','dataAsOf','taskKey','returnRoute']),
                         expert=dict(pageIds=page_ids, staticRouteEvidence=audit[rid]['当前相关入口静态证据'], currentRouteAvailability='ROOT_MUST_RECHECK_LIVE_APP')),
        homeSections=['待我处理','异常需协调','当前任务','常用查询'], firstRecoveryChain=CHAIN_ROLES.get(rid),
        pageIntegration=[dict(pageId=p, stage=coverage[p]['implementationStage']) for p in page_ids],
        actionIdentities=[dict(unit=u,av=v) for u,v in action_ids], channelEvidenceSummary=channel_summary,
        sixClients=terminals, restrictions=[r['必须保持的效力边界'],'岗位组织视图不是运行授权；兼岗不抹独立批准/本人责任','换用户/租户/用途重建读取，原事实与原未知键保留，私有未提交材料隔离'],
        implementationStatus='SOURCE_BACKED_INFORMATION_ARCHITECTURE_RECOMMENDATION_NOT_SCREEN_ACCEPTANCE'))

CHAIN_DUTIES = {
 'schedule.captureActionState': ('ROLE-06','捕获本次用途/原作用证据；incomplete只诊断，不自动重建批准'),
 'schedule.reopen': ('ROLE-06','原关闭容量有界恢复，形成新意图5；旧closed20/remaining30保真'),
 'schedule.freezeInputs': ('ROLE-06','按实际line/capacity及当前版本和完整源冻结；不从原R count猜ID'),
 'schedule.simulate': ('ROLE-06','读取实际新冻结输入，候选3+2仍不等正式安排'),
 'schedule.release': ('ROLE-06','本案固定独立批准，一次采纳3+2；额度一次1→2且used5，另1拒'),
 'production.startExecution': ('ROLE-08','真实新assignment、全部资源、actualEmployee及资格重新核；不清旧hold/不报产量'),
}
first_chain=[]
for i, e in enumerate(chain['entries']):
    a=byid[(e['unit'],e['av'])]
    role, duty=CHAIN_DUTIES.get(e['command'], ('ROLE-06' if e['command'].startswith('schedule.') else 'ROLE-08','同准确原件及原效力，非首链必经；不借独立案例'))
    first_chain.append(dict(unit=e['unit'],av=e['av'],command=e['command'],caller=e['caller'],
        primaryRoleCandidate=role, roleIsNotGrant=True, duty=duty,
        evidence=pin(chain_src,f'/entries/{i}'), inspectedRoles=a['inspectedRoleRoots'], channelEvidence=a['evidenceStatus'],
        deeperReferencedSchemaEvidence=a['deeperReferencedSchemaEvidence'],
        formalClientAdmission={t:dict(status='PENDING_ACCURATE_ENTRY_AUTHORIZATION', reason='当前所查角色根未声明产品端渠道；人工caller不等Web/触摸/移动许可') for t in TERMINALS},
        prototypeRecommendation='在既有专业原型内沿本案原writer结果接续；模拟效力与正式MES调用/端许可分开',
        employmentAndTemporalPurpose=index['actions'][next(j for j,x in enumerate(index['actions']) if x['unit']==e['unit'])]['detail'].get('employmentAndTemporalPurpose',{})))

chain_result=dict(revision='PVD-CHANNEL-HANDOFF-20261027', status='BOUNDED_SOURCE_EVIDENCE_FOR_ROOT_DECISION',
                 actions=first_chain, reader=dict(pageId='PLN-03', formalActionCount=0, source=pin(PRODUCT,f'/pages/{pages["PLN-03"][0]}'),
                 roles=['ROLE-06','ROLE-08'], behavior='受权读取真实新assignment；阅读确认只作界面状态，不造production.accept',
                 missingReadContract='当前511未提供按reopenId发现line/capacity.version、完整candidate及新assignment发现；用真实本地writer投影作内部受控读适配，正式接口差异另提'),
                 roleCandidates=CHAIN_ROLES, importantBoundary='本案原型内完整连续性可先完成；不必等待后端，也不以该原型证明某产品端正式准入。')
result=dict(revision='PVD-CHANNEL-HANDOFF-20261027', authority='MEM-0518 current explicit 161/516/517; source-backed root recommendations',
            status='READY_FOR_ROOT_REVIEW_NOT_ADOPTED_RUNTIME_POLICY', stateLegend=STATES, roles=role_matrix,
            actionEvidenceFile='03-613准确动作渠道边界.json', firstChainFile='01-首链渠道职责.json',
            separation=['uiSuitability只供任务呈现选择，不是正式操作enablement','formalActionAdmission按unit+av+当前entry身份/能力/合同核，不按role或page授予','设备原事件接收、文件材料、正式领域结果分轴；离线正式白名单仍空'])
action_result=dict(revision='PVD-CHANNEL-HANDOFF-20261027', selectedIdentityCount=len(actions),
                   scope='613当前领域身份的准确来源和有界角色根/内联渠道证据定位，不是全613语义/完整source/IAM审核',
                   summary=dict(Counter(a['evidenceStatus'] for a in actions)), actions=actions)


def validate(stored=False):
    if stored:
        act=json.loads((OUT/'03-613准确动作渠道边界.json').read_text())
        mat=json.loads((OUT/'02-25岗位六端入口矩阵.json').read_text())
        fst=json.loads((OUT/'01-首链渠道职责.json').read_text())
        manifest=json.loads((OUT/'来源指纹.json').read_text())
        assert manifest['memorySelectedKeys']=={k:mem[k] for k in manifest['memorySelectedKeys']}, 'selected authority changed'
        for p,h in manifest['sourceSha256'].items():
            # memory10 is a live owner-maintained navigation; only selected keys
            # are dependency inputs; unrelated progress changes are reported.
            if p!=MEM: assert sha(p)==h, 'source changed: '+p
    else:
        act=action_result;mat=result;fst=chain_result
    rows=act['actions'];ids={(a['unit'],a['av']) for a in rows}
    assert len(rows)==len(ids)==613
    assert ids=={(a['unit'],a['av']) for a in index['actions']}
    assert len(mat['roles'])==25 and {r['roleId'] for r in mat['roles']}==set(index['roles'])
    assert all(set(r['sixClients'])==set(TERMINALS) for r in mat['roles'])
    assert all(not a['runtimePermissionIssued'] for a in rows)
    assert sum(a['evidenceStatus']=='CURRENT_COMPOSED_ROLE_FIELDS_NO_CONCRETE_WIRE_SCHEMA' for a in rows)==75
    assert all(not a['composedRoleEvidence']['composition']['concreteCurrentWireSchemaFound'] for a in rows if a['composedRoleEvidence'])
    assert all(not c['runtimeGrant'] for r in mat['roles'] for c in r['sixClients'].values())
    desktop_only={'AV458-e96ca56eb0d97c0de8a0','AV458-5eaae9389d2c754f004b','AV458-02507d476e04cdd38e14'}
    assert {a['av'] for a in rows if a['outerLogicalChannels']==['interactive_desktop']}==desktop_only
    assert fst['reader']['formalActionCount']==0
    assert len(fst['actions'])==10
    assert all(a['channelEvidence']=='SELECTED_ROOTS_NO_EXPLICIT_CHANNEL' for a in fst['actions'])
    for a in rows:
        assert node(a['selected']['path'],a['selected']['pointer'])['unitKey']==a['unit']
        for root in a['inspectedRoleRoots'].values():
            node(root['source']['path'],root['source']['pointer'])
    return dict(ok=True, cases=['613唯一Unit/AV与当前索引/516逐身份一致','25岗各六端双轴不签发运行许可','三desktop-only硬限制与全枚举保真','首链10身份无渠道不冒全端许可','75当前组合字段证据不冒生成wire Schema','PLN03保持零正式动作','所用角色根pointer可解析','来源指纹核对（10非依赖进度字段不参与）'],
                summary=act['summary'], roles=25, chainIdentities=10, runtimeOrBrowserExecuted=False)


if '--check' in sys.argv:
    print(json.dumps(validate(True),ensure_ascii=False))
else:
    verification=validate()
    dump('01-首链渠道职责.json',chain_result)
    dump('02-25岗位六端入口矩阵.json',result)
    dump('03-613准确动作渠道边界.json',action_result)
    dump('来源指纹.json',dict(sourceSha256=pins, scope='指纹与节点读取不代正文语义读透；source/认证/IAM深层闭包和运行授权未全核', memorySelectedKeys={k:mem[k] for k in ['working_model','current_candidate_submission_selection_key','current_candidate_product_read_unification_key']}))
    dump('有限一致性核查.json',verification)
    print(json.dumps(verification,ensure_ascii=False))

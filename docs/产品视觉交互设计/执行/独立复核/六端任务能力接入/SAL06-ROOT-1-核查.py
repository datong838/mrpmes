"""Focused SAL06 role/read/navigation audit; only writes SAL06-prefixed JSON.

--check is read-only. This does not run business UI, schemas, ACL or services.
"""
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
pi,page=next((i,p) for i,p in enumerate(product['pages']) if p['pageId']=='SAL-06')
assert page['actualActions']==[]
assert [e for e in selection['entries'] if e.get('pageId')=='SAL-06']==[]
expected_views=['KBV-02','KBV-03','KBV-16']
assert page['roleViews']==expected_views
mp='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/02-25岗位六端入口矩阵.json';matrix=read(mp)
role_rows=[]
for i,r in enumerate(matrix['roles']):
    if 'SAL-06' in r['entryPoints']['expert']['pageIds']:
        role_rows.append(dict(roleId=r['roleId'],viewId=r['viewId'],name=r['name'],source=pin(mp,f'/roles/{i}'),
                              taskCandidate=r['entryPoints']['task'],sourceIsOrganizationNotGrant=True))
assert [r['viewId'] for r in role_rows]==expected_views
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def uri(u):
    resource,_,frag=u.partition('#')
    for k,v in reader['$defs'].items():
        if v.get('$id')==resource:
            ptr='/$defs/'+k+frag
            return ptr,at(reader,ptr)
    raise KeyError(u)
raw={role:uri(u) for role,u in page['reads'].items()}
reqptr,req=raw['request'];resptr,res=raw['response'];relqptr,relq=raw['relatedRequest'];relrptr,relr=raw['relatedResponse']
assert req['properties']['purpose']=={'const':'current_workbench'}
assert res['properties']['executionAuthorized']=={'const':False}
assert res['properties']['actionHints']=={'type':'array','items':False,'minItems':0,'maxItems':0}
assert res['properties']['readerBindingDecision']['properties']['executionAuthorized']=={'const':False}
assert len(relq['oneOf'])==3 and len(relr['oneOf'])==4
programs=[]
for i,branch in enumerate(relq['oneOf']):
    props=branch['properties'];program=props['programCode']['const']
    assert 'purpose' not in props and branch['additionalProperties'] is False
    matches=[(j,b) for j,b in enumerate(relr['oneOf']) if b['properties'].get('programCode',{}).get('const')==program]
    assert len(matches)==1
    j,rbranch=matches[0];rprops=rbranch['properties'];assert rprops['state']=={'const':'visible'}
    cellids=list(rprops['rows']['items']['properties']['cells']['properties'])
    programs.append(dict(programCode=program,rootTable=props['root']['properties']['tableCode']['const'],fieldIds=cellids,
        requestSource=pin(rp,relqptr+f'/oneOf/{i}'),responseSource=pin(rp,relrptr+f'/oneOf/{j}'),
        requestRequired=branch['required'],requestHasStandalonePurpose=False,
        requestScope=props['scope'],readerBinding=props['readerBinding'],timeFields=['asOf'],
        pagination=dict(requestPageSize=props['pageSize'],cursor=props['cursor']),
        resultControls={k:rprops[k] for k in ['complete','countKnown','count','cursor','sourceUsed']},
        visibleRowRequired=rprops['rows']['items']['required']))
hidden=relr['oneOf'][3];assert hidden['required']==['state','safeReasonCode']
assert set(hidden['properties'])=={'state','safeReasonCode'}
assert hidden['properties']['state']['enum']==['masked','unknown','not_applicable','unavailable']
field_rows=[]
cellprops=res['properties']['rows']['items']['properties']['cells']['properties']
for fid in page['fieldRange']['fieldIds']:
    i,f=next((i,f) for i,f in enumerate(bindings['fields']) if f['pageId']=='SAL-06' and f['fieldId']==fid)
    cell=cellprops[fid];assert len(cell['oneOf'])==2
    visible=cell['oneOf'][0];hidden_cell=cell['oneOf'][1]
    assert visible['properties']['state']=={'const':'visible'}
    assert set(hidden_cell['properties'])=={'state','safeReasonCode'}
    assert hidden_cell['required']==['state','safeReasonCode']
    field_rows.append(dict(fieldId=fid,table=f['table'],column=f['column'],nullable=f['nullable'],
        currentBindingSource=pin(bp,f'/fields/{i}'),cellSource=pin(rp,resptr+'/properties/rows/items/properties/cells/properties/'+fid),
        visibleRequired=visible['required'],visibleValueSchema=visible['properties']['value'],
        hiddenStates=hidden_cell['properties']['state']['enum'],hiddenAllowedProperties=list(hidden_cell['properties'])))
assert len(field_rows)==6 and sum(f['nullable'] for f in field_rows)==1
reads=[dict(role=role,uri=page['reads'][role],source=pin(rp,ptr),required=n.get('required'),
            purposeShape=n.get('properties',{}).get('purpose'),timeFields=[k for k in ['asOf','knowledgeCut','readViewId','permissionGeneration'] if k in n.get('properties',{})]) for role,(ptr,n) in raw.items()]
source_doc='docs/system/新MES系统设计/402-U22销售六页现行合同读投影与在手发货一致性详细设计.md'
sources[source_doc]=hashlib.sha256((ROOT/source_doc).read_bytes()).hexdigest()
result=dict(revision='SAL06-ROOT-1',status='FOCUSED_READ_ONLY_NAVIGATION_EVIDENCE_FOR_ROOT_REVIEW',
    pageId='SAL-06',name=page['name'],selectedPage=pin(pp,f'/pages/{pi}'),
    roles=role_rows,roleViews=expected_views,roleACLMeaning='仅工作区组织；未列在视图的销售/财务角色不据此自动授予，也不据此否定其真实独立获权读取',
    formalActions=dict(mainCount=0,subtaskCount=0,source=pin(pp,f'/pages/{pi}/actualActions'),
                      selected516EntryCount=0,writePayloads=[],executionAuthorized=False,actionHints=[]),
    localReadingTasks=['核当前承诺与履约余量','查看订单余量动作原件','核对实际发生与入账效果','查看跨岗阻断与下一责任'],
    localTaskMeaning='界面阅读任务，不是新增main/subtask command；接责/已读/转页不产生领域完成事实',
    readContracts=reads,programs=programs,fields=field_rows,
    mainResponseControls={k:res['properties'][k] for k in ['complete','consistency','missingReasons','permissionGeneration','executionAuthorized','actionHints','readerBindingDecision']},
    relatedNonVisibleBranch=dict(source=pin(rp,relrptr+'/oneOf/3'),schema=hidden),
    currentPermissions=pin(pp,'/commonPermission517'),currentRecovery=pin(pp,'/commonRecovery517'),
    objectAndTimeRules=dict(roots=page['roots'],currentAndHistory=page['currentAndHistory'],
        purpose='主读current_workbench；关联读没有独立purpose字段，通过固定program/root及scope/readerBinding绑定当前受权目的',
        time='主响应asOf与knowledgeCut分列；关联读按原root/asOf/readViewId/sourceUsed，游标续同读取，不拿今天状态改原结果',
        aggregate='同line/UOM/截点且完整当前series才算Q/F/C/R；可见子集、混合单位/时点或来源欠证不算风险0或全量',
        unknown='按同tenant/准确命令修订/code/key128/bodyDigest查原回执；本页只读不提供换key重做，not_found不证明未执行',
        hidden='masked及无权对象不泄value/sourceIdentity/readViewId/隐私原文；来源不可用、未知、不适用、可见NULL、真实0分开'),
    navigationRecommendation=dict(fullName=page['name'],shortRailLabel='跟单',parentDomain='销售需求',
        description='核对当前承诺、履约风险和跨岗未完事项，查看原件并找到下一责任。',
        tooltip='区分实发、入账、客户认可和可结算；按原对象与读取截点看阻断，原结果未知时保原尝试。',
        sectionLabels=['履约总览','来源与原件','岗位接力'],
        readOnlyLabel='只读跟踪',routeDecision='具体hash由根选定并核当前App；本包不注册路由或动作',
        returnContext=['原taskKey','原对象和固定源版','当前用途与字段范围','原readView/asOf','原筛选/所选原件','安全返回位置']),
    sixClientMeaning=dict(desktop='专业只读对象/关系与原件工作面，保键盘及局部滚动',web='适用只读协同与当前获权原件下钻，不因此授跨域查询',
                         touch='仅必要当前任务/交班摘要候选，扫码是定位不是认证或提交',mobile='有限获权待办/风险/责任摘要及安全返回，不缩全矩阵',
                         management='最小安全口径/截止/完整性摘要，私有财务细节不进公共大屏',deviceSync='可观察原来源/同步结果；不借此新增发货/补账/设备控制',
                         runtimePermissionIssued=False,sixClientVisualAcceptance=False),
    wireBoundary='517当前选择保511/139原Schema字节，161字段绑定不等只换modelSha即可兼容；本包不造服务实现或新正式读接口',
    verification=dict(ok=True,cases=['当前517三岗位视图与原矩阵一致','517动作空且516无SAL06入口','四读取URI与实际$id精确定位','主purpose固定而关联请求无purpose字段','主R/hint/readerBindingDecision无执行权','三关联程序与四安全隐藏状态保真','六字段当前绑定与visible原源/hidden无原值分开'],
                      browserExecuted=False,runtimePermissionOrServiceTested=False),sourceSha256=sources)
target=OUT/'SAL06-ROOT-1-岗位读取与导航建议.json'
if '--check' in sys.argv:
    stored=json.loads(target.read_text())
    for snap in [stored,result]:snap['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
    assert stored==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

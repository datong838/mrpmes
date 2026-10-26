"""Focused ADM03 navigation evidence. Only writes its ADM03-prefixed output.

--check validates the saved evidence read-only. It is not an authorization test
or an ADM03 business model/browser verifier.
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes')
OUT=Path(__file__).resolve().parent
sources={};cache={}


def read(p):
    if p not in cache:
        b=(ROOT/p).read_bytes();cache[p]=json.loads(b);sources[p]=hashlib.sha256(b).hexdigest()
    return cache[p]


def pin(p,ptr=''):
    read(p)
    return dict(path=p,pointer=ptr,sha256=sources[p])


def at(d,ptr):
    for k in ptr.removeprefix('#').split('/')[1:]:
        k=k.replace('~1','/').replace('~0','~')
        d=d[int(k)] if isinstance(d,list) else d[k]
    return d


mem=read('docs/project-memory/10-当前设计状态.json')
pp=mem[mem['current_candidate_product_read_unification_key']]['path'];product=read(pp)
sp=mem[mem['current_candidate_submission_selection_key']]['path'];selection=read(sp)
binding=mem[mem['current_candidate_product_read_unification_key']]['readBinding']['path'];fields=read(binding)
pi,page=next((i,p) for i,p in enumerate(product['pages']) if p['pageId']=='ADM-03')
assert page['roleViews']==['KBV-24']
expected={('UNIT515-daf10adcb59e27e53380d376','AV458-c5dfa2adb8381257445e','correction.executeApproved','interactive_main'),
          ('UNIT515-10b6919f9004bc27e0337ecf','AV460-60a929d25b12b9cc3087','businessLock.release','interactive_subtask')}
assert {(a['unit'],a['av'],a['command'],a['caller']) for a in page['actualActions']}==expected
actions=[]
matrix_path='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/02-25岗位六端入口矩阵.json'
matrix=read(matrix_path)
organizational_roles=[(i,r) for i,r in enumerate(matrix['roles']) if 'ADM-03' in r['entryPoints']['expert']['pageIds']]
assert [(r['roleId'],r['viewId']) for i,r in organizational_roles]==[('ROLE-24','KBV-24')]
evidence_path='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/03-613准确动作渠道边界.json'
old=read(evidence_path)
for i,a in enumerate(page['actualActions']):
    j,s=next((j,s) for j,s in enumerate(selection['entries']) if s['unitKey']==a['unit'] and s['actionVariantKey']==a['av'])
    assert s['commandCode']==a['command'] and not s['runtimePermissionIssued']
    oi,oe=next((j,x) for j,x in enumerate(old['actions']) if x['unit']==a['unit'] and x['av']==a['av'])
    roots=[]
    for role,r in oe['inspectedRoleRoots'].items():
        p=r['source'];n=at(read(p['path']),p['pointer'])
        assert sources[p['path']]==p['sha256']
        roots.append(dict(role=role,source=pin(p['path'],p['pointer']),rootProperties=list(n.get('properties',{})),
                          evidenceScope='本轮仅复读准确角色根；外部/业务/私有闭包未新增深查'))
    actions.append(dict(unit=a['unit'],av=a['av'],command=a['command'],caller=a['caller'],
        organizationalViewIds=page['roleViews'],organizationalRoleIds=['ROLE-24'],roleViewIsNotACL=True,
        pageSource=pin(pp,f'/pages/{pi}/actualActions/{i}'),selectionSource=pin(sp,f'/entries/{j}'),
        currentRuntimePermissionIssued=False,previousBoundedChannelEvidence=pin(evidence_path,f'/actions/{oi}'),
        channelEvidenceStatus=oe['evidenceStatus'],outerLogicalChannels=oe['outerLogicalChannels'],inspectedRoots=roots,
        productClientAdmission='PENDING_ACCURATE_ENTRY_AUTHORIZATION_NOT_INFERRED_FROM_CALLER_OR_ROLE',
        recommendedTaskLabel='执行受准更正' if a['command']=='correction.executeApproved' else '恢复临时占用',
        placement='工作区主任务' if a['caller']=='interactive_main' else '同工作区有上下文的独立子任务，不改成新的main身份'))

read_path='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json'
reader=read(read_path)
def locate_uri(uri):
    resource,_,frag=uri.partition('#')
    for key,n in reader['$defs'].items():
        if n.get('$id')==resource:
            ptr='/$defs/'+key+frag
            return pin(read_path,ptr),at(reader,ptr)
    raise KeyError(uri)
request_pin,request=locate_uri(page['reads']['request'])
response_pin,response=locate_uri(page['reads']['response'])
assert response['properties']['executionAuthorized']=={'const':False}
hints=response['properties']['actionHints'];hint_nodes=hints['items']['oneOf']
hint_avs=[h['properties']['actionVariantKey']['const'] for h in hint_nodes]
assert hint_avs==['AV458-c5dfa2adb8381257445e']
assert all(h['properties']['executionAuthorized']=={'const':False} for h in hint_nodes)
field_rows=[]
for field in ['F405-085','F405-086']:
    i,f=next((i,f) for i,f in enumerate(fields['fields']) if f['fieldId']==field and f['pageId']=='ADM-03')
    assert f['nullable'] and f['currentPk']==['tenant_id','id','created_at']
    field_rows.append(dict(fieldId=field,table=f['table'],column=f['column'],nullable=f['nullable'],currentPk=f['currentPk'],source=pin(binding,f'/fields/{i}')))
related=[]
for i,p in enumerate(product['pages']):
    if p['pageId']=='ADM-03':continue
    for j,a in enumerate(p['actualActions']):
        if a['command']=='correction.executeApproved':
            related.append(dict(pageId=p['pageId'],name=p['name'],roleViews=p['roleViews'],unit=a['unit'],av=a['av'],caller=a['caller'],source=pin(pp,f'/pages/{i}/actualActions/{j}'),
                                boundary='同code不同准确身份/领域原件；不借本页岗位视图/批准授ADM03入口'))
assert len(related)==1 and related[0]['pageId']=='FIN-06' and related[0]['roleViews']==['KBV-19']
result=dict(revision='ADM03-ROOT-1',status='FOCUSED_NAVIGATION_EVIDENCE_FOR_ROOT_REVIEW',pageId='ADM-03',
    selectedProduct=pin(pp,f'/pages/{pi}'),viewMapping=dict(viewIds=page['roleViews'],roleIds=['ROLE-24'],roleName='系统管理员',
    currentMatrixSource=pin(matrix_path,f'/roles/{organizational_roles[0][0]}'),notPerActionAuthorization=True,
    rule='两入口均在ADM03的KBV24组织视图；没有逐动作另列岗位ACL的证据，不把此页归属推成管理员默认可写/全读或其他获权人永久不可访问'),
    actions=actions,reading=dict(requestSource=request_pin,responseSource=response_pin,
        currentFieldSources=field_rows,currentReadingRule=page['domainSpecificReview'],
        purpose=request['properties']['purpose']['const'],rootTables=page['roots'],
        actionHintSource=pin(read_path,response_pin['pointer']+'/properties/actionHints'),hintAvs=hint_avs,
        hintExecutionAuthorized=False,pageExecutionAuthorized=False,
        nullableIsNotMaskedOrUnknown=True,
        oldReadSchemaBoundary='511保139原wire常量；当前517/161准确读取绑定优先，不能仅改modelSha就说全wire兼容'),
    relatedSameCode=related,commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),
    navigationRecommendation=dict(canonicalWorkspaceName=page['name'],shortRailLabel='审计恢复',
        parentGroupCandidate='平台治理',parentGroupIsNewUiRecommendation=True,
        description='按原对象和用途核对审计、执行受准更正，或在确认原会话与命令终态后恢复临时占用。',
        tooltip='查看获权原件与原结果，按固定批准办理更正或临时占用恢复；结果未知只查原尝试。',
        resultReturn='办理后回原任务/原对象；显示真实本步结果、未完责任与后继岗位，不把进入页面当已恢复',
        disclosure='导航、岗位视图和查阅提示均不授执行权；字段/对象/用途与准确入口权限仍逐次核',
        noAccessPresentation='无权或对象不可披露时给安全反馈，不列隐藏对象标题、计数、原key或薪资银行原件'),
    verification=dict(ok=True,scope='517岗位组织/516两准确身份/当前两字段/511原读提示与既有渠道根有限复读',
        cases=['ADM03唯一KBV24与原25岗矩阵相符','两Unit/AV/caller和516逐字一致且runtimePermissionIssued=false','FIN06同code不同AV/KBV19保持分责','读页与主动作hint executionAuthorized均false','锁释放保持subtask而非借主hint授main','两摘要nullable与完整PK保持'],
        browserExecuted=False,runtimeAuthorizationTested=False),sourceSha256=sources)
target=OUT/'ADM03-ROOT-1-岗位读取与导航建议.json'
if '--check' in sys.argv:
    stored=json.loads(target.read_text())
    # memory10 also carries live progress. Re-evaluate its actual selected
    # product/submission/read sources above; unrelated root progress must not
    # invalidate unchanged ADM03 identity and reading evidence.
    for snapshot in [stored,result]:
        snapshot['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
    assert stored==result
    print(json.dumps(result['verification'],ensure_ascii=False))
else:
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result['verification'],ensure_ascii=False))

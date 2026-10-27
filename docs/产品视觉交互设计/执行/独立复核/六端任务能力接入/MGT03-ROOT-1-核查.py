"""MGT03 focused organization/read/date-source audit; writes only own JSON.
--check compares selected source evidence; no domain execution or runtime grant.
"""
import hashlib,json,sys
from pathlib import Path
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};sources={}
def read(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);sources[p]=hashlib.sha256(b).hexdigest()
 return cache[p]
def pin(p,q=''):
 read(p);return dict(path=p,pointer=q,sha256=sources[p])
def textpin(p,needle):
 b=(ROOT/p).read_bytes();t=b.decode();assert needle in t;sources[p]=hashlib.sha256(b).hexdigest()
 return dict(path=p,line=t[:t.index(needle)].count('\n')+1,sha256=sources[p],quote=needle)
def at(d,q):
 for k in q.removeprefix('#').split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)] if isinstance(d,list) else d[k]
 return d
m=read('docs/project-memory/10-当前设计状态.json')
pp=m[m['current_candidate_product_read_unification_key']]['path'];p=read(pp)
sp=m[m['current_candidate_submission_selection_key']]['path'];s=read(sp)
bp=m[m['current_candidate_product_read_unification_key']]['readBinding']['path'];b=read(bp)
pi,page=next((i,x) for i,x in enumerate(p['pages']) if x['pageId']=='MGT-03')
assert pi==54 and page['name']=='价格敞口套保与资金计划' and page['roleViews']==['KBV-25','KBV-19']
mp='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/02-25岗位六端入口矩阵.json';matrix=read(mp)
roles=[dict(roleId=r['roleId'],viewId=r['viewId'],name=r['name'],source=pin(mp,f'/roles/{i}'),sixClients=r['sixClients']) for i,r in enumerate(matrix['roles']) if 'MGT-03' in r['entryPoints']['expert']['pageIds']]
assert {x['roleId'] for x in roles}=={'ROLE-19','ROLE-25'}
cp='docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/03-613准确动作渠道边界.json';channels=read(cp)
labels=['核准市场观察','发布完整敞口分析','登记已发生的成交','独立核准成交记录','记录逐腿平仓匹配']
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
  ref0=r['source'];n=at(read(ref0['path']),ref0['pointer'])
  assert read(ref0['path']) is not None and sources[ref0['path']]==ref0['sha256']
  matches=[]
  def walk(x,q):
   if isinstance(x,dict):
    for k,v in x.items():
     if k.lower() in {'submissionchannel','clientchannel','devicechannel','allowedchannels'}:matches.append(dict(pointer=q+'/'+k,value=v))
     walk(v,q+'/'+k)
   elif isinstance(x,list):
    for z,v in enumerate(x):walk(v,q+'/'+str(z))
  walk(n,ref0['pointer']);assert not matches
  roots.append(dict(role=role,source=pin(ref0['path'],ref0['pointer']),channelMatches=matches,externalReferencesNotFollowed=r['externalReferencesNotFollowed']))
 actions.append(dict(**a,label=labels[i],selected=pin(sp,f'/entries/{j}'),currentDetailedDesign=pin(ref['path'],ref['pointer']),
  currentRuntimePermissionIssued=False,**{k:d[k] for k in ['purpose','currentHistoryConditionalPredicate','transactionAndEffect','roleOutput','domainWrites','adoptionDisposition','originalBusinessFields','originalResultFields']},
  historicalRoleRoots=roots,channelEvidence=pin(cp,f'/actions/{ci}'),channelConclusion='本限定角色根未见明确渠道；514共同字段覆盖后未物化本入口新wire。没有全深层准入证明，不自动许可或禁止六端。'))
assert len(actions)==5
rp='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';reader=read(rp)
def resolve(u):
 resource,_,frag=u.partition('#')
 for k,n in reader['$defs'].items():
  if n.get('$id')==resource:
   q='/$defs/'+k+frag;return q,at(reader,q)
 raise KeyError(u)
raw={k:resolve(u) for k,u in page['reads'].items()};reqq,req=raw['request'];resq,res=raw['response'];rqq,rq=raw['relatedRequest'];rrq,rr=raw['relatedResponse']
assert req['properties']['purpose']=={'const':'current_workbench'} and res['properties']['executionAuthorized']=={'const':False}
hints=res['properties']['actionHints']['items']['oneOf'];assert len(hints)==5
assert {h['properties']['actionVariantKey']['const'] for h in hints}=={a['av'] for a in actions}
assert all(h['properties']['executionAuthorized']=={'const':False} for h in hints)
assert len(rq['oneOf'])==3 and len(rr['oneOf'])==4
programs=[]
for i,q in enumerate(rq['oneOf']):
 qp=q['properties'];code=qp['programCode']['const'];j,r=next((j,r) for j,r in enumerate(rr['oneOf']) if r['properties'].get('programCode',{}).get('const')==code)
 programs.append(dict(programCode=code,rootTable=qp['root']['properties']['tableCode']['const'],fields=list(r['properties']['rows']['items']['properties']['cells']['properties']),requestSource=pin(rp,rqq+f'/oneOf/{i}'),responseSource=pin(rp,rrq+f'/oneOf/{j}'),standalonePurposeField='purpose' in qp,timeFields=['asOf','readViewId'],completeness=['complete','countKnown','count','cursor','sourceUsed']))
assert set(rr['oneOf'][3]['properties'])=={'state','safeReasonCode'}
fields=[]
for fid in page['fieldRange']['fieldIds']:
 i,f=next((i,f) for i,f in enumerate(b['fields']) if f['pageId']=='MGT-03' and f['fieldId']==fid)
 fields.append(dict(fieldId=fid,table=f['table'],column=f['column'],nullable=f['nullable'],source=pin(bp,f'/fields/{i}'),readerCell=pin(rp,resq+'/properties/rows/items/properties/cells/properties/'+fid)))
assert [(f['table'],f['column']) for f in fields]==[('commodity_trade','quantity_per_lot'),('exposure_coverage_view','row_version'),('fund_plan_line','expected_amount')]
assert len(page['supplementalTradeFields'])==3
sysdir='docs/system/新MES系统设计/'
calendar_sources=[textpin(sysdir+'372-U24D2敞口三操作完整角色与可信来源解码设计候选.md','发布businessDate由scope经营日历与asOf推定；来源登记取effectiveAt经营日；覆盖始终沿原context.policy，不按今天重新挑有利规则。客户端带businessDate只是声明，服务必须核实。'),textpin(sysdir+'373-U24D2敞口风险规则编制签发配置与三操作联合设计.md','业务日由asOf/effectiveAt和主体日历推，coverage沿已固定context政策，不能今天重挑有利政策。')]
calp=sysdir+'全波次设计附件/U24逐栏输出/exposure373/风险签发配置编制Scope与九生命周期绑定设计.json';cal=read(calp)
assert '发布按asOf主体日历' in cal['scopeCompiler']['matchingDateBasis']
calendar_sources.append(dict(source=pin(calp,'/scopeCompiler/matchingDateBasis'),rule=cal['scopeCompiler']['matchingDateBasis']))
for fname in ['372-U24D2敞口三操作完整角色与可信来源解码设计候选.md','373-U24D2敞口风险规则编制签发配置与三操作联合设计.md']:
 assert (ROOT/sysdir/fname).is_file()
# Synthetic UI is a concurrent root-owned workstream. Preserve original inspected observations;
# --check deliberately does not require its later bytes to remain unchanged.
observed=dict(status='ORIGINAL_INSPECTED_SYNTHETIC_CONTEXT_NOT_CURRENT_UI_ACCEPTANCE',
 paths=['docs/产品视觉交互设计/交互原型/src/domains/priceRiskPlan/riskFixtures.js','docs/产品视觉交互设计/交互原型/src/domains/priceRiskPlan/riskModel.js','docs/产品视觉交互设计/领域/经营管理/MGT03视觉实现/操作脚本与实际读源.md'],
 facts=dict(NOW='2026-10-26T09:00:00+08:00',asOf='2026-10-23T17:00:00+08:00',knowledgeCutAt='2026-10-23T18:00:00+08:00',businessDate='2026-10-26',marketObservationCalendar='中国工作日历-原修订3',marketZone='Asia/Shanghai'),
 foundScopeCalendarOriginal=False,foundAsOfToBusinessDateMappingProof=False,
 scope='原读取priceRiskPlan两个JS及本域说明，372/373正文、373配置、516本动作目录；未穷尽仓库与真实企业日历',
 fact='既有主稿日期不相等，但NOW/捕获日/办理日与历史asOf允许不同；市场序列日历名称不是scope经营日历映射证明。',
 inference='若采用Asia/Shanghai自然日经营日，23日17时应属23日；未声明该规则前不能把它当既有事实，也无依据默认周五滚到周一。',
 unresolved='原稿业务日26与asOf23的准入映射未证；本包不判所有五动作有bug，也不签发合法发布结论。',
 minimalFaithfulChoice='给敞口独立具名合成scope日历/时区/日期归属规则及固定修订，按本例推23；对应独立批准也固定23。NOW26仍作捕获/办理时间；其他动作26办理日与原交易日23分列核。历史原回执不重写，不改原Schema。',
 laterRepair='root及原作者自行核新日历、变更后意图/批准、篡改日期拒绝和unknown原键恢复；本包未执行或验收后续修复。')
result=dict(revision='MGT03-ROOT-1',status='FOCUSED_SOURCE_ORGANIZATION_REVIEW_NOT_RUNTIME_ACCEPTANCE',pageId='MGT-03',name=page['name'],selectedPage=pin(pp,'/pages/54'),roles=roles,
 roleBoundary='ROLE25经营与ROLE19财务为知识/工作区组织，不发个人/法人/组合/行情/交易/资金/导出/AI权限；记录人、独立审批人、交易owner和portfolio成员逐真实身份核，兼岗不消除独立性。',
 actionCounts=dict(interactive_main=5,interactive_subtask=0,pageRegisteredInternalStage=0),actions=actions,
 sharedCurrentRule=dict(source=pin(dp,'/shared514Rule'),rule=read(dp)['shared514Rule'],meaning='原五角色保历史追溯；本包未生成新wire、未把原私有标签或interactive_main当Web许可。'),
 fields=fields,supplementalTradeFields=dict(source=pin(pp,'/pages/54/supplementalTradeFields'),fields=page['supplementalTradeFields'],boundary='3核心字段不表示可漏3个当前归属/冻结合约字段；仅recordTrade采集，核准/匹配只读归属。'),
 readContracts=[dict(role=k,uri=page['reads'][k],source=pin(rp,q),required=n.get('required')) for k,(q,n) in raw.items()],
 reading=dict(purpose='current_workbench',roots=page['roots'],timeFields=['asOf','knowledgeCut','readViewId'],completeness=['complete','consistency','missingReasons','permissionGeneration','readerBindingDecision'],pageExecutionAuthorized=False,allFiveHintsExecutionAuthorized=False,programs=programs,nonVisible=pin(rp,rrq+'/oneOf/3'),nonVisibleSchema=rr['oneOf'][3],
  visibility='cell的masked/unknown/not_applicable/unavailable只给safeReasonCode不泄value/source；关联整体masked/unknown/not_applicable/unavailable不泄root/计数。countKnown=false时count=NULL。',
  currentBindingBoundary='511原139读Schema(modelSha265652...)与517当前161绑定分责；只改SHA不能当完整当前服务已实现。',
  businessMeaning='每手量不等风险吨数；view row_version不等所有源完整水位；expected_amount是具名资金预测不等可用银行余额/支付授权。'),
 commonPermission=pin(pp,'/commonPermission517'),commonRecovery=pin(pp,'/commonRecovery517'),reports=page['reports'],knowledge=page['knowledge'],
 knowledgeOutputBoundary='KB-D08/KB-R25/KB-R19/KB-C01/KB-C02和RPT018是有权读取/解释/固定口径输出导航，不自动生成报告、放宽个人owner权限或下单/付款；AI仅解释建议，不能猜源补零、代独立批准。',
 successorBoundary=dict(readOnlyFund='建议与资金接力不是第六写动作；已存在fund_plan_line只读，FIN04实际资金审批/收付另行，原采购/生产/结算事实仍在原域。',
  unselectedAbilities=['经济来源登记','敞口覆盖及原匹配反向','风险规则编制/签发/采纳','撤审更正','日终损益与企业完整公式'],meaning='上述不在本页五动作，保留原能力责任，不伪造未来结果；历史REAL16或现代20摘要键不等五动作全业务验收。'),
 sixClientBoundary='六端UI适用性见两ROLE矩阵，只是信息架构建议；桌面专业办理/经营端有权摘要适用不等实许可；Web移动触摸大屏设备逐当前准入另核，未声明不自动禁或全开。',
 navigationRecommendation=dict(fullName=page['name'],shortRailLabel='套保',section='经营，接MGT01经营/MGT02改进之后；ROLE19另给已有有权工作区入口',description='核对市场观察、完整敞口与已发生成交，分清独立核准、逐腿匹配和资金预测。',tooltip='价格观察供分析；登记与匹配不下单、不付款。个人归属、双截止、完整性及原批准分别核对。',route='由root沿现有priceRiskPlan准确入口接入，本包不注册hash'),
 calendar=dict(authoritativeSources=calendar_sources,observedOriginalSyntheticContext=observed,classification='DESIGN_REQUIREMENT_CONFIRMED_MAPPING_NOT_PROVED_NO_SCHEMA_CHANGE'),
 verification=dict(ok=True,cases=['memory10准确517页54/516五UnitAV逐项定位','ROLE19与25来源矩阵和当前页一致','五main/零subtask且runtimePermissionIssued=false','三核心字段＋三归属补字段分别保留','四读角色/三个固定关联程序与五hint=false','限定历史角色根未见渠道标签并保外部未追引用','372/373主体日历准则与原合成映射未证分列'],browserExecuted=False,realIAMOrTradeOrCalendarTested=False,scope='静态来源/组织核查；不验收企业公式、完整Schema闭包、后续UI修复或六端实许可'),sourceSha256=sources)
target=OUT/'MGT03-ROOT-1-岗位读取与导航建议.json'
if '--check' in sys.argv:
 old=json.loads(target.read_text())
 for z in [old,result]:z['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result,'selected source evidence changed; review before regenerating'
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result['verification'],ensure_ascii=False))

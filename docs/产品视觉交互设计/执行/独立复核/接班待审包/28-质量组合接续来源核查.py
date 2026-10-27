"""Quality composition source audit and prototype-only integration candidate.
No code/baseline mutation. Writes only this prefix JSON; --check is read-only.
"""
from pathlib import Path
import json,hashlib,sys
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};hashes={}
def read(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);hashes[p]=hashlib.sha256(b).hexdigest()
 return cache[p]
def at(n,q):
 for k in q.strip('/').split('/') if q else []:
  k=k.replace('~1','/').replace('~0','~');n=n[int(k)] if isinstance(n,list) else n[k]
 return n
def pin(p,q=''):
 at(read(p),q);return dict(path=p,pointer=q,sha256=hashes[p])
def quote(p,t):
 b=(ROOT/p).read_bytes();s=b.decode();assert t in s;hashes[p]=hashlib.sha256(b).hexdigest()
 return dict(path=p,line=s[:s.index(t)].count('\n')+1,quote=t,sha256=hashes[p])
m=read('docs/project-memory/10-当前设计状态.json');sp=m[m['current_candidate_submission_selection_key']]['path'];selection=read(sp)
pp=m[m['current_candidate_product_read_unification_key']]['path'];product=read(pp)
mp=m['working_model']['path'];model=read(mp)
policy=set('rule.qualityObligation.'+s for s in ['createDraft','reviseDraft','materializeNativeDraft','reviseNativeDraft'])|set('rule.qualityExemptionScope.'+s for s in ['createDraft','reviseDraft','materializeNativeDraft','reviseNativeDraft'])
native={'rule.'+s for s in ['validateDraft','simulateDraft','submitDraft','approveDraft','publishApproved','returnPending','withdrawSubmission','cancelDraft','retireFuture']}
downstream={'quality.plan.createDraft','quality.plan.reviseDraft','quality.publishDraftPlan','quality.openInspection','inspection.submitResult','quality.approveDisposition','quality.releaseQuantity','quality.exemptionBasis.createDraft','quality.exemptionBasis.reviseDraft','quality.exemptionBasis.publish','quality.exemptionBasis.suspend','quality.exemptionBasis.resume','quality.exemptionBasis.revoke','quality.releaseExemptQuantity','quality.reverseExemptQuantity','quality.prepareConsumerSelection'}
qualityAV={'AV460-752c23b399a48624f0cb','AV460-2fa4d935202e776a4639','AV460-b0b4bfa2e5f76cbeb566','AV460-be09a24153a161e9989b','AV460-8d8954a1f082371737b2'}
def resolve(path,e,chain):
 doc=read(path)
 if 'localOverridePointer' in e:
  o=at(doc,e['localOverridePointer']);r=o.get('detailedDesign',o.get('selectedDetailedDesign'));assert r
  return pin(r['path'],r['pointer']),at(read(r['path']),r['pointer']),chain
 if 'inheritFrom' in e:
  inherit=e['inheritFrom'];r=doc[inherit['source']];n=at(read(r['path']),inherit['pointer']);return resolve(r['path'],n,chain+[pin(r['path'],inherit['pointer'])])
 return None,e,chain
rows=[]
for i,e in enumerate(selection['entries']):
 code=e['commandCode'];av=e['actionVariantKey']
 if not(code in policy|native|downstream or av in qualityAV):continue
 detail,d,chain=resolve(sp,e,[pin(sp,f'/entries/{i}')]);role='policy_author_or_internal' if code in policy else 'material_domain_lifecycle' if av in qualityAV else 'native_lifecycle' if code in native else 'downstream_boundary_only'
 rows.append(dict(unit=e['unitKey'],av=av,command=code,caller=e['futureMode'],role=role,selectionChain=chain,currentDetailed=detail,currentDefinition=d,runtimePermissionIssued=False))
assert len(rows)==38
assert len([r for r in rows if r['caller']=='composed_internal_stage'])==4
cp='docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/contracts.json';contracts=read(cp)
material_sources={'draftType':'准确task.kind对应Obligation或ExemptionScope，不取普通Suite AV',
 'draft':'同一个domain_draft.id与当前version；从规则编制实际保存或明确已有源读取',
 'draftRevisionId':'同draft.current_revision真实冻结domain_draft_revision.id',
 'draftContentDigest':'原完整领域编制payload摘要，不等native birth/current摘要',
 'definition':'同固定definition.id及锁前expectedVersion，M4未实际改definition时不得假推进',
 'approvalBinding':'材料阶段限定binding.id/lifecycle_version，同source draft/精确materialize目标/内容/报告/依赖',
 'dependencySnapshot':'原passed报告的完整同源snapshot.id/lifecycle_version，锁内当前复采仍相等',
 'validationReportId':'原domain材料checker实际report，未出生不得提前填ID'}
revise_sources={'parameterFamily':'准确两族原生类型，不把domain draftType改字符串冒native',
 'definition':'原native同definition.id/CAS', 'profileAdoptionId':'固定同definition/profile/族/kind/Schema/算法的真实采纳',
 'engineManifestRevisionId':'固定原引擎原件及当前能力，不用symbolic版本冒CAS',
 'parameters':'当前完整typed参数，整体沿该原B Schema，不删mandatory/nonwaivable/额度守卫',
 'scope':'当前完整原Scope及合法展开/授权，不能借今天宽scope替出生原内容',
 'sourceEvidenceRevisionIds':'实际受权原证据集合',
 'ruleRevision':'既生native rule.id+row_version，不能用domain draft.id',
 'ruleControl':'同native rule的control.id+lifecycle_version，独立第二CAS'}
rmap={'draftType':'原准确族','draftId':'被转换真实domain draft.id','draftRevisionId':'转换采用的原冻结domain revision.id','draftVersion':'本次converted后的真实稿CAS',
 'draftContentDigest':'原完整domain正文摘要','approvalBindingId':'本次真实被消费材料binding','approvalBindingVersion':'消费后提交CAS',
 'conversionId':'本事务真实转换行','materializationClaimId':'tenant+draft永久唯一claim','formalSubjectId':'真实native目标的typed subject；按161六列目录由writer同事务核存在，不造动态FK',
 'definitionId':'原同definition','profileAdoptionId':'批准正文实际固定采纳','nativeRuleRevisionId':'服务本事务新native revision','nativeRuleVersion':'真实出生row_version',
 'nativeControlId':'本事务新native control','nativeControlVersion':'真实出生lifecycle_version','nativeRevisionNo':'definition锁下真实分配序号，非CAS',
 'birthContentDigest':'完整原生出生正文摘要，含materialized_domain链；非domain digest',
 'nativeStatus':'固定draft','nativePhase':'固定draft','effect':'固定native_draft_only_no_active_policy',
 'ruleRevisionId':'原同native id','ruleVersion':'本次实际行CAS','ruleControlId':'原同control id','controlVersion':'本次实际流程CAS','revisionNo':'原native固定序号，非CAS',
 'parameterFamily':'准确族','ruleKind':'实际definition/adoption允许大类','contentDigest':'本次完整native当前内容摘要','scopeDigest':'本次Scope摘要','state':'固定draft'}
stages=[]
for i,c in enumerate(contracts):
 if c['caller']!='composed_internal_stage':continue
 kind='materialize' if 'materializeNativeDraft' in c['code'] else 'reviseNative'
 b=c['B'];r=c['R'];declared=b['properties']['payload']['required'];maps=material_sources if kind=='materialize' else revise_sources
 assert set(declared)==set(maps),(c['code'],set(declared)-set(maps))
 assert set(r['properties']['result']['required'])<=set(rmap)
 for ref in [c['Bpin'],c['Rpin']]:assert hashes.get(ref['path'],hashlib.sha256((ROOT/ref['path']).read_bytes()).hexdigest())==ref['sha256']
 stages.append(dict(unit=c['unit'],av=c['av'],command=c['code'],caller=c['caller'],kind=kind,originalB=c['Bpin'],originalR=c['Rpin'],
  currentRepresentative=pin(cp,f'/{i}'),BrootFields={k:('原B固定schemaVersion，不注册新wrapper' if k=='schemaVersion' else '外层单次task attempt冻结的stage原key，不能unknown换键' if k=='idempotencyKey' else '同一完整意图原业务日/原因' if k in ['businessDate','reason'] else '同材料原实例且等binding.approval_id' if k=='approvalRef' else '见逐字段payload映射') for k in b['required']},
  BpayloadFields={k:dict(source=maps[k],originalSchema=b['properties']['payload']['properties'][k]) for k in declared},
  RresultFields={k:dict(source=rmap[k],originalSchema=r['properties']['result']['properties'][k]) for k in r['properties']['result']['required']},
  receipt=dict(originalSchema=r['properties']['receipt'],boundary='原R receipt属于此准确内部stage合同。外层正式code/revision/Schema与它的投影未给定，不可换commandCode或另造第二正式receipt假称已有单TX。原型task journal另标prototypeOnly，可存原stage快照，不等已注册外层MES回执。')))
sysdir='docs/system/新MES系统设计/'
proofs=[]
for f,t in [('291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','第一阶段approval_command_binding仅允许精确materializeNativeDraft，不得当rule.publishApproved限定批准。'),('291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','M4在definition锁下分配MAX(revision_no)+1'),('291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','M5创建恰一business_subject'),('291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','M6任一错误全rollback'),('292-U21全参数族原生编制控制固定采纳与实际Scope统一设计.md','所有revise都保原origin不覆'),('292-U21全参数族原生编制控制固定采纳与实际Scope统一设计.md','双quality正文只允许真实materialized_domain出生，不能伪direct路径。'),('289-U21原生规则九生命周期双版本与四评估报告完整合同.md','domain草稿approval_command_binding不能替代'),('全波次设计附件/U25整轮审查/domainReview516/P3-平台身份导入纠正139/平台身份导入纠正与临时占用139入口收束设计516.md','规则质量四内部materialize/reviseNative阶段仍由真实外层领域writer执行，claim/转换/typed主体/签收一次同事务，不能用公共草稿工具直接生效必检或免检策略。'),('全波次设计附件/U25整轮审查/domainReview516/README.md','G12四质量阶段仅组合内部职责。')]:proofs.append(quote(sysdir+f,t))
moduleEvidence=[]
for p,t in [('docs/产品视觉交互设计/交互原型/src/domains/ruleDrafts/ruleModel.js','export function ruleReducer'),('docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/governanceModel.js','export async function resumeComposition'),('docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/governanceModel.js','const preparedOriginals=new Map()'),('docs/产品视觉交互设计/交互原型/src/domains/quality/qualityModel.js','export function qualityReducer'),('docs/产品视觉交互设计/交互原型/src/domains/inspection/inspectionModel.js','export function inspectionReducer'),('docs/产品视觉交互设计/交互原型/src/domains/inspectionStandards/standardsModel.js','export function standardsReducer')]:moduleEvidence.append(quote(p,t))
tables=[]
for name in ['domain_draft','domain_draft_revision','domain_draft_reference','draft_dependency_snapshot','draft_validation_report','draft_conversion','draft_materialization_claim','draft_line_mapping','approval_command_binding','business_rule_definition','business_rule_revision','rule_revision_control','rule_evaluation_run','rule_submission','rule_approval_binding','business_rule_binding']:
 i,t=next((i,t) for i,t in enumerate(model['tables']) if t['name']==name);tables.append(dict(table=name,source=pin(mp,f'/tables/{i}')))
result=dict(status='SOURCE_AUDIT_AND_NEW_PROTOTYPE_CANDIDATE_NOT_SELECTED_OUTER_DESIGN',selectedPageSources=[pin(pp,f'/pages/{i}') for i in [16,17,18,50]],actions=rows,internalFourFieldMapping=stages,originalEvidence=proofs,currentModuleEvidence=moduleEvidence,modelTables=tables,
 finding=dict(originalMaterializationAlgorithm='291 M0-M6已有明确算法，292已有native修订双CAS/不可变origin，289已有独立原生治理',missing='当前已读516/517/291/292及准确stage条目仅要求真实外层writer，未给具名外层Unit/AV/command revision/request/response及到四stage的映射。不是全仓库不存在的证明。',cannotBorrow=['draft.reviewApproval','inspection.submitResult','quality.releaseQuantity','quality.releaseExemptQuantity'],outerSelectedIdentity=None,newOriginalUnitOrAVInvented=False),
 prototypeCandidate=dict(status='NEW_ROOT_REVIEW_REQUIRED_PROTOTYPE_ONLY',name='质量政策材料转原生待审组合任务',newWorkspaceRequired=False,outerUnitAV=None,
  taskIdentity=['prototypeTaskId(仅本地显示/接续，非domain业务UUID)','tenant/真实actor与目的','准确qualityKind/definition','source domainDraft/currentRevision/digest/scope/profileAdoption','限定materialization目标Unit/AV及原B/R身份','原report/dependency/binding/approvalInstance与各CAS','attemptKey/inputDigest/receiptSnapshot引用','native/conversion/claim/origin（真实产生前为未产生）'],
  lifecycle=['domain_editing','domain_validated','domain_submitted','domain_partially_approved','domain_approved','composition_ready','composition_attempt_unknown或composition_committed','native_draft','native_validated/simulated/submitted/approved','native_released（独立治理后）'],
  adapterNeeds=['规则编制导出真实同稿原B/R/归档正文及当前头，不手改target复制封存token','质量domain五动作专用类型接纳该同对象源，并输出真实report/实例/步骤/binding','组合执行器只接受固定quality type与准确四stage，单attempt/claim/receipt，拒第二HTTP/按钮直调','native已生源供292修订和289治理重取真实两CAS/出生链','检验/放行仅接有权已发布policy固定修订及实际事实，不把新draft或composition输出当放行'],
  atomicity='正式产品须按291一次同分片TX/CAS/序号/永久claim/conversion/批准消费/receipt/outbox；本地原型最多模拟一次拷贝提交/回滚和原键封存，Map不是SQL或正式dispatcher。',
  receiptDecision='原型可用一个显式prototype task journal绑定一次stage原B/R快照，task journal不是第二个MES receipt；外层正式提交身份与原R commandCode/receipt投影须根单独设计决定，不声称原已存在。',
  authorization='质量领域编制/独立材料审核/组合执行/独立native批准与发布分别核真实人/服务交集，ROLE24和菜单不授业务权；缺当前源或必要checker/profile/adoption保incomplete。',
  implementationOrder=['先新独立目录记root原型设计决定与不改原身份边界','同一Obligation材料对象完成保存→领域校验/审核→组合就绪，不拼各页固定已准fixture','本地执行一次M0-M6待审转换候选，unknown查原包/不换键，明确真实outer dispatcher尚未选定','把同native/origin送独立native治理；ExemptionScope以同参数块后补，不篡source','质量/检验侧只作来源和后继导航；真实放行、exemption basis及额度另链'],
  minimalVerification=['同稿所有修订/摘要/定义/目标/报告/批准强同父','partial/reject不materialize；材料批准不publish','同draft不同key永久claim阻重复；unknown保原attempt/输入/结果/今天读权','M4序号与两CAS正确，M6错误无半native/control/claim','native revise保materialized_domain，不重写birth；发布另独立批准','配置治理无四内部人工按钮，检验提交/普通与免检放行不冒外层','无registry项不能编造真实SQL/已注册端许可']),
 sourceSha256=hashes,verification=dict(ok=True,scope='准确来源/字段与候选关系静态核查；未实现功能、未执行SQL或浏览器、未验证外层服务存在'))
# ROOT2 bounded interface refresh after B explicitly froze business source.
# Keep original selected contracts/claims separate from the new synthetic fixtures.
prefix='docs/产品视觉交互设计/执行/独立复核/接班待审包/'
old=read(prefix+'28-质量组合接续ROOT2前接口截点.json')
assert old['internalFourFieldMapping']==result['internalFourFieldMapping']
assert old['actions']==result['actions'] and old['originalEvidence']==result['originalEvidence']
maintenance=read(prefix+'28-质量组合接续ROOT2接口维护结果.json')
assert maintenance['failed']==0 and maintenance['passed']==maintenance['total']==28
assert maintenance['sourceHashes']['governanceModel.js']==hashes['docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/governanceModel.js']
for name,expected in maintenance['sourceHashes'].items():
 actual=hashlib.sha256((ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'/name).read_bytes()).hexdigest()
 assert actual==expected
 hashes['docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/'+name]=actual
result['interfaceMaintenance']=dict(status='ROOT2_FINAL_FROZEN_BOUNDED_REVIEW_28_OF_28',previousSnapshot=prefix+'28-质量组合接续ROOT2前接口截点.json',evidence=prefix+'28-质量组合接续ROOT2接口维护结果.json',changes='新增60材料分支；两个Exemption内部示例另立合法v3独立来源，原Obligation示例不变。四原B/R和caller不变；ordinary禁提/受控resume/unknown读回仍保。',outer='ROOT-QPOL-COMPOSE-1已另记根独立原型接合设计决定，未实现正式outer；本包原候选与原源缺口保历史语义，不冒原Unit/AV已存在。',fullOldSourceLimit='旧28完整矩阵/指纹已保；完整源码diff用最近已提交793148...，不是旧28治理86089...，不伪同一截点。')
target=OUT/'28-质量组合接续源矩阵与候选.json'
if '--check' in sys.argv:
 old=json.loads(target.read_text())
 for x in [old,result]:x['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,actions=len(rows),internalStages=len(stages),namedSelectedOuterFound=False,prototypeOnly=True),ensure_ascii=False))

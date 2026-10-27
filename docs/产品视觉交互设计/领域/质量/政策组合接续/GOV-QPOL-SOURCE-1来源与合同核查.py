from pathlib import Path
import json,hashlib,sys
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent;hashes={}
def read(p):
 b=(ROOT/p).read_bytes();hashes[p]=hashlib.sha256(b).hexdigest();return json.loads(b)
def quote(p,s):
 b=(ROOT/p).read_bytes();t=b.decode();assert s in t;hashes[p]=hashlib.sha256(b).hexdigest();return dict(path=p,line=t[:t.index(s)].count('\n')+1,quote=s,sha256=hashes[p])
def at(x,p):
 for k in p.strip('/').split('/')if p else[]:x=x[int(k)]if isinstance(x,list)else x[k.replace('~1','/').replace('~0','~')]
 return x
m=read('docs/project-memory/10-当前设计状态.json');sp=m[m['current_candidate_submission_selection_key']]['path'];sel=read(sp);pp=m[m['current_candidate_product_read_unification_key']]['path'];read(pp)
base='docs/产品视觉交互设计/交互原型/src/domains/';cp=base+'ruleDrafts/schemaCatalog.json';catalog=read(cp);gp=base+'configurationGovernance/contracts.json';governance=read(gp);src=read(base+'configurationGovernance/sourceBodies.json')['qualityExemptionScope'];original=read(src['path']);assert src['schema']==original
quality={'qualityObligation','qualityExemptionScope'};producers=[]
for i,e in enumerate(catalog['entries']):
 if e['family']not in quality:continue
 selected=[(j,s)for j,s in enumerate(sel['entries'])if s['unitKey']==e['unit']and s['actionVariantKey']==e['av']];assert len(selected)==1
 for key in ['requestPin','responsePin']:
  ref=e[key];assert hashlib.sha256((ROOT/ref['path']).read_bytes()).hexdigest()==ref['sha256'];assert at(read(ref['path']),ref['pointer'])==e['requestSchema'if key=='requestPin'else'responseSchema']
 producers.append({k:e[k]for k in ['family','phase','unit','av','command','caller','requestPin','responsePin','current516','detailPin']}|dict(catalogPointer='/entries/'+str(i),selectionPointer='/entries/'+str(selected[0][0]),requiredParameters=e['parameterSchema']['required'],parameterProperties=list(e['parameterSchema']['properties']),additionalParameters=e['parameterSchema'].get('additionalProperties'),payloadProperties=list(e['payloadSchema']['properties']),payloadAdditionalProperties=e['payloadSchema'].get('additionalProperties'),currentRequestHeader=e['requestSchema']['properties']['schemaVersion']['const']))
avs={'AV460-752c23b399a48624f0cb','AV460-2fa4d935202e776a4639','AV460-b0b4bfa2e5f76cbeb566','AV460-be09a24153a161e9989b','AV460-8d8954a1f082371737b2'};actions=[]
for i,a in enumerate(governance):
 if a['key']not in avs:continue
 assert any(s['unitKey']==a['unit']and s['actionVariantKey']==a['av']for s in sel['entries'])
 actions.append(dict(command=a['code'],unit=a['unit'],av=a['av'],caller=a['caller'],pin=dict(path=gp,pointer='/'+str(i)),Bpin=a['Bpin'],Rpin=a['Rpin'],B=a['B'],R=a['R']))
assert len(producers)==4 and len(actions)==5
req=original['properties']['payload']['properties']['parameters']['required'];chosen=next(x for x in producers if x['family']=='qualityExemptionScope');extra=sorted(set(req)-set(chosen['parameterProperties']));assert extra==['basisRevocationEffect','issuedStockLifetimeSeconds','issuedStockUseLifetime','parameterProfile'];assert chosen['additionalParameters']is False
proofs=[]
for path,text in [(base+'ruleDrafts/ruleModel.js','const same=(a,b)=>canonical(a)===canonical(b),heads=new Map(),attempts=new Map();'),(base+'ruleDrafts/ruleModel.js',"{body:payload,businessDate:businessDate}"),(base+'ruleDrafts/ruleModel.js','function queryOriginal(s,c)'),(base+'ruleDrafts/ruleModel.js','function sealHead(c,source)'),(base+'configurationGovernance/governanceModel.js',"if(s.sourceChoice==='working'&&!f.editable)"),(base+'configurationGovernance/lifecycleModel.js',"if(o.bodyDigest!==H(o.body)"),(base+'configurationGovernance/lifecycleModel.js',"const original=f.lifecycle.source,o=c.lifecycleSource")]:proofs.append(quote(path,text))
for n in ['289-U21原生规则九生命周期双版本与四评估报告完整合同.md','291-U21双质量政策固定采纳草稿与原生待审转换详细设计.md','292-U21全参数族原生编制控制固定采纳与实际Scope统一设计.md']:
 p='docs/system/新MES系统设计/'+n;hashes[p]=hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
decision='docs/产品视觉交互设计/领域/质量/政策组合接续/ROOT-QPOL-COMPOSE-1原型接合决定.md';hashes[decision]=hashlib.sha256((ROOT/decision).read_bytes()).hexdigest()
fixtures=read(base+'configurationGovernance/fixtures.json')
adoptionEvidence=[]
for key,f in fixtures.items():
 if f['group']!='adoption':continue
 adoptionEvidence.append(dict(av=key,command=f['code'],definition=f['original']['objects']['definition'],parameterFamily=f['original']['body']['parameterFamily'],profileRevisionId=f['original']['body']['profileRevisionId'],signedSource=dict(byteDigest=f['original']['sourcePackage']['byteDigest'],profileBinding=f['original']['profileBinding']),publishedResult=f['response']['result']if f['code'].endswith('publishDraft')else None))
result=dict(status='READ_ONLY_SOURCE_INVESTIGATION_PROPOSED_LOCAL_INTERFACES_NOT_IMPLEMENTED',selection=dict(path=sp,product=pp),adoptionEvidence=adoptionEvidence,adoptionRequirement=dict(publicPayloadMandatory=True,proof='291§1新增必填profileAdoptionId；§2明确是实际payload路径，不用合成路径或profile UUID假称adoption。不能仅draft_head/collector侧填充替旧作者正文。',currentFallback='ruleModel.source.adoption=payload.profileAdoptionId||payload.profileRevisionId||null；当前两质量作者缺前者，实际落profileRevisionId。',existingAdoptionCoverage='三已有adoption案例为cutting独立definition/已签验证原件；publish确有独立adoptionId，但不等当前quality producer definition/profile/族，不能跨根复用。质量stage中自带的固定adoption UUID也未由当前producer source registry解析为同definition独立采纳记录。'),producerFour=producers,materialFive=actions,currentCodeProof=proofs,sourceConflict=dict(name='BOTH_SELECTED_AUTHORING_V1_VS_291_V3',bothMissingFixedAdoption=True,currentHeader=producers[0]['currentRequestHeader'],requiredV3Header=original['properties']['schemaVersion']['const'],selectedRequired=chosen['requiredParameters'],originalV3Required=req,missingAndForbiddenInSelected=extra,selectedAdditionalProperties=False,decision='Both current producers are legacy candidate.1.source139.487, lack fixed profileAdoptionId in closed payload, and cannot satisfy 291 v3. Read-only export may proceed honestly; current checker must incomplete/reject actual incompatibility. Root must explicitly resolve producer source/contract adoption before passed material. Exemption additionally lacks four v2 parameters.'),
 proposedLocalContract=dict(implemented=False,formalMesAPI=False,operations=['readCurrentQualityMaterial','readSavedQualityRevision','readOriginalSaveResult','prepareMaterialLifecycleChange','commitMaterialLifecycleChange'],readInput=['localSourceLocator(instance/caseKey/domainDraftId)','draftType','purpose','includeContent','optionalExpectedHead'],readOutcomes=['ok','denied','not_found','unknown_original','current_head_changed','incomplete_source','source_contract_conflict'],snapshotFields=['producerIdentity+requestPin+responsePin','originalInput+producerR+producerReceipt','draft{id,version,currentRevisionId,state,activeApproval}','producerArchivedIntent+producerContentDigest+digestRole','qualifiedReferencesIdentityAndVersion','definition/profile/adoption/engine/scope/evidence','context{tenant,owner,shard,actorNaturalIdentity,purpose,readAt,completeSourceSet}','lifecycle{reports,dependencySnapshots,approvalInstance,requiredSteps,binding,conversionClaimNative(nullable)}'],privateFieldsNeverExported=['headSeal','attemptToken','unknown.packet','mutableHeadsOrAttemptsMap'],digestRoles=['producerContentDigest=originalR.contentDigest of ruleHash.canonical({body:payload,businessDate})','fullRequestDigest is extra local evidence, not replacement producer digest','governance fixture bodyDigest sha256(JSON.stringify(body)) cannot stand in for producer digest','birthContentDigest absent until materialization'],
 writeBoundary='source-owning registry checks authoritative current head and authorized natural identity; lifecycle and producer material head one copy-commit, no caller self-signed snapshot; freeze editing pending/approved/converted; revise invalidates old qualification'),
 dependencies=[['producerSavedOriginal','authoritativeMaterialHead'],['authoritativeMaterialHead','currentAuthorizedSourceReader'],['currentAuthorizedSourceReader','qualityMaterialChecker'],['registeredCheckerAndGoverningPolicy','qualityMaterialChecker'],['qualityMaterialChecker','reportAndDependencies'],['reportAndDependencies','submissionAndRequiredSteps'],['submissionAndRequiredSteps','independentReview'],['independentReview','limitedMaterialBinding'],['limitedMaterialBinding','controlledCompositionController'],['controlledCompositionController','internalMaterializeB_R'],['internalMaterializeB_R','nativeBirthReader'],['nativeBirthReader','nativeBusinessGovernance']],
 sourceSha256=hashes)
p=OUT/'GOV-QPOL-SOURCE-1准确来源与最小本地合同.json'
if'--check'in sys.argv:
 old=json.loads(p.read_text())
 for x in[old,result]:x['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result
else:p.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,producerFour=4,materialFive=5,missingExemptionParameters=extra,newBridgeImplemented=False),ensure_ascii=False))

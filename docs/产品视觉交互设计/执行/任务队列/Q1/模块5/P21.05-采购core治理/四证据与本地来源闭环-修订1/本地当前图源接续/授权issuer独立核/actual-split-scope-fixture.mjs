// Derived from the root fresh actual fixture; adds only target-A with real same-tenant B present.
import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{createHash,randomUUID,createPublicKey,verify}from'node:crypto';import{resolve}from'node:path';import{freshRouteFixture}from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/%E6%80%BB%E8%B4%9F%E8%B4%A3%E4%BA%BA%E7%8B%AC%E7%AB%8B%E5%AE%A1%E6%9F%A5/Q1%E6%9C%AC%E5%9C%B0%E9%A6%96%E8%B7%AF%E7%BA%BF%E5%AE%9E%E9%99%85%E6%8E%A5%E5%90%88/%E5%8E%9F%E5%AD%90%E5%AE%89%E8%A3%85%E4%B8%8E%E6%81%A2%E5%A4%8D/freshRouteFixture.mjs';import{openLocalAuthorityGenesisRoute,localGenesisRouteIntent}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js";import{readLocalAuthorityIdentityWitness}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js";import{createPurchaseRoleRegistry}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js";import{createLocalAuthorityTargetMaterials}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityTargetMaterials.js";import{coreCanonical}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseCodec.js";import{createLocalTargetInputCase}from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/安装材料与父图/显式LOCAL目标材料/create-local-target-input-case.mjs";export async function createScopeRepairFixture({extraSite=false,targetSecondSite=extraSite,selectorMode='audit_split',extraDimensions=false,shortAssignment=false}={}){let extraSiteId=null,extraDimensionIds={};const x=await freshRouteFixture(extraSite||extraDimensions?f=>{const cfg=f.identityEnvelope.configuration,site=cfg.identityPlan.rows.find(r=>r.table==='site');extraSiteId=randomUUID();cfg.identityPlan.rows.push({table:'site',row:{...structuredClone(site.row),id:extraSiteId,code:'LOCAL-SECOND'}});if(extraDimensions){
const baseDept=cfg.identityPlan.rows.find(r=>r.table==='department').row,basePos=cfg.identityPlan.rows.find(r=>r.table==='position').row,baseLegal=cfg.identityPlan.rows.find(r=>r.table==='legal_entity').row;
extraDimensionIds={departmentId:randomUUID(),positionId:randomUUID(),legalEntityId:randomUUID()};
cfg.identityPlan.rows.push({table:'department',row:{...structuredClone(baseDept),id:extraDimensionIds.departmentId,code:'LOCAL-SECOND-DEPT'}});
cfg.identityPlan.rows.push({table:'position',row:{...structuredClone(basePos),id:extraDimensionIds.positionId,department_id:extraDimensionIds.departmentId,code:'LOCAL-SECOND-POS'}});
cfg.identityPlan.rows.push({table:'legal_entity',row:{...structuredClone(baseLegal),id:extraDimensionIds.legalEntityId,code:'LOCAL-SECOND-LEGAL'}});
}
cfg.intentDigest=createHash('sha256').update(coreCanonical(cfg.identityPlan)).digest('hex');f.identityEnvelope.signatureBase64=f.signConfiguration(cfg).signatureBase64;}:null),{f,source,witness,identity,commands,body,boundedPlan,c,options}=x,sha=z=>createHash('sha256').update(z).digest('hex'),hash=z=>sha(coreCanonical(z)),src="/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance",paths=['coreLocalAuthorityIdentity.js','coreLocalAuthorityIdentitySource.js','coreLocalAuthorityGenesisRoute.js','coreLocalAuthorityTargetMaterials.js','corePurchaseRoleRegistry.js'],pins=Object.fromEntries(paths.map(n=>[n,sha(readFileSync(resolve(src,n)))]));const flags={localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false},clone=structuredClone;let materialTime=f.at,failAllocation=false,allocationCalls=0;
const initial = await openLocalAuthorityGenesisRoute(options(c));
const origin = initial.host.observeOrigin(initial.host.sessionCapability);
assert.equal(origin.routeQuery.totalCount, 0); assert.equal(origin.targetQuery.totalCount, 0);
let controller = initial;
const authorize = handle => handle === controller.host.collectorCapability ? controller.gate.requireSourceSession(handle) : controller.gate.requireSession(handle);
const r = createPurchaseRoleRegistry();
function document(kind, payload, bindIntent = true) {
  const properties = { schemaVersion: { const: 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1' }, kind: { const: kind }, profile: { const: c.profile },
    tenantId: { type: 'string', format: 'uuid' }, nonce: { type: 'string' }, payloadBytes: { type: 'string' }, payloadSHA256: { type: 'string', pattern: '^[0-9a-f]{64}$' },
    localSimulationOnly: { const: true }, enterpriseOwnershipVerified: { const: false }, productionExecutionAuthorized: { const: false } };
  if (bindIntent) properties.intentDigest = { type: 'string', pattern: '^[0-9a-f]{64}$' };
  const body = { schemaVersion: 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1', kind, profile: c.profile, tenantId: f.tenantId, nonce: c.nonce,
    payloadBytes: coreCanonical(payload), payloadSHA256: hash(payload), ...flags };
  if (bindIntent) body.intentDigest = c.intentDigest;
  return { schema: { $id: 'urn:mrpmes:local:genesis-origin:' + kind + ':1', $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object', additionalProperties: false, properties, required: Object.keys(properties) }, body };
}
// The admission precedes intent/signatures; full plan bytes are bound separately
// by the root configuration and subsequent route-owner challenges.
const admission = document('moduleContractAdmission', { rootDecisionSHA256: c.rootDecisionSHA256, implementationPins: pins,
  routeBody: body, permittedAuthorEntries: commands, forbidden: ['purchase.submit', 'funds.write', 'native161.publish'],
  supportPolicyInstallationOnly: true }, false);
c.moduleContractAdmissionDigest = hash(admission.body); c.intentDigest = localGenesisRouteIntent(c);
const originStatement = { schemaVersion: 'LOCAL-GENESIS-OWNER-INTENT.1', profile: c.profile, tenantId: f.tenantId, nonce: c.nonce,
  intentDigest: c.intentDigest, moduleContractAdmissionDigest: c.moduleContractAdmissionDigest, routeBodyDigest: hash(body),
  identityRowsDigest: identity.rowsDigest, validFrom: f.at, validUntil: f.until, ...flags };
const signatureDocuments = f.owners.map(owner => {
  const statement = { ...originStatement, principalId: owner.principalId }, signatureBase64 = f.signOwner(owner.principalId, statement);
  const key = createPublicKey({ key: Buffer.from(owner.publicKeySpkiBase64, 'base64'), type: 'spki', format: 'der' });
  assert(verify(null, Buffer.from(coreCanonical(statement)), key, Buffer.from(signatureBase64, 'base64')));
  return document('independentOwnerSignature', { statement, signatureBase64, publicKeySpkiBase64: owner.publicKeySpkiBase64 });
});
// Actual finite entry-policy evaluation, kept distinct from complete current IAM.
const policyInputs = [commands[0].command, commands[1].command, 'purchase.request.submit', 'funds.pay'];
const policyCases = policyInputs.map((command, index) => {
  const actual = commands.some(x => x.command === command) ? 'allow_bounded_draft_entry_only' : 'deny';
  const expected = index < 2 ? 'allow_bounded_draft_entry_only' : 'deny'; assert.equal(actual, expected);
  return { input: { command, tenantId: f.tenantId, siteId: f.siteId }, expected, actual };
});
const evidenceDocuments = {
  tenantProof: document('tenantProof', { identityReadViewId: identity.readViewId, identityIntentDigest: identity.identityIntentDigest,
    actualTenantRoots: identity.rows.filter(x => ['tenant', 'platform_tenant'].includes(x.table)), modelSHA256: identity.modelSHA256 }),
  publisherTrustDescriptor: document('publisherTrustDescriptor', { publicRootKeySpkiBase64: f.publicRootKeySpkiBase64,
    implementationPins: pins, validFrom: f.at, validUntil: f.until, authority: 'protected_local_control_plane_only' }),
  absenceOrCurrentAuthority: document('absenceOrCurrentAuthority', { actualPrivateRepositoryObservation: origin,
    claimMustRecheckAbsence: true, scope: 'this_LOCAL_root_tenant_repository_only' }),
  moduleContractAdmission: admission,
  organizationOwnershipEvidence: document('organizationOwnershipEvidence', { actualSourceRows: identity.rows,
    owners: identity.owners, enterpriseOwnershipVerified: false, evidencePurpose: 'synthetic_independent_people_only' }),
  contentPolicy: document('contentPolicy', { permittedEntries: commands, allowedFields: ['purchase.request.quantity', 'purchase.request.reference_price', 'purchase.request.supplier'],
    allowedScope: body.scope, ordinarySubmitAuthorized: false }),
  simulationEvidence: document('simulationEvidence', { algorithm: 'exact_two_R2_draft_entries:1', inputs: policyInputs, cases: policyCases,
    completeCurrentIAMQualified: false }),
  resolverProfile: document('resolverProfile', { sourceReadViewId: identity.readViewId, algorithmSourceSHA256: pins['coreLocalAuthorityTargetMaterials.js'],
    supportedSelectorKinds: ['site'], actualSiteRows: identity.rows.filter(x => x.table === 'site'),
    authority: 'local_target_material_parent_check_only' }),
  negativeCaseEvidence: document('negativeCaseEvidence', { cases: policyCases.filter(x => x.actual === 'deny'),
    completeCurrentIAMQualified: false }),
  independentSignatures: signatureDocuments,
};
let inputs = createLocalTargetInputCase({ identityRows: targetSecondSite?identity.rows.toSorted((a,b)=>Number(b.table==='site'&&b.row.id===extraSiteId)-Number(a.table==='site'&&a.row.id===extraSiteId)):identity.rows, roleRegistry: r, nonce: c.nonce, intentDigest: c.intentDigest,
  observedAt: f.at, validUntil: f.until, evidenceDocuments,
  authorizeCreate: () => initial.gate.requireSession(initial.host.sessionCapability), authorizeRead: authorize, allocateId: randomUUID });
// A new actual private document revision carries the changed plan. Old originals stay immutable.
if(selectorMode!=='default'||shortAssignment){
const previous=inputs,changed=structuredClone(previous.plan),chosenScope=structuredClone(previous.scope);
if(selectorMode==='default'||selectorMode==='audit_split'){}
else if(selectorMode==='mixed_sites')chosenScope.selectors=[{kind:'site',id:f.siteId},{kind:'site',id:extraSiteId}];
else if(selectorMode==='tenant_all')chosenScope.selectors=[{kind:'tenant_all'}];
else if(selectorMode==='empty')chosenScope.selectors=[];
else if(selectorMode==='null_selectors')chosenScope.selectors=null;
else if(selectorMode==='department_a')chosenScope.selectors=[{kind:'department',id:f.departmentId}];
else if(selectorMode==='subject_unknown')chosenScope.selectors=[{kind:'subject',id:randomUUID()}];
else throw Error('unknown_scope_case');
for(const policy of changed.policies)policy.body.scope=structuredClone(chosenScope);
for(const role of changed.roles)for(const rule of role.body.rules)rule.scope=structuredClone(chosenScope);
for(const assignment of changed.assignments)assignment.scope=structuredClone(chosenScope);
if(selectorMode==='audit_split'){
 const rr=changed.roles[0].body.rules,original=structuredClone(changed.policies[0]);
 changed.policies=[];
 for(let n=0;n<2;n++){
  const scope=structuredClone(chosenScope);scope.selectors=[{kind:'employee',id:f.owners[n].employeeId}];
  rr[n].scope=structuredClone(scope);rr[n].policy.policyClientKey='audit-policy-'+n;
  const policy=structuredClone(original);policy.clientKey='audit-policy-'+n;policy.body.policyCode='AUDIT-PURCHASE-'+n;policy.body.entries=[structuredClone(rr[n].entry)];policy.body.scope=scope;changed.policies.push(policy);
 }
}
if(shortAssignment)changed.assignments[0].validUntil='2026-10-28T05:00:10.000001Z';
const objects=previous.inspectCreatedObjects(),privateDocuments=new Map(objects.documents.map(d=>[d.revisionId,Object.freeze(structuredClone(d))]));
const oldPlan=privateDocuments.get(previous.request.boundedPlan.revisionId),bytes=coreCanonical(changed),newPlan=Object.freeze({...structuredClone(oldPlan),revisionId:randomUUID(),bytes,sha256:sha(bytes)});
privateDocuments.set(newPlan.revisionId,newPlan);
const request=structuredClone(previous.request);request.boundedPlan={revisionId:newPlan.revisionId,schemaRevisionId:newPlan.schemaRevisionId,sha256:newPlan.sha256};
inputs=Object.freeze({...previous,plan:Object.freeze(changed),request:Object.freeze(request),planDigest:hash(changed),scope:Object.freeze(chosenScope),
readDocument(handle,ref){authorize(handle);const d=privateDocuments.get(ref.revisionId);assert(d&&d.schemaRevisionId===ref.schemaRevisionId&&d.sha256===ref.sha256);return structuredClone(d);},
inspectCreatedObjects(){return {...structuredClone(objects),documents:[...privateDocuments.values()].map(d=>structuredClone(d))};}});
}
for (const key of Object.keys(boundedPlan)) delete boundedPlan[key]; Object.assign(boundedPlan, clone(inputs.plan));
c.planDigest = inputs.planDigest;
controller = await openLocalAuthorityGenesisRoute(options(c));
const cap = controller.host.sessionCapability, prepared = controller.host.prepare(cap);
for (const owner of f.owners) {
  const statement = { ...clone(prepared.challenge), principalId: owner.principalId, decision: 'approved' };
  await controller.host.decide(cap, prepared.token, owner.principalId, f.signOwner(owner.principalId, statement));
}
const routePublication = controller.host.publish(cap, prepared.token).publication;
function identityReader(handle) {
  authorize(handle); const current = readLocalAuthorityIdentityWitness(witness, 'bounded_genesis_identity_source');
  assert.equal(current.status, 'available');
  return { rows: current.rows, readView: { id: current.readViewId, rowsDigest: current.rowsDigest },
    liveness: { identityIntentDigest: current.identityIntentDigest, validFrom: current.validFrom, validUntil: current.validUntil } };
}
const settings = { gate: controller.gate, clock: () => materialTime, allocateId: () => {allocationCalls++;if(failAllocation===true||typeof failAllocation==='number'&&--failAllocation<0)throw Error('AUDIT_ALLOCATION_FAILURE');return randomUUID();}, readIdentityRows: identityReader,
  roleRegistry: r, readPublishedRoute: controller.reader.readPublishedRoute, readDocument: inputs.readDocument };
const materials = createLocalAuthorityTargetMaterials(settings);

return{extraSiteId,extraDimensionIds,x,f,c,inputs,controller,cap,settings,materials,routePublication,authorize,registry:r,setTime:v=>{materialTime=v;x.setClock(v);},allocationCalls:()=>allocationCalls,failAllocation:v=>{failAllocation=v;}};}

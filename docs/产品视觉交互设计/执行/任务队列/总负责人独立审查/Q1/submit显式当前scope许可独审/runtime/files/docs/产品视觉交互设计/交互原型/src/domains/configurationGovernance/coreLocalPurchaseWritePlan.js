import {prepareFirstUnapprovedEffectPlanContent} from './corePurchaseFirstUnapprovedEffectPlan.js';
import {decodeCorePurchaseSourceRow,corePurchaseSourceRowDigest} from './corePurchaseSourceRows.js';
import materializationCatalog from './corePurchaseMaterializationSourceCatalog.json' with {type:'json'};
import authorCatalog from './corePurchaseAuthorCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { purchaseAuthorDigest } from './corePurchaseAuthorCodec.js';
import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import { inspectPurchaseRoleSchema } from './corePurchaseRoleRegistry.js';
import { inspectActualLocalAuthorityCurrentFrame, qualifyActualLocalAuthorityCurrentFrame } from './coreLocalAuthorityCurrentFrame.js';
import { inspectActualLocalPurchaseReferenceSource, qualifyActualLocalPurchaseReferenceFrame, assertActualLocalPurchaseReferenceFrameAt } from './coreLocalPurchaseReferenceSource.js';
import { inspectActualLocalPurchaseAuthorizationIssuer, assertActualLocalPurchaseAuthorizationAt } from './coreLocalPurchaseAuthorizationIssuer.js';
import { LOCAL_PURCHASE_WRITE_CATALOG, LOCAL_PURCHASE_WRITE_TABLES, encodePurchasePhysical, assertPurchaseWriteRow, auditPurchaseWriteState } from './coreLocalPurchaseWriteCodec.js';
import { inspectActualLocalPurchaseFourEvidence, assertActualLocalPurchaseFourEvidenceAt } from './coreLocalPurchaseFourEvidence.js';

const NS = 'LOCAL-PURCHASE-WRITE-PLAN.1', origins = new Set(), services = new WeakMap(), runtimeWriters = new Map(), realmOrigins = new Set();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const must = (x, why) => { if (!x) throw Error(why); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
function privatePorts(value, keys) {
  must(closed(value, keys) && Reflect.ownKeys(value).length === keys.length, 'closed_private_ports_required');
  const descriptors = Object.getOwnPropertyDescriptors(value);
  must(keys.every(k => Object.hasOwn(descriptors[k], 'value') && descriptors[k].enumerable), 'private_port_accessors_forbidden');
  return Object.fromEntries(keys.map(k => [k, descriptors[k].value]));
}
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
must(hash(authorCatalog) === '82df996811a6e15ab15b0ef2b1453be3be566f014660af1714064ca0e2cec294', 'fixed_author_catalog_required');
const sourceUsedFields = ['namespace', 'tenantId', 'actorId', 'commandRevisionId', 'logicalRequestDigest', 'transportDigest', 'executionDigest',
  'commonObservationDigest', 'referenceObservationDigest', 'writePlanDigest', 'scopeDigest', 'routingObservation', 'evidence', 'localSimulationOnly', 'nativeBindingSatisfied'];
export const LOCAL_PURCHASE_SOURCE_USED_SCHEMA = freeze({ $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:mrpmes:local:purchase-source-used:1',
  type: 'object', additionalProperties: false, required: sourceUsedFields,
  properties: Object.fromEntries(sourceUsedFields.map(k => [k, k === 'namespace' ? { const: 'LOCAL-PURCHASE-SOURCE-USED.1' }
    : k === 'routingObservation' ? { type: 'object', additionalProperties: false, required: ['namespace', 'id', 'tenantId', 'writerNamespaceId', 'epoch', 'state'],
      properties: { namespace: { const: 'LOCAL-WRITER-OWNER-ROUTE.1' }, id: { type: 'string', format: 'uuid' }, tenantId: { type: 'string', format: 'uuid' },
        writerNamespaceId: { type: 'string', format: 'uuid' }, epoch: { type: 'string', pattern: '^[1-9][0-9]*$' }, state: { const: 'active' } } }
      : k === 'evidence' ? { $ref: 'urn:mrpmes:local-candidate:purchase-author-command:2:private-evidence' }
      : k === 'localSimulationOnly' ? { const: true } : k === 'nativeBindingSatisfied' ? { const: false }
        : k.endsWith('Id') ? { type: 'string', format: 'uuid' } : { type: 'string', pattern: '^[0-9a-f]{64}$' }])) });
export const LOCAL_PURCHASE_WRITE_PROFILE = freeze({ namespace: NS, modelSHA256: LOCAL_PURCHASE_WRITE_CATALOG.modelSHA256,
  materializationStaging:'owned_current_draft_private_pre_materialization_stage; not submit execution or complete late assembly',
  actions: ['create', 'revise'], businessTables: ['domain_draft', 'domain_draft_revision', 'domain_draft_line', 'domain_draft_reference',
    'business_subject', 'draft_reference_kind_mode', 'business_state_event', 'business_state_event_data'],
  receiptTables: ['command_receipt', 'command_receipt_snapshot'], lateAssemblyTables: ['command_execution_binding', 'document', 'document_revision',
    'command_result_document', 'command_result_document_data', 'outbox_event'],
  lateAssembly: 'after_four_exact_originals; no execution self-reference inside write-plan body',
  canonicalBinding: LOCAL_PURCHASE_WRITE_CATALOG.canonicalAdoption.bindingName,
  initialState: 'new_empty_owned_LOCAL_namespace_only', nativeParentQualification: false,
  sourceUsedSchemaDigest: hash(LOCAL_PURCHASE_SOURCE_USED_SCHEMA),
  routing: 'actual_LOCAL_private_writer_owner_route_registry; not native tenant-shard route qualification',
});
export const LOCAL_PURCHASE_COVERAGE_REALM_PROFILE = freeze({namespace:'LOCAL-PURCHASE-COVERAGE-REALM.1',scope:'only_drafts_born_in_this_closed_writer_realm',enabledWriterActions:['create','revise'],disabledPaths:['ordinary_materialization','bundle_materialization','import_materialization','correction_materialization'],installation:'before_any_owner_or_prepare_is_exposed',genesis:'same_atomic_commit_as_first_actual_domain_draft',publication:'one_private_aggregate_pointer',nativeBindingSatisfied:false});
function bytes(s) { must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(s)?.[0] === s, 'canonical_base64_required');
  const raw = atob(s); must(btoa(raw) === s, 'canonical_base64_required'); return Uint8Array.from(raw, c => c.charCodeAt(0)); }
export function inspectActualLocalPurchaseWritePlan(service) { const s = services.get(service); must(s, 'actual_registered_write_plan_service_required'); return s.descriptor; }
export function qualifyActualLocalPurchaseWritePlan(service, token) { const s = services.get(service); must(s, 'actual_registered_write_plan_service_required'); return s.qualify(token); }
export function qualifyActualLocalPurchaseCommittedDraftFrame(service, frame) {
  const s = services.get(service); must(s, 'actual_registered_write_plan_service_required'); return s.qualifyCommittedDraft(frame);
}
export function assertActualLocalPurchaseCommittedDraftFrameAt(service, frame, evaluatedAt, commonDigest) {
  const s = services.get(service); must(s, 'actual_registered_write_plan_service_required'); return s.assertCommittedDraft(frame, evaluatedAt, commonDigest);
}

export function qualifyActualLocalPurchaseMaterializationStage(service,token){const s=services.get(service);must(s,'actual_registered_write_plan_service_required');return s.qualifyMaterializationStage(token);}
export function assertActualLocalPurchaseMaterializationStageAt(service,token,at,commonDigest){const s=services.get(service);must(s,'actual_registered_write_plan_service_required');return s.assertMaterializationStage(token,at,commonDigest);}

export async function openLocalPurchaseWritePlan({ signedConfiguration, trustedRootPublicKeySpkiBase64, expectedImplementationSHA256,
  commonFrameService, referenceSource, authorizationIssuer, allocateId = () => crypto.randomUUID() }) {
  const common = inspectActualLocalAuthorityCurrentFrame(commonFrameService), refs = inspectActualLocalPurchaseReferenceSource(referenceSource),
    issuer = inspectActualLocalPurchaseAuthorizationIssuer(authorizationIssuer), e = freeze(coreCopy(signedConfiguration)), c = e.configuration;
  const covered=Object.hasOwn(c||{},'coverageRealm');
  must(!covered||(closed(c.coverageRealm,['realmId','profileDigest'])&&uuid(c.coverageRealm.realmId)&&c.coverageRealm.profileDigest===hash(LOCAL_PURCHASE_COVERAGE_REALM_PROFILE)),'exact_signed_coverage_realm_required');
  must(closed(e, ['configuration', 'signatureBase64']) && closed(c, ['namespace', 'namespaceId', 'tenantId', 'implementationSHA256', 'profileDigest', 'modelSHA256',
    'semanticNamespaceId', 'employmentNamespaceId', 'referenceNamespaceId', 'issuerNamespaceId', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized',...(covered?['coverageRealm']:[])])
    && c.namespace === NS && uuid(c.namespaceId) && c.tenantId === common.tenantId && c.tenantId === refs.tenantId && c.tenantId === issuer.tenantId
    && common.runtimeTrustRootSHA256 === sha256(trustedRootPublicKeySpkiBase64) && common.runtimeTrustRootSHA256 === refs.runtimeTrustRootSHA256
    && common.runtimeTrustRootSHA256 === issuer.runtimeTrustRootSHA256 && c.semanticNamespaceId === common.semanticNamespaceId
    && c.employmentNamespaceId === common.employmentNamespaceId && c.referenceNamespaceId === refs.namespaceId && c.issuerNamespaceId === issuer.issuerNamespaceId
    && /^[0-9a-f]{64}$/u.exec(expectedImplementationSHA256)?.[0] === expectedImplementationSHA256 && c.implementationSHA256 === expectedImplementationSHA256
    && c.profileDigest === hash(LOCAL_PURCHASE_WRITE_PROFILE) && c.modelSHA256 === LOCAL_PURCHASE_WRITE_CATALOG.modelSHA256
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false, 'explicit_same_root_write_plan_adoption_required');
  const root = await crypto.subtle.importKey('spki', bytes(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', root, bytes(e.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'write_plan_signature_invalid');
  const origin = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId, namespaceId: c.namespaceId.toLowerCase() });
  must(!origins.has(origin), 'write_namespace_already_initialized'); origins.add(origin);
  const used = new Set(), allocate = () => { const id = allocateId(); must(uuid(id) && !used.has(id.toLowerCase()), 'unique_write_plan_identity_required'); used.add(id.toLowerCase()); return id.toLowerCase(); };
  const schemas = Object.fromEntries(['body', 'line'].map(role => { const schema = authorCatalog.entries[role + '.local.schema.json'].schema;
    return [role, freeze({ id: allocate(), schemaCode: authorCatalog.schemaPins[role + 'Code'], schema, digest: hash(schema) })]; }));
  schemas.sourceUsed = freeze({ id: allocate(), schemaCode: LOCAL_PURCHASE_SOURCE_USED_SCHEMA.$id, schema: LOCAL_PURCHASE_SOURCE_USED_SCHEMA, digest: hash(LOCAL_PURCHASE_SOURCE_USED_SCHEMA) });
  const routes = new Map([[c.tenantId, { namespace: 'LOCAL-WRITER-OWNER-ROUTE.1', id: allocate(), tenantId: c.tenantId,
    writerNamespaceId: c.namespaceId, epoch: '1', state: 'active' }]]);
  const rootTenantKey=hash([common.runtimeTrustRootSHA256,c.tenantId.toLowerCase()]),realmOrigin=covered?hash([rootTenantKey,c.coverageRealm.realmId.toLowerCase()]):null;
  must(!covered||!realmOrigins.has(realmOrigin),'coverage_realm_already_installed');
  const directory=covered?freeze({realmId:c.coverageRealm.realmId,writerRegistrationId:allocate(),writerNamespaceId:c.namespaceId,enabledActions:['create','revise'],disabledPaths:[...LOCAL_PURCHASE_COVERAGE_REALM_PROFILE.disabledPaths],profileDigest:hash(LOCAL_PURCHASE_COVERAGE_REALM_PROFILE),implementationSHA256:c.implementationSHA256,closed:true}):null;
  const emptyMaterializationRows=()=>Object.fromEntries(['draft_materialization_claim','draft_conversion','draft_line_mapping','business_subject','purchase_request','purchase_request_line'].map(t=>[t,[]]));
  let committed=Object.freeze({rows:freeze(Object.fromEntries(LOCAL_PURCHASE_WRITE_TABLES.map(t=>[t,[]]))),epoch:0n,attempts:new Map(),coverage:covered?freeze({directory,directoryDigest:hash(directory),genesis:[],log:[],watermark:'0',materializationRows:emptyMaterializationRows()}):null});
  let active=true,dropNextDelivery=false;
  const owners = new WeakMap(), stages = new WeakMap(), committedDraftFrames = new WeakMap(), materializationStages = new WeakMap(), materializationStageCache = new Map(), manager = Object.freeze({});
  const owner = token => { const o = owners.get(token); must(active && o?.active, 'actual_active_write_owner_required'); return o; };
  function qualify(saved) {
    const final = qualifyActualLocalPurchaseReferenceFrame(referenceSource, saved.referenceFrame);
    const ref = assertActualLocalPurchaseReferenceFrameAt(referenceSource, saved.referenceFrame, final.evaluatedAt, saved.commonDigest);
    const auth = assertActualLocalPurchaseAuthorizationAt(authorizationIssuer, saved.authorizationOwner, saved.authorizationOriginal, final.evaluatedAt, saved.commonDigest);
    const o = owner(saved.ownerToken);
    const route = routes.get(c.tenantId);
    must(o.epoch === saved.ownerEpoch && o.actorId === auth.body.actorId && auth.body.logicalRequestDigest === saved.logicalDigest
      && ref.logicalRequestDigest === saved.logicalDigest && committed.epoch === saved.stateEpoch && final.validUntil > final.evaluatedAt,
    'write_plan_owner_source_or_CAS_fence_changed');
    must(route?.state === 'active' && route.id === saved.routeId && route.epoch === saved.routeEpoch, 'actual_LOCAL_owner_route_changed');
    return { evaluatedAt: final.evaluatedAt, validUntil: final.validUntil, ref, auth };
  }
  function prepare(ownerToken, input) {
    input = privatePorts(input, ['commonFrame', 'referenceFrame', 'authorizationOwner', 'authorizationOriginal', 'logicalRequest']);
    const o = owner(ownerToken); must(input && closed(input, ['commonFrame', 'referenceFrame', 'authorizationOwner', 'authorizationOriginal', 'logicalRequest']), 'closed_private_write_inputs_required');
    const logical = freeze(coreCopy(input.logicalRequest)), original = freeze(coreCopy(input.authorizationOriginal));
    const commonRead = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, input.commonFrame), observed = commonRead.observation;
    must(o.actorId === observed.actorContext.actorId && equal(logical.identity, observed.parameters.entry)
      && inspectPurchaseRoleSchema('urn:mrpmes:local-candidate:purchase-author-command:2:' + logical.action + '.logical', logical).status === 'shape_valid', 'exact_current_write_actor_and_L_required');
    must(o.canWrite, 'current_write_owner_cannot_write');
    const currentRoute = routes.get(c.tenantId); must(currentRoute?.state === 'active', 'actual_LOCAL_owner_route_required');
    const saved = { ownerToken, ownerEpoch: o.epoch, stateEpoch: committed.epoch, routeId: currentRoute.id, routeEpoch: currentRoute.epoch, commonFrame: input.commonFrame, referenceFrame: input.referenceFrame, authorizationOwner: input.authorizationOwner,
      authorizationOriginal: original, commonDigest: commonRead.observationDigest, logicalDigest: hash(logical) };
    const first = qualify(saved), at = first.evaluatedAt, context = observed.actorContext;
    const physicalL = encodePurchasePhysical(logical); must(physicalL.jsonbRepresentable, 'original_L_not_representable_in_161_JSONB');
    const registration = observed.sets.policies.filter(r => r.sourceName === 'role_registry').map(r => JSON.parse(r.rowBytes));
    must(registration.length === 1 && registration[0].schemas.length === 14 && registration[0].commands.length === 2, 'actual_exact_R14_registry_required');
    const command = registration[0].commands.find(x => x.action === logical.action); must(command && equal(command.identity, logical.identity), 'actual_registered_command_required');
    const publisherManifest = freeze({ namespace: 'LOCAL-PURCHASE-WRITER-PUBLISHER.1', writerNamespaceId: c.namespaceId,
      adoption: e, roleRegistry: registration[0], contentSchemas: schemas, referenceSourceNamespaceId: refs.namespaceId,
      modelSHA256: c.modelSHA256, canonicalBinding: LOCAL_PURCHASE_WRITE_CATALOG.canonicalAdoption.bindingName,
      routingObservation: coreCopy(currentRoute),
      nativeParentQualification: false });
    const analyzed = inspectPurchaseBusiness(logical.action, logical.originalBusiness);
    must(analyzed.originalBusinessShapePassed && analyzed.candidateDraftProjection && analyzed.candidateDraftProjection.representationIssues.length === 0, 'exact_representable_purchase_B_required');
    const T = analyzed.candidateDraftProjection.T;
    const matching = committed.rows.domain_draft.filter(d => same(d.tenant_id, c.tenantId) && d.create_key === logical.idempotencyKey);
    let oldHead = null, oldRevision = null, draftId, version, revisionNo;
    if (logical.action === 'create') { must(matching.length === 0, 'actual_owned_creation_key_already_exists'); draftId = allocate(); version = '1'; revisionNo = 1; }
    else {
      const wanted = logical.originalBusiness.payload;
      oldHead = committed.rows.domain_draft.find(d => same(d.id, wanted.draft.id));
      oldRevision = committed.rows.domain_draft_revision.find(r => same(r.id, oldHead?.current_revision_id));
      must(oldHead && oldRevision && same(oldHead.tenant_id, c.tenantId) && same(oldRevision.draft_id, oldHead.id)
        && oldHead.state === 'draft' && oldHead.converted_receipt_id === null && oldHead.version === wanted.draft.expectedVersion
        && oldRevision.content_digest === wanted.contentDigest, 'actual_owned_editable_draft_CAS_required');
      draftId = oldHead.id; version = String(BigInt(oldHead.version) + 1n); revisionNo = oldRevision.revision_no + 1;
    }
    const revisionId = allocate(), receiptId = allocate(), snapshotId = allocate(), executionId = allocate(), eventId = allocate(), outboxId = allocate();
    const documentIds = { business: { documentId: allocate(), revisionId: allocate(), typedId: allocate() }, source: { documentId: allocate(), revisionId: allocate(), typedId: allocate() } };
    const lineIds = T.lines.map(() => allocate()), referenceIds = first.ref.references.map(() => allocate());
    const logicalReferences = first.ref.references.map(({ path, lineKey, role, targetKind, referenceMode, objectId, expectedVersion }) => ({ path, lineKey, role, targetKind, referenceMode, objectId, expectedVersion }));
    const lineProjections = T.lines.map(linePayload => ({ lineSchema: { code: authorCatalog.schemaPins.lineCode, digest: authorCatalog.schemaPins.lineDigest },
      clientLineKey: linePayload.clientLineKey, lineKind: 'flat', linePayload }));
    const content = { schemaPins: authorCatalog.schemaPins, tenantId: c.tenantId, legalEntityId: context.legalEntityId,
      businessDate: logical.originalBusiness.businessDate, T, lines: lineProjections, references: logicalReferences };
    const contentDigest = purchaseAuthorDigest('content', content);
    const scope = { tenantId: c.tenantId, legalEntityId: context.legalEntityId, site: T.site, purposeCode: 'purchase.draft.author',
      fieldPurposeContextDigest: first.auth.body.fieldPolicyDigest, authorizationContextDigest: original.contentDigest };
    const scopeDigest = purchaseAuthorDigest('scope', scope), writes = [];
    function write(table, row, before = null) { assertPurchaseWriteRow(table, row); writes.push(freeze({ table, operation: before === null ? 'insert' : 'update', before, after: row })); }
    const actor = context.actorId, base = { tenant_id: c.tenantId, created_at: at }, audit = { ...base, created_by: actor };
    const head = oldHead ? { ...oldHead, current_revision_id: revisionId, version } : { id: draftId, ...audit, draft_kind: 'purchase.request',
      create_key: logical.idempotencyKey, creator_id: actor, current_revision_id: revisionId, version, state: 'draft', converted_receipt_id: null };
    write('domain_draft', head, oldHead);
    write('domain_draft_revision', { id: revisionId, ...audit, draft_id: draftId, revision_no: revisionNo, command_revision_id: command.commandRevisionId,
      schema_revision_id: schemas.body.id, previous_revision_id: oldRevision?.id || null, payload: T, content_digest: contentDigest,
      legal_entity_id: context.legalEntityId, business_date: logical.originalBusiness.businessDate });
    T.lines.forEach((line, i) => write('domain_draft_line', { id: lineIds[i], ...audit, draft_revision_id: revisionId, client_line_key: line.clientLineKey,
      line_no: i + 1, schema_revision_id: schemas.line.id, line_payload: line, line_digest: purchaseAuthorDigest('line', lineProjections[i]), line_kind: 'flat', parent_line_id: null, parent_line_kind: null }));
    const needed = new Set(first.ref.references.map(r => r.subjectId.toLowerCase()));
    for (const subject of first.ref.subjects.filter(s => needed.has(s.id.toLowerCase()))) {
      const row = { id: subject.id, ...base, row_version: '1', subject_kind: subject.targetKind, object_id: subject.targetId };
      const existing = committed.rows.business_subject.find(s => same(s.id, subject.id));
      if (existing) must(existing.subject_kind === row.subject_kind && same(existing.object_id, row.object_id) && same(existing.tenant_id, row.tenant_id), 'actual_subject_identity_conflict');
      else write('business_subject', row);
    }
    for (const reference of first.ref.references) if (!committed.rows.draft_reference_kind_mode.some(r => r.subject_kind === reference.targetKind && r.reference_mode === reference.referenceMode)
      && !writes.some(w => w.table === 'draft_reference_kind_mode' && w.after.subject_kind === reference.targetKind && w.after.reference_mode === reference.referenceMode))
      write('draft_reference_kind_mode', { id: allocate(), ...audit, subject_kind: reference.targetKind, reference_mode: reference.referenceMode,
        version_column: reference.referenceMode === 'cas' ? 'row_version' : null, publisher_manifest_digest: hash(publisherManifest) });
    first.ref.references.forEach((r, i) => write('domain_draft_reference', { id: referenceIds[i], ...audit, draft_revision_id: revisionId,
      draft_line_id: r.lineKey === null ? null : lineIds[T.lines.findIndex(l => l.clientLineKey === r.lineKey)], reference_path: r.path,
      reference_kind: r.role, subject_id: r.subjectId, expected_version: r.expectedVersion, purpose: 'purchase.draft.author', target_kind: r.targetKind,
      reference_mode: r.referenceMode, content_schema_revision_id: null, content_digest: null }));
    let draftSubject = committed.rows.business_subject.find(s => s.subject_kind === 'domain_draft' && same(s.object_id, draftId));
    if (!draftSubject) { draftSubject = { id: allocate(), ...base, row_version: '1', subject_kind: 'domain_draft', object_id: draftId }; write('business_subject', draftSubject); }
    write('business_state_event', { id: eventId, ...base, subject_id: draftSubject.id, sequence_no: version });
    write('business_state_event_data', { id: eventId, ...base, row_version: '1', subject_id: draftSubject.id, sequence_no: version,
      from_state: oldHead?.state || null, to_state: 'draft', actor_id: actor, occurred_at: at, reason: logical.originalBusiness.reason, receipt_id: receiptId });
    const committedBusinessObjects = writes.filter(w => ['domain_draft', 'domain_draft_revision', 'domain_draft_line', 'domain_draft_reference'].includes(w.table))
      .map(w => ({ objectType: w.table, objectKey: { tenant_id: c.tenantId, id: w.after.id }, versionKind: w.table === 'domain_draft' ? 'physical_column' : 'no_independent_version',
        ...(w.table === 'domain_draft' ? { version, versionColumn: 'version' } : {}) }));
    const result = { draftId, draftVersion: version, currentRevisionId: revisionId, contentDigest, formalObjectsCreated: false,
      committedBusinessObjects, authorRevision: logical.authorRevision, action: logical.action, bodySchemaRevisionId: schemas.body.id,
      lineSchemaRevisionId: schemas.line.id, scopeDigest };
    const response = { schemaVersion: 'purchase-author.response.local.2', authorRevision: logical.authorRevision, action: logical.action, status: 'completed',
      receipt: { receiptId, commandCode: logical.identity.command, idempotencyKey: logical.idempotencyKey, completedAt: at, replayed: false }, snapshotId, result };
    must(inspectPurchaseRoleSchema(command.roles.response.schemaCode, response).status === 'shape_valid', 'exact_registered_original_R_required');
    const physicalR = encodePurchasePhysical(response); must(physicalR.jsonbRepresentable, 'original_R_not_representable_in_JSONB');
    write('command_receipt', { id: receiptId, ...base, row_version: '1', command_code: logical.identity.command, idempotency_key: logical.idempotencyKey,
      payload_digest: physicalL.sha256, actor_id: actor, outcome: 'posted', completed_at: at });
    write('command_receipt_snapshot', { id: snapshotId, ...audit, receipt_id: receiptId, command_revision_id: command.commandRevisionId,
      command_code: logical.identity.command, idempotency_key: logical.idempotencyKey, payload_digest: physicalL.sha256, actor_id: actor,
      receipt_outcome: 'posted', completed_at: at, request_schema_id: command.roles.logical.schemaRevisionId, response_schema_id: command.roles.response.schemaRevisionId,
      canonicalization_code: 'mes.command-envelope.1', request_json: logical, response_json: response, response_digest: physicalR.sha256 });
    const candidate = coreCopy(committed.rows);
    for (const w of writes) {
      if (w.operation === 'insert') candidate[w.table].push(w.after);
      else { const i = candidate[w.table].findIndex(r => same(r.id, w.before.id)); must(i >= 0 && equal(candidate[w.table][i], w.before), 'actual_before_row_changed'); candidate[w.table][i] = w.after; }
    }
    const auditResult = auditPurchaseWriteState(candidate);
    const final = qualify(saved); must(final.evaluatedAt === at, 'prepared_operation_time_changed_reprepare_without_effect');
    const observation = freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId, actorId: actor, logicalRequest: logical,
      logicalRequestDigest: saved.logicalDigest, physicalPayloadDigest: physicalL.sha256, commonObservationDigest: saved.commonDigest,
      referenceObservationDigest: hash(first.ref), authorizationOriginal: original, stateEpoch: String(committed.epoch), preparedAt: at, validUntil: final.validUntil,
      commonObservation: observed, referenceObservation: first.ref, authorizationBody: first.auth.body, currentOwnedState: committed.rows,
      oldObservation: oldHead ? { draftId, expectedVersion: oldHead.version, currentRevisionId: oldRevision.id, fixedContentDigest: oldRevision.content_digest } : null,
      writes, response, contentPreimage: content, scopePreimage: scope, registration: registration[0], contentSchemas: schemas, publisherManifest,
      assembly: { receiptId, snapshotId, executionId, eventId, outboxId, documentIds, command, canonicalBinding: LOCAL_PURCHASE_WRITE_CATALOG.canonicalAdoption.bindingName,
        ownerRoute: coreCopy(currentRoute), lateTables: LOCAL_PURCHASE_WRITE_PROFILE.lateAssemblyTables }, audit: auditResult,
      businessCommitted: false, lateAssemblyCompleted: false, nativeParentQualification: false,
      localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false });
    const token = Object.freeze({}); stages.set(token, { ...saved, observation, candidate: freeze(candidate), consumed: false });
    return freeze({ token, observation });
  }
  const attemptKey = (command, key) => coreCanonical([command, key]);
  function readAttempt(ownerToken, attempt, proof, replayed, includeCurrentRead = false) {
    proof = privatePorts(proof, ['commonFrameService', 'commonFrame', 'authorizationIssuer', 'authorizationOwner', 'authorizationOriginal']);
    const o = owner(ownerToken); must(o.canRead && attempt && attempt.ownerToken === ownerToken && attempt.ownerEpoch === o.epoch, 'same_original_owner_current_read_required');
    must(closed(proof, ['commonFrameService', 'commonFrame', 'authorizationIssuer', 'authorizationOwner', 'authorizationOriginal']), 'actual_current_read_proof_required');
    const cd = inspectActualLocalAuthorityCurrentFrame(proof.commonFrameService), ad = inspectActualLocalPurchaseAuthorizationIssuer(proof.authorizationIssuer);
    must(cd.tenantId === c.tenantId && ad.tenantId === c.tenantId && cd.runtimeTrustRootSHA256 === common.runtimeTrustRootSHA256
      && ad.runtimeTrustRootSHA256 === common.runtimeTrustRootSHA256, 'same_root_current_read_sources_required');
    const current = qualifyActualLocalAuthorityCurrentFrame(proof.commonFrameService, proof.commonFrame);
    const auth = assertActualLocalPurchaseAuthorizationAt(proof.authorizationIssuer, proof.authorizationOwner, proof.authorizationOriginal, current.evaluatedAt, current.observationDigest);
    must(active && o.active && o.canRead && o.epoch === attempt.ownerEpoch && same(auth.body.actorId, o.actorId)
      && auth.body.logicalRequestDigest === hash(attempt.logical) && same(current.observation.actorContext.siteId, attempt.siteId)
      && same(current.observation.actorContext.legalEntityId, attempt.legalEntityId), 'current_read_cannot_borrow_historical_authority');
    const response = coreCopy(attempt.response); if (replayed) response.receipt.replayed = true;
    return freeze({ status: 'available', delivery: replayed ? 'replayed' : 'original', response, originalResponseBytes: attempt.responseBytes,
      originalResponseDigest: attempt.responseDigest, createsSecondBusinessEffect: false,
      ...(includeCurrentRead ? { currentRead: { evaluatedAt: current.evaluatedAt, validUntil: current.validUntil,
        commonObservationDigest: current.observationDigest, actorContext: current.observation.actorContext } } : {}) });
  }
  function currentDraftScope(head, revision, context) {
    must(head && revision && same(head.tenant_id, c.tenantId) && same(revision.tenant_id, c.tenantId)
      && same(revision.draft_id, head.id) && same(head.current_revision_id, revision.id)
      && same(revision.legal_entity_id, context.legalEntityId) && same(revision.payload.site.id, context.siteId),
    'current_committed_draft_outside_read_scope');
  }
  function captureCommittedDraft(input) {
    input = privatePorts(input, ['ownerToken', 'commandCode', 'idempotencyKey', 'proof']);
    const pp = privatePorts(input.proof, ['commonFrameService', 'commonFrame', 'authorizationIssuer', 'authorizationOwner', 'authorizationOriginal']);
    const proof = Object.freeze({ ...pp, authorizationOriginal: freeze(coreCopy(pp.authorizationOriginal)) });
    const attempt = committed.attempts.get(attemptKey(input.commandCode, input.idempotencyKey));
    const first = readAttempt(input.ownerToken, attempt, proof, false, true), savedEpoch = committed.epoch;
    const head = committed.rows.domain_draft.find(r => same(r.id, first.response.result.draftId));
    const revision = committed.rows.domain_draft_revision.find(r => same(r.id, head?.current_revision_id));
    currentDraftScope(head, revision, first.currentRead.actorContext);
    const lines = committed.rows.domain_draft_line.filter(r => same(r.draft_revision_id, revision.id));
    const references = committed.rows.domain_draft_reference.filter(r => same(r.draft_revision_id, revision.id));
    const subjectIds = new Set(references.map(r => r.subject_id.toLowerCase()));
    const subjects = committed.rows.business_subject.filter(r => subjectIds.has(r.id.toLowerCase()));
    const modes = committed.rows.draft_reference_kind_mode.filter(r => references.some(ref => ref.target_kind === r.subject_kind && ref.reference_mode === r.reference_mode));
    const currentAttempts = [...committed.attempts.values()].filter(a => same(a.response.result.currentRevisionId, revision.id));
    must(currentAttempts.length === 1 && same(currentAttempts[0].response.result.draftId, head.id)
      && currentAttempts[0].response.result.draftVersion === head.version
      && currentAttempts[0].response.result.contentDigest === revision.content_digest, 'actual_committed_revision_origin_required');
    // Only private immutable committed rows are selected. The historical receipt
    // authorizes the current owner read; it is never used as today's head.
    const selected = freeze(coreCopy({ head, revision, lines, references, subjects, referenceModes: modes,
      currentRevisionLogicalRequest: currentAttempts[0].logical, contentSchemas: schemas,
      ownerRoute: routes.get(c.tenantId), ownedTableUniverse: [...LOCAL_PURCHASE_WRITE_TABLES] }));
    const coverage=coverageForDraft(head.id);
    const final = readAttempt(input.ownerToken, attempt, proof, false, true);
    must(committed.epoch === savedEpoch && equal(routes.get(c.tenantId), selected.ownerRoute), 'committed_draft_changed_during_capture');
    currentDraftScope(head, revision, final.currentRead.actorContext);
    const observation = freeze({ namespace: 'LOCAL-PURCHASE-COMMITTED-DRAFT-FRAME.1', writerNamespaceId: c.namespaceId,
      tenantId: c.tenantId, actorId: final.currentRead.actorContext.actorId, stateEpoch: String(savedEpoch),
      capturedAt: final.currentRead.evaluatedAt, validUntil: final.currentRead.validUntil,
      commonObservationDigest: final.currentRead.commonObservationDigest,
      origin: { commandCode: input.commandCode, idempotencyKey: input.idempotencyKey,
        originalResponseBytes: final.originalResponseBytes, originalResponseDigest: final.originalResponseDigest }, selected,...(coverage?{materializationCoverage:coverage}:{}),
      ordering: 'actual_owned_storage_insertion_order', nativeParentQualification: false, localSimulationOnly: true,
      checkerReportAuthorized: false, approvalAuthorized: false });
    const frame = Object.freeze({});
    committedDraftFrames.set(frame, { ownerToken: input.ownerToken, ownerEpoch: owner(input.ownerToken).epoch, attempt, proof,
      stateEpoch: savedEpoch, headId: head.id, revisionId: revision.id, version: head.version, observation });
    return freeze({ frame, observation, observationDigest: hash(observation) });
  }
  function assertCommittedDraft(frame, evaluatedAt, commonDigest) {
    const saved = committedDraftFrames.get(frame); must(saved, 'actual_opaque_committed_draft_frame_required');
    const o = owner(saved.ownerToken), p = saved.observation;
    must(o.canRead && o.epoch === saved.ownerEpoch && committed.epoch === saved.stateEpoch && equal(routes.get(c.tenantId), p.selected.ownerRoute)
      && commonDigest === p.commonObservationDigest && typeof evaluatedAt === 'string'
      && p.capturedAt <= evaluatedAt && evaluatedAt < p.validUntil, 'committed_draft_owner_epoch_or_window_changed');
    const auth = assertActualLocalPurchaseAuthorizationAt(saved.proof.authorizationIssuer, saved.proof.authorizationOwner,
      saved.proof.authorizationOriginal, evaluatedAt, commonDigest);
    must(same(auth.body.actorId, o.actorId) && auth.body.logicalRequestDigest === hash(saved.attempt.logical), 'committed_draft_read_authority_changed');
    const head = committed.rows.domain_draft.find(r => same(r.id, saved.headId));
    must(head && same(head.current_revision_id, saved.revisionId) && head.version === saved.version, 'committed_draft_head_changed');
    return p;
  }
  function qualifyCommittedDraft(frame) {
    const saved = committedDraftFrames.get(frame); must(saved, 'actual_opaque_committed_draft_frame_required');
    const final = readAttempt(saved.ownerToken, saved.attempt, saved.proof, false, true);
    const observation = assertCommittedDraft(frame, final.currentRead.evaluatedAt, final.currentRead.commonObservationDigest);
    return freeze({ observation, observationDigest: hash(observation), evaluatedAt: final.currentRead.evaluatedAt, validUntil: observation.validUntil });
  }
  function assertMaterializationStage(token,at,commonDigest){
    const saved=materializationStages.get(token);must(saved,'actual_owned_materialization_stage_required');
    const current=assertCommittedDraft(saved.frame,at,commonDigest),o=owner(saved.ownerToken);
    must(o.canRead&&o.canWrite&&current.selected.ownerRoute.state==='active'&&o.materializationEpoch===saved.ownerWriteEpoch&&committed.epoch===saved.stateEpoch&&same(o.actorId,saved.observation.plan.binding.actorId)
      &&same(current.selected.head.id,saved.observation.plan.draftId)&&same(current.selected.revision.id,saved.observation.plan.draftRevisionId), 'materialization_stage_owner_state_or_scope_changed');
    return saved.observation;
  }
  function qualifyMaterializationStage(token){const saved=materializationStages.get(token);must(saved,'actual_owned_materialization_stage_required');const last=qualifyCommittedDraft(saved.frame),observation=assertMaterializationStage(token,last.evaluatedAt,last.observation.commonObservationDigest);
    return freeze({observation,observationDigest:hash(observation),evaluatedAt:last.evaluatedAt,validUntil:last.validUntil});}
  function stageFirstUnapprovedMaterialization(input){
    input=privatePorts(input,['committedDraftFrame','context']);const context=freeze(coreCopy(input.context));
    must(closed(context,['eventDate','legalEntityId','calendarOriginal','targetCommandRevisionId','logicalRequestDigest','nativeRequestDigest','actorId','purposeCode','fieldPolicyDigest','scopeBindingDigests']), 'exact_candidate_materialization_context_required');
    const frame=input.committedDraftFrame,saved=committedDraftFrames.get(frame);must(saved&&covered,'actual_covered_owned_draft_frame_required');
    const first=qualifyCommittedDraft(frame),resource=first.observation,o=owner(saved.ownerToken),savedEpoch=committed.epoch,ownerWriteEpoch=o.materializationEpoch;
    must(o.canRead&&o.canWrite&&resource.selected.ownerRoute.state==='active'&&same(o.actorId,context.actorId)&&same(resource.selected.revision.legal_entity_id,context.legalEntityId)
      &&context.purposeCode==='purchase.draft.governance.LOCAL.1'&&uuid(context.targetCommandRevisionId)&&['logicalRequestDigest','nativeRequestDigest','fieldPolicyDigest'].every(k=>/^[0-9a-f]{64}$/u.test(context[k]))
      &&Array.isArray(context.scopeBindingDigests)&&context.scopeBindingDigests.length===3&&context.scopeBindingDigests.every(x=>/^[0-9a-f]{64}$/u.test(x))
      &&closed(context.calendarOriginal,['id','contentSchemaRevisionId','contentDigest'])&&uuid(context.calendarOriginal.id)&&uuid(context.calendarOriginal.contentSchemaRevisionId)&&/^[0-9a-f]{64}$/u.test(context.calendarOriginal.contentDigest),'current_owned_candidate_materialization_scope_required');
    const cacheKey=hash({ownerId:o.id,ownerWriteEpoch:String(ownerWriteEpoch),stateEpoch:String(savedEpoch),context,frameDigest:first.observationDigest});
    const cached=materializationStageCache.get(cacheKey);if(cached){qualifyMaterializationStage(cached);return freeze({token:cached,observation:materializationStages.get(cached).observation});}
    const projected=prepareFirstUnapprovedEffectPlanContent(resource,context),requestId=allocate(),base={tenant_id:c.tenantId,created_at:first.evaluatedAt,updated_at:first.evaluatedAt,row_version:'1'},requestNo='LOCAL-PR-'+requestId;
    const header={id:requestId,...base,...projected.headerFields,request_no:requestNo,requested_by:o.actorId};
    const lines=projected.plannedLines.map(line=>({id:allocate(),...base,request_id:requestId,line_no:line.lineNo,...line.fields}));
    const subjects=[{id:allocate(),tenant_id:c.tenantId,created_at:first.evaluatedAt,row_version:'1',subject_kind:'purchase_request',object_id:requestId},...lines.map(line=>({id:allocate(),tenant_id:c.tenantId,created_at:first.evaluatedAt,row_version:'1',subject_kind:'purchase_request_line',object_id:line.id}))];
    const physicalRows={purchase_request:[header],purchase_request_line:lines,business_subject:subjects};
    for(const [table,rows] of Object.entries(physicalRows))for(const row of rows){const decoded=decodeCorePurchaseSourceRow({table,modelPointer:materializationCatalog.tables[table].pointer,canonicalRowBytes:coreCanonical(row),rowDigest:corePurchaseSourceRowDigest(table,row)});must(decoded.decoded,'owned_candidate_physical_row_shape_required:'+table+':'+decoded.issues.map(x=>x.code).join(','));}
    const {planDigest:projectionContentDigest,...projectedContent}=projected;
    const plan=freeze({...projectedContent,projectionContentDigest,physicalRows,lineMappings:projected.plannedLines.map((line,i)=>({draftLineId:line.sourceDraftLineId,draftRevisionId:projected.draftRevisionId,formalLineId:lines[i].id,formalLineSubjectId:subjects[i+1].id,formalVersion:'1'})),
      writerPrepared:{writerNamespaceId:c.namespaceId,coverageRealmId:c.coverageRealm.realmId,writerImplementationSHA256:c.implementationSHA256,writerStateEpoch:String(savedEpoch),ownerWriteEpoch:String(ownerWriteEpoch),physicalRowsDigest:hash(physicalRows)},
      lateAssembly:{status:'not_prepared',requiredActualParents:['draft_validation_report','draft_dependency_snapshot','approval_instance','approval_step','approval_command_binding'],deferredTables:['draft_materialization_claim','draft_conversion','draft_line_mapping','domain_draft','business_state_event','business_state_event_data','command_receipt','command_receipt_snapshot','command_execution_binding','document','document_revision','command_result_document','command_result_document_data','outbox_event'],commitAvailable:false}});
    const observation=freeze({namespace:'LOCAL-PURCHASE-OWNED-MATERIALIZATION-STAGE.1',stageId:allocate(),writerNamespaceId:c.namespaceId,tenantId:c.tenantId,requestBasis:'candidate_draft_governance_not_actual_submit_B',commonObservationDigest:resource.commonObservationDigest,preparedAt:first.evaluatedAt,validUntil:first.validUntil,plan,planDigest:hash(plan),nativeRowsAlreadyExist:false,executionAvailable:false,localSimulationOnly:true});
    const last=qualifyCommittedDraft(frame),now=owner(saved.ownerToken);must(last.observationDigest===first.observationDigest&&committed.epoch===savedEpoch&&now.canRead&&now.canWrite&&now.materializationEpoch===ownerWriteEpoch,'materialization_candidate_changed_during_prepare');
    const token=Object.freeze({});materializationStages.set(token,{frame,ownerToken:saved.ownerToken,ownerWriteEpoch,stateEpoch:savedEpoch,observation});materializationStageCache.set(cacheKey,token);return freeze({token,observation});
  }
  function freshBirth(p){if(p.logicalRequest.action!=='create')return;for(const w of runtimeWriters.values())if(w.rootTenantKey===rootTenantKey)must(!w.read().rows.domain_draft.some(x=>same(x.id,p.response.result.draftId)),'draft_identity_already_born_in_root_tenant');}
  function advanceCoverage(p,nextRows){
    if(!committed.coverage)return null;const old=committed.coverage,action=p.logicalRequest.action,draftId=p.response.result.draftId,revisionId=p.response.result.currentRevisionId;
    must(old.directory.closed&&old.directory.enabledActions.includes(action),'coverage_writer_path_not_enabled');
    const matching=old.genesis.filter(x=>same(x.draftId,draftId));
    must(action==='create'?matching.length===0:matching.length===1,'actual_draft_genesis_required_for_covered_commit');
    const sequence=String(committed.epoch+1n),head=nextRows.domain_draft.find(x=>same(x.id,draftId));
    must(head&&same(head.current_revision_id,revisionId)&&head.version===p.response.result.draftVersion,'covered_commit_actual_head_required');
    const entry=freeze({sequence,previousDigest:old.log.length?hash(old.log.at(-1)):null,action,draftId,revisionId,receiptId:p.assembly.receiptId,draftVersion:head.version,logicalRequestDigest:hash(p.logicalRequest),candidateStateDigest:hash(nextRows),directoryDigest:old.directoryDigest});
    const genesis=action==='create'?[...old.genesis,freeze({draftId,firstRevisionId:revisionId,firstReceiptId:p.assembly.receiptId,firstSequence:sequence,firstDraftVersion:head.version,createdAt:p.preparedAt,directoryDigest:old.directoryDigest})]:old.genesis;
    return freeze({...old,genesis,log:[...old.log,entry],watermark:sequence});
  }
  function coverageForDraft(draftId){
    const x=committed.coverage;if(!x)return null;const genesis=x.genesis.filter(g=>same(g.draftId,draftId)),logs=x.log.filter(e=>same(e.draftId,draftId));
    must(genesis.length===1&&logs.length>0&&logs[0].action==='create'&&logs[0].sequence===genesis[0].firstSequence&&logs.every(e=>e.directoryDigest===x.directoryDigest),'actual_realm_genesis_history_required');
    return freeze({namespace:LOCAL_PURCHASE_COVERAGE_REALM_PROFILE.namespace,realmId:x.directory.realmId,writerNamespaceId:c.namespaceId,tenantId:c.tenantId,draftId,directory:x.directory,directoryDigest:x.directoryDigest,genesis:genesis[0],logs,watermark:x.watermark,writerStateEpoch:String(committed.epoch),logRowCount:logs.length,logSetDigest:hash(logs),terminal:true,inceptionHistoryComplete:true,enabledWriterClosureComplete:true,materializationRows:{...x.materializationRows,business_subject:committed.rows.business_subject},scope:LOCAL_PURCHASE_COVERAGE_REALM_PROFILE.scope,nativeBindingSatisfied:false});
  }
  function commit(ownerToken, token, producer, evidence) {
    const s = stages.get(token), o = owner(ownerToken); must(s && s.ownerToken === ownerToken, 'actual_owned_prepared_plan_required');
    const p = s.observation, k = attemptKey(p.logicalRequest.identity.command, p.logicalRequest.idempotencyKey), previous = committed.attempts.get(k);
    const proof = { commonFrameService, commonFrame: s.commonFrame, authorizationIssuer, authorizationOwner: s.authorizationOwner, authorizationOriginal: s.authorizationOriginal };
    if (previous) { must(equal(previous.logical, p.logicalRequest), 'original_key_payload_conflict'); return readAttempt(ownerToken, previous, proof, true); }
    must(o.canWrite && !s.consumed, 'current_write_owner_or_plan_unavailable');
    const pd = inspectActualLocalPurchaseFourEvidence(producer); must(pd.writerNamespaceId === c.namespaceId && pd.tenantId === c.tenantId
      && pd.runtimeTrustRootSHA256 === common.runtimeTrustRootSHA256, 'same_root_actual_four_producer_required');
    const fixedEvidence = freeze(coreCopy(evidence)), before = qualify(s);
    assertActualLocalPurchaseFourEvidenceAt(producer, token, fixedEvidence, before.evaluatedAt);
    const at = p.preparedAt, a = p.assembly, actor = p.actorId, base = { tenant_id: c.tenantId, created_at: at }, audit = { ...base, created_by: actor };
    const execution = { schemaVersion: 'purchase-author.execution.local.2', tenantId: c.tenantId, actorId: actor,
      commandRevisionId: a.command.commandRevisionId, logicalRequest: p.logicalRequest, capturedAt: p.commonObservation.capturedAt, recheckedAt: at,
      evidence: fixedEvidence, oldObservation: p.oldObservation, logicalDigestL: p.physicalPayloadDigest, contentDigest: p.response.result.contentDigest, scopeDigest: p.response.result.scopeDigest };
    const transport = { schemaVersion: 'purchase-author.transport.local.2', commandRevisionId: a.command.commandRevisionId, logicalRequest: p.logicalRequest };
    must(inspectPurchaseRoleSchema(a.command.roles.execution.schemaCode, execution).status === 'shape_valid'
      && inspectPurchaseRoleSchema(a.command.roles.transport.schemaCode, transport).status === 'shape_valid', 'actual_execution_and_transport_schema_required');
    const E = encodePurchasePhysical(execution), T = encodePurchasePhysical(transport);
    must(E.jsonbRepresentable && T.jsonbRepresentable, 'execution_and_transport_JSONB_required');
    const sourceUsed = { namespace: 'LOCAL-PURCHASE-SOURCE-USED.1', tenantId: c.tenantId, actorId: actor, commandRevisionId: a.command.commandRevisionId,
      logicalRequestDigest: p.physicalPayloadDigest, transportDigest: T.sha256, executionDigest: E.sha256, commonObservationDigest: p.commonObservationDigest,
      referenceObservationDigest: p.referenceObservationDigest, writePlanDigest: hash(p), scopeDigest: p.response.result.scopeDigest,
      routingObservation: a.ownerRoute, evidence: fixedEvidence, localSimulationOnly: true, nativeBindingSatisfied: false };
    const next = coreCopy(s.candidate), late = [];
    function add(table, row) { assertPurchaseWriteRow(table, row); next[table].push(row); late.push({ table, after: row }); }
    add('command_execution_binding', { id: a.executionId, ...audit, receipt_id: a.receiptId, command_revision_id: a.command.commandRevisionId, actor_id: actor,
      payload_digest: p.physicalPayloadDigest, transport_schema_id: a.command.roles.transport.schemaRevisionId, execution_schema_id: a.command.roles.execution.schemaRevisionId,
      transport_json: transport, transport_digest: T.sha256, execution_json: execution, execution_digest: E.sha256,
      canonicalization_code: 'mes.execution-context.1', scope_digest: p.response.result.scopeDigest, route_epoch: a.ownerRoute.epoch });
    function document(reserved, payload, schemaId, role) {
      const encoded = encodePurchasePhysical(payload), raw = new TextEncoder().encode(encoded.bytes);
      add('document', { id: reserved.documentId, ...base, updated_at: at, row_version: '1', code: 'LOCAL-PURCHASE-' + reserved.documentId,
        title: 'LOCAL采购 ' + role, document_kind: 'other', department_id: p.commonObservation.actorContext.departmentId, visibility: 'restricted', status: 'published' });
      add('document_revision', { id: reserved.revisionId, ...base, updated_at: at, row_version: '1', document_id: reserved.documentId,
        revision_no: 1, object_key: 'local/private/' + c.namespaceId + '/' + reserved.typedId, sha256: encoded.sha256, mime_type: 'application/json', byte_size: encoded.byteSize, status: 'published' });
      add('command_result_document', { id: reserved.typedId, tenant_id: c.tenantId, document_revision_id: reserved.revisionId, created_at: at, created_by: actor,
        receipt_id: a.receiptId, command_revision_id: a.command.commandRevisionId, schema_revision_id: schemaId, content_digest: encoded.sha256, byte_size: encoded.byteSize,
        canonicalization_code: 'mes.execution-context.1', role_code: role });
      add('command_result_document_data', { id: reserved.typedId, ...base, content_digest: encoded.sha256, byte_size: encoded.byteSize,
        body_bytes: '\\x' + Array.from(raw, b => b.toString(16).padStart(2, '0')).join('') });
      return { id: reserved.revisionId, contentSchemaRevisionId: schemaId, contentDigest: encoded.sha256 };
    }
    const resultSchema = p.registration.schemas.find(r => r.schemaCode === 'urn:mrpmes:local-candidate:purchase-author-command:2:' + p.logicalRequest.action + '.business-result');
    must(resultSchema, 'actual_business_result_schema_registration_required');
    const businessDocument = document(a.documentIds.business, p.response.result, resultSchema.schemaRevisionId, 'draft_effect');
    const sourceDocument = document(a.documentIds.source, sourceUsed, schemas.sourceUsed.id, 'source_used');
    const event = { schemaVersion: 'purchase-author.event.local.2', authorRevision: p.logicalRequest.authorRevision, action: p.logicalRequest.action,
      eventId: a.outboxId, tenantId: c.tenantId, receiptId: a.receiptId, businessResultDocument: businessDocument, sourceUsedDocument: sourceDocument, createsSecondBusinessEffect: false };
    must(inspectPurchaseRoleSchema(a.command.roles.event.schemaCode, event).status === 'shape_valid', 'actual_registered_event_required');
    add('outbox_event', { id: a.outboxId, ...base, updated_at: at, row_version: '1', event_key: a.outboxId, aggregate_type: 'domain_draft',
      aggregate_id: p.response.result.draftId, aggregate_version: p.response.result.draftVersion, event_type: p.logicalRequest.identity.command,
      payload: event, occurred_at: at, status: 'pending', published_at: null });
    const fullAudit = auditPurchaseWriteState(next), immutableNext = freeze(next), responseBytes = encodePurchasePhysical(p.response);
    const record = freeze({ ownerToken, ownerEpoch: o.epoch, logical: p.logicalRequest, response: p.response, responseBytes: responseBytes.bytes,
      responseDigest: responseBytes.sha256, siteId: p.scopePreimage.site.id, legalEntityId: p.scopePreimage.legalEntityId, lateRows: late, fullAudit });
    const nextAttempts = new Map(committed.attempts); nextAttempts.set(k, record);
    freshBirth(p);
    const nextCoverage=advanceCoverage(p,immutableNext);
    const nextCommitted=Object.freeze({rows:immutableNext,epoch:committed.epoch+1n,attempts:nextAttempts,coverage:nextCoverage});
    const response = freeze({ status: 'committed', delivery: 'original', response: p.response, originalResponseBytes: responseBytes.bytes,
      originalResponseDigest: responseBytes.sha256, createsSecondBusinessEffect: false });
    const final = qualify(s);
    assertActualLocalPurchaseFourEvidenceAt(producer, token, fixedEvidence, final.evaluatedAt);
    must(active && o.active && o.canWrite && o.epoch === s.ownerEpoch && committed.epoch === s.stateEpoch && !s.consumed
      && final.evaluatedAt === at && !committed.attempts.has(k), 'atomic_commit_final_owner_source_key_or_CAS_changed');
    freshBirth(p);
    // All allocators, source callbacks, validation and hashing have finished.
    // These local pointer/state assignments contain no external observations.
    committed = nextCommitted; s.consumed = true;
    if (dropNextDelivery) { dropNextDelivery = false; return freeze({ status: 'unknown', reason: 'delivery_lost_after_actual_local_commit' }); }
    return response;
  }
  const service = freeze({ host: { managementCapability: manager,
    openOwner(actorId) { must(active && uuid(actorId), 'write_owner_actor_required'); const token = Object.freeze({}), id = allocate(); must(active, 'writer_closed_during_allocation'); owners.set(token, { id, actorId, epoch: 1n, materializationEpoch:1n, active: true, canRead: true, canWrite: true }); return token; },
    closeOwner(token) { const o = owner(token); o.active = false; o.epoch++; },
    setOwnerPermissions(handle, token, value) { const o = owner(token); must(handle === manager && closed(value, ['canRead', 'canWrite'])
      && typeof value.canRead === 'boolean' && typeof value.canWrite === 'boolean', 'actual_owner_management_required'); if(o.canRead!==value.canRead||o.canWrite!==value.canWrite)o.materializationEpoch++; o.canRead = value.canRead; o.canWrite = value.canWrite; },
    loseNextDelivery(handle) { must(handle === manager, 'actual_owner_management_required'); dropNextDelivery = true; },
    retireOwnerRoute(handle) { must(handle === manager, 'actual_owner_management_required'); const route = routes.get(c.tenantId);
      route.state = 'retired'; route.epoch = String(BigInt(route.epoch) + 1n); },
    close(handle) { must(handle === manager, 'actual_write_management_required'); active = false; },
    inspect: () => freeze({ namespace: NS, namespaceId: c.namespaceId, stateEpoch: String(committed.epoch), rows: committed.rows, contentSchemas: schemas,...(committed.coverage?{coverage:committed.coverage}:{}),
      ownerRoutes: [...routes.values()].map(coreCopy), businessCommitted: committed.epoch > 0n, lateAssemblyCompleted: committed.epoch > 0n, originalAttempts: [...committed.attempts.values()].map(a => ({ logical: a.logical,
        responseBytes: a.responseBytes, responseDigest: a.responseDigest, lateRows: a.lateRows, audit: a.fullAudit })), nativeParentQualification: false }),
  }, reader: { prepare, commit,
    readOriginal(ownerToken, commandCode, idempotencyKey, proof) { return readAttempt(ownerToken, committed.attempts.get(attemptKey(commandCode, idempotencyKey)), proof, false); },
    captureCommittedDraft, stageFirstUnapprovedMaterialization,
  } });
  services.set(service, { descriptor: freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId, runtimeTrustRootSHA256: common.runtimeTrustRootSHA256,...(covered?{coverageRealmId:c.coverageRealm.realmId,coverageProfileDigest:hash(LOCAL_PURCHASE_COVERAGE_REALM_PROFILE)}:{}) }),
    qualifyCommittedDraft, assertCommittedDraft, qualifyMaterializationStage, assertMaterializationStage,
    qualify(token) { const s = stages.get(token); must(s, 'actual_opaque_write_plan_required'); const current = qualify(s);
      must(current.evaluatedAt === s.observation.preparedAt, 'write_plan_operation_time_changed');
      return freeze({ observation: s.observation, observationDigest: hash(s.observation), evaluatedAt: current.evaluatedAt, validUntil: current.validUntil }); } });
  must(!covered||!realmOrigins.has(realmOrigin),'coverage_realm_already_installed');
  runtimeWriters.set(origin,{rootTenantKey,read:()=>committed});if(covered)realmOrigins.add(realmOrigin);
  return service;
}

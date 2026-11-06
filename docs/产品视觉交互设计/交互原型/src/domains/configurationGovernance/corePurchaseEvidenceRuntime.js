import { createCoreLocalEvidenceStore, PURCHASE_EVIDENCE_ROLES } from './coreLocalEvidenceStore.js';
import { PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS, PURCHASE_EVIDENCE_BODY_REVISION,
  PURCHASE_EVIDENCE_TABLES, inspectPurchaseEvidenceBody } from './corePurchaseEvidenceBodies.js';
import { coreCopy, coreCanonical, parseCoreJson } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const sameId = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
const contextFields = ['tenantId', 'actorId', 'legalEntityId', 'site', 'purposeCode', 'action', 'logicalRequestDigest'];
const utc6 = x => typeof x === 'string'
  && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.exec(x)?.[0] === x
  && isCalendarDate(x.slice(0, 10)) && Number(x.slice(11, 13)) < 24
  && Number(x.slice(14, 16)) < 60 && Number(x.slice(17, 19)) < 60;

// Trusted case/domain-service bootstrap only. `client` is the protected domain
// consumer port, NOT a UI/download surface: it includes raw authority evidence.
// A page must receive a separate purpose-limited presenter. Never expose the
// sourceCase, store host, tokens or audit port to business input.
// Source snapshots are actually read from the case's private collections; no
// business request can supply replacement rows, page counts or a passed flag.
export function createPurchaseEvidenceRuntime({ sourceCase, roleRegistry, now, lifetimeMicros = '300000000' } = {}) {
  if (typeof sourceCase?.captureEvidenceBodies !== 'function' || typeof roleRegistry?.schemaDefinition !== 'function'
      || roleRegistry.inspectDeclarations(roleRegistry.declarations()).status !== 'exact_declarations') throw Error('actual_registered_case_bootstrap_required');
  const context = freeze(coreCopy(Object.fromEntries(contextFields.map(k => [k, sourceCase.context[k]]))));
  const registration = roleRegistry.inspectLocalRegistry();
  if (registration.schemas.length !== 14 || registration.commands.length !== 2) throw Error('exact_role_registry_required');
  function capture(frame) {
    const bodies = coreCopy(sourceCase.captureEvidenceBodies(frame));
    const source = bodies.current_source, plan = bodies.write_plan, auth = bodies.authorization;
    if (!source || !plan || !auth) throw Error('four_actual_bodies_required');
    for (const body of Object.values(bodies)) if (body.bodyRevision !== PURCHASE_EVIDENCE_BODY_REVISION) throw Error('old_body_revision_cannot_be_upgraded_by_new_registry');
    if (!equal(source.sourceSets.map(s => s.table).sort(), [...PURCHASE_EVIDENCE_TABLES].sort())) throw Error('complete_current_source_table_set_required');
    for (const role of ['authorization', 'reference_resolution', 'write_plan']) {
      if (!equal(bodies[role].source, source)) throw Error('four_evidence_sources_not_same_private_snapshot');
    }
    if (!equal(plan.references, bodies.reference_resolution)) throw Error('write_plan_references_not_same_actual_original');
    const command = roleRegistry.command(frame.action), assembly = plan.physicalAssembly;
    if (!command || !sameId(assembly.commandRevisionId, command.commandRevisionId)) throw Error('write_plan_command_not_actual_registered_revision');
    for (const [role, expected] of Object.entries(command.roles)) {
      const actual = assembly.schemaRoles[role];
      if (!actual || actual.schemaCode !== expected.schemaCode || !sameId(actual.schemaRevisionId, expected.schemaRevisionId)) throw Error('write_plan_role_not_actual_registered_schema');
    }
    if (!sameId(auth.requestSchemaRevisionId, command.roles.logical.schemaRevisionId)) throw Error('authorization_logical_schema_not_actual');
    // R2 contains real NUL in four regex documents. Exact Schema bytes live
    // in the named local carrier, never masquerade as JSONB-compatible 161
    // raw schema/command rows. Formal physical compatibility stays separate.
    const local = source.localRegistrations;
    if (!local || local.schemaCode !== 'PurchaseAuthorLocalRoleRegistrations.local.1'
        || !sameId(local.registryId, registration.localRegistryId) || !equal(local.frame, frame)
        || local.schemas.length !== 14 || local.commands.length !== 2
        || new Set(local.schemas.map(s => s.schemaCode)).size !== 14
        || new Set(local.commands.map(c => c.action)).size !== 2) throw Error('actual_local_registration_carrier_required');
    // Canonical UTC6 strings have the same lexical and microsecond order.
    // Do not truncate through Date.parse or trust a future bootstrap timestamp.
    if (!utc6(local.registeredAt) || !utc6(frame.observedAt) || local.registeredAt > frame.observedAt) throw Error('registration_not_yet_current');
    const rawSchemas = source.sourceSets.find(s => s.table === 'contract_schema_revision');
    if (!rawSchemas) throw Error('body_line_schema_source_required');
    for (const entry of rawSchemas.rows) {
      const row = parseCoreJson(entry.canonicalRowBytes);
      if (!utc6(row.created_at) || !utc6(row.published_at)
          || row.created_at > row.published_at || row.published_at > frame.observedAt) throw Error('raw_schema_registration_time_inconsistent');
    }
    const schemas = local.schemas, commands = local.commands;
    for (const expected of registration.schemas) {
      const selected = schemas.filter(s => sameId(s.schemaRevisionId, expected.schemaRevisionId));
      const definition = roleRegistry.schemaDefinition(expected.schemaCode);
      if (selected.length !== 1 || selected[0].schemaCode !== expected.schemaCode
          || selected[0].schemaDigest !== expected.schemaDigest) throw Error('actual_local_schema_registration_missing_or_changed');
      const bytes = selected[0].schemaDocumentBytes, document = parseCoreJson(bytes);
      if (coreCanonical(document) !== bytes || sha256(bytes) !== expected.schemaDigest
          || !equal(document, definition.schema)) throw Error('actual_local_schema_original_bytes_changed');
    }
    for (const expected of registration.commands) {
      const selected = commands.filter(c => sameId(c.commandRevisionId, expected.commandRevisionId));
      if (selected.length !== 1 || selected[0].action !== expected.action
          || !equal(selected[0].identity, expected.identity)) throw Error('actual_local_command_registration_missing_or_changed');
      const row = selected[0];
      for (const [role, value] of Object.entries(expected.roles)) {
        if (!equal(row.roles[role], value)) throw Error('registered_command_role_identity_mismatch');
      }
    }
    return bodies;
  }
  const definitions = Object.values(PURCHASE_EVIDENCE_ROLES).map(schemaCode => {
    const schema = coreCopy(PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS[schemaCode]);
    return { schemaCode, schema, schemaDigest: sha256(coreCanonical(schema)) };
  });
  const store = createCoreLocalEvidenceStore({ definitions, inspectBody: inspectPurchaseEvidenceBody,
    captureEvidenceBodies: capture, now, lifetimeMicros });
  const ownerToken = store.host.openOwner(context), issuerToken = store.host.createIssuer();
  let current = null, closed = false;
  const client = Object.freeze({
    captureAndIssue() {
      if (closed) return freeze({ status: 'unavailable', reason: 'owner_unavailable' });
      if (current && store.reader.readSet(ownerToken, current.evidence).status === 'available') return freeze(coreCopy(current));
      const opened = store.host.beginFrame(ownerToken);
      if (opened.status !== 'opened') return opened;
      const issued = store.host.issueSet(issuerToken, ownerToken, opened.token);
      if (issued.status === 'issued') current = issued;
      return issued;
    },
    readCurrent() {
      if (closed) return freeze({ status: 'unavailable', reason: 'owner_unavailable' });
      return current ? store.reader.readSet(ownerToken, current.evidence) : freeze({ status: 'incomplete', reason: 'no_originals_produced' });
    },
    close() { closed = true; return store.host.closeOwner(ownerToken); },
  });
  return Object.freeze({ client,
    // Host-only experiment controls and audit evidence. Never pass this object
    // to a public page or use retained journals to reconstruct lost authority.
    host: Object.freeze({
      revokeIssuer: () => store.host.revokeIssuer(issuerToken),
      advanceOwner: () => { current = null; return store.host.rotateOwner(ownerToken, context); },
      inspectAudit: () => freeze({ profile: 'PurchaseAuthorEvidenceRuntime.current-assignment.local.2',
        bodyRevision: PURCHASE_EVIDENCE_BODY_REVISION, currentSourceTableCount: PURCHASE_EVIDENCE_TABLES.length,
        roleRegistry: roleRegistry.inspectLocalRegistry(), evidenceStore: store.host.inspectLocalJournal(),
        enterpriseIssuerAuthorized: false, formalDatabaseEffects: false, finalWriterImplementedHere: false }),
    }),
  });
}

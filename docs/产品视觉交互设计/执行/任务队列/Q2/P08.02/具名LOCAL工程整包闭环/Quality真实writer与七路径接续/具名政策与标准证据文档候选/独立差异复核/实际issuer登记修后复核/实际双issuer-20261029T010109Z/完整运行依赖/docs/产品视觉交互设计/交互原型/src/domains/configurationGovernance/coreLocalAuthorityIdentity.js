import imported from './coreLocalAuthorityIdentityCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const catalog = freeze(coreCopy(imported));
const CATALOG_SHA = '5f3681bc92fb403e88cdd51b8ec06a9476850b53b741e87b194eb0f6318ad6fa';
if (sha256(coreCanonical(catalog)) !== CATALOG_SHA) throw Error('identity_catalog_changed');
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join(',') === [...keys].sort().join(',');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.exec(x)?.[0] === x;
const positive = x => typeof x === 'string' && /^[1-9][0-9]{0,18}$/.exec(x)?.[0] === x && BigInt(x) <= 9223372036854775807n;
const sameId = (a, b) => uuid(a) && uuid(b) && a.toLowerCase() === b.toLowerCase();
const utc6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.exec(x)?.[0] === x
  && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const flags = Object.freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false });
const answer = (status, reason, value = {}) => freeze({ status, reason, ...flags, ...value });
const bytes = text => new TextEncoder().encode(text);
function unbase64(value) {
  if (typeof value !== 'string' || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value) || !value) throw Error('canonical_base64_required');
  const binary = atob(value); if (btoa(binary) !== value) throw Error('noncanonical_base64');
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function verify(spki, signature, value) {
  const key = await crypto.subtle.importKey('spki', unbase64(spki), { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify('Ed25519', key, unbase64(signature), bytes(coreCanonical(value)));
}
function inspectIdentityPlan(plan, owners) {
  if (!closed(plan, ['tenantId', 'provisionerId', 'rows']) || !uuid(plan.tenantId) || !uuid(plan.provisionerId)
      || !Array.isArray(plan.rows) || plan.rows.length > 100) throw Error('bounded_identity_plan_required');
  const tables = new Map(catalog.tableOrder.map(t => [t, []]));
  for (const item of plan.rows) {
    if (!closed(item, ['table', 'row']) || !tables.has(item.table)) throw Error('identity_setup_cannot_create_other_tables');
    const definition = catalog.tables[item.table].definition, row = item.row;
    if (!closed(row, definition.columns.map(c => c.name))) throw Error('complete_exact_identity_row_required');
    for (const c of definition.columns) {
      const value = row[c.name]; if (value === null) { if (!c.nullable) throw Error('identity_not_null'); continue; }
      if (c.type === 'uuid' && !uuid(value)) throw Error('identity_uuid');
      if (c.type === 'bigint' && !positive(value)) throw Error('identity_positive_bigint');
      if (c.type === 'integer' && (!Number.isInteger(value) || value < -2147483648 || value > 2147483647)) throw Error('identity_integer');
      if (c.type === 'timestamptz' && !utc6(value) || c.type === 'date' && !isCalendarDate(value)) throw Error('identity_calendar');
      if (['text', 'date', 'timestamptz', 'uuid', 'bigint'].includes(c.type) || /^(?:var)?char\(/.test(c.type)) {
        if (typeof value !== 'string' || value.includes('\0')) throw Error('identity_text');
        const max = /^(?:var)?char\((\d+)\)$/.exec(c.type); if (max && [...value].length > +max[1]) throw Error('identity_varchar');
      }
      if (c.type === 'numeric(20,4)' && (typeof value !== 'string' || !/^-?(?:0|[1-9][0-9]{0,15})(?:\.[0-9]{1,4})?$/.test(value) || /^-0(?:\.0+)?$/.test(value))) throw Error('identity_decimal');
    }
    if (row.tenant_id !== undefined && !sameId(row.tenant_id, plan.tenantId)) throw Error('identity_cross_tenant');
    if (row.created_by !== undefined && !sameId(row.created_by, plan.provisionerId)) throw Error('identity_creator_must_be_actual_provisioner');
    if (row.updated_at !== undefined && row.updated_at < row.created_at) throw Error('identity_audit_time');
    const permitted = { tenant: ['active', 'suspended'], site: ['active', 'inactive'], department: ['active', 'inactive'],
      employee: ['active', 'left', 'inactive'], user_account: ['active', 'disabled'], position: ['draft', 'active', 'retired'] };
    if (permitted[item.table] && !permitted[item.table].includes(row.status)) throw Error('identity_status');
    if (item.table === 'position' && row.revision_no < 1) throw Error('identity_position_revision');
    tables.get(item.table).push(row);
  }
  const equalColumn = (table, name, a, b) => {
    const c = catalog.tables[table].definition.columns.find(x => x.name === name);
    return c.type === 'uuid' ? sameId(a, b) : a === b;
  };
  let foreignKeysChecked = 0;
  for (const [name, rows] of tables) {
    if (!rows.length) throw Error('identity_required_table_absent');
    const definition = catalog.tables[name].definition;
    for (const columns of [definition.primary_key, ...definition.unique]) {
      const seen = [];
      for (const row of rows) {
        if (columns.some(c => row[c] === null)) continue;
        if (seen.some(old => columns.every(c => equalColumn(name, c, old[c], row[c])))) throw Error('identity_primary_or_unique_collision');
        seen.push(row);
      }
    }
    for (const row of rows) for (const fk of definition.foreign_keys) {
      if (fk.columns.some(c => row[c] === null)) continue;
      const parents = tables.get(fk.target); if (!parents) throw Error('identity_unavailable_parent_table');
      const found = parents.filter(parent => fk.columns.every((c, n) => equalColumn(name, c, row[c], parent[fk.target_columns[n]])));
      if (found.length !== 1) throw Error('identity_full_foreign_tuple_missing');
      foreignKeysChecked++;
    }
  }
  for (const name of ['tenant', 'platform_tenant']) if (tables.get(name).length !== 1 || !sameId(tables.get(name)[0].id, plan.tenantId)) throw Error('identity_tenant_roots');
  const accounts = tables.get('user_account'), employees = tables.get('employee');
  const provisioner = accounts.find(x => sameId(x.id, plan.provisionerId));
  if (!provisioner || provisioner.employee_id !== null || !provisioner.identity_subject.startsWith('local-service:') || provisioner.status !== 'active') throw Error('identity_provisioner_service_required');
  if (accounts.length !== owners.length + 1 || employees.length !== owners.length) throw Error('identity_cohort_not_bounded');
  const people = new Set(), ownerAccounts = new Set(), employeeIds = new Set(), ownerKeys = new Set();
  for (const owner of owners) {
    if (!closed(owner, ['principalId', 'identitySubject', 'publicKeySpkiBase64'])) throw Error('identity_owner_descriptor');
    const account = accounts.find(x => sameId(x.id, owner.principalId));
    if (!account || account.status !== 'active' || account.identity_subject !== owner.identitySubject
        || !account.identity_subject.startsWith('local-person:') || !uuid(account.employee_id)) throw Error('identity_existing_owner_required');
    if (people.has(account.identity_subject) || ownerAccounts.has(account.id.toLowerCase()) || employeeIds.has(account.employee_id.toLowerCase())) throw Error('same_person_alias_not_independent');
    people.add(account.identity_subject); ownerAccounts.add(account.id.toLowerCase()); employeeIds.add(account.employee_id.toLowerCase());
    if (!employees.some(e => sameId(e.id, account.employee_id) && e.status === 'active')) throw Error('identity_active_owner_employee_required');
    unbase64(owner.publicKeySpkiBase64);
    if (ownerKeys.has(owner.publicKeySpkiBase64)) throw Error('independent_local_owner_keys_required');
    ownerKeys.add(owner.publicKeySpkiBase64);
  }
  if (people.size < 2 || people.size > 10) throw Error('two_to_ten_independent_local_people_required');
  return { tables, foreignKeysChecked };
}

// The trusted host loads the root public pin and signed configuration from a
// protected location OUTSIDE the business package. No private key is accepted.
// This stage creates identities only. It does not install a role, grant, policy,
// approval, purchase draft, or claim auth416 genesis has already completed.
export async function openLocalAuthorityIdentityControlPlane({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, now = () => new Date().toISOString().replace(/\.(\d{3})Z$/, '.$1000Z') } = {}) {
  const envelope = coreCopy(signedConfiguration);
  if (!closed(envelope, ['configuration', 'signatureBase64'])) throw Error('signed_local_configuration_required');
  const c = freeze(envelope.configuration), keys = ['configurationVersion', 'profile', 'stage', 'modelSha256',
    'catalogCanonicalSha256', 'implementationSha256', 'validFrom', 'validUntil', 'nonce', 'intentDigest',
    'identityPlan', 'owners', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized'];
  if (!closed(c, keys) || c.configurationVersion !== 'LOCAL-AUTHORITY-IDENTITY-SETUP.1' || c.profile !== catalog.profile
      || c.stage !== 'identity_setup_only' || c.catalogCanonicalSha256 !== CATALOG_SHA
      || c.modelSha256 !== Object.values(catalog.sourcePins)[0] || c.implementationSha256 !== expectedImplementationSHA256
      || typeof expectedImplementationSHA256 !== 'string' || !/^[0-9a-f]{64}$/.test(expectedImplementationSHA256)
      || !utc6(c.validFrom) || !utc6(c.validUntil) || c.validFrom >= c.validUntil
      || typeof c.nonce !== 'string' || !c.nonce || [...c.nonce].length > 128
      || c.localSimulationOnly !== true || c.enterpriseOwnershipVerified !== false || c.productionExecutionAuthorized !== false
      || !Array.isArray(c.owners) || c.intentDigest !== sha256(coreCanonical(c.identityPlan))) throw Error('bounded_local_configuration_mismatch');
  if (!await verify(trustedRootPublicKeySpkiBase64, envelope.signatureBase64, c)) throw Error('external_root_signature_invalid');
  const prepared = inspectIdentityPlan(c.identityPlan, c.owners);
  // SPKI DER has more than one accepted encoding. Compare actual Ed25519 key
  // material, not base64 transport strings, before counting independent keys.
  const ownerMaterials = new Set();
  for (const owner of c.owners) {
    const key = await crypto.subtle.importKey('spki', unbase64(owner.publicKeySpkiBase64), { name: 'Ed25519' }, true, ['verify']);
    const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
    const fingerprint = Array.from(raw, b => b.toString(16).padStart(2, '0')).join('');
    if (ownerMaterials.has(fingerprint)) throw Error('independent_actual_owner_key_material_required');
    ownerMaterials.add(fingerprint);
  }
  const installation = Object.freeze({}), collector = Object.freeze({}), capabilities = new WeakMap();
  capabilities.set(installation, 'identity_install'); capabilities.set(collector, 'identity_read');
  let active = true, installed = false, installing = false, lastTime = null, readViewId = null, sequence = 0n;
  let rows = new Map(), events = [];
  function clock() { const at = now(); if (!utc6(at) || lastTime !== null && at < lastTime) throw Error('trusted_local_clock_invalid'); lastTime = at; return at; }
  function allowed(cap, kind) {
    if (!active || capabilities.get(cap) !== kind) return false;
    const at = clock(); return active && c.validFrom <= at && at < c.validUntil;
  }
  function event(kind, detail) { sequence++; events.push(freeze({ sequence: String(sequence), kind, ...coreCopy(detail) })); }
  event('external_local_configuration_verified', { profile: c.profile, stage: c.stage, nonce: c.nonce,
    intentDigest: c.intentDigest, publicRootSHA256: sha256(trustedRootPublicKeySpkiBase64), ...flags });
  const host = Object.freeze({
    installationCapability: installation, collectorCapability: collector,
    installIdentity(cap) {
      if (installing) return answer('incomplete', 'reentrant_identity_installation_rejected');
      installing = true;
      try {
        if (!allowed(cap, 'identity_install')) return answer('unavailable', 'local_installation_capability_invalid');
        if (installed) return answer('already_installed', 'same_nonce_same_intent_original_identity_state', { nonce: c.nonce, intentDigest: c.intentDigest, readViewId });
        const staged = new Map([...prepared.tables].map(([table, values]) => [table, freeze(coreCopy(values))]));
        const proposedReadView = crypto.randomUUID();
        if (!uuid(proposedReadView)) return answer('incomplete', 'local_read_view_allocation_invalid');
        const at = clock();
        if (!active || at < c.validFrom || at >= c.validUntil) return answer('unavailable', 'local_installation_window_expired');
        for (const values of staged.values()) for (const row of values) {
          if (row.created_at > at || row.updated_at !== undefined && row.updated_at > at) return answer('incomplete', 'future_identity_creation_not_accepted');
        }
        const nextSequence = sequence + 1n;
        const record = freeze({ sequence: String(nextSequence), kind: 'identity_setup_atomically_installed',
          tenantId: c.identityPlan.tenantId, provisionerId: c.identityPlan.provisionerId, nonce: c.nonce,
          intentDigest: c.intentDigest, installedAt: at, foreignKeysChecked: prepared.foreignKeysChecked,
          tableCounts: Object.fromEntries([...staged].map(([table, values]) => [table, values.length])) });
        const stagedEvents = [...events, record];
        // All callbacks, allocations and record construction happen before
        // this synchronous publication. No partial source survives a failure.
        rows = staged; readViewId = proposedReadView; events = stagedEvents;
        sequence = nextSequence; installed = true;
        return answer('installed', 'actual_local_identities_without_business_privilege', { readViewId, tenantId: c.identityPlan.tenantId });
      } catch { return answer('incomplete', 'identity_installation_preparation_failed_without_publication'); }
      finally { installing = false; }
    },
    async verifyIdentityOwnerStatements(cap, statements) {
      if (!allowed(cap, 'identity_install') || !installed) return answer('unavailable', 'actual_identities_and_installation_capability_required');
      const fixed = coreCopy(statements); if (!Array.isArray(fixed) || fixed.length !== c.owners.length) return answer('rejected', 'all_independent_local_owner_statements_required');
      const seen = new Set(), results = [];
      for (const item of fixed) {
        if (!closed(item, ['statement', 'signatureBase64'])) return answer('rejected', 'closed_owner_statement_required');
        const owner = c.owners.find(o => sameId(o.principalId, item.statement?.principalId));
        if (!owner || seen.has(owner.identitySubject)) return answer('rejected', 'same_person_or_unknown_owner');
        const expected = { schemaVersion: 'LOCAL-IDENTITY-OWNER-ATTESTATION.1', profile: c.profile, stage: c.stage,
          tenantId: c.identityPlan.tenantId, principalId: owner.principalId, identitySubject: owner.identitySubject,
          nonce: c.nonce, identityIntentDigest: c.intentDigest, validFrom: c.validFrom, validUntil: c.validUntil, ...flags };
        if (coreCanonical(item.statement) !== coreCanonical(expected) || !await verify(owner.publicKeySpkiBase64, item.signatureBase64, item.statement)) return answer('rejected', 'owner_statement_signature_or_binding_invalid');
        seen.add(owner.identitySubject); results.push({ principalId: owner.principalId, identitySubject: owner.identitySubject,
          statementBytes: coreCanonical(item.statement), signatureBase64: item.signatureBase64 });
      }
      const verifiedAt = clock();
      if (!active || capabilities.get(cap) !== 'identity_install' || verifiedAt < c.validFrom || verifiedAt >= c.validUntil) return answer('unavailable', 'anchor_or_window_changed_during_signature_verification');
      event('independent_local_identity_statements_verified', { ownerStatements: results, verifiedAt });
      return answer('verified', 'identity_stage_statements_not_role_approval_or_bootstrap_owner_proof', { ownerStatements: results });
    },
    revokeAnchor() { active = false; event('local_anchor_revoked', { revokedAt: clock() }); },
    inspectAudit() { return freeze({ profile: c.profile, stage: c.stage, ...flags, configuration: coreCopy(c),
      signedConfigurationBytes: coreCanonical(envelope), rows: Object.fromEntries([...rows].map(([name, values]) => [name, values.map(coreCopy)])),
      events: events.map(coreCopy), readViewId, roleOrBusinessGrantCreated: false, auth416GenesisExecuted: false }); },
  });
  const reader = Object.freeze({
    readTable(cap, table) {
      if (!allowed(cap, 'identity_read') || !installed) return answer('unavailable', 'local_collector_capability_invalid');
      if (!rows.has(table)) return answer('unavailable', 'unregistered_identity_source_table');
      const values = rows.get(table).map(coreCopy), at = clock();
      if (!active || at < c.validFrom || at >= c.validUntil) return answer('unavailable', 'local_collector_window_expired');
      return answer('available', 'complete_actual_local_identity_table', { tenantId: c.identityPlan.tenantId,
        readViewId, observedAt: at, table, rowCount: values.length, totalCount: values.length, terminalCursor: null,
        rows: values, rowBytes: values.map(coreCanonical) });
    },
  });
  return Object.freeze({ host, reader });
}

import { openLocalAuthorityIdentityControlPlane } from './coreLocalAuthorityIdentity.js';
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';

const witnesses = new WeakMap(), observedIdentities = new WeakMap();
const profile = 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1';
const purpose = 'bounded_genesis_identity_source';
const tables = Object.freeze(['platform_tenant', 'tenant', 'site', 'department', 'position', 'employee', 'user_account', 'legal_entity']);
const flags = Object.freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false });
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const denied = reason => freeze({ status: 'unavailable', reason, ...flags });

// Protected service wiring only. Opening a signed configuration performs the
// original signature, complete identity-plan and independent-key checks. A
// caller-supplied control plane or exported audit is deliberately not accepted.
export async function openLocalAuthorityIdentitySource(options) {
  // Capture once before WebCrypto yields. Reading caller options again after
  // verification could attach unsigned nonce/owners to a verified control plane.
  const signedConfiguration = freeze(coreCopy(options.signedConfiguration));
  const trustedRootPublicKeySpkiBase64 = options.trustedRootPublicKeySpkiBase64;
  const expectedImplementationSHA256 = options.expectedImplementationSHA256;
  const now = options.now;
  const configuration = signedConfiguration.configuration;
  const plane = await openLocalAuthorityIdentityControlPlane({ signedConfiguration,
    trustedRootPublicKeySpkiBase64, expectedImplementationSHA256, now });
  let enabled = true;
  const handles = new Set();
  const host = Object.freeze({
    identityControlPlane: plane,
    mintWitness(installationCapability) {
      if (!enabled || installationCapability !== plane.host.installationCapability) return denied('identity_installation_capability_required');
      const probe = plane.reader.readTable(plane.host.collectorCapability, 'tenant');
      if (!enabled || probe.status !== 'available') return denied('identity_not_installed_or_anchor_unavailable');
      const handle = Object.freeze({});
      witnesses.set(handle, { plane, configuration, enabled: () => enabled, readViewId: probe.readViewId });
      handles.add(handle);
      return Object.freeze({ status: 'available', witness: handle, purpose, ...flags });
    },
    revokeWitness(handle) { if (handles.delete(handle)) witnesses.delete(handle); },
    close() { enabled = false; for (const handle of handles) witnesses.delete(handle); handles.clear(); },
  });
  return Object.freeze({ host });
}

// This is a source capability, never an approval or a role grant. Every resolve
// reads the live protected collector; serialized rows cannot recreate a handle.
export function readLocalAuthorityIdentityWitness(handle, requestedPurpose) {
  const record = witnesses.get(handle);
  if (!record || !record.enabled() || requestedPurpose !== purpose) return denied('opaque_identity_witness_or_purpose_invalid');
  const pages = [];
  for (const table of tables) {
    const page = record.plane.reader.readTable(record.plane.host.collectorCapability, table);
    if (page.status !== 'available') return denied('current_identity_anchor_or_source_unavailable');
    if (page.readViewId !== record.readViewId || page.tenantId !== record.configuration.identityPlan.tenantId
        || page.table !== table || page.terminalCursor !== null || page.rowCount !== page.rows.length
        || page.totalCount !== page.rows.length || page.rowBytes.length !== page.rows.length
        || page.rows.some((row, n) => coreCanonical(row) !== page.rowBytes[n])) return denied('identity_source_view_or_full_page_mismatch');
    pages.push(page);
  }
  // A final live read closes the observation interval after all eight tables.
  const final = record.plane.reader.readTable(record.plane.host.collectorCapability, 'tenant');
  if (!record.enabled() || witnesses.get(handle) !== record || final.status !== 'available'
      || final.readViewId !== record.readViewId) return denied('identity_witness_changed_during_read');
  const rows = pages.flatMap(page => page.rows.map(row => ({ table: page.table, row })));
  const observation = freeze({ status: 'available', profile, purpose, ...flags,
    tenantId: record.configuration.identityPlan.tenantId, provisionerId: record.configuration.identityPlan.provisionerId,
    identityNonce: record.configuration.nonce, identityIntentDigest: record.configuration.intentDigest,
    identityImplementationSHA256: record.configuration.implementationSha256,
    modelSHA256: record.configuration.modelSha256, readViewId: record.readViewId,
    validFrom: record.configuration.validFrom, validUntil: record.configuration.validUntil,
    observedFrom: pages[0].observedAt, observedThrough: final.observedAt,
    owners: coreCopy(record.configuration.owners), rows, rowsDigest: sha256(coreCanonical(rows)),
    pages, roleApprovalProduced: false, auth416GenesisExecuted: false });
  observedIdentities.set(observation, {handle, record});
  return observation;
}

// Pure private fence AFTER the final actual composed-root observation. This
// establishes witness continuity only; the caller must separately qualify the
// actual root/source at evaluatedAt. Exported rows cannot reconstruct it.
export function assertActualLocalAuthorityIdentityObservationAt(handle, observation, evaluatedAt) {
  const saved = observedIdentities.get(observation), record = witnesses.get(handle);
  if (!saved || saved.handle !== handle || saved.record !== record || !record || !record.enabled()
      || typeof evaluatedAt !== 'string' || observation.observedThrough > evaluatedAt
      || observation.validFrom > evaluatedAt || evaluatedAt >= observation.validUntil) {
    throw Error('actual_current_identity_observation_continuity_required');
  }
  return observation;
}

import imported from './coreGenericDraftRoleCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectActualGenericDraftRoleRegistry } from './coreGenericDraftRoleRegistry.js';

const must = (value, reason) => { if (!value) throw Error(reason); };
const hash = value => sha256(coreCanonical(value));
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const catalog = freeze(coreCopy(imported));
must(hash(catalog) === '83aad017acd30100ba0fdbbfc4a5f4d209a58c13ac40e2cc42fed5b43e9c821c', 'fixed_generic_authority_catalog_required');
export const GENERIC_DRAFT_AUTHORITY_PROFILE = freeze({
  profile: 'LOCAL-GENERIC-DRAFT-AUTHORITY-INCEPTION.1',
  purposeCode: 'purchase.draft.governance.LOCAL.1',
  entryVersion: 'Q1-GENERIC-DRAFT-GOVERNANCE.local.1',
  purposeRegistration: 'independent_LOCAL_profile_not_native_155_or_public_author_issuance',
  resourceKind: 'purchase_request',
  commands: catalog.commands.map(row => coreCopy(row.identity)),
  capabilities: ['govern', 'read'],
  registryNamespace: 'LOCAL-GENERIC-DRAFT-ROLE-REGISTRY.1',
  requestRole: 'logicalRequest',
  selectedNativeBranch: 0,
  ordinaryRequestProjector: { module: 'coreGenericDraftOrdinaryRequest.js',
    implementationSHA256: 'c211d827d06e1fe5652deed5c65cbd16b32f08d9126c6f96472534c0a2f0c93c' },
  catalogDigest: hash(catalog),
  executionAuthorized: false,
  productionExecutionAuthorized: false,
  nativeBindingSatisfied: false,
});
export const GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST = hash(GENERIC_DRAFT_AUTHORITY_PROFILE);

// Brand lookup and private lifecycle test only: no caller callback follows a
// final root observation when this is used as the last registry fence.
export function assertGenericDraftAuthorityRegistry(registry, binding) {
  const current = inspectActualGenericDraftRoleRegistry(registry);
  must(current.namespace === GENERIC_DRAFT_AUTHORITY_PROFILE.registryNamespace
    && current.catalogDigest === GENERIC_DRAFT_AUTHORITY_PROFILE.catalogDigest
    && current.commandCount === 5 && current.originalRoleCount === 25,
  'actual_fixed_generic_authority_registry_required');
  must(current.localRegistryId === binding.localRegistryId && current.registryDigest === binding.registryDigest
    && binding.profileDigest === GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST, 'same_active_generic_authority_registry_required');
  return current;
}

export function captureGenericDraftAuthorityRegistry(registry) {
  const actual = inspectActualGenericDraftRoleRegistry(registry);
  const snapshot = registry.inspectLocalRegistry();
  must(snapshot.schemas.length === 41 && snapshot.commands.length === 5 && hash(snapshot) === actual.registryDigest,
    'complete_actual_generic_authority_registry_required');
  const commands = catalog.commands.map((fixed, index) => {
    const row = registry.command(fixed.identity.command);
    must(row && coreCanonical(row.identity) === coreCanonical(fixed.identity), 'exact_generic_authority_command_identity_required');
    const logical = registry.schemaDefinition(fixed.roles.logicalRequest.schemaCode);
    const native = registry.schemaDefinition(fixed.selectedNative.request.baseUri);
    must(logical && logical.schemaDigest === fixed.roles.logicalRequest.schemaDigest
      && hash(logical.schema) === logical.schemaDigest
      && row.roles.logicalRequest.schemaRevisionId === logical.schemaRevisionId,
    'actual_unchanged_generic_logical_role_required');
    must(native && native.schemaDigest === hash(native.schema)
      && hash(native.schema.oneOf[0]) === fixed.selectedNative.request.schemaDigest,
    'actual_unchanged_generic_native_branch_required');
    return {
      namespace: GENERIC_DRAFT_AUTHORITY_PROFILE.registryNamespace,
      carrierKind: 'local_runtime_schema_registration',
      registryId: snapshot.localRegistryId,
      commandRevisionId: row.commandRevisionId,
      command: row.identity.command, unit: row.identity.unit, av: row.identity.av,
      action: row.identity.command,
      requestRole: 'logicalRequest',
      schemaCode: logical.schemaCode, schemaRevisionId: logical.schemaRevisionId,
      schemaDigest: logical.schemaDigest, schemaDocumentBytes: coreCanonical(logical.schema),
      sourceNode: '/commands/' + index + '/roles/logicalRequest',
      selectedNativeRequest: { schemaCode: native.schemaCode, schemaRevisionId: native.schemaRevisionId,
        schemaDigest: native.schemaDigest, branch: 0, branchDigest: fixed.selectedNative.request.schemaDigest },
      ordinaryRequestProjector: coreCopy(GENERIC_DRAFT_AUTHORITY_PROFILE.ordinaryRequestProjector),
      lifecycle: 'active', nativeBindingSatisfied: false,
    };
  });
  const binding = freeze({ localRegistryId: actual.localRegistryId, registryDigest: actual.registryDigest,
    profileDigest: GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST });
  assertGenericDraftAuthorityRegistry(registry, binding);
  return freeze({ binding, commands, snapshot });
}

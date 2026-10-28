import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectActualGenericDraftRoleRegistry } from './coreGenericDraftRoleRegistry.js';

const must = (condition, reason) => { if (!condition) throw Error(reason); };
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const digest = value => sha256(coreCanonical(value));

// Preparation only. A frozen intent, transport, execution, receipt and event
// still require their own actual producers and current authority observations.
export function projectActualGenericOrdinaryRequest({ registry, commandCode, request }) {
  const before = inspectActualGenericDraftRoleRegistry(registry);
  must(typeof commandCode === 'string', 'fixed_generic_command_code_required');
  const command = registry.command(commandCode);
  must(command, 'registered_generic_command_required');
  const B = coreCopy(request);
  const nativeShape = registry.inspectSelectedNative(commandCode, 'request', B);
  must(nativeShape.status === 'shape_valid', 'selected_ordinary_native_request_required');
  const business = coreCopy(B);
  // The original envelope428 logical projection removes only these top-level
  // transport/binding fields. Payload dependencySnapshotId remains untouched.
  delete business.idempotencyKey;
  delete business.approvalRef;
  delete business.dependencySnapshotId;
  const L = {
    schemaVersion: 'mes.logical-replay.design.428.1',
    actionVariantKey: command.identity.av,
    commandCode: command.identity.command,
    idempotencyKey: B.idempotencyKey,
    business,
  };
  const logicalShape = registry.inspectOriginalRole(commandCode, 'logicalRequest', L);
  must(logicalShape.status === 'shape_valid', 'original_logical_role_projection_required');
  const nativeSchema = registry.schemaDefinition(command.selectedNative.request.baseUri);
  must(nativeSchema, 'registered_native_parent_schema_required');
  const after = inspectActualGenericDraftRoleRegistry(registry);
  must(coreCanonical(before) === coreCanonical(after), 'same_current_generic_registry_required');
  return freeze({
    namespace: 'LOCAL-GENERIC-DRAFT-ORDINARY-REQUEST-PROJECTION.1',
    localRegistryId: after.localRegistryId,
    registryDigest: after.registryDigest,
    commandRevisionId: command.commandRevisionId,
    identity: coreCopy(command.identity),
    nativeRequest: {
      schemaRevisionId: nativeSchema.schemaRevisionId,
      schemaCode: nativeSchema.schemaCode,
      schemaDigest: nativeSchema.schemaDigest,
      selectedBranch: 0,
      selectedBranchDigest: command.selectedNative.request.schemaDigest,
    },
    logicalRequest: coreCopy(command.roles.logicalRequest),
    originalIdempotencyKey: B.idempotencyKey,
    B, L, nativeRequestDigest: digest(B), logicalRequestDigest: digest(L),
    originalSchemasUnchanged: true,
    ordinaryRequestProjectionImplemented: true,
    completeFiveRoleMappingImplemented: false,
    frozenIntentProduced: false,
    executionAuthorized: false,
    reportAuthorized: false,
    approvalAuthorized: false,
  });
}

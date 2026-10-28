import schema from './corePurchaseSubmitAuthorityPolicy.schema.json' with {type:'json'};
const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
export const SUBMIT_AUTHORITY_POLICY_SCHEMA=freeze(schema);
export const SUBMIT_AUTHORITY_FIELD_PATHS=Object.freeze(['/businessDate','/reason','/payload/draft/id','/payload/draft/expectedVersion','/payload/contentDigest','/payload/validationReportId']);
// Immutable LOCAL policy/profile definition. This file creates no role, actor, source, signature or approval instance.
export const SUBMIT_AUTHORITY_PROFILE=freeze({
 namespace:'LOCAL-PURCHASE-SUBMIT-AUTHORITY-PROFILE.1',profileVersion:'1',policyCode:'LOCAL-PURCHASE-SUBMIT-AUTHORITY-POLICY.1',policyNamespace:'LOCAL-PURCHASE-SUBMIT-AUTHORITY-POLICY.1',policySchemaId:schema.$id,
 purposeCode:'purchase.request.submission.LOCAL.1',
 targetIdentity:{unitKey:'UNIT515-b8010562e574f88f23666243',actionVariantKey:'AV458-87af8b134681142b35dc',commandCode:'purchase.submitRequestDraft'},
 modelSHA256:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',
 targetLogicalSchema:{uri:'urn:mrpmes:purchase477:logical.AV458-87af8b134681142b35dc',digest:'8cb72b57958ccc6d7c0490a93a4fbb7645a5537563fce2a6670dcf176e38c50c'},
 targetBusinessSchema:{uri:'urn:mrpmes:purchase475:business#/$defs/business.AV458-87af8b134681142b35dc',digest:'b6639cf360c85175d2c8b4b0f02e39093d0b5c341433be0d66b96a1c1819a679'},
 operations:['submit','review','read'],reviewMeaning:'business_approval_operation_for_this_exact_existing_target_tuple_not_a_new_Unit_AV_or_public_endpoint',
 roleCodes:{submitter:'local.purchase-request-submitter',reviewer:'local.purchase-request-independent-reviewer'},
 roleOperations:{submitter:['submit','read'],reviewer:['review','read']},roleCount:2,rulesPerRole:1,assignmentCount:2,
 scopeDimensions:['tenantIds','siteIds','legalEntityIds','departmentIds','positionIds'],scopeListMaxItems:1000,
 scopeRule:'each dimension AND; intersect selected roleScope AND its ruleScope AND actual assignmentScope; never union or any-one-dimension match',
 fieldPaths:SUBMIT_AUTHORITY_FIELD_PATHS,fieldPurposeRule:'readable/writable each contain exactly the six original B leaf paths under the one exact purpose',
 auxiliarySets:['denies','delegations','emergency_grants','object_acls'],auxiliaryOriginMode:'new_immutable_owned_origin_collection',
 emptyMeaning:'only genuinely installed owned namespace/full-query stores; no tenant-wide absence and no restoration of a missing prior source as empty',
 runtimeObligations:['actual protected root-signed publication and independent adoption','actual current registered 265 L and separate B schema identities/digests/lifecycle','actual referenced role/rule/assignment IDs with UUID semantic equality and per-namespace uniqueness','two actual independent natural persons via current account/employee/key identity, not two arbitrary UUIDs','exactly one assignment per fixed role with current finite UTC6 windows','selected rule three-scope five-dimension intersection plus actual current organization/employment and legal/site context','all seven actual current IAM semantic sets including denies, delegation, emergency, object ACL and organization','actual complete submit B/L/key/date/actor/draft CAS/content/report binding and current field-purpose','after-await/final actual observation followed by pure identity/owner/policy/registry/source epochs/windows checks'],
 schemaDoesNotEstablishCrossReferencesOrCurrentness:true,identityWitnessIsReviewPermission:false,contractRegistrySignatureIsBusinessApproval:false,
 actualBusinessApprovalStillRequires:'the fixed workflow published route, one assigned independent reviewer, full current intent/report/dependencies and actual approval instance/steps/binding',
 localOnly:true,nativeBindingSatisfied:false,issuerImplementedByThisDefinition:false,policyActuallyIssued:false,policyActuallyAdopted:false,businessApprovalProduced:false,executionGranted:false,
});

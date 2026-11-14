import fixed from './59源阶段只读历史-fd30/具名本地正文测试输入.json' with {type:'json'};
import roleImported from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleCatalog.json' with {type:'json'};
import authorImported from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseAuthorCatalog.json' with {type:'json'};
import sourceImported from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseSourceRowCatalog.json' with {type:'json'};
import {coreCanonical,coreCopy,coreDigest} from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import {sha256} from '../../../../../../../交互原型/src/domains/configurationGovernance/localDigest.js';
import {purchaseEvidenceSetQueryDigest,derivePurchaseEvidenceScopeDigest,inspectPurchaseEvidenceBody,PURCHASE_EVIDENCE_BODY_REVISION,PURCHASE_EVIDENCE_TABLES} from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js';

const seed=coreCopy(fixed),catalog=coreCopy(roleImported),author=coreCopy(authorImported),sourceCatalog=coreCopy(sourceImported);
if(sha256(coreCanonical(catalog))!=='ab3203700d74dbb7fd0ec955cd6bfa652ae69c5e19b33484dcec8508ddcd67b9')throw Error('registered_case_role_catalog_pin');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const equal=(a,b)=>coreCanonical(a)===coreCanonical(b);
const fixedContextKeys=['tenantId','actorId','legalEntityId','site','purposeCode','action','logicalRequestDigest'];
function timeMicros(value){if(typeof value!=='string')return null;const m=/^([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})\.([0-9]{6})Z$/u.exec(value);if(!m||m[0]!==value||+m[2]>23||+m[3]>59||+m[4]>59)return null;const date=new Date(m[1]+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==m[1])return null;return BigInt(date.getTime())*1000n+BigInt(+m[2]*3600 + +m[3]*60 + +m[4])*1000000n+BigInt(m[5]);}
function envelope(table,row){const modelPointer=sourceCatalog.tables[table].pointer;return {table,modelPointer,canonicalRowBytes:coreCanonical(row),rowDigest:coreDigest('input',{profile:'q1.purchase.source-row.candidate.1',table,modelPointer,row})};}

// Trusted HOST constructor input, never public B/frame/caller JSON. The actual
// registry's private allocation happens first; this host materializes source
// rows from its live registrations without claiming an earlier SQL history.
export function createRegisteredPurchaseEvidenceObservationCase({roleRegistry,allocateId=()=>globalThis.crypto.randomUUID(),registeredAt}={}){
 if(!roleRegistry||typeof roleRegistry.inspectLocalRegistry!=='function'||typeof roleRegistry.command!=='function'||typeof roleRegistry.declarations!=='function'||typeof roleRegistry.inspectDeclarations!=='function')throw Error('actual_role_registry_interface_required');
 const registration=coreCopy(roleRegistry.inspectLocalRegistry()),declarations=coreCopy(roleRegistry.declarations());
 if(roleRegistry.inspectDeclarations(declarations).status!=='exact_declarations'||registration.schemas.length!==14||registration.commands.length!==2||registration.dependencyResourceCount!==20)throw Error('actual_registry_exact_14_and_2_required');
 if(timeMicros(registeredAt)===null)throw Error('actual_local_registration_time_required');
 const seen=new Set();
 for(const schema of registration.schemas){const expected=catalog.roleSchemas.find(x=>x.code===schema.schemaCode);if(!expected||!uuid(schema.schemaRevisionId)||seen.has(schema.schemaRevisionId.toLowerCase())||schema.schemaDigest!==expected.schemaDigest||sha256(coreCanonical(catalog.resources[schema.schemaCode]))!==schema.schemaDigest)throw Error('actual_schema_registration_mismatch');seen.add(schema.schemaRevisionId.toLowerCase());}
 for(const expected of catalog.commands){const actual=registration.commands.find(c=>c.action===expected.action),direct=roleRegistry.command(expected.action);if(!actual||!equal(actual,direct)||!uuid(actual.commandRevisionId)||seen.has(actual.commandRevisionId.toLowerCase())||!equal(actual.identity,expected.identity)||!equal(Object.keys(actual.roles).sort(),['event','execution','logical','response','transport']))throw Error('actual_command_registration_mismatch');seen.add(actual.commandRevisionId.toLowerCase());for(const [role,code]of Object.entries(expected.roles))if(!equal(actual.roles[role],registration.schemas.find(s=>s.schemaCode===code)))throw Error('actual_role_dependency_mismatch');}
 if(!uuid(registration.localRegistryId)||seen.has(registration.localRegistryId.toLowerCase()))throw Error('actual_registry_identity_collision');seen.add(registration.localRegistryId.toLowerCase());
 const snapshot=coreCopy(seed),source=snapshot.currentSource,context=coreCopy(source.frame),command=registration.commands.find(c=>c.action==='create');
 for(const body of [source,snapshot.referenceResolution,snapshot.authorization,snapshot.atomicWritePlan])body.bodyRevision=PURCHASE_EVIDENCE_BODY_REVISION;
 for(const table of PURCHASE_EVIDENCE_TABLES)if(!source.sourceSets.some(s=>s.table===table))source.sourceSets.push({table,read:{queryDigest:purchaseEvidenceSetQueryDigest(context,table),observedAt:context.observedAt,rowCount:0,totalCount:0,pageCount:1,terminalCursor:null},rows:[]});
 source.sourceSets.sort((a,b)=>a.table<b.table?-1:a.table>b.table?1:0);
 const manifestDigest=sha256(coreCanonical(declarations)),registryActor=JSON.parse(source.sourceSets.find(s=>s.table==='business_rule_revision').rows[0].canonicalRowBytes).approved_by;
 const schemaRows=[],typedCells=source.typedCells.filter(c=>c.table!=='contract_schema_revision');
 function schemaRow(schemaCode,schemaDigest,schemaRevisionId,schemaDocument){schemaRows.push(envelope('contract_schema_revision',{id:schemaRevisionId,tenant_id:context.tenantId,created_at:registeredAt,created_by:registryActor,schema_code:schemaCode,schema_digest:schemaDigest,dialect:'json-schema-2020-12',schema_document:coreCopy(schemaDocument),publisher_manifest_digest:manifestDigest,validation_status:'validated',published_at:registeredAt,lifecycle_version:'1'}));typedCells.push({table:'contract_schema_revision',rowId:schemaRevisionId,column:'schema_document',schemaCode,canonicalBodyBytes:coreCanonical(schemaDocument)});}
 source.localRegistrations={schemaCode:'PurchaseAuthorLocalRoleRegistrations.local.1',frame:coreCopy(context),registryId:registration.localRegistryId,registeredAt,schemas:registration.schemas.map(s=>({...coreCopy(s),schemaDocumentBytes:coreCanonical(catalog.resources[s.schemaCode])})),commands:coreCopy(registration.commands)};
 const contentRegistrations={};
 for(const file of ['body.local.schema.json','line.local.schema.json']){const entry=author.entries[file],id=allocateId();if(!uuid(id)||seen.has(id.toLowerCase()))throw Error('body_line_registration_id_collision');seen.add(id.toLowerCase());contentRegistrations[entry.pin.code]={schemaCode:entry.pin.code,schemaDigest:entry.pin.schemaDigest,schemaRevisionId:id.toLowerCase()};schemaRow(entry.pin.code,entry.pin.schemaDigest,id.toLowerCase(),entry.schema);}
 source.typedCells=typedCells;
 source.sourceSets.find(s=>s.table==='contract_schema_revision').rows=schemaRows;
 // Actual runtime Map registrations are NOT 161 SQL rows. In particular four
 // exact Schema documents contain NUL string values forbidden by JSONB.
 source.sourceSets.find(s=>s.table==='contract_command_revision').rows=[];
 snapshot.referenceResolution.source=source;snapshot.authorization.source=source;snapshot.authorization.requestSchemaRevisionId=command.roles.logical.schemaRevisionId;
 // The current IAM rule authorizes the ACTUAL registered logical role UUID.
 const ruleSet=source.sourceSets.find(s=>s.table==='access_role_rule');ruleSet.rows=ruleSet.rows.map(e=>{const row=JSON.parse(e.canonicalRowBytes);if(row.entry_code===command.identity.command)row.request_schema_revision_id=command.roles.logical.schemaRevisionId;return envelope('access_role_rule',row);});
 const plan=snapshot.atomicWritePlan;plan.source=source;plan.references=snapshot.referenceResolution;
 for(const write of plan.writes){const row=JSON.parse(write.after.canonicalRowBytes);if(write.table==='domain_draft_revision'){row.command_revision_id=command.commandRevisionId;row.schema_revision_id=contentRegistrations[author.schemaPins.bodyCode].schemaRevisionId;}if(write.table==='domain_draft_line')row.schema_revision_id=contentRegistrations[author.schemaPins.lineCode].schemaRevisionId;write.after=envelope(write.table,row);}
 plan.physicalAssembly.commandRevisionId=command.commandRevisionId;plan.physicalAssembly.schemaRoles=Object.fromEntries(Object.entries(command.roles).map(([role,s])=>[role,{schemaCode:s.schemaCode,schemaRevisionId:s.schemaRevisionId}]));
 const result=JSON.parse(plan.businessResultBytes);result.bodySchemaRevisionId=contentRegistrations[author.schemaPins.bodyCode].schemaRevisionId;result.lineSchemaRevisionId=contentRegistrations[author.schemaPins.lineCode].schemaRevisionId;plan.businessResultBytes=coreCanonical(result);
 const localRegistration={roleRegistry:registration,bodyLineSchemas:coreCopy(contentRegistrations),manifestDigest,registeredAt,registryActorId:registryActor,bodyLineSourceRows:coreCopy(schemaRows),carrierSchemaCode:source.localRegistrations.schemaCode,scope:'14/2 actual local runtime carrier; two representable body/line source rows; no enterprise/old SQL history'};
 function observeEvidenceBodies(publicFrame){
  const frame=coreCopy(publicFrame);for(const key of fixedContextKeys)if(!equal(frame[key],context[key]))throw Error('registered_case_private_context_changed:'+key);
  if(timeMicros(frame.observedAt)===null||timeMicros(registeredAt)>timeMicros(frame.observedAt))throw Error('actual_registration_must_precede_capture');
  const current_source=coreCopy(source);current_source.frame=frame;current_source.localRegistrations.frame=frame;
  for(const set of current_source.sourceSets){set.read={queryDigest:purchaseEvidenceSetQueryDigest(frame,set.table),observedAt:frame.observedAt,rowCount:set.rows.length,totalCount:set.rows.length,pageCount:1,terminalCursor:null};}
  const reference_resolution={...coreCopy(snapshot.referenceResolution),frame,source:current_source},authorization={...coreCopy(snapshot.authorization),frame,source:current_source},write_plan={...coreCopy(plan),frame,source:current_source,references:reference_resolution};
  const actualResult=JSON.parse(write_plan.businessResultBytes);actualResult.scopeDigest=derivePurchaseEvidenceScopeDigest(current_source);write_plan.businessResultBytes=coreCanonical(actualResult);
  const bodies={current_source,authorization,reference_resolution,write_plan};
  const inspections=Object.fromEntries(Object.entries(bodies).map(([role,body])=>[role,inspectPurchaseEvidenceBody(body.schemaCode,body)]));
  return {bodies:coreCopy(bodies),inspections:coreCopy(inspections),sourceComplete:Object.values(inspections).every(v=>v.shapeValid&&v.semanticConsistent&&v.gaps.length===0),scope:'relationship/source observation; missing original parents and modern authorization are not issued or approved'};
 }
 function captureEvidenceBodies(frame){const observed=observeEvidenceBodies(frame);for(const [role,result]of Object.entries(observed.inspections))if(!result.shapeValid||!result.semanticConsistent||result.gaps.length)throw Error('source_not_ready:'+role+':'+JSON.stringify(result));return observed.bodies;}
 return Object.freeze({bodyRevision:PURCHASE_EVIDENCE_BODY_REVISION,context:coreCopy(context),observeEvidenceBodies,captureEvidenceBodies,inspectSourceRegistration:()=>coreCopy(localRegistration)});
}

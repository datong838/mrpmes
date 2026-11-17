import importedRows from './corePurchaseSourceRowCatalog.json' with { type: 'json' };
import importedAuthor from './corePurchaseAuthorCatalog.json' with { type: 'json' };
import importedRoles from './corePurchaseRoleCatalog.json' with { type: 'json' };
import { coreCopy, coreCanonical, coreDigest, parseCoreJson } from './corePurchaseCodec.js';
import { decodeCorePurchaseSourceRow, corePurchaseSourceValueEqual } from './corePurchaseSourceRows.js';
import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import { purchaseAuthorDigest } from './corePurchaseAuthorCodec.js';
import { sha256 } from './localDigest.js';

// This module consumes local evidence CONTENT. It never mints/trusts an issuer,
// owner token, registration, read receipt or grant. Store must bind actual bytes
// to its own live opaque frame before using any zero-gap inspection result.
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const catalog = freeze(coreCopy(importedRows));
const author = freeze(coreCopy(importedAuthor));
const roleCatalog=freeze(coreCopy(importedRoles));
if(sha256(coreCanonical(roleCatalog))!=='ab3203700d74dbb7fd0ec955cd6bfa652ae69c5e19b33484dcec8508ddcd67b9')throw Error('purchase evidence role catalog pin mismatch');
if(sha256(coreCanonical(catalog))!=='5cb2a700d1edbfc14ba7f00fa7efe675e89c7db040cd77119ad66684c7cf0b1d'||sha256(coreCanonical(author))!=='82df996811a6e15ab15b0ef2b1453be3be566f014660af1714064ca0e2cec294')throw Error('purchase evidence original catalog pin mismatch');
const rules = freeze(coreCopy(author.referenceRules));
const same = (a,b) => coreCanonical(a) === coreCanonical(b);
const uid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const id = x => typeof x === 'string' ? x.toLowerCase() : x;
const sameId = (a,b) => uid(a) && uid(b) && id(a) === id(b);
const positive = x => typeof x === 'string' && /^[1-9][0-9]*$/u.exec(x)?.[0] === x && BigInt(x) <= 9223372036854775807n;
const exact = (re,x) => typeof x === 'string' && re.exec(x)?.[0] === x;
const nul = x => typeof x === 'string' ? x.includes('\0') : x && typeof x === 'object' ? Object.entries(x).some(([k,v])=>k.includes('\0') || nul(v)) : false;
export const PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS=freeze({"access_authority_event":{"pointer":"/tables/761","definition":{"name":"access_authority_event","title":"授权生命周期追加事件","grain":"一个控制根的真实当前效力改变；不擦旧已提交事实","domain":"角色权限与紧急授权","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"真实稳定身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"租户","ref":""},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"登记时刻，不等权限有效开始","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"真实人或指定服务账号","ref":""},{"name":"control_id","type":"uuid","nullable":false,"default_sql":null,"description":"当前控制根","ref":""},{"name":"owner_kind","type":"varchar(24)","nullable":false,"default_sql":null,"description":"同实际控制owner类型","ref":""},{"name":"event_no","type":"bigint","nullable":false,"default_sql":null,"description":"同control.version","ref":""},{"name":"previous_event_id","type":"uuid","nullable":true,"default_sql":null,"description":"首次NULL，其它实际原head","ref":""},{"name":"operation","type":"varchar(24)","nullable":false,"default_sql":null,"description":"initialize/publish/grant/suspend/resume/revoke/retire/expire/approve/reject","ref":""},{"name":"from_state","type":"varchar(24)","nullable":true,"default_sql":null,"description":"首生NULL；后继精确原状态","ref":""},{"name":"to_state","type":"varchar(24)","nullable":false,"default_sql":null,"description":"真实结果状态","ref":""},{"name":"new_role_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"role事件实际新/保留版本，非role NULL","ref":""},{"name":"source_snapshot_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"全部可授予路径/拒绝/动态范围当前源","ref":""},{"name":"approval_binding_id","type":"uuid","nullable":true,"default_sql":null,"description":"扩大权限必须真实独立批准；限制可按撤权资格","ref":""},{"name":"approval_id","type":"uuid","nullable":true,"default_sql":null,"description":"与binding成组","ref":""},{"name":"reason_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"固定事由/更改内容/受准依据","ref":""},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"实际命令回执","ref":""},{"name":"new_assignment_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"assignment事件实际条款，非assignment NULL","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","control_id","event_no"],["tenant_id","id","control_id","event_no","to_state"],["tenant_id","id","new_role_revision_id","control_id"],["tenant_id","id","control_id"],["tenant_id","id","control_id","event_no"],["tenant_id","id","new_assignment_revision_id","control_id"]],"foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"RESTRICT","on_update":"RESTRICT","deferrable":false},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","source_snapshot_revision_id"],"target":"document_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","reason_revision_id"],"target":"document_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","control_id","owner_kind"],"target":"access_authority_control","target_columns":["tenant_id","id","owner_kind"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","previous_event_id","control_id"],"target":"access_authority_event","target_columns":["tenant_id","id","control_id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","new_role_revision_id"],"target":"access_role_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","approval_binding_id","approval_id"],"target":"approval_command_binding","target_columns":["tenant_id","id","approval_id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","new_assignment_revision_id"],"target":"access_assignment_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true}],"check_constraints":[{"expression":"event_no>0 AND ((event_no=1 AND previous_event_id IS NULL AND from_state IS NULL) OR (event_no>1 AND previous_event_id IS NOT NULL AND from_state IS NOT NULL))","meaning":"完整首生/后继组，根head守卫另核"},{"expression":"num_nonnulls(approval_binding_id,approval_id) IN (0,2) AND (operation NOT IN ('publish','grant','resume','approve') OR approval_id IS NOT NULL)","meaning":"扩大/恢复需批准，不能NULL跳过；紧急也非自批"},{"expression":"(owner_kind='role' OR new_role_revision_id IS NULL) AND ((operation='initialize' AND to_state='pending') OR (operation IN ('publish','grant','resume','approve') AND to_state='active') OR (operation='suspend' AND to_state='suspended') OR (operation IN ('revoke','reject') AND to_state='revoked') OR (operation='retire' AND to_state='retired') OR (operation='expire' AND to_state='expired'))","meaning":"固定操作到状态，不用initialize偷授active；可信租户初始引导另受准审批"},{"expression":"owner_kind='assignment' OR new_assignment_revision_id IS NULL","meaning":"非assignment不塞条款"}],"partition":null,"routing_unit":"tenant_id；权限控制与本租户业务事务同片","origin":"U21-working.129 / MEM-0302","record_kind":"独立新MES权限控制或不可变授权证据","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","partition_status":"普通表；当前控制不按事件日跨库拆，完整分区键链另审","deletion_policy":"真实权限/批准/使用历史保留，禁止级联删除","indexes":[],"partial_unique_indexes":[],"nulls_not_distinct_uniques":[],"legacy_tables":[],"rules":"415/416；当前完整权限图/期限/真实人/字段目的与业务硬约束；历史快照不授今天权限","mutation_policy":"当前control及失效task按实际版本推进；其余发布内容/范围/使用/结果均不可变，追加事实解释"}},"access_assignment_revision":{"pointer":"/tables/773","definition":{"name":"access_assignment_revision","title":"派任条款修订","grain":"同一真实assignment的一个批准范围/期限版本，续期不改旧窗","domain":"当前授权治理","columns":[{"name":"id","type":"uuid","nullable":false,"default_sql":null,"description":"实际真实身份","ref":""},{"name":"tenant_id","type":"uuid","nullable":false,"default_sql":null,"description":"租户","ref":""},{"name":"created_at","type":"timestamptz","nullable":false,"default_sql":null,"description":"登记时间","ref":""},{"name":"created_by","type":"uuid","nullable":false,"default_sql":null,"description":"指定人/服务账号","ref":""},{"name":"assignment_id","type":"uuid","nullable":false,"default_sql":null,"description":"稳定派任根","ref":""},{"name":"user_id","type":"uuid","nullable":false,"default_sql":null,"description":"同受益账号","ref":""},{"name":"role_id","type":"uuid","nullable":false,"default_sql":null,"description":"同角色","ref":""},{"name":"revision_no","type":"integer","nullable":false,"default_sql":null,"description":"根内正版本","ref":""},{"name":"previous_revision_id","type":"uuid","nullable":true,"default_sql":null,"description":"精确前条款","ref":""},{"name":"scope_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"本版固定有限范围","ref":""},{"name":"validity_mode","type":"varchar(16)","nullable":false,"default_sql":null,"description":"finite/until_revoked/unknown","ref":""},{"name":"valid_from","type":"timestamptz","nullable":false,"default_sql":null,"description":"本版真实生效","ref":""},{"name":"valid_until","type":"timestamptz","nullable":true,"default_sql":null,"description":"finite须结束，未知不可active","ref":""},{"name":"source_authority_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"当前完整可授上限/时间/范围/身份来源","ref":""},{"name":"draft_revision_id","type":"uuid","nullable":false,"default_sql":null,"description":"已有冻结条款草稿","ref":""},{"name":"approval_binding_id","type":"uuid","nullable":false,"default_sql":null,"description":"完整独立批准","ref":""},{"name":"approval_id","type":"uuid","nullable":false,"default_sql":null,"description":"真实批准","ref":""},{"name":"receipt_id","type":"uuid","nullable":false,"default_sql":null,"description":"本次发布真实回执","ref":""}],"primary_key":["id"],"unique":[["tenant_id","id"],["tenant_id","assignment_id","revision_no"],["tenant_id","id","assignment_id"],["tenant_id","id","assignment_id","user_id"]],"foreign_keys":[{"columns":["tenant_id"],"target":"tenant","target_columns":["id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","created_by"],"target":"user_account","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","assignment_id","user_id","role_id"],"target":"access_role_assignment","target_columns":["tenant_id","id","user_id","role_id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","previous_revision_id","assignment_id"],"target":"access_assignment_revision","target_columns":["tenant_id","id","assignment_id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","scope_revision_id"],"target":"access_scope_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","source_authority_revision_id"],"target":"document_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","draft_revision_id"],"target":"domain_draft_revision","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","approval_binding_id","approval_id","draft_revision_id"],"target":"approval_command_binding","target_columns":["tenant_id","id","approval_id","draft_revision_id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true},{"columns":["tenant_id","receipt_id"],"target":"command_receipt","target_columns":["tenant_id","id"],"on_delete":"NO ACTION","on_update":"NO ACTION","deferrable":true}],"check_constraints":[{"expression":"revision_no>0 AND ((validity_mode='finite' AND valid_until IS NOT NULL AND valid_until>valid_from) OR (validity_mode IN ('until_revoked','unknown') AND valid_until IS NULL)) AND (previous_revision_id IS NULL OR previous_revision_id<>id)","meaning":"未知不无限，active另核；无自环不等全历史守卫"}],"indexes":[],"partial_unique_indexes":[{"columns":["tenant_id","previous_revision_id"],"predicate":"previous_revision_id IS NOT NULL"}],"origin":"U21-working.129 / MEM-0302","record_kind":"独立新MES权限控制或不可变授权证据","storage_owner":"租户业务分片PostgreSQL","physical_scope":"tenant_shard","partition_status":"普通表；当前控制不按事件日跨库拆，完整分区键链另审","deletion_policy":"真实权限/批准/使用历史保留，禁止级联删除","nulls_not_distinct_uniques":[],"legacy_tables":[],"rules":"415/416；当前完整权限图/期限/真实人/字段目的与业务硬约束；历史快照不授今天权限","mutation_policy":"当前control及失效task按实际版本推进；其余发布内容/范围/使用/结果均不可变，追加事实解释"}}});
export const PURCHASE_EVIDENCE_BODY_REVISION='PurchaseAuthorEvidenceBodies.current-assignment.local.2';
const names = [...Object.keys(catalog.tables), 'business_partner', ...Object.keys(PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS)].sort();
export const PURCHASE_EVIDENCE_TABLES = Object.freeze(names);
export const PURCHASE_EVIDENCE_MODEL_SHA256 = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';
export const PURCHASE_EVIDENCE_CODES = Object.freeze({
 source:'PurchaseAuthorCurrentSource.local.1', authorization:'PurchaseAuthorCurrentAuthorization.local.1',
 references:'PurchaseAuthorReferenceResolution.local.1', writePlan:'PurchaseAuthorAtomicWritePlan.local.1',
});
export const PURCHASE_EVIDENCE_IAM_TABLES = Object.freeze(['access_policy_revision','access_authority_control','access_authority_event','access_role_assignment','access_assignment_revision','access_role_revision','access_role_rule','access_scope_revision','access_scope_selector']);
// Nine physical tables are NOT the seven protected semantic query sets.
export const PURCHASE_AUTHORIZATION_SEMANTIC_SET_CODES=Object.freeze(['memberships','policies','denies','delegations','emergency_grants','object_acls','organization']);
const str = (max=256) => ({type:'string',minLength:1,maxLength:max});
const uuid = {type:'string',format:'uuid'}, hash = {type:'string',pattern:'^[0-9a-f]{64}(?![\\s\\S])'};
const originalBigPattern=author.entries['body.local.schema.json'].schema.properties.site.properties.expectedVersion.pattern;
const big = {type:'string',minLength:1,maxLength:19,pattern:originalBigPattern.replace(/\$$/u,'(?![\\s\\S])')};
const time = {type:'string',format:'date-time',pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\\.[0-9]{6}Z(?![\\s\\S])'};
const arr = (items,max=100000) => ({type:'array',items,maxItems:max});
const obj = properties => ({type:'object',additionalProperties:false,required:Object.keys(properties),properties});
const nullable = schema => ({anyOf:[schema,{type:'null'}]});
const enumOf = xs => ({type:'string',enum:xs});
const site = obj({id:uuid,expectedVersion:big});
const frameSchema = obj({frameId:uuid,ownerId:uuid,epoch:big,observedAt:time,tenantId:uuid,actorId:uuid,legalEntityId:uuid,site,purposeCode:str(128),action:enumOf(['create','revise']),logicalRequestDigest:hash});
const rowEnvelopeSchema = obj({table:str(128),modelPointer:str(128),canonicalRowBytes:str(4*1024*1024),rowDigest:hash});
const readSchema = obj({queryDigest:hash,observedAt:time,rowCount:{type:'integer',minimum:0,maximum:100000},totalCount:{type:'integer',minimum:0,maximum:100000},pageCount:{type:'integer',minimum:1,maximum:100000},terminalCursor:{type:'null'}});
const setSchema = obj({table:enumOf(names),read:readSchema,rows:arr(rowEnvelopeSchema)});
const typedCellSchema = obj({table:enumOf(names),rowId:uuid,column:str(128),schemaCode:str(200),canonicalBodyBytes:str(4*1024*1024)});
export const PURCHASE_LOCAL_REGISTRY_CARRIER_CODE='PurchaseAuthorLocalRoleRegistrations.local.1';
const localRoleSchema=obj({schemaCode:str(256),schemaDigest:hash,schemaRevisionId:uuid});
const localSchemaRecord=obj({...localRoleSchema.properties,schemaDocumentBytes:str(4*1024*1024)});
const localCommandRecord=obj({action:enumOf(['create','revise']),identity:obj({command:str(128),unit:str(128),av:str(128)}),commandRevisionId:uuid,roles:obj({transport:localRoleSchema,logical:localRoleSchema,execution:localRoleSchema,response:localRoleSchema,event:localRoleSchema})});
const registryCarrierSchema=obj({schemaCode:{const:PURCHASE_LOCAL_REGISTRY_CARRIER_CODE},frame:frameSchema,registryId:uuid,registeredAt:time,schemas:arr(localSchemaRecord,14),commands:arr(localCommandRecord,2)});
const revisionProperty={bodyRevision:{const:PURCHASE_EVIDENCE_BODY_REVISION}};
const sourceSchema = obj({schemaCode:{const:PURCHASE_EVIDENCE_CODES.source},...revisionProperty,frame:frameSchema,businessBytes:str(4*1024*1024),logicalRequestBytes:str(4*1024*1024),localRegistrations:registryCarrierSchema,sourceSets:arr(setSchema,names.length),typedCells:arr(typedCellSchema)});
const referenceSchema = obj({path:str(256),lineKey:nullable(str(128)),role:enumOf(Object.keys(rules)),targetKind:enumOf([...new Set(Object.values(rules).map(x=>x.targetKind))]),referenceMode:enumOf(['cas','immutable_identity']),objectId:uuid,expectedVersion:nullable(big),subjectId:uuid});
const referencesSchema = obj({schemaCode:{const:PURCHASE_EVIDENCE_CODES.references},...revisionProperty,frame:frameSchema,source:sourceSchema,resolutions:arr(referenceSchema,10000)});
const authorizationSchema = obj({schemaCode:{const:PURCHASE_EVIDENCE_CODES.authorization},...revisionProperty,frame:frameSchema,source:sourceSchema,fieldPaths:arr(str(256),1000),requestSchemaRevisionId:uuid,entryVersion:str(128)});
const writeSchema = obj({table:str(128),operation:enumOf(['insert','update']),before:nullable(rowEnvelopeSchema),after:rowEnvelopeSchema});
const registeredRole=obj({schemaCode:str(256),schemaRevisionId:uuid});
const deferredSchema=obj({profile:{const:'PurchaseAuthorDeferredPhysicalAssembly.local.1'},phase:{const:'after_four_evidence_issuance'},commandRevisionId:uuid,schemaRoles:obj({transport:registeredRole,logical:registeredRole,execution:registeredRole,response:registeredRole,event:registeredRole}),receiptId:uuid,snapshotId:uuid,executionBindingId:uuid,outboxId:uuid,logicalRequestDigest:hash,completedAtSource:{const:'final_server_clock'},evidenceSource:{const:'same_frame_atomic_issued_four_DocRefs'},finalRows:{const:['command_receipt','command_receipt_snapshot','command_execution_binding','outbox_event']},finalDocuments:{const:['business_result','source_used']},finalValidation:{const:'exact_registered_Schema_bytes_digests_full_members_before_atomic_publish'}});
const writePlanSchema = obj({schemaCode:{const:PURCHASE_EVIDENCE_CODES.writePlan},...revisionProperty,frame:frameSchema,source:sourceSchema,references:referencesSchema,writes:arr(writeSchema),businessResultBytes:str(4*1024*1024),physicalAssembly:deferredSchema,draftId:uuid,revisionId:uuid});
export const PURCHASE_EVIDENCE_SCHEMAS = freeze({
 [PURCHASE_EVIDENCE_CODES.source]:sourceSchema,[PURCHASE_EVIDENCE_CODES.authorization]:authorizationSchema,
 [PURCHASE_EVIDENCE_CODES.references]:referencesSchema,[PURCHASE_EVIDENCE_CODES.writePlan]:writePlanSchema,
});
export const PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS=freeze(Object.fromEntries(Object.entries(PURCHASE_EVIDENCE_SCHEMAS).map(([code,schema])=>[code,{$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:mrpmes:local:'+code+':current-assignment.2',...coreCopy(schema)}])));
// Deliberately named local JSONB contracts, never generic "object => typed".
const policyCode='PurchaseAuthorDraftPolicyBody.local.1', scopeCode='PurchaseAuthorFieldScope.local.1', contractCode='PurchaseAuthorDraftPolicyContract.local.1';
export const PURCHASE_EVIDENCE_TYPED_SCHEMAS = freeze({
 [PURCHASE_LOCAL_REGISTRY_CARRIER_CODE]:registryCarrierSchema,
 [policyCode]:obj({schemaCode:{const:policyCode},family:{const:'purchase.request'},allowedCurrencies:arr(str(3),100),ordinaryPurposeAllowed:{type:'boolean'},productionPurposeAllowed:{type:'boolean'},maxLines:{type:'integer',minimum:1,maximum:1000}}),
 [scopeCode]:obj({schemaCode:{const:scopeCode},tenantId:uuid,legalEntityId:uuid,siteId:uuid,purposeCode:str(128),actionCodes:arr(enumOf(['purchase.request.createDraft','purchase.request.reviseDraft']),2),fieldPaths:arr(str(256),1000)}),
 [contractCode]:obj({schemaCode:{const:contractCode},parameterSchemaCode:{const:policyCode},parameterBodyDigest:hash}),
});
// Type and keyword interpreter is closed to the constructors above. Unknown
// keyword/format fails, not silently ignored. Raw imported B is handled by its
// existing accurately pinned consumer instead of this finite interpreter.
function shape(s,x,p='$') {
 const allowed=new Set(['type','properties','required','additionalProperties','const','enum','format','pattern','minLength','maxLength','items','minItems','maxItems','minimum','maximum','anyOf']);
 for (const k of Object.keys(s)) if (!allowed.has(k)) throw Error('unsupported_schema_keyword:'+k);
 let out=[];
 if ('const'in s && !same(s.const,x)) out.push(p+':const');
 if (s.enum && !s.enum.some(v=>same(v,x))) out.push(p+':enum');
 if (s.anyOf && !s.anyOf.some(v=>shape(v,x,p).length===0)) out.push(p+':anyOf');
 const typ=x===null?'null':Array.isArray(x)?'array':typeof x==='number'&&Number.isSafeInteger(x)?'integer':typeof x;
 if(s.type&&s.type!==typ)return [...out,p+':type'];
 if(typ==='object') {
  for(const k of s.required||[])if(!Object.hasOwn(x,k))out.push(p+'.'+k+':required');
  for(const k of Object.keys(x))if(s.properties?.[k])out.push(...shape(s.properties[k],x[k],p+'.'+k));else if(s.additionalProperties===false)out.push(p+'.'+k+':extra');
 }
 if(typ==='array'){
  if(x.length<(s.minItems||0)||x.length>(s.maxItems??Infinity))out.push(p+':length');
  if(s.items)x.forEach((v,i)=>out.push(...shape(s.items,v,p+'/'+i)));
 }
 if(typ==='integer'&&(x<(s.minimum??-Infinity)||x>(s.maximum??Infinity)))out.push(p+':bounds');
 if(typ==='string'){
  if([...x].length<(s.minLength||0)||[...x].length>(s.maxLength??Infinity))out.push(p+':length');
  if(s.pattern&&!exact(new RegExp(s.pattern,'u'),x))out.push(p+':pattern');
  if(s.format==='uuid'&&!uid(x)||s.format==='date-time'&&micros(x)===null)out.push(p+':format');
  if(s.format&&!['uuid','date-time'].includes(s.format))throw Error('unsupported_format');
 }
 return out;
}
function micros(x){
 if(typeof x!=='string')return null;
 const m=/^([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})\.([0-9]{6})Z$/u.exec(x);
 if(!m||m[0]!==x||+m[1].slice(0,4)<1||+m[2]>23||+m[3]>59||+m[4]>59)return null;
 const date=new Date(m[1]+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==m[1])return null;
 return BigInt(date.getTime())*1000n+BigInt(+m[2]*3600 + +m[3]*60 + +m[4])*1000000n+BigInt(m[5]);
}
const within=(at,from,to)=>{const t=micros(at),a=micros(from),b=micros(to);return t!==null&&a!==null&&b!==null&&a<=t&&t<b;};
// Finite SQL CHECK expression interpreter for the currently selected source
// rows. Unsupported tokens/functions stay a gap; never eval or SQL execution.
function finiteCheck(expression,row,columns){
 try{
  const tokens=[];let offset=0;
  while(offset<expression.length){const m=/^(?:\s+|'(?:[^']|'')*'|>=|<=|<>|!=|::|[(),+*=<>~\-]|[0-9]+(?:\.[0-9]+)?|[a-zA-Z_][a-zA-Z_0-9]*)/u.exec(expression.slice(offset));if(!m)throw Error('token');offset+=m[0].length;if(!/^\s+$/u.test(m[0]))tokens.push(m[0]);}
  let p=0;const peek=()=>tokens[p]?.toUpperCase(),take=()=>tokens[p++],eat=t=>peek()===t?(p++,true):false,need=t=>{if(!eat(t))throw Error('expected '+t);};
  const and=(a,b)=>a===false||b===false?false:a===null||b===null?null:true,or=(a,b)=>a===true||b===true?true:a===null||b===null?null:false;
  function atom(){
   let v,t=take();if(t===undefined)throw Error('value');
   if(t==='('){v=logicalOr();need(')');}
   else if(t.startsWith("'"))v=t.slice(1,-1).replaceAll("''", "'");
   else if(/^[0-9]+$/u.test(t))v=BigInt(t);
   else if(t.toUpperCase()==='NULL')v=null;
   else if(t.toUpperCase()==='TRUE'||t.toUpperCase()==='FALSE')v=t.toUpperCase()==='TRUE';
   else if(peek()==='('){take();const args=[];if(!eat(')')){do{args.push(logicalOr());}while(eat(','));need(')');}
    if(t==='num_nonnulls')v=BigInt(args.filter(x=>x!==null).length);
    else if(t==='jsonb_typeof'){const x=args[0];v=x===null?null:Array.isArray(x)?'array':typeof x==='object'?'object':typeof x==='number'?'number':typeof x;}
    else if(t==='coalesce')v=args.find(x=>x!==null)??null;
    else throw Error('function');
   }else if(Object.hasOwn(row,t)){v=row[t];const type=columns.find(c=>c.name===t)?.type;if(v!==null&&['bigint','integer'].includes(type))v=BigInt(v);if(v!==null&&type==='uuid')v=id(v);}
   else throw Error('identifier');
   if(eat('::')){const type=take();if(!['numeric','bigint','integer','text','jsonb'].includes(type))throw Error('cast');if(type==='jsonb'&&typeof v==='string')v=JSON.parse(v);}
   return v;
  }
  function sum(){let a=atom();while(peek()==='+'||peek()==='-'){const op=take(),b=atom();if(a===null||b===null)a=null;else if(typeof a==='bigint'&&typeof b==='bigint')a=op==='+'?a+b:a-b;else throw Error('arithmetic');}return a;}
  function comparison(){let a=sum();if(eat('IS')){const not=eat('NOT');need('NULL');return not?a!==null:a===null;}
   let not=false;if(peek()==='NOT'&&tokens[p+1]?.toUpperCase()==='IN'){p++;not=true;}
   if(eat('IN')){need('(');const list=[];do{list.push(sum());}while(eat(','));need(')');let out=a===null?null:list.some(b=>a===b)?true:list.includes(null)?null:false;return not&&out!==null?!out:out;}
   if(['=','<>','!=','>','>=','<','<=','~'].includes(peek())){const op=take(),b=sum();if(a===null||b===null)return null;if(op==='~'){if(typeof a!=='string'||typeof b!=='string')throw Error('regex type');return new RegExp(b,'u').test(a);}if(op==='=')return a===b;if(op==='<> '||op==='<>'||op==='!=')return a!==b;if(op==='>')return a>b;if(op==='>=')return a>=b;if(op==='<')return a<b;return a<=b;}
   return a;
  }
  function logicalNot(){if(eat('NOT')){const x=logicalNot();return x===null?null:!x;}return comparison();}
  function logicalAnd(){let a=logicalNot();while(eat('AND'))a=and(a,logicalNot());return a;}
  function logicalOr(){let a=logicalAnd();while(eat('OR'))a=or(a,logicalAnd());return a;}
  const value=logicalOr();if(p!==tokens.length||![true,false,null].includes(value))throw Error('unfinished/nonboolean');return {supported:true,value};
 }catch{return {supported:false,value:null};}
}
export function purchaseEvidenceSetQueryDigest(frame,table){
 if(!names.includes(table))throw Error('unknown_source_table');
 return coreDigest('input',{profile:PURCHASE_EVIDENCE_BODY_REVISION,frameId:frame.frameId,ownerId:frame.ownerId,epoch:frame.epoch,tenantId:frame.tenantId,table});
}
const sourceDefinition=table=>catalog.tables[table]?.definition||PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS[table]?.definition||(table==='business_partner'?{columns:[{name:'id',type:'uuid'},{name:'tenant_id',type:'uuid'}],foreign_keys:[{columns:['tenant_id'],target:'tenant',target_columns:['id']}]}:null);
export function decodePurchaseEvidenceIncrementalRow(input){
 const issues=[];let row=null;
 try{
  const e=coreCopy(input),entry=PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS[e.table];
  if(!entry||!same(Object.keys(e).sort(),['canonicalRowBytes','modelPointer','rowDigest','table'])||e.modelPointer!==entry.pointer)throw Error('unregistered_incremental_envelope');
  row=parseCoreJson(e.canonicalRowBytes);if(!row||Array.isArray(row)||!same(Object.keys(row).sort(),entry.definition.columns.map(c=>c.name).sort())||coreCanonical(row)!==e.canonicalRowBytes||nul(row))throw Error('closed_incremental_columns_or_canonical');
  for(const column of entry.definition.columns){const x=row[column.name];if(x===null){if(!column.nullable)throw Error('nonnullable:'+column.name);continue;}let valid=false;const text=/^varchar\(([0-9]+)\)$/u.exec(column.type);
   if(column.type==='uuid')valid=uid(x);else if(column.type==='bigint')valid=typeof x==='string'&&exact(/^(?:0|-?[1-9][0-9]*)$/u,x)&&BigInt(x)>=-(1n<<63n)&&BigInt(x)<(1n<<63n);else if(column.type==='integer')valid=Number.isInteger(x)&&x>=-2147483648&&x<=2147483647;else if(column.type==='timestamptz')valid=micros(x)!==null;else if(column.type==='boolean')valid=typeof x==='boolean';else if(column.type==='text'||text)valid=typeof x==='string'&&(!text||[...x].length<=+text[1]);else throw Error('unsupported_incremental_type:'+column.type);if(!valid)throw Error('incremental_column_type:'+column.name);
  }
  for(const check of entry.definition.check_constraints){const actual=finiteCheck(check.expression,row,entry.definition.columns);if(!actual.supported)throw Error('incremental_CHECK_unimplemented');if(actual.value===false)throw Error('incremental_CHECK_false');}
  if(coreDigest('input',{profile:'q1.purchase.source-row.candidate.1',table:e.table,modelPointer:e.modelPointer,row})!==e.rowDigest)throw Error('incremental_row_digest');
 }catch(error){issues.push({code:'incremental_raw_decode',path:'$',detail:String(error?.message||error)});row=null;}
 return freeze({decoded:issues.length===0,row,issues,scope:'selected161 original full columns and finite CHECKs only; collection/FKs/current terms are separate consumers'});
}
function inspectSourceForeignKeys(raw,frame,carrier,gaps){
 const allRows=new Map([...raw].map(([table,map])=>[table,[...map.values()]])),external=[],verified=[];
 const runtimeSchemas=carrier.schemas.map(s=>({id:s.schemaRevisionId,tenant_id:frame.tenantId,schema_code:s.schemaCode,schema_digest:s.schemaDigest}));
 const runtimeCommands=carrier.commands.map(c=>({id:c.commandRevisionId,tenant_id:frame.tenantId,command_code:c.identity.command,request_schema_id:c.roles.logical.schemaRevisionId,response_schema_id:c.roles.response.schemaRevisionId,event_schema_id:c.roles.event.schemaRevisionId,transport_schema_id:c.roles.transport.schemaRevisionId,execution_schema_id:c.roles.execution.schemaRevisionId}));
 allRows.set('contract_schema_revision',[...(allRows.get('contract_schema_revision')||[]),...runtimeSchemas]);allRows.set('contract_command_revision',[...(allRows.get('contract_command_revision')||[]),...runtimeCommands]);
 const key=(table,columns,values)=>coreCanonical(values.map((v,i)=>{const type=sourceDefinition(table)?.columns.find(c=>c.name===columns[i])?.type;if(v===undefined)return {missingTargetColumn:columns[i]};if(v===null)return null;if(type==='uuid')return id(v);if(type==='bigint')return BigInt(v).toString();const numeric=/^numeric\([0-9]+,([0-9]+)\)$/u.exec(type||'');if(numeric){const [integer,fraction='']=String(v).replace('-','').split('.');return (BigInt(integer+fraction.padEnd(+numeric[1],'0'))*(String(v).startsWith('-')?-1n:1n)).toString();}if(type==='timestamptz'){const x=micros(v);return x===null?v:x.toString();}return v;}));
 const indexes=new Map();
 for(const [table,map]of raw)for(const row of map.values())for(const fk of sourceDefinition(table)?.foreign_keys||[]){
  const values=fk.columns.map(c=>row[c]),nullCount=values.filter(v=>v===null).length,match=(fk.match_type||fk.match||'SIMPLE').toUpperCase();
  if(!['SIMPLE','FULL'].includes(match)){gaps.push({code:'foreign_key_match_mode_not_implemented',path:table+'/'+row.id});continue;}
  if(nullCount){if(match==='FULL'&&nullCount!==values.length)gaps.push({code:'foreign_key_MATCH_FULL_partial_null',path:table+'/'+row.id});continue;} // original nullability already decoded; no NULL used as existence proof.
  const description={fromTable:table,rowId:row.id,columns:fk.columns,target:fk.target,targetColumns:fk.target_columns,values};
  if(!allRows.has(fk.target)){external.push(description);if(fk.target==='position'&&['employment_assignment','employment_assignment_scope'].includes(table))gaps.push({code:'required_authorization_position_parent_outside_capture',path:table+'/'+row.id,foreignKey:description});continue;}
  const cacheKey=fk.target+'|'+fk.target_columns.join(',');let index=indexes.get(cacheKey);
  if(!index){index=new Set(allRows.get(fk.target).map(target=>key(fk.target,fk.target_columns,fk.target_columns.map(c=>target[c]))));indexes.set(cacheKey,index);}
  if(!index.has(key(fk.target,fk.target_columns,values)))gaps.push({code:'captured_fk_target_missing_or_tuple_mismatch',path:table+'/'+row.id,foreignKey:description});
  else verified.push({...description,matchKind:fk.target==='contract_schema_revision'&&runtimeSchemas.some(s=>sameId(s.id,values[fk.target_columns.indexOf('id')]))||fk.target==='contract_command_revision'&&runtimeCommands.some(s=>sameId(s.id,values[fk.target_columns.indexOf('id')]))?'explicit_local_runtime_registration':'same_frame_full_raw_tuple'});
 }
 return {verified,external};
}
function sourceInspect(body,issues,gaps){
 const f=body.frame,sets=new Map(),raw=new Map(),sqlUnverified=[];
 const issue=(code,path)=>issues.push({code,path}); const gap=(code,path)=>gaps.push({code,path});
 let B,L,analyzed;
 try{B=parseCoreJson(body.businessBytes);if(coreCanonical(B)!==body.businessBytes)issue('noncanonical_business_bytes','businessBytes');analyzed=inspectPurchaseBusiness(f.action,B);}catch{issue('invalid_business_bytes','businessBytes');return null;}
 if(!analyzed.originalBusinessShapePassed||!analyzed.candidateDraftProjection){issue('original_B_shape','businessBytes');return null;}
 const T=analyzed.candidateDraftProjection.T;
 try{
  L=parseCoreJson(body.logicalRequestBytes);
  if(!same(Object.keys(L).sort(),['action','authorRevision','idempotencyKey','identity','originalBusiness'])||L.action!==f.action||L.authorRevision!=='Q1-PURCHASE-AUTHOR.local.1'||!same(L.identity,analyzed.identity)||!same(L.originalBusiness,B)||typeof L.idempotencyKey!=='string'||!L.idempotencyKey||[...L.idempotencyKey].length>128||coreCanonical(L)!==body.logicalRequestBytes||sha256(body.logicalRequestBytes)!==f.logicalRequestDigest)issue('full_logical_request_digest_or_identity','logicalRequestBytes');
 }catch{issue('logical_request_invalid_json','logicalRequestBytes');}
 if(analyzed.candidateDraftProjection.representationIssues.length)issue('draft_line_representation','businessBytes');
 if(!same(T.site,f.site))issue('site_frame_mismatch','frame.site');
 for(const set of body.sourceSets){
  if(sets.has(set.table))issue('duplicate_source_table',set.table);sets.set(set.table,set);
  if(set.read.queryDigest!==purchaseEvidenceSetQueryDigest(f,set.table)||set.read.observedAt!==f.observedAt)issue('source_frame_or_predicate',set.table);
  if(set.rows.length!==set.read.rowCount||set.read.rowCount!==set.read.totalCount)gap('read_not_terminal_full_count',set.table);
  const map=new Map();raw.set(set.table,map);
  for(const envelope of set.rows){
   if(envelope.table!==set.table){issue('set_row_table',set.table);continue;}
   let row;
   if(set.table==='business_partner')row=decodeAdditional(envelope,issue);
   else if(PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS[set.table]){const decoded=decodePurchaseEvidenceIncrementalRow(envelope);if(!decoded.decoded){issues.push(...decoded.issues);continue;}row=decoded.row;}
   else{const d=decodeCorePurchaseSourceRow(envelope);if(!d.decoded){issue('raw_decode_failed',set.table);continue;}row=d.row;
    for(const unresolved of d.unresolvedChecks){const outcome=finiteCheck(unresolved.expression,row,catalog.tables[set.table].definition.columns);
     if(!outcome.supported){const pending={table:set.table,rowId:row.id,...unresolved};sqlUnverified.push(pending);gap('raw_CHECK_not_implemented',set.table+'/'+row.id+'/'+unresolved.expression);}
     else if(outcome.value===false)issue('raw_CHECK_false',set.table+'/'+row.id+'/'+unresolved.expression);
    }
   }
   if(!row)continue;
   for(const column of ['created_at','updated_at','validated_at','approved_at','released_at','published_at','submitted_at'])if(row[column]!==undefined&&row[column]!==null){const value=micros(row[column]);if(value===null||value>micros(f.observedAt))issue('captured_current_fact_time_invalid_or_future',set.table+'/'+row.id+'/'+column);}
   if(set.table==='contract_schema_revision'&&micros(row.created_at)!==null&&micros(row.published_at)!==null&&micros(row.created_at)>micros(row.published_at))issue('schema_created_after_publication',set.table+'/'+row.id);
   if(row.tenant_id!==undefined&&!sameId(row.tenant_id,f.tenantId)||set.table==='tenant'&&!sameId(row.id,f.tenantId))issue('cross_tenant_raw',set.table);
   if(!uid(row.id)||map.has(id(row.id)))issue('duplicate_or_missing_row_id',set.table);else map.set(id(row.id),row);
  }
 }
 if(sets.size!==names.length||names.some(n=>!sets.has(n)))gap('all_current_source_sets_required','sourceSets');
 const find=(table,key)=>raw.get(table)?.get(id(key));
 const cells=new Map();
 for(const cell of body.typedCells){
  const key=cell.table+'/'+id(cell.rowId)+'/'+cell.column;if(cells.has(key))issue('duplicate_typed_cell',key);cells.set(key,cell);
  const row=find(cell.table,cell.rowId),def=catalog.tables[cell.table]?.definition;
  if(!row||!def?.columns.some(c=>c.name===cell.column&&c.type==='jsonb')){issue('orphan_typed_cell',key);continue;}
  const schema=PURCHASE_EVIDENCE_TYPED_SCHEMAS[cell.schemaCode],fixed=Object.values(author.entries).find(e=>e.pin.code===cell.schemaCode),registeredRole=roleCatalog.roleSchemas.find(s=>s.code===cell.schemaCode);
  if(!schema&&!fixed&&!registeredRole){gap('named_jsonb_consumer_not_implemented',key);continue;}
  try{
   const v=parseCoreJson(cell.canonicalBodyBytes);
   let valid=schema?shape(schema,v).length===0:false;
   if(fixed&&cell.table==='contract_schema_revision'&&cell.column==='schema_document')valid=same(v,fixed.schema)&&row.schema_code===fixed.pin.code&&row.schema_digest===fixed.pin.schemaDigest;
   if(registeredRole&&cell.table==='contract_schema_revision'&&cell.column==='schema_document')valid=same(v,roleCatalog.resources[cell.schemaCode])&&row.schema_code===registeredRole.code&&row.schema_digest===registeredRole.schemaDigest&&sha256(cell.canonicalBodyBytes)===registeredRole.schemaDigest;
   if(fixed&&cell.table==='domain_draft_revision'&&cell.column==='payload'&&fixed.pin.code===author.schemaPins.bodyCode){const q=inspectPurchaseBusiness('create',{businessDate:row.business_date,reason:'typed row shape check',payload:v});valid=q.originalBusinessShapePassed&&q.candidateDraftProjection?.representationIssues.length===0;}
   if(coreCanonical(v)!==cell.canonicalBodyBytes||!same(v,row[cell.column])||!valid)issue('typed_cell_body_mismatch',key);
  }catch{issue('typed_cell_invalid_json',key);}
 }
 for(const [table,map]of raw)for(const row of map.values())for(const column of catalog.tables[table]?.definition.columns||[]){
  if(column.type==='jsonb'&&!cells.has(table+'/'+id(row.id)+'/'+column.name))gap(row[column.name]===null?'sql_null_vs_json_null_unresolved':'named_jsonb_body_missing',table+'/'+row.id+'/'+column.name);
 }
 const carrier=body.localRegistrations,registeredSchemas=new Map(),registrationIds=new Set(),physicalMirror=[];
 if(!same(carrier.frame,f))issue('local_registry_frame_mismatch','localRegistrations');
 if(micros(carrier.registeredAt)===null||micros(carrier.registeredAt)>micros(f.observedAt))issue('local_registry_registration_future_or_invalid','localRegistrations.registeredAt');
 if(carrier.schemas.length!==14||carrier.commands.length!==2)issue('local_registry_exact_14_and_2','localRegistrations');
 for(const record of carrier.schemas){
  if(registeredSchemas.has(record.schemaCode)||registrationIds.has(id(record.schemaRevisionId)))issue('local_registry_duplicate_schema_or_id',record.schemaCode);
  registeredSchemas.set(record.schemaCode,record);registrationIds.add(id(record.schemaRevisionId));
  const expected=roleCatalog.roleSchemas.find(s=>s.code===record.schemaCode);
  if(!expected||record.schemaDigest!==expected.schemaDigest){issue('local_registry_exact_schema_digest',record.schemaCode);continue;}
  try{
   const document=parseCoreJson(record.schemaDocumentBytes);
   if(coreCanonical(document)!==record.schemaDocumentBytes||sha256(record.schemaDocumentBytes)!==record.schemaDigest||!same(document,roleCatalog.resources[record.schemaCode]))issue('local_registry_exact_schema_document_bytes',record.schemaCode);
   const nulPointers=[];const scan=(v,path='')=>{if(typeof v==='string'&&v.includes('\0'))nulPointers.push(path);else if(v&&typeof v==='object')for(const [k,w]of Object.entries(v))scan(w,path+'/'+k.replaceAll('~','~0').replaceAll('/','~1'));};scan(document);
   physicalMirror.push({schemaCode:record.schemaCode,physical161SchemaMirrorCompatible:nulPointers.length===0,nulValuePointers:nulPointers});
  }catch{issue('local_registry_schema_document_parse',record.schemaCode);}
 }
 const commandByAction=new Map();
 for(const command of carrier.commands){
  const expected=roleCatalog.commands.find(c=>c.action===command.action);
  if(commandByAction.has(command.action)||registrationIds.has(id(command.commandRevisionId)))issue('local_registry_duplicate_command_or_id',command.action);
  commandByAction.set(command.action,command);registrationIds.add(id(command.commandRevisionId));
  if(!expected||!same(command.identity,expected.identity)){issue('local_registry_exact_action_identity',command.action);continue;}
  for(const [role,code]of Object.entries(expected.roles)){const s=registeredSchemas.get(code),target=s&&{schemaCode:s.schemaCode,schemaDigest:s.schemaDigest,schemaRevisionId:s.schemaRevisionId};if(command.roles[role].schemaCode!==code||!target||!same(command.roles[role],target))issue('local_registry_command_role_dependency',command.action+'/'+role);}
 }
 if(registrationIds.has(id(carrier.registryId)))issue('local_registry_identity_collision','localRegistrations.registryId');
 const fkInspection=inspectSourceForeignKeys(raw,f,carrier,gaps);
 const selectedCommand=commandByAction.get(f.action),currentCommand=selectedCommand?{id:selectedCommand.commandRevisionId,command_code:selectedCommand.identity.command,request_schema_id:selectedCommand.roles.logical.schemaRevisionId,response_schema_id:selectedCommand.roles.response.schemaRevisionId,event_schema_id:selectedCommand.roles.event.schemaRevisionId,transport_schema_id:selectedCommand.roles.transport.schemaRevisionId,execution_schema_id:selectedCommand.roles.execution.schemaRevisionId}:null;
 if(!currentCommand||currentCommand.command_code!==L?.identity.command)gap('actual_registered_current_command_not_exact','localRegistrations');
 const obligations=analyzed.referenceObligations.map(ref=>{
  const rule=rules[ref.role],row=find(rule.targetKind,ref.objectId);
  if(!row)gap('reference_target_raw_missing',ref.path);
  if(rule.referenceMode==='cas'){
   const version=ref.expectedVersion??row?.row_version;
   if(!positive(version)||!row||!corePurchaseSourceValueEqual('bigint',version,row.row_version??row.version))issue('reference_cas_observation',ref.path);
  }
  return {...ref,...rule,expectedVersion:rule.referenceMode==='cas'?(ref.expectedVersion??row?.row_version??null):null};
 });
 const subjects=[...(raw.get('business_subject')?.values()||[])];
 for(const ref of obligations){if(subjects.filter(s=>s.subject_kind===ref.targetKind&&sameId(s.object_id,ref.objectId)).length!==1)gap('target_true_subject_not_exact',ref.path);}
 const policy=find('business_rule_revision',T.draftPolicyRevisionId);
 if(policy){
  if(policy.status!=='released'||policy.validated_at===null||policy.approved_by===null||policy.approved_at===null||policy.released_at===null||sameId(policy.approved_by,f.actorId))issue('policy_release_or_independent_approver','draftPolicyRevisionId');
  const vt=micros(policy.validated_at),at=micros(policy.approved_at),rt=micros(policy.released_at),observed=micros(f.observedAt);
  if(vt===null||at===null||rt===null||vt>at||at>rt||rt>observed)issue('policy_real_release_time_order','draftPolicyRevisionId');
  const actor=find('user_account',f.actorId),approver=find('user_account',policy.approved_by);
  if(!actor||!approver||!find('employee',actor.employee_id)||!find('employee',approver.employee_id)||!actor.identity_subject||!approver.identity_subject)gap('policy_approver_account_employee_identity_missing','draftPolicyRevisionId');
  else if(sameId(actor.employee_id,approver.employee_id)||actor.identity_subject===approver.identity_subject)issue('policy_approver_same_person_alias','draftPolicyRevisionId');
  const payload=policy.parameter_payload,contract=policy.contract_snapshot;
  if(payload?.schemaCode!==policyCode||contract?.schemaCode!==contractCode||contract.parameterBodyDigest!==sha256(coreCanonical(payload)))gap('draft_policy_typed_contract_unbound','draftPolicyRevisionId');
  else{
   if(T.lines.length>payload.maxLines)issue('policy_line_limit','lines');
   for(const [i,l]of T.lines.entries()){
    const production=l.purpose==='production';
    if(!production&&!payload.ordinaryPurposeAllowed||production&&!payload.productionPurposeAllowed)issue('purpose_policy_denied','lines/'+i);
    if(!payload.allowedCurrencies.includes(l.currencyCode))issue('currency_policy_denied','lines/'+i);
   }
  }
  const controls=[...(raw.get('rule_revision_control')?.values()||[])].filter(c=>sameId(c.rule_revision_id,policy.id));
  if(controls.length!==1||controls[0].phase!=='released')gap('policy_current_control_not_released','draftPolicyRevisionId');
  // Original161 purpose_code CHECK has only seven engineering/quality names.
  // Its NULL generic binding is legal; never invent a purchase enum value.
  // Local policy family and separate IAM field-purpose carry this author use.
  const bindings=[...(raw.get('business_rule_binding')?.values()||[])].filter(x=>sameId(x.revision_id,policy.id)&&sameId(x.site_id,f.site.id)&&sameId(x.legal_entity_id,f.legalEntityId)&&x.purpose_code===null&&x.status==='active'&&within(f.observedAt,x.starts_at,x.ends_at));
  if(bindings.length!==1)gap('exact_policy_scope_window_binding_missing','draftPolicyRevisionId');
 }else gap('draft_policy_raw_missing','draftPolicyRevisionId');
 if(!find('site',f.site.id)||!find('legal_entity',f.legalEntityId)||!find('tenant',f.tenantId))gap('tenant_site_legal_raw_missing','frame');
 for(const [table,key]of [['site',f.site.id],['legal_entity',f.legalEntityId],['tenant',f.tenantId]]){
  const row=find(table,key);if(row&&row.status!=='active')issue('current_scope_root_inactive',table+'/'+key);
 }
 for(const ref of obligations){const row=find(ref.targetKind,ref.objectId);if(row?.status!==undefined&&['inactive','revoked','retired','cancelled','closed'].includes(row.status))issue('referenced_target_inactive',ref.path);if(ref.role==='requestedSupplier'&&row?.supplier_enabled!==true)issue('supplier_role_not_enabled',ref.path);}
 for(const [i,line]of T.lines.entries()){
  const item=find('item',line.item.id),uom=find('uom',line.quantity.uomId);
  if(!item||!uom)continue;
  if(!sameId(item.primary_uom_id,uom.id))gap('exact_uom_conversion_consumer_required','lines/'+i);
  if(typeof line.quantity.value!=='string'||!exact(/^(?:0|[1-9][0-9]*)(?:\.[0-9]{1,6})?$/u,line.quantity.value)||BigInt(line.quantity.value.replace('.',''))===0n)issue('positive_exact_quantity','lines/'+i);
  else if(!Number.isInteger(uom.scale_digits)||uom.scale_digits<0||uom.scale_digits>6)gap('uom_scale_outside_exact_profile','lines/'+i);
  else{const [integer,fraction='']=line.quantity.value.split('.'),scaled=BigInt(integer)*1000000n+BigInt(fraction.padEnd(6,'0'));if(scaled%(10n**BigInt(6-uom.scale_digits))!==0n)issue('quantity_exceeds_actual_uom_scale','lines/'+i);}
  if(line.requestedPriceUomId!==null&&!sameId(line.requestedPriceUomId,line.quantity.uomId))gap('price_uom_basis_not_implemented','lines/'+i);
 }
 if(f.action==='create'){
  if([...raw.get('domain_draft')?.values()||[]].some(h=>h.draft_kind==='purchase.request'&&h.create_key===L?.idempotencyKey))issue('create_key_already_exists','domain_draft');
 }else{
  const h=find('domain_draft',B.payload.draft.id),r=h&&find('domain_draft_revision',h.current_revision_id);
  if(!h||!r)gap('current_head_revision_missing','domain_draft');
  else if(h.draft_kind!=='purchase.request'||h.state!=='draft'||h.converted_receipt_id!==null||h.version!==B.payload.draft.expectedVersion||!sameId(r.draft_id,h.id)||r.content_digest!==B.payload.contentDigest)issue('old_head_cas_digest_or_parent','domain_draft');
 }
 return {B,L,T,analyzed,raw,find,obligations,subjects,sqlUnverified,currentCommand,physicalMirror,localSchemaCount:carrier.schemas.length,localCommandCount:carrier.commands.length,fkInspection};
}
function referencesInspect(body,ctx,issues,gaps){
 const issue=(code,path)=>issues.push({code,path});
 if(!same(body.frame,body.source.frame))issue('reference_source_frame','frame');
 const actual=new Map();
 for(const ref of body.resolutions){if(actual.has(ref.path))issue('duplicate_reference_path',ref.path);actual.set(ref.path,ref);}
 if(actual.size!==ctx.obligations.length||ctx.obligations.some(r=>!actual.has(r.path)))issue('full_reference_set_not_exact','resolutions');
 if(!same(body.resolutions.map(r=>r.path),ctx.obligations.map(r=>r.path)))issue('reference_natural_traversal_order','resolutions');
 for(const expected of ctx.obligations){
  const x=actual.get(expected.path);if(!x)continue;
  for(const k of ['lineKey','role','targetKind','referenceMode','expectedVersion'])if(!same(x[k],expected[k]))issue('typed_reference_role_mode_or_version',expected.path+'/'+k);
  if(!sameId(x.objectId,expected.objectId))issue('typed_reference_object',expected.path);
  const s=ctx.find('business_subject',x.subjectId);
  if(!s||s.subject_kind!==x.targetKind||!sameId(s.object_id,x.objectId))issue('typed_reference_true_subject',expected.path);
 }
}
function authorizationInspect(body,ctx,issues,gaps){
 const f=body.frame,issue=(code,path)=>issues.push({code,path}),gap=(code,path)=>gaps.push({code,path});
 if(!same(f,body.source.frame))issue('authorization_source_frame','frame');
 for(const setCode of PURCHASE_AUTHORIZATION_SEMANTIC_SET_CODES)gap('modern_authorization_query_definition_watermark_and_full_set_missing',setCode);
 gap('modern_access_policy_body_2_schema_document_digest_and_consumer_not_bound','access_policy_revision.body_schema_revision_id/body_document_revision_id/body_digest');
 for(const table of PURCHASE_EVIDENCE_IAM_TABLES)if(!ctx.raw.has(table))gap('modern_iam_set_missing',table);
 const account=ctx.find('user_account',f.actorId),employee=account&&ctx.find('employee',account.employee_id);
 if(!account||!employee||account.status!=='active'||employee.status!=='active')gap('active_account_employee_mapping','actorId');
 const rows=n=>[...(ctx.raw.get(n)?.values()||[])];
 const command=f.action==='create'?'purchase.request.createDraft':'purchase.request.reviseDraft';
 if(!ctx.currentCommand||!sameId(body.requestSchemaRevisionId,ctx.currentCommand.request_schema_id))issue('authorization_actual_logical_schema_registration','requestSchemaRevisionId');
 const assignments=rows('access_role_assignment').filter(a=>sameId(a.user_id,f.actorId));
 const relevant=[],currentAssignmentObservations=[];
 for(const a of assignments){
  const ac=ctx.find('access_authority_control',a.assignment_control_id),rr=ac&&ctx.find('access_assignment_revision',ac.current_assignment_revision_id);
  const roleControls=rows('access_authority_control').filter(c=>c.owner_kind==='role'&&sameId(c.role_id,a.role_id));
  if(!ac||ac.owner_kind!=='assignment'||!sameId(ac.assignment_id,a.id)){issue('assignment_control_exact_assignment_root',a.id);continue;}
  if(!rr){gap('current_assignment_revision_missing',a.id);currentAssignmentObservations.push({assignmentId:a.id,currentRevisionId:ac.current_assignment_revision_id,status:'missing_773'});continue;}
  if(!sameId(rr.assignment_id,a.id)||!sameId(rr.user_id,a.user_id)||!sameId(rr.role_id,a.role_id)){issue('current_assignment_revision_assignment_user_role_parent',rr.id);continue;}
  const currentWindow=rr.validity_mode==='finite'&&within(f.observedAt,rr.valid_from,rr.valid_until);
  currentAssignmentObservations.push({assignmentId:a.id,currentRevisionId:rr.id,scopeRevisionId:rr.scope_revision_id,validFrom:rr.valid_from,validUntil:rr.valid_until,status:currentWindow?'current_window_open':'current_window_closed_or_unknown'});
  if(ac.state!=='active'||!currentWindow||roleControls.length!==1||roleControls[0].state!=='active')continue;
  const currentScope=ctx.find('access_scope_revision',rr.scope_revision_id);
  if(!currentScope){gap('current_assignment_scope_missing',rr.id);continue;}
  const role=ctx.find('access_role_revision',roleControls[0].current_role_revision_id);if(!role||!sameId(role.role_id,a.role_id))continue;
  if(!sameId(role.role_control_id,roleControls[0].id)){issue('role_revision_role_control_composite_parent',role.id);continue;}
  for(const rule of rows('access_role_rule').filter(r=>sameId(r.role_revision_id,role.id)&&r.entry_kind==='command'&&r.entry_code===command&&r.entry_version===body.entryVersion&&sameId(r.request_schema_revision_id,body.requestSchemaRevisionId)&&r.purpose_code===f.purposeCode)){
   if(!sameId(rule.role_id,role.role_id)){issue('role_rule_role_revision_composite_parent',rule.id);continue;}
   const scope=ctx.find('access_scope_revision',rule.scope_revision_id),policy=ctx.find('access_policy_revision',rule.policy_revision_id);
   const selectors=rows('access_scope_selector').filter(s=>sameId(s.scope_revision_id,rule.scope_revision_id));
   if(!scope||!policy||scope.selector_count!==selectors.length||policy.status!=='active'||!within(f.observedAt,policy.valid_from,policy.valid_to))continue;
   if(!sameId(policy.subject_role_id,a.role_id)||policy.field_purpose!==f.purposeCode||policy.action_code!==command||scope.purpose_code!==f.purposeCode||scope.resource_kind!==rule.resource_kind||policy.resource_kind!==rule.resource_kind)continue;
   const controlPredicates=[c=>c.owner_kind==='tenant_domain'&&c.domain_code==='purchase',c=>c.owner_kind==='principal'&&sameId(c.principal_user_id,f.actorId),c=>c.owner_kind==='policy'&&sameId(c.policy_revision_id,policy.id)];
   if(controlPredicates.some(predicate=>{const selected=rows('access_authority_control').filter(predicate);return selected.length!==1||selected[0].state!=='active';}))continue;
   const p=policy.scope_schema;
   if(p?.schemaCode!==scopeCode||!sameId(p.tenantId,f.tenantId)||!sameId(p.legalEntityId,f.legalEntityId)||!sameId(p.siteId,f.site.id)||p.purposeCode!==f.purposeCode||!p.actionCodes.includes(command))continue;
   const coveredFields=body.fieldPaths.filter(k=>p.fieldPaths.includes(k));
   if(rule.rule_effect==='deny'?coveredFields.length===0:coveredFields.length!==body.fieldPaths.length)continue;
   const unknownSelector=selectors.some(s=>!['site','employee'].includes(s.selector_kind));
   if(unknownSelector){gap('scope_selector_kind_not_implemented',scope.id);continue;}
   if(scope.match_mode!=='and_dimensions_or_values'||!selectors.length||!['site','employee'].filter(kind=>selectors.some(s=>s.selector_kind===kind)).every(kind=>selectors.some(s=>s.selector_kind===kind&&(kind==='site'?sameId(s.site_id,f.site.id):employee&&sameId(s.employee_id,employee.id)))))continue;
   const currentSelectors=rows('access_scope_selector').filter(s=>sameId(s.scope_revision_id,currentScope.id));
   if(currentScope.resource_kind!==rule.resource_kind||currentScope.purpose_code!==f.purposeCode||currentScope.selector_count!==currentSelectors.length||currentScope.match_mode!=='and_dimensions_or_values'||!currentSelectors.length)continue;
   if(currentSelectors.some(s=>!['site','employee'].includes(s.selector_kind))){gap('current_assignment_selector_kind_not_implemented',currentScope.id);continue;}
   if(!['site','employee'].filter(kind=>currentSelectors.some(s=>s.selector_kind===kind)).every(kind=>currentSelectors.some(s=>s.selector_kind===kind&&(kind==='site'?sameId(s.site_id,f.site.id):employee&&sameId(s.employee_id,employee.id)))))continue;
   relevant.push(rule);
  }
 }
 if(!same([...body.fieldPaths].sort(),['/businessDate','/payload','/reason']))issue('field_purpose_set_not_exact','fieldPaths');
 if(relevant.some(r=>r.rule_effect==='deny'))issue('current_iam_deny','access_role_rule');
 if(!relevant.some(r=>r.rule_effect==='allow'))gap('current_iam_no_exact_allow','access_role_rule');
 // Employee.department_id alone never establishes employment/site/legal scope.
 const jobs=rows('employment_assignment').filter(j=>employee&&sameId(j.employee_id,employee.id)&&sameId(j.legal_entity_id,f.legalEntityId)&&within(f.observedAt,j.effective_from_at,j.effective_to_at));
 for(const j of jobs)for(const s of rows('employment_assignment_scope').filter(s=>sameId(s.assignment_id,j.id)))if(!sameId(s.legal_entity_id,j.legal_entity_id)||!sameId(s.position_id,j.position_id))issue('employment_scope_assignment_legal_position_composite_parent',s.id);
 if(!jobs.some(j=>rows('employment_assignment_scope').some(s=>sameId(s.assignment_id,j.id)&&sameId(s.legal_entity_id,j.legal_entity_id)&&sameId(s.position_id,j.position_id)&&sameId(s.site_id,f.site.id)&&s.status==='active'&&within(f.observedAt,s.effective_from_at,s.effective_to_at))))gap('current_employment_site_legal_window','employment_assignment_scope');
 return {decision:'incomplete',currentAssignmentObservations,observedLegacyOrLocalRuleIds:relevant.map(r=>r.id),observedDenyRuleIds:relevant.filter(r=>r.rule_effect==='deny').map(r=>r.id),scope:'773/current-head relationship observation only; scope_schema and historical action_code are NOT modern access-policy-body.2 authority'};
}
function writeInspect(body,ctx,issues,gaps){
 const issue=(code,path)=>issues.push({code,path}),gap=(code,path)=>gaps.push({code,path});
 if(!same(body.frame,body.source.frame)||!same(body.frame,body.references.frame)||!same(body.source,body.references.source))issue('write_plan_torn_evidence_frame','frame');
 referencesInspect(body.references,ctx,issues,gaps);
 const after=new Map(),writes=[];
 for(const w of body.writes){
  if(!['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference','business_subject','business_state_event'].includes(w.table)){gap('write_table_complete_raw_consumer_not_implemented',w.table);continue;}
  const d=decodeCorePurchaseSourceRow(w.after);if(w.table!==w.after.table||!d.decoded){issue('write_after_raw_invalid',w.table);continue;}
  const row=d.row,key=w.table+'/'+id(row.id);if(after.has(key))issue('duplicate_write_row',key);after.set(key,row);writes.push({table:w.table,row});
  if(!sameId(row.tenant_id,body.frame.tenantId))issue('write_cross_tenant',key);
  if(w.operation==='insert'&&w.before!==null||w.operation==='update'&&w.before===null)issue('write_operation_before',key);
  if(w.operation==='insert'&&ctx.find(w.table,row.id))issue('known_existing_insert_pk_conflict',key);
  if(w.operation==='update'){
   const old=decodeCorePurchaseSourceRow(w.before);if(!old.decoded||w.before.table!==w.table||!sameId(old.row.id,row.id)||!same(old.row,ctx.find(w.table,row.id)))issue('write_before_not_actual_frame',key);
   if(w.table!=='domain_draft')issue('immutable_history_update',key);
   else if(old.decoded)for(const column of Object.keys(old.row))if(!['version','current_revision_id','state'].includes(column)&&!same(old.row[column],row[column]))issue('immutable_head_identity_or_creator_changed',key+'/'+column);
  }
 }
 const select=n=>writes.filter(x=>x.table===n).map(x=>x.row),heads=select('domain_draft'),revisions=select('domain_draft_revision'),lines=select('domain_draft_line'),refs=select('domain_draft_reference');
 if(heads.length!==1||revisions.length!==1){issue('single_head_and_new_revision','writes');return;}
 const h=heads[0],r=revisions[0];
 if(!sameId(h.id,body.draftId)||!sameId(r.id,body.revisionId)||!sameId(r.draft_id,h.id)||!sameId(h.current_revision_id,r.id)||h.state!=='draft'||h.draft_kind!=='purchase.request')issue('write_current_head_parent','writes');
 if(body.frame.action==='create'){
  if(h.version!=='1'||r.revision_no!==1||r.previous_revision_id!==null)issue('create_birth_versions','writes');
  if(h.create_key!==ctx.L.idempotencyKey||!sameId(h.creator_id,body.frame.actorId))issue('create_actual_key_creator','writes');
 }else{
  if(!sameId(body.draftId,ctx.B.payload.draft.id))issue('revise_selected_draft_identity','writes');
  const old=ctx.find('domain_draft',body.draftId),prior=old&&ctx.find('domain_draft_revision',old.current_revision_id);
  if(!old||!prior||h.version!==String(BigInt(old.version)+1n)||r.revision_no!==prior.revision_no+1||!sameId(r.previous_revision_id,prior.id))issue('revise_cas_previous','writes');
 }
 if(!same(r.payload,ctx.T)||!sameId(r.legal_entity_id,body.frame.legalEntityId)||r.business_date!==ctx.B.businessDate)issue('new_revision_exact_T_scope_date','writes');
 if(lines.length!==ctx.T.lines.length||new Set(lines.map(l=>l.client_line_key)).size!==lines.length)issue('all_stable_lines_not_exact','writes');
 for(const line of ctx.T.lines){const matches=lines.filter(l=>l.client_line_key===line.clientLineKey);if(matches.length!==1||!same(matches[0].line_payload,line)||!sameId(matches[0].draft_revision_id,r.id)||matches[0].line_kind!=='flat'||matches[0].parent_line_id!==null||matches[0].parent_line_kind!==null)issue('line_exact_payload_and_parent',line.clientLineKey);}
 if(refs.length!==body.references.resolutions.length)issue('all_draft_references_not_exact','writes');
 for(const ref of body.references.resolutions){const matches=refs.filter(x=>x.reference_path===ref.path);if(matches.length!==1){issue('raw_reference_path_not_exact',ref.path);continue;}const x=matches[0];if(!sameId(x.draft_revision_id,r.id)||!sameId(x.subject_id,ref.subjectId)||x.target_kind!==ref.targetKind||x.reference_mode!==ref.referenceMode||x.expected_version!==ref.expectedVersion||x.content_schema_revision_id!==null||x.content_digest!==null)issue('raw_reference_role_parent',ref.path);}
 const lineSchemaRows=[...(ctx.raw.get('contract_schema_revision')?.values()||[])].filter(s=>s.schema_code===author.schemaPins.lineCode&&s.schema_digest===author.schemaPins.lineDigest&&s.validation_status==='validated');
 const bodySchemaRows=[...(ctx.raw.get('contract_schema_revision')?.values()||[])].filter(s=>s.schema_code===author.schemaPins.bodyCode&&s.schema_digest===author.schemaPins.bodyDigest&&s.validation_status==='validated');
 if(bodySchemaRows.length!==1||lineSchemaRows.length!==1)gap('registered_body_line_schema_rows_not_exact','contract_schema_revision');
 else{
  if(!sameId(r.schema_revision_id,bodySchemaRows[0].id))issue('revision_body_schema_role','writes');
  for(const l of lines)if(!sameId(l.schema_revision_id,lineSchemaRows[0].id))issue('line_schema_role','writes');
 }
 const lineProjections=ctx.T.lines.map(linePayload=>({lineSchema:{code:author.schemaPins.lineCode,digest:author.schemaPins.lineDigest},clientLineKey:linePayload.clientLineKey,lineKind:'flat',linePayload}));
 for(const p of lineProjections){const l=lines.find(x=>x.client_line_key===p.clientLineKey);if(l&&l.line_digest!==purchaseAuthorDigest('line',p))issue('line_digest_recomputed',p.clientLineKey);}
 const logicalReferences=body.references.resolutions.map(({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion})=>({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion}));
 const expectedContent={schemaPins:author.schemaPins,tenantId:body.frame.tenantId,legalEntityId:body.frame.legalEntityId,businessDate:ctx.B.businessDate,T:ctx.T,lines:lineProjections,references:logicalReferences};
 if(r.content_digest!==purchaseAuthorDigest('content',expectedContent))issue('complete_content_digest_recomputed','writes');
 for(const ref of body.references.resolutions){const x=refs.find(x=>x.reference_path===ref.path);if(!x)continue;const line=ref.lineKey===null?null:lines.find(l=>l.client_line_key===ref.lineKey);if(x.purpose!==body.frame.purposeCode||x.reference_kind!==ref.role||(line?!sameId(x.draft_line_id,line.id):x.draft_line_id!==null))issue('raw_reference_line_and_purpose',ref.path);}

 const subjects=select('business_subject').filter(s=>s.subject_kind==='domain_draft'&&sameId(s.object_id,h.id));
 const existing=ctx.subjects.filter(s=>s.subject_kind==='domain_draft'&&sameId(s.object_id,h.id));
 if(subjects.length+existing.length!==1)gap('draft_true_subject_not_exact','writes');
 const subject=subjects[0]||existing[0],events=select('business_state_event');
 if(events.length!==1||!subject||!sameId(events[0].subject_id,subject.id))issue('state_event_true_subject','writes');
 const priorEvents=[...(ctx.raw.get('business_state_event')?.values()||[])].filter(e=>subject&&sameId(e.subject_id,subject.id));
 const maxSequence=priorEvents.reduce((n,e)=>BigInt(e.sequence_no)>n?BigInt(e.sequence_no):n,0n);
 if(events[0]&&events[0].sequence_no!==String(maxSequence+1n))issue('actual_state_event_sequence','writes');
 let br;
 try{br=parseCoreJson(body.businessResultBytes);if(coreCanonical(br)!==body.businessResultBytes)issue('business_result_noncanonical','businessResultBytes');}catch{issue('business_result_invalid_json','businessResultBytes');return;}
 const brKeys=['draftId','draftVersion','currentRevisionId','contentDigest','formalObjectsCreated','committedBusinessObjects','authorRevision','action','bodySchemaRevisionId','lineSchemaRevisionId','scopeDigest'];
 if(!br||!same(Object.keys(br).sort(),brKeys.sort())||br.action!==body.frame.action||br.authorRevision!=='Q1-PURCHASE-AUTHOR.local.1'||!sameId(br.draftId,h.id)||!sameId(br.currentRevisionId,r.id)||br.draftVersion!==h.version||br.contentDigest!==r.content_digest||br.formalObjectsCreated!==false||!sameId(br.bodySchemaRevisionId,r.schema_revision_id)||lines.some(l=>!sameId(br.lineSchemaRevisionId,l.schema_revision_id))||br.scopeDigest!==derivePurchaseEvidenceScopeDigest(body.source))issue('business_result_actual_rows_and_scope','businessResultBytes');
 const expectedCommitted=writes.filter(x=>['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference'].includes(x.table)).map(x=>x.table+'/'+id(x.row.id)).sort();
 const committed=br.committedBusinessObjects;
 if(!Array.isArray(committed)||!same(committed.map(x=>x.objectType+'/'+id(x.objectKey?.id)).sort(),expectedCommitted)||committed.some(x=>!sameId(x.objectKey?.tenant_id,body.frame.tenantId)||(x.objectType==='domain_draft'?(x.version!==h.version||x.versionColumn!=='version'||x.versionKind!=='physical_column'):x.versionKind!=='no_independent_version')))issue('actual_committed_object_set','businessResultBytes');
 if(Array.isArray(committed))for(const item of committed){const keys=item.objectType==='domain_draft'?['objectType','objectKey','versionKind','version','versionColumn']:['objectType','objectKey','versionKind'];if(!same(Object.keys(item).sort(),keys.sort())||!item.objectKey||!same(Object.keys(item.objectKey).sort(),['id','tenant_id']))issue('committed_object_closed_shape','businessResultBytes');}
 const assembly=body.physicalAssembly;
 if(assembly.logicalRequestDigest!==body.frame.logicalRequestDigest||!sameId(assembly.commandRevisionId,r.command_revision_id))issue('deferred_actual_input_binding','physicalAssembly');
 if(!ctx.currentCommand||!sameId(assembly.commandRevisionId,ctx.currentCommand.id))issue('deferred_actual_command_registration','physicalAssembly');
 for(const role of ['transport','logical','execution','response','event'])if(assembly.schemaRoles[role].schemaCode!==`urn:mrpmes:local-candidate:purchase-author-command:2:${body.frame.action}.${role}`)issue('deferred_registered_role_code','physicalAssembly/'+role);
 if(ctx.currentCommand)for(const [role,column]of [['transport','transport_schema_id'],['logical','request_schema_id'],['execution','execution_schema_id'],['response','response_schema_id'],['event','event_schema_id']])if(!sameId(assembly.schemaRoles[role].schemaRevisionId,ctx.currentCommand[column]))issue('deferred_actual_schema_registration','physicalAssembly/'+role);
 // No final E, final E hash, issued evidence DocRef or full response belongs in
 // this plan. The actual final assembler runs AFTER the four originals exist.
}
export function derivePurchaseEvidenceScopeDigest(sourceBody){
 const f=sourceBody.frame;
 const fieldPurposeContextDigest=sha256(coreCanonical({purposeCode:f.purposeCode,fieldPaths:['/businessDate','/payload','/reason']}));
 const authoritySets=sourceBody.sourceSets.filter(s=>PURCHASE_EVIDENCE_IAM_TABLES.includes(s.table)).map(s=>({table:s.table,rows:s.rows})).sort((a,b)=>a.table<b.table?-1:a.table>b.table?1:0);
 const authorizationContextDigest=sha256(coreCanonical({frame:f,authoritySets}));
 return purchaseAuthorDigest('scope',{tenantId:f.tenantId,legalEntityId:f.legalEntityId,site:f.site,purposeCode:f.purposeCode,fieldPurposeContextDigest,authorizationContextDigest});
}
export function inspectPurchaseEvidenceBody(schemaCode,body){
 const issues=[],gaps=[];let value,ctx;
 const result=shapeValid=>freeze({status:!shapeValid||issues.length?'rejected':gaps.length?'incomplete':'content_consistent',shapeValid,semanticConsistent:shapeValid&&issues.length===0,issues,gaps,derived:ctx?{bodyRevision:PURCHASE_EVIDENCE_BODY_REVISION,tableCount:ctx.raw.size,referenceObligationCount:ctx.obligations.length,localFrameId:value.frame.frameId,unverifiedOriginalSQLChecks:ctx.sqlUnverified,foreignKeys:ctx.fkInspection,authorization:ctx.authorization||null,
  localRuntimeRegistrations:{schemaCount:ctx.localSchemaCount,commandCount:ctx.localCommandCount,physical161SchemaMirrors:ctx.physicalMirror,scope:'actual local registry carrier; never current161 formal registration or SQL writer'},
  applicability:{profile:PURCHASE_EVIDENCE_BODY_REVISION,capturedTableCount:ctx.raw.size,physicalIamTableCount:PURCHASE_EVIDENCE_IAM_TABLES.length,semanticAuthorizationSetCount:PURCHASE_AUTHORIZATION_SEMANTIC_SET_CODES.length,materializationAndSubmitChecks:'outside_this_author_action_not_a_pass',productionReferenceRequired:ctx.T.lines.some(l=>l.purpose==='production'),supplierReferenceRequired:ctx.T.lines.some(l=>l.requestedSupplier!==undefined&&l.requestedSupplier!==null),uomConversionRequired:ctx.T.lines.some(l=>{const item=ctx.find('item',l.item.id);return item&&!sameId(item.primary_uom_id,l.quantity.uomId);})},
  pending:schemaCode===PURCHASE_EVIDENCE_CODES.writePlan?['after_actual_four_originals_issue_generate_and_validate_final_registered_T_E_R_event_221_641_847_outbox_in_one_work_unit']:[],
  qualificationBoundary:'content_consistency_only; actual store private capture/registration/issuer/epoch and final assembler are separate required consumers'}:null});
 try{
  if(typeof schemaCode!=='string'||!Object.hasOwn(PURCHASE_EVIDENCE_SCHEMAS,schemaCode)){issues.push({code:'unregistered_evidence_schema',path:'schemaCode'});return result(false);}
  value=coreCopy(body);if(nul(value)){issues.push({code:'pg_nul',path:'$'});return result(false);}
  const errors=shape(PURCHASE_EVIDENCE_SCHEMAS[schemaCode],value);if(errors.length){issues.push(...errors.map(path=>({code:'closed_body_shape',path})));return result(false);}
  ctx=sourceInspect(schemaCode===PURCHASE_EVIDENCE_CODES.source?value:value.source,issues,gaps);if(!ctx)return result(true);
  if(schemaCode===PURCHASE_EVIDENCE_CODES.authorization)ctx.authorization=authorizationInspect(value,ctx,issues,gaps);
  if(schemaCode===PURCHASE_EVIDENCE_CODES.references)referencesInspect(value,ctx,issues,gaps);
  if(schemaCode===PURCHASE_EVIDENCE_CODES.writePlan)writeInspect(value,ctx,issues,gaps);
  return result(true);
 }catch(e){issues.push({code:'evidence_decode_or_budget_unavailable',path:'$',detail:String(e?.message||e)});return result(false);}
}

// business_partner is the precise original161 /tables/13 expansion of the old
// 58-table reader, kept here rather than editing that frozen reader/catalog.
function decodeAdditional(envelope,issue){
 try{
  const row=parseCoreJson(envelope.canonicalRowBytes),keys=['id','tenant_id','created_at','updated_at','row_version','code','name','tax_no','customer_enabled','supplier_enabled','subcontractor_enabled','currency_code','payment_terms_days','status'];
  if(envelope.modelPointer!=='/tables/13'||coreCanonical(row)!==envelope.canonicalRowBytes||!same(Object.keys(row).sort(),keys.sort())||!uid(row.id)||!uid(row.tenant_id)||!positive(row.row_version)||micros(row.created_at)===null||micros(row.updated_at)===null)throw Error('columns/type');
  for(const [key,max]of [['code',64],['name',200],['currency_code',3]])if(typeof row[key]!=='string'||[...row[key]].length>max)throw Error('varchar');
  if(row.tax_no!==null&&(typeof row.tax_no!=='string'||[...row.tax_no].length>64)||!['active','inactive'].includes(row.status)||!Number.isInteger(row.payment_terms_days)||row.payment_terms_days<0||row.payment_terms_days>2147483647||['customer_enabled','supplier_enabled','subcontractor_enabled'].some(k=>typeof row[k]!=='boolean')||nul(row))throw Error('types');
  const digest=coreDigest('input',{profile:'q1.purchase.source-row.candidate.1',table:'business_partner',modelPointer:'/tables/13',row});if(digest!==envelope.rowDigest)throw Error('digest');
  return row;
 }catch{issue('business_partner_original13_decode','business_partner');return null;}
}

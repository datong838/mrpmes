import rowSchema from './corePurchaseSubmit161Rows.schema.json' with {type:'json'};
import rawSchema from './corePurchaseSubmit161Raw.schema.json' with {type:'json'};
import {coreCanonical,coreCopy,parseCoreJson} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
freeze(rowSchema);freeze(rawSchema);
export const PURCHASE_SUBMIT161_ROW_PROFILE='LOCAL-PURCHASE-SUBMIT161-ROW.1';
export const PURCHASE_SUBMIT161_MODEL_SHA256=rowSchema['x-model-sha256'];
export const PURCHASE_SUBMIT161_LAYOUT_DIGEST=rowSchema['x-layout-digest'];
export const PURCHASE_SUBMIT161_TABLES=Object.freeze(Object.keys(rowSchema.$defs).filter(k=>!k.startsWith('__')));
export const PURCHASE_SUBMIT161_ROW_SOURCE=freeze({modelSHA256:PURCHASE_SUBMIT161_MODEL_SHA256,layoutDigest:PURCHASE_SUBMIT161_LAYOUT_DIGEST,tableCount:PURCHASE_SUBMIT161_TABLES.length,rowProfile:PURCHASE_SUBMIT161_ROW_PROFILE,rowsURI:rowSchema.$id,rawURI:rawSchema.$id,old151Compatibility:false,finalDigestCompatibilityProven:false});
const own=(x,k)=>Object.hasOwn(x,k),exact=(r,x)=>typeof x==='string'&&r.exec(x)?.[0]===x;
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu,HASH=/^[0-9a-f]{64}$/u;
const bigint=x=>exact(/^(?:0|-?[1-9][0-9]*)$/u,x)&&BigInt(x)>=-(1n<<63n)&&BigInt(x)<(1n<<63n);
const noNul=x=>typeof x==='string'?!x.includes('\u0000'):x&&typeof x==='object'?Object.keys(x).every(k=>!k.includes('\u0000')&&noNul(x[k])):true;
function date(x){return typeof x==='string'&&x.length===10&&+x.slice(0,4)>0&&isCalendarDate(x);}
function time(x){if(typeof x!=='string')return false;const m=/^(\d{4}-\d{2}-\d{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})(?:\.[0-9]{1,6})?(Z|[+-]([0-9]{2}):([0-9]{2}))$/u.exec(x);return !!m&&m[0]===x&&date(m[1])&&+m[2]<24&&+m[3]<60&&+m[4]<60&&+(m[6]||0)<=15&&+(m[7]||0)<60&&Number.isSafeInteger(Date.parse(x));}
function decimal(x,p,s){if(!exact(/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/u,x))return false;const u=x.startsWith('-')?x.slice(1):x,[i,f='']=u.split('.');return i.length<=p-s&&f.length<=s&&!(x.startsWith('-')&&/^0(?:\.0+)?$/u.test(u));}
function scalar(type,x){
 if(type==='uuid')return exact(UUID,x);if(type==='bigint')return bigint(x);
 if(type==='integer'||type==='smallint')return Number.isSafeInteger(x)&&!Object.is(x,-0)&&x>=(type==='integer'?-2147483648:-32768)&&x<=(type==='integer'?2147483647:32767);
 if(type==='boolean')return typeof x==='boolean';if(type==='date')return date(x);if(type==='timestamptz'||type==='timestamptz(6)')return time(x);
 if(type==='text')return typeof x==='string'&&noNul(x);if(type==='jsonb')return noNul(x); // JSON shape already coreCopy checked; named contents stay unproven.
 if(type==='bytea')return exact(/^\\x(?:[0-9a-f]{2})*$/u,x);
 let m=/^(?:varchar|char)\(([0-9]+)\)$/u.exec(type);if(m)return typeof x==='string'&&noNul(x)&&[...x].length<=+m[1];
 m=/^numeric\(([0-9]+),([0-9]+)\)$/u.exec(type);if(m)return decimal(x,+m[1],+m[2]);
 if(type==='text[]'||type==='varchar(64)[]')return Array.isArray(x)&&x.every(v=>v===null||scalar(type.slice(0,-2),v));return null;
}
function definition(table){if(typeof table!=='string'||!PURCHASE_SUBMIT161_TABLES.includes(table))throw Error('unregistered_submit161_table');return rowSchema.$defs[table];}
function decodedRow(table,input){const def=definition(table),issues=[],typedJsonbPending=[];let row;try{row=coreCopy(input);}catch{return {row:null,issues:[{code:'non_json_or_unsafe_row'}],typedJsonbPending};}
 if(!row||typeof row!=='object'||Array.isArray(row))return {row:null,issues:[{code:'row_object_required'}],typedJsonbPending};
 if(!noNul(row))issues.push({code:'postgresql_NUL_unrepresentable'});
 for(const k of Object.keys(row))if(!own(def.properties,k))issues.push({code:'unknown_column',column:k});
 for(const k of def.required){if(!own(row,k)){issues.push({code:'missing_column',column:k});continue;}const scalarKey=def.properties[k].$ref.split('/').at(-1),c=rowSchema['x-scalar-types'][scalarKey],v=row[k];
  if(c.type==='jsonb'){typedJsonbPending.push({column:k,reason:v===null?'sql-null-vs-json-null; named_jsonb_content_not_bound':'named_jsonb_content_not_bound'});if(v===null)continue;}
  if(v===null){if(!c.nullable)issues.push({code:'non_nullable_SQL_NULL',column:k});continue;}
  const valid=scalar(c.type,v);if(valid!==true)issues.push({code:valid===null?'unsupported_type':'scalar_type_or_range',column:k,type:c.type});
 }
 return {row,issues,typedJsonbPending};
}
export function purchaseSubmit161RowDigest(table,row){const def=definition(table),safe=coreCopy(row);return sha256(coreCanonical({profile:PURCHASE_SUBMIT161_ROW_PROFILE,modelSHA256:PURCHASE_SUBMIT161_MODEL_SHA256,table,modelPointer:def['x-model-pointer'],row:safe}));}
export function decodePurchaseSubmit161Row(input){let e,def,row=null,issues=[],typedJsonbPending=[];try{e=coreCopy(input);if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).sort().join('|')!==['canonicalRowBytes','modelPointer','rowDigest','table'].sort().join('|'))throw Error('closed_row_envelope');def=definition(e.table);if(e.modelPointer!==def['x-model-pointer'])issues.push({code:'model_pointer'});if(!exact(HASH,e.rowDigest))issues.push({code:'row_digest_shape'});if(typeof e.canonicalRowBytes!=='string')throw Error('row_bytes_required');const parsed=parseCoreJson(e.canonicalRowBytes);if(coreCanonical(parsed)!==e.canonicalRowBytes)issues.push({code:'noncanonical_row_bytes'});const d=decodedRow(e.table,parsed);row=d.row;issues.push(...d.issues);typedJsonbPending=d.typedJsonbPending;if(row&&purchaseSubmit161RowDigest(e.table,row)!==e.rowDigest)issues.push({code:'row_digest_mismatch'});}catch(error){issues.push({code:'row_decode_failed',reason:error.message});}
 return freeze({decoded:!!row&&issues.length===0,typeShapePassed:!!row&&issues.length===0,row:issues.length?null:row,issues,typedJsonbPending,unresolvedChecks:def?[{reason:'all_SQL_CHECK_unproven',count:def['x-check-count']},...(typedJsonbPending.filter(x=>x.reason.includes('sql-null-vs-json-null')))]:[],externalFK:def?[{reason:'all_FK_unproven',count:def['x-foreign-key-count']}]:[],unresolvedUniqueness:def?{reason:'single_row_not_complete_relation',count:def['x-unique-count']}:null,passed:false,sourceComplete:false,reportAuthorized:false,issuerQualified:false,source:PURCHASE_SUBMIT161_ROW_SOURCE});
}
// No caller accessors: read own data descriptors only. This is a shape inspector, not a capability/epoch fence.
function object(x){if(!x||typeof x!=='object'||Array.isArray(x)||![Object.prototype,null].includes(Object.getPrototypeOf(x)))throw Error('plain_object_required');const d=Object.getOwnPropertyDescriptors(x);if(Reflect.ownKeys(d).some(k=>typeof k!=='string'||!d[k].enumerable||!own(d[k],'value')))throw Error('accessor_or_non_json_property');return Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v.value]));}
function array(x,max){if(!Array.isArray(x)||x.length>max)throw Error('array_shape_or_limit');const d=Object.getOwnPropertyDescriptors(x);if(Reflect.ownKeys(d).length!==x.length+1)throw Error('array_holes_or_properties');const out=[];for(let i=0;i<x.length;i++){if(!d[i]?.enumerable||!own(d[i],'value'))throw Error('array_accessor_or_hole');out.push(d[i].value);}return out;}
const keys=(x,k)=>Object.keys(x).sort().join('|')===[...k].sort().join('|');
function docref(input){const x=object(input);return keys(x,['id','contentSchemaRevisionId','contentDigest'])&&exact(UUID,x.id)&&exact(UUID,x.contentSchemaRevisionId)&&exact(HASH,x.contentDigest);}
export function inspectPurchaseSubmit161Raw(input){const issues=[],consistencyIssues=[],typedJsonbPending=[],sets=[];try{const x=object(input);if(!keys(x,rawSchema.required))throw Error('closed_raw_envelope');if(x.schemaVersion!=='local.purchase-submit161.source.raw.1'||x.modelSha256!==PURCHASE_SUBMIT161_MODEL_SHA256||x.layoutDigest!==PURCHASE_SUBMIT161_LAYOUT_DIGEST||!exact(UUID,x.tenantId)||!exact(UUID,x.readViewId)||!exact(HASH,x.compiledScopeDigest)||!['business_preflight','original_execution_audit'].includes(x.capturePurpose))throw Error('raw_identity_or_profile');const supplied=object(x.sets);if(Object.keys(supplied).length<rawSchema.properties.sets.minProperties)throw Error('at_least_one_named_set_required');
 for(const [table,value]of Object.entries(supplied)){definition(table);if(x.capturePurpose==='business_preflight'&&['command_execution_binding','command_result_document','command_result_document_data'].includes(table))throw Error('business_preflight_execution_artifact_forbidden');const set=object(value);if(!keys(set,['completion','rows','chunks','totalCount','setDigest','scopeEvidence']))throw Error('closed_table_set');const rows=array(set.rows,1000),chunks=array(set.chunks,10000);if(!['complete','incomplete','unavailable','not_applicable'].includes(set.completion)||!exact(HASH,set.setDigest)||!docref(set.scopeEvidence)||!chunks.every(docref))throw Error('table_set_metadata');if(chunks.length&&rows.length)throw Error('inline_and_chunks_mutually_exclusive');if(set.totalCount!==null&&(!bigint(set.totalCount)||set.totalCount.startsWith('-')))throw Error('nonnegative_total_count_string');if(set.completion==='complete'&&set.totalCount===null)throw Error('complete_count_required');if(set.completion==='not_applicable'&&(rows.length||chunks.length||set.totalCount!=='0'))throw Error('NA_nonempty');for(const [i,row]of rows.entries()){const d=decodedRow(table,row);for(const q of d.issues)issues.push({table,row:i,...q});for(const q of d.typedJsonbPending)typedJsonbPending.push({table,row:i,...q});}if(set.completion==='complete'&&!chunks.length&&BigInt(set.totalCount)!==BigInt(rows.length))consistencyIssues.push({table,code:'complete_inline_count_mismatch'});sets.push({table,inlineRows:rows.length,chunkCount:chunks.length,declaredCompletion:set.completion});}
 }catch(error){issues.push({code:'raw_decode_failed',reason:error.message});}
 return freeze({shapeValid:issues.length===0,locallyConsistent:issues.length===0&&consistencyIssues.length===0,issues,consistencyIssues,typedJsonbPending,sets,passed:false,sourceComplete:false,applicabilityProven:false,issuerQualified:false,reportAuthorized:false,unresolved:['set_digest_not_recomputed_without_registered_set_codec','scopeEvidence_and_chunks_not_resolved_or_authorized','SQL_CHECK_FK_uniqueness_and_all911_applicability_not_proven'],source:PURCHASE_SUBMIT161_ROW_SOURCE});}

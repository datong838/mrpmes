import importedCatalog from './corePurchaseSubmitApprovalRowCatalog.json' with {type:'json'};
import importedSchema from './corePurchaseSubmitApprovalRows.schema.json' with {type:'json'};
import {coreCanonical,coreCopy,parseCoreJson} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export const PURCHASE_SUBMIT_APPROVAL_ROW_CATALOG=freeze(coreCopy(importedCatalog));
export const PURCHASE_SUBMIT_APPROVAL_ROWS_SCHEMA=freeze(coreCopy(importedSchema));
export const PURCHASE_SUBMIT_APPROVAL_TABLES=Object.freeze(Object.keys(PURCHASE_SUBMIT_APPROVAL_ROW_CATALOG.tables));
export const PURCHASE_SUBMIT_APPROVAL_ROW_PROFILE='LOCAL-PURCHASE-SUBMIT-APPROVAL-ROW.1';
const C=PURCHASE_SUBMIT_APPROVAL_ROW_CATALOG,S=PURCHASE_SUBMIT_APPROVAL_ROWS_SCHEMA;
const flags=Object.freeze({qualified:false,foreignKeysQualified:false,SQLChecksProven:false,typedJsonbQualified:false,currentnessQualified:false,sourceComplete:false,issuerQualified:false,approvalProduced:false,nativeBindingSatisfied:false});
const eq=(a,b)=>coreCanonical(a)===coreCanonical(b),isObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const utc=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&+x.slice(0,4)>0&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const issue=(code,path,detail)=>({code,path,detail});
function schemaIssues(schema,value,path='row'){
 const keys=new Set(['$ref','type','properties','required','additionalProperties','propertyNames','items','oneOf','anyOf','allOf','not','const','enum','pattern','format','maxLength','minLength','minimum','maximum','if','then']);
 for(const key of Object.keys(schema))if(!keys.has(key))return [issue('unsupported_schema_keyword',path,key)];
 if(schema.$ref){const p=schema.$ref;if(!p.startsWith('#/$defs/'))return [issue('unsupported_schema_reference',path,p)];const target=S.$defs[p.slice(8)];if(!target)return [issue('missing_schema_reference',path,p)];return schemaIssues(target,value,path);}
 let out=[];
 for(const k of ['anyOf','oneOf'])if(schema[k]){const matches=schema[k].filter(x=>schemaIssues(x,value,path).length===0).length;if(k==='anyOf'?!matches:matches!==1)out.push(issue('shape_'+k,path,matches));}
 if(schema.allOf)out.push(...schema.allOf.flatMap(x=>schemaIssues(x,value,path)));
 if(schema.not&&schemaIssues(schema.not,value,path).length===0)out.push(issue('shape_not',path));
 if(schema.if&&schemaIssues(schema.if,value,path).length===0&&schema.then)out.push(...schemaIssues(schema.then,value,path));
 const types={null:value===null,object:isObject(value),array:Array.isArray(value),string:typeof value==='string',boolean:typeof value==='boolean',integer:Number.isSafeInteger(value)&&!Object.is(value,-0)};
 if(schema.type&&!types[schema.type])return [...out,issue('shape_type',path,schema.type)];
 if(Object.hasOwn(schema,'const')&&!eq(value,schema.const))out.push(issue('shape_const',path));
 if(schema.enum&&!schema.enum.some(x=>eq(x,value)))out.push(issue('shape_enum',path));
 if(typeof value==='string'){
  if(schema.pattern&&!new RegExp(schema.pattern,'u').test(value))out.push(issue('shape_pattern',path));
  if(schema.maxLength!==undefined&&[...value].length>schema.maxLength||schema.minLength!==undefined&&[...value].length<schema.minLength)out.push(issue('shape_length',path));
  if(schema.format==='date'&&!(+value.slice(0,4)>0&&isCalendarDate(value))||schema.format==='date-time'&&!utc(value)||schema.format==='uuid'&&!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(value))out.push(issue('shape_format',path,schema.format));
 }
 if(typeof value==='number'&&(schema.minimum!==undefined&&value<schema.minimum||schema.maximum!==undefined&&value>schema.maximum))out.push(issue('shape_numeric_range',path));
 if(isObject(value)){
  for(const k of schema.required||[])if(!Object.hasOwn(value,k))out.push(issue('missing_column',path+'.'+k));
  for(const [k,v] of Object.entries(value)){
   if(schema.propertyNames)out.push(...schemaIssues(schema.propertyNames,k,path+'.<key>'));
   if(Object.hasOwn(schema.properties||{},k))out.push(...schemaIssues(schema.properties[k],v,path+'.'+k));
   else if(schema.additionalProperties===false)out.push(issue('unknown_column',path+'.'+k));
   else if(isObject(schema.additionalProperties))out.push(...schemaIssues(schema.additionalProperties,v,path+'.'+k));
  }
 }
 if(Array.isArray(value)&&schema.items)out.push(...value.flatMap((x,i)=>schemaIssues(schema.items,x,path+'['+i+']')));
 return out;
}
const numericType=t=>t==='bigint'||t==='integer'||/^numeric\(/u.test(t||'');
function exactNumber(v){if(typeof v==='bigint')return [v,0];const s=String(v);if(!/^-?\d+(?:\.\d+)?$/u.test(s))throw Error('non_decimal_comparison');const [a,b='']=s.split('.');return [BigInt(a+b),b.length];}
function compare(a,b,numeric=false,uuid=false){if(a===null||b===null)return null;if(numeric){let [x,s]=exactNumber(a),[y,t]=exactNumber(b);if(s<t)x*=10n**BigInt(t-s);if(t<s)y*=10n**BigInt(s-t);return x===y?0:x<y?-1:1;}if(uuid&&typeof a==='string'&&typeof b==='string'){a=a.toLowerCase();b=b.toLowerCase();}return a===b?0:a<b?-1:1;}
function checkValue(a,row,cols){
 const op=a.op,val=x=>checkValue(x,row,cols),type=x=>x.op==='column'?cols[x.name]?.type:null;
 if(op==='column')return row[a.name];if(op==='literal')return a.value;
 if(op==='and'||op==='or'){const xs=a.items.map(val);if(op==='and')return xs.includes(false)?false:xs.includes(null)?null:true;return xs.includes(true)?true:xs.includes(null)?null:false;}
 if(op==='is_null')return val(a.value)===null;if(op==='is_not_null')return val(a.value)!==null;
 if(op==='call'){
  const xs=a.args.map(val);if(a.name==='num_nonnulls')return xs.filter(x=>x!==null).length;
  if(xs[0]===null)return null;
  if(a.name==='jsonb_typeof')return Array.isArray(xs[0])?'array':typeof xs[0]==='object'?'object':typeof xs[0]==='number'?'number':typeof xs[0]==='boolean'?'boolean':'string';
  if(a.name==='jsonb_array_length'){if(!Array.isArray(xs[0]))throw Error('jsonb_array_length_non_array');return xs[0].length;}
  if(a.name==='octet_length'){if(type(a.args[0])==='bytea')return (xs[0].length-2)/2;return new TextEncoder().encode(xs[0]).length;}
  if(a.name==='length')return [...xs[0]].length;if(a.name==='btrim')return xs[0].replace(/^ +| +$/gu,'');throw Error('unsupported_function');
 }
 if(op==='in'||op==='not_in'){const x=val(a.value);if(x===null)return null;const xs=a.items.map(val),found=xs.some(v=>compare(x,v,numericType(type(a.value)),type(a.value)==='uuid')===0);const r=found?true:xs.includes(null)?null:false;return op==='not_in'&&r!==null?!r:r;}
 const x=val(a.left),y=val(a.right);if(x===null||y===null)return null;
 if(op==='+')return BigInt(x)+BigInt(y);if(op==='~')return new RegExp(y,'u').test(x);
 const n=compare(x,y,numericType(type(a.left))||numericType(type(a.right))||typeof x==='bigint'||typeof y==='bigint',type(a.left)==='uuid'||type(a.right)==='uuid');
 if(op==='=')return n===0;if(op==='<>')return n!==0;if(op==='<')return n<0;if(op==='>')return n>0;if(op==='<=')return n<=0;if(op==='>=')return n>=0;throw Error('unsupported_check_operation');
}
function scanNul(v,path,out){if(typeof v==='string'&&v.includes('\u0000'))out.push(issue('pg_nul_unrepresentable',path));if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(k.includes('\u0000'))out.push(issue('pg_nul_key_unrepresentable',path));scanNul(x,path+'.'+k,out);}}
export function purchaseSubmitApprovalRowDigest(table,row){const t=typeof table==='string'&&Object.hasOwn(C.tables,table)?C.tables[table]:null;if(!t)throw Error('unknown_approval_row_table');return sha256(coreCanonical({profile:PURCHASE_SUBMIT_APPROVAL_ROW_PROFILE,modelSHA256:C.model.sha256,table,modelPointer:t.pointer,row}));}
export function inspectPurchaseSubmitApprovalRow(table,input){
 const t=typeof table==='string'&&Object.hasOwn(C.tables,table)?C.tables[table]:null,issues=[],unresolvedChecks=[],typedJsonbPending=[];if(!t)return freeze({decoded:false,shapeValid:false,issues:[issue('unknown_table','table',typeof table==='string'?table:typeof table)],unresolvedChecks,typedJsonbPending,...flags});let row;
 try{row=coreCopy(input);scanNul(row,'row',issues);issues.push(...schemaIssues(S.$defs[table],row));}catch(e){return freeze({decoded:false,shapeValid:false,issues:[issue('noncanonical_json_or_unsupported_value','row',e.message)],unresolvedChecks,typedJsonbPending,...flags});}
 const cols=Object.fromEntries(t.definition.columns.map(c=>[c.name,c]));
 for(const c of t.typedJsonbPending)typedJsonbPending.push({...c,reason:(isObject(row)?row[c.column]:undefined)===null?'sql-null-vs-json-null; typed original consumer missing':'typed original Schema/document/profile/simulation consumer missing'});
 if(issues.length===0){for(const c of t.checks){
  if(!c.ast){unresolvedChecks.push({expression:c.source.expression,reason:'unsupported_SQL_CHECK_grammar'});continue;}
  if((c.source.columns||[]).some(k=>cols[k]?.type==='jsonb'&&row[k]===null)){unresolvedChecks.push({expression:c.source.expression,reason:'sql-null-vs-json-null'});continue;}
  try{const value=checkValue(c.ast,row,cols);if(value===false)issues.push(issue('check_constraint_false','row',c.source.expression));else if(value!==true&&value!==null)unresolvedChecks.push({expression:c.source.expression,reason:'non_boolean_CHECK_result'});}catch(e){unresolvedChecks.push({expression:c.source.expression,reason:e.message});}
 }for(const g of t.generated){if(!g.finiteEvaluationSupported)unresolvedChecks.push({expression:g.expression,column:g.column,reason:'unsupported_generated_expression'});else if(row[g.column]!==g.constant)issues.push(issue('generated_value_mismatch','row.'+g.column,g.expression));}}
 return freeze({decoded:issues.length===0,shapeValid:issues.length===0,table,modelPointer:t.pointer,row,issues,unresolvedChecks,typedJsonbPending,finiteChecksComplete:unresolvedChecks.length===0,externalFK:t.definition.foreign_keys,foreignKeyMeaning:'metadata only; exact whole tuples and actual source/lifecycle remain unproven',...flags});
}
export function decodePurchaseSubmitApprovalRow(input){
 let e;try{e=coreCopy(input);}catch(error){return freeze({decoded:false,issues:[issue('invalid_envelope','envelope',error.message)],...flags});}
 if(!isObject(e)||Object.keys(e).sort().join('|')!==['table','modelPointer','canonicalRowBytes','rowDigest'].sort().join('|')||typeof e.canonicalRowBytes!=='string')return freeze({decoded:false,issues:[issue('closed_row_envelope_required','envelope')],...flags});
 const t=typeof e.table==='string'&&Object.hasOwn(C.tables,e.table)?C.tables[e.table]:null;if(!t||t.pointer!==e.modelPointer)return freeze({decoded:false,issues:[issue('table_pointer_mismatch','envelope')],...flags});
 let row;try{row=parseCoreJson(e.canonicalRowBytes);if(coreCanonical(row)!==e.canonicalRowBytes)throw Error('exact_canonical_row_bytes_required');if(purchaseSubmitApprovalRowDigest(e.table,row)!==e.rowDigest)throw Error('approval_row_role_digest_mismatch');}catch(error){return freeze({decoded:false,issues:[issue('row_bytes_or_digest_invalid','envelope',error.message)],...flags});}
 return inspectPurchaseSubmitApprovalRow(e.table,row);
}

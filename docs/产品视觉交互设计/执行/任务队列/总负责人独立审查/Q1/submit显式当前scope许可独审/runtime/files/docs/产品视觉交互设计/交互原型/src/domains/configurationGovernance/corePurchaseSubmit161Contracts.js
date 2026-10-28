import imported from './corePurchaseSubmit161ContractCatalog.json' with {type:'json'};
import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';

// Finite shape consumer of this exact, pinned LOCAL graph. This is not a
// publisher, a source issuer, a 264/265 row or an execution permission.
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const catalog=freeze(imported),resources=new Map(catalog.resources.map(r=>[r.uri,r.schema]));
const manifest={identity:catalog.identity,model:catalog.model,roles:catalog.roles,resources:catalog.resources.map(({uri,digest,canonicalBytes})=>({uri,digest,canonicalBytes}))};
if(sha256(coreCanonical(manifest))!=='393893f50fd88733b6cb144914b13e3bfbe877961c29f435c25ed9960d93ae6c')throw Error('submit161_graph_manifest_changed');
for(const r of catalog.resources){const bytes=coreCanonical(r.schema);if(sha256(bytes)!==r.digest||new TextEncoder().encode(bytes).length!==r.canonicalBytes)throw Error('submit161_schema_bytes_changed');}
const own=(x,k)=>Object.hasOwn(x,k),same=(x,y)=>coreCanonical(x)===coreCanonical(y);
function resolve(ref,base=''){
 const pos=ref.indexOf('#'),head=pos<0?ref:ref.slice(0,pos),fragment=pos<0?'':decodeURIComponent(ref.slice(pos+1)),uri=head||base;
 if(!resources.has(uri))throw Error('unregistered_submit161_schema');let schema=resources.get(uri);
 if(fragment){if(!fragment.startsWith('/'))throw Error('unsupported_submit161_anchor');for(const p of fragment.slice(1).split('/')){const key=p.replaceAll('~1','/').replaceAll('~0','~');if(!schema||!own(schema,key))throw Error('unresolved_submit161_pointer');schema=schema[key];}}
 return {schema,uri};
}
const annotations=new Set(['$id','$schema','title','description']);
const keywords=new Set(['$defs','$ref','additionalProperties','allOf','anyOf','const','contains','else','enum','format','if','items','maxContains','maxItems','maxLength','maxProperties','maximum','minContains','minItems','minLength','minProperties','minimum','not','oneOf','pattern','properties','propertyNames','required','then','type','uniqueItems']);
function checkVocabulary(s,base){
 if(typeof s==='boolean')return;const uri=s.$id||base;
 for(const key of Object.keys(s))if(!annotations.has(key)&&!keywords.has(key)&&!key.startsWith('x-'))throw Error('unsupported_submit161_keyword:'+key);
 if(s.$ref)resolve(s.$ref,uri);
 for(const key of ['$defs','properties'])for(const child of Object.values(s[key]||{}))checkVocabulary(child,uri);
 for(const key of ['items','additionalProperties','propertyNames','if','then','else','contains','not'])if(s[key]!==undefined)checkVocabulary(s[key],uri);
 for(const key of ['allOf','anyOf','oneOf'])for(const child of s[key]||[])checkVocabulary(child,uri);
 if(s.format&&!['uuid','date','date-time'].includes(s.format))throw Error('unsupported_submit161_format');
}
for(const [uri,s]of resources)checkVocabulary(s,uri);
const date=x=>typeof x==='string'&&x.length===10&&+x.slice(0,4)>0&&isCalendarDate(x);
function format(kind,x){
 if(kind==='uuid')return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(x);
 if(kind==='date')return date(x);
 const m=/^(\d{4}-\d{2}-\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:[Zz]|[+-](\d{2}):(\d{2}))$/u.exec(x);
 return !!m&&m[0]===x&&date(m[1])&&+m[2]<24&&+m[3]<60&&+m[4]<60&&(m[5]===undefined||+m[5]<24&&+m[6]<60)&&Number.isFinite(Date.parse(x));
}
function issues(s,value,base,path='$',depth=0,budget={remaining:1000000}){
 if(--budget.remaining<0||depth>128)throw Error('submit161_finite_shape_budget');
 if(s===true)return [];if(s===false)return[path+':false_schema'];
 const uri=s.$id||base,out=[],descend=(child,v=value,p=path)=>issues(child,v,uri,p,depth+1,budget);
 if(s.$ref){const target=resolve(s.$ref,uri);out.push(...issues(target.schema,value,target.uri,path,depth+1,budget));}
 if(own(s,'const')&&!same(value,s.const))out.push(path+':const');
 if(s.enum&&!s.enum.some(v=>same(value,v)))out.push(path+':enum');
 for(const child of s.allOf||[])out.push(...descend(child));
 if(s.anyOf&&!s.anyOf.some(child=>!descend(child).length))out.push(path+':anyOf');
 if(s.oneOf&&s.oneOf.filter(child=>!descend(child).length).length!==1)out.push(path+':oneOf');
 if(s.not&&!descend(s.not).length)out.push(path+':not');
 if(own(s,'if')){const child=!descend(s.if).length?s.then:s.else;if(child!==undefined)out.push(...descend(child));}
 const type=value===null?'null':Array.isArray(value)?'array':typeof value==='number'&&Number.isInteger(value)?'integer':typeof value;
 if(s.type&&!([s.type].flat().includes(type)||type==='integer'&&[s.type].flat().includes('number')))return [...out,path+':type'];
 if(type==='object'){
  const keys=Object.keys(value);if(keys.length<(s.minProperties??0)||keys.length>(s.maxProperties??Infinity))out.push(path+':property_count');
  for(const key of s.required||[])if(!own(value,key))out.push(path+':required/'+key);
  for(const key of keys){
   if(s.propertyNames!==undefined)out.push(...descend(s.propertyNames,key,path+'/'+key+'@name'));
   if(own(s.properties||{},key))out.push(...descend(s.properties[key],value[key],path+'/'+key));
   else if(s.additionalProperties!==undefined)out.push(...descend(s.additionalProperties,value[key],path+'/'+key));
  }
 }
 if(type==='array'){
  if(value.length<(s.minItems??0)||value.length>(s.maxItems??Infinity))out.push(path+':item_count');
  if(s.uniqueItems&&new Set(value.map(coreCanonical)).size!==value.length)out.push(path+':uniqueItems');
  if(s.items!==undefined)value.forEach((v,i)=>out.push(...descend(s.items,v,path+'/'+i)));
  if(s.contains!==undefined){const count=value.filter(v=>!descend(s.contains,v).length).length;if(count<(s.minContains??1)||count>(s.maxContains??Infinity))out.push(path+':contains_count');}
 }
 if(type==='string'){
  const length=[...value].length;if(length<(s.minLength??0)||length>(s.maxLength??Infinity))out.push(path+':length');
  if(s.pattern&&!new RegExp(s.pattern,'u').test(value))out.push(path+':pattern');
  if(s.format&&!format(s.format,value))out.push(path+':format');
 }
 if(type==='integer'||type==='number')if(value<(s.minimum??-Infinity)||value>(s.maximum??Infinity))out.push(path+':range');
 return out;
}
export const PURCHASE_SUBMIT161_CONTRACT_DESCRIPTOR=freeze({profile:catalog.profile,identity:catalog.identity,model:catalog.model,roles:catalog.roles,roleDigests:catalog.roleDigests,registrationPending:true,nativeBindingSatisfied:false,producerAccepted:false});
export function inspectPurchaseSubmit161Schema(uri,input){
 try{const value=coreCopy(input),target=resolve(uri),found=issues(target.schema,value,target.uri);return freeze({status:found.length?'invalid':'shape_valid',issues:found,sourceQualified:false,executionAvailable:false});}
 catch(error){return freeze({status:'unavailable',issues:[error.message],sourceQualified:false,executionAvailable:false});}
}
export function inspectPurchaseSubmit161Role(role,input){
 return own(catalog.roles,role)?inspectPurchaseSubmit161Schema(catalog.roles[role],input):freeze({status:'unavailable',issues:['unregistered_submit161_role'],sourceQualified:false,executionAvailable:false});
}
export function readPurchaseSubmit161Schema(uri){const {schema}=resolve(uri);return freeze(coreCopy(schema));}
// B/result fragments retain exact original bytes. Their parent resource is
// also registered to preserve relative-ref base; the URI selects the fragment.
export function readPurchaseSubmit161RegistrationIndex(){
 const index=new Map(catalog.resources.map(r=>[r.uri,{uri:r.uri,digest:r.digest,canonicalBytes:r.canonicalBytes}]));
 for(const uri of Object.values(catalog.roles))if(!index.has(uri)){const schema=readPurchaseSubmit161Schema(uri),bytes=coreCanonical(schema);index.set(uri,{uri,digest:sha256(bytes),canonicalBytes:new TextEncoder().encode(bytes).length});}
 return freeze([...index.values()].sort((a,b)=>a.uri<b.uri?-1:a.uri>b.uri?1:0));
}

import{copyData,freezeData,canonicalData}from'./strictData.mjs';
const supported=new Set(['$id','$ref','$schema','description','title','type','properties','required','additionalProperties','const','enum','allOf','anyOf','oneOf','if','then','else','items','minItems','maxItems','minLength','maxLength','pattern','format','uniqueItems']);
export const schemaSupport=freezeData({kind:'restricted explicit-keyword validator, NOT complete JSON Schema engine',keywords:[...supported],formats:['uuid','date','date-time'],leapSeconds:'explicit UNSUPPORTED_LEAP_SECOND hard refusal',recursiveRefs:'unsupported hard refusal',unknownKeywords:'hard refusal in every branch before instance validation',mutatesData:false,permissionsIssued:false});
const own=(v,k)=>Object.hasOwn(v,k),err=(code,path,detail='')=>Object.assign(Error(code+' '+path+' '+detail),{code,path});
export function validCalendarDate(s){const m=/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(s);if(!m)return false;const y=+m[1],mo=+m[2],d=+m[3],days=[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];return mo>=1&&mo<=12&&d>=1&&d<=days[mo-1];}
function formatCheck(format,s){if(format==='uuid')return/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(s);if(format==='date')return validCalendarDate(s);if(format==='date-time'){const m=/^([0-9]{4}-[0-9]{2}-[0-9]{2})[Tt]([0-9]{2}):([0-9]{2}):([0-9]{2})(?:[.][0-9]+)?([Zz]|[+-]([0-9]{2}):([0-9]{2}))$/.exec(s);if(m&&+m[4]===60)throw err('UNSUPPORTED_LEAP_SECOND','',s);return!!m&&validCalendarDate(m[1])&&+m[2]<24&&+m[3]<60&&+m[4]<60&&(m[5].toUpperCase()==='Z'||+m[6]<24&&+m[7]<60);}throw err('UNSUPPORTED_FORMAT','',format);}
export function createStrictValidator(registryInput){const registry=freezeData(copyData(registryInput));
 function resolve(ref,base){const parts=ref.split('#');if(parts.length>2)throw err('INVALID_REF','',ref);const uri=parts[0]||base;let s=registry[uri];if(s===undefined)throw err('UNRESOLVED_REF','',ref);if(parts[1]){if(!parts[1].startsWith('/'))throw err('UNSUPPORTED_ANCHOR','',ref);for(const raw of parts[1].slice(1).split('/')){const k=decodeURIComponent(raw).replace(/~1/g,'/').replace(/~0/g,'~');if(!s||!own(s,k))throw err('UNRESOLVED_POINTER','',ref);s=s[k];}}return{schema:s,base:uri};}
 const audited=new WeakSet(),active=new WeakSet();
 function audit(s,base){if(typeof s==='boolean')return;if(!s||typeof s!=='object'||Array.isArray(s))throw err('INVALID_SCHEMA','');if(audited.has(s))return;if(active.has(s))throw err('UNSUPPORTED_RECURSIVE_SCHEMA','');active.add(s);for(const k of Object.keys(s))if(!supported.has(k))throw err('UNSUPPORTED_KEYWORD','',k);base=s.$id??base;
  if(own(s,'$schema')&&s.$schema!=='https://json-schema.org/draft/2020-12/schema')throw err('UNSUPPORTED_DIALECT','',s.$schema);
  if(own(s,'format')&&!schemaSupport.formats.includes(s.format))throw err('UNSUPPORTED_FORMAT','',s.format);
  if(own(s,'type')&&(!(Array.isArray(s.type)?s.type:[s.type]).length||!(Array.isArray(s.type)?s.type:[s.type]).every(t=>['null','object','array','string','boolean','number','integer'].includes(t))))throw err('INVALID_TYPE','');
  for(const k of ['minLength','maxLength','minItems','maxItems'])if(own(s,k)&&(!Number.isInteger(s[k])||s[k]<0))throw err('INVALID_LIMIT','',k);
  if(own(s,'required')&&(!Array.isArray(s.required)||s.required.some(k=>typeof k!=='string')||new Set(s.required).size!==s.required.length))throw err('INVALID_REQUIRED','');
  if(own(s,'enum')&&(!Array.isArray(s.enum)||s.enum.length===0||new Set(s.enum.map(canonicalData)).size!==s.enum.length))throw err('INVALID_ENUM','');
  if(own(s,'pattern')&&typeof s.pattern!=='string')throw err('INVALID_PATTERN','');
  if(own(s,'$id')&&typeof s.$id!=='string')throw err('INVALID_ID','');
  for(const k of ['description','title'])if(own(s,k)&&typeof s[k]!=='string')throw err('INVALID_ANNOTATION','',k);
  if(own(s,'pattern'))try{new RegExp(s.pattern,'u');}catch{throw err('INVALID_PATTERN','');}
  if(own(s,'$ref')){if(typeof s.$ref!=='string')throw err('INVALID_REF','');const r=resolve(s.$ref,base);audit(r.schema,r.base);}
  if(own(s,'properties')){if(!s.properties||typeof s.properties!=='object'||Array.isArray(s.properties))throw err('INVALID_PROPERTIES','');for(const x of Object.values(s.properties))audit(x,base);}
  for(const k of ['additionalProperties','items','if','then','else'])if(own(s,k))audit(s[k],base);
  for(const k of ['allOf','anyOf','oneOf'])if(own(s,k)){if(!Array.isArray(s[k])||!s[k].length)throw err('INVALID_COMBINATOR','',k);s[k].forEach(x=>audit(x,base));}
  if(own(s,'uniqueItems')&&typeof s.uniqueItems!=='boolean')throw err('INVALID_UNIQUE_ITEMS','');active.delete(s);audited.add(s);
 }
 function run(s,v,base,path,errors){if(s===true)return true;if(s===false){errors.push({path,keyword:'falseSchema'});return false;}base=s.$id??base;const add=(k,message)=>{if(errors.length<100)errors.push({path,keyword:k,message});return false;};let ok=true;
  if(own(s,'$ref')){const r=resolve(s.$ref,base);if(!run(r.schema,v,r.base,path,errors))ok=false;}
  const match=t=>t==='null'?v===null:t==='array'?Array.isArray(v):t==='object'?v!==null&&typeof v==='object'&&!Array.isArray(v):t==='integer'?typeof v==='number'&&Number.isInteger(v):typeof v===t;
  if(own(s,'type')&&!(Array.isArray(s.type)?s.type:[s.type]).some(match))return add('type','wrong JSON type');
  if(own(s,'const')&&canonicalData(v)!==canonicalData(s.const))ok=add('const','fixed value differs');
  if(s.enum&&!s.enum.some(x=>canonicalData(v)===canonicalData(x)))ok=add('enum','not an allowed value');
  if(v!==null&&typeof v==='object'&&!Array.isArray(v)){for(const k of s.required??[])if(!own(v,k))ok=add('required','missing '+k);for(const[k,x]of Object.entries(v)){const pointer=path+'/'+k.replace(/~/g,'~0').split('/').join('~1');if(s.properties&&own(s.properties,k)){if(!run(s.properties[k],x,base,pointer,errors))ok=false;}else if(s.additionalProperties===false)ok=add('additionalProperties','unknown '+k);else if(s.additionalProperties&&typeof s.additionalProperties==='object'&&!run(s.additionalProperties,x,base,pointer,errors))ok=false;}}
  if(typeof v==='string'){const length=Array.from(v).length;if(own(s,'minLength')&&length<s.minLength)ok=add('minLength');if(own(s,'maxLength')&&length>s.maxLength)ok=add('maxLength');if(s.pattern&&!new RegExp(s.pattern,'u').test(v))ok=add('pattern');if(s.format&&!formatCheck(s.format,v))ok=add('format',s.format);}
  if(Array.isArray(v)){if(own(s,'minItems')&&v.length<s.minItems)ok=add('minItems');if(own(s,'maxItems')&&v.length>s.maxItems)ok=add('maxItems');if(s.uniqueItems&&new Set(v.map(canonicalData)).size!==v.length)ok=add('uniqueItems');if(own(s,'items'))v.forEach((x,i)=>{if(!run(s.items,x,base,path+'/'+i,errors))ok=false;});}
  if(s.allOf)for(const x of s.allOf)if(!run(x,v,base,path,errors))ok=false;
  if(s.anyOf&&!s.anyOf.some(x=>run(x,v,base,path,[])))ok=add('anyOf','no alternative matches');
  if(s.oneOf&&s.oneOf.filter(x=>run(x,v,base,path,[])).length!==1)ok=add('oneOf','exactly one alternative required');
  if(own(s,'if')){const branch=run(s.if,v,base,path,[])?s.then:s.else;if(branch!==undefined&&!run(branch,v,base,path,errors))ok=false;}return ok;
 }
 function validate(uri,value){const s=registry[uri];if(s===undefined)throw err('UNKNOWN_SCHEMA','',uri);audit(s,uri);const data=copyData(value),errors=[];const valid=run(s,data,uri,'',errors);return freezeData({valid,errors,schemaUri:uri,engine:'LOCAL.MOLD02.restricted-schema.1',fullJsonSchemaEngine:false});}
 function auditSchema(uri){if(registry[uri]===undefined)throw err('UNKNOWN_SCHEMA','',uri);audit(registry[uri],uri);return true;}
 return Object.freeze({validate,auditSchema,support:schemaSupport});
}

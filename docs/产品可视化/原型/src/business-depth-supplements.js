import pins from './business-depth-supplements.json' with {type:'json'};
// 仅原定义比对：不生成业务摘要、签发依据或任何业务值。
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const stable=v=>JSON.stringify(canonical(v));
const equal=(a,b)=>stable(a)===stable(b);
const clone=v=>JSON.parse(JSON.stringify(v));
const at=(value,pointer)=>{try{return pointer.split('/').slice(1).reduce((v,k)=>v?.[k.replaceAll('~1','/').replaceAll('~0','~')],value)}catch{return undefined}};
const digestCache=new WeakMap();
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rotr=(n,b)=>(n>>>b)|(n<<(32-b));
// 标准SHA256只用于有限源结构守卫；调用方不拿它充DocRef或批准摘要。
export function businessDepthDefinitionDigest(text){
 if(typeof text!=='string')return null;
 const bytes=new TextEncoder().encode(text),length=Math.ceil((bytes.length+9)/64)*64,buf=new Uint8Array(length);buf.set(bytes);buf[bytes.length]=128;
 const view=new DataView(buf.buffer);view.setUint32(length-8,Math.floor(bytes.length/0x20000000));view.setUint32(length-4,(bytes.length*8)>>>0);
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Uint32Array(64);
 for(let off=0;off<length;off+=64){for(let i=0;i<16;i++)w[i]=view.getUint32(off+i*4);for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rotr(x,7)^rotr(x,18)^(x>>>3))+w[i-7]+(rotr(y,17)^rotr(y,19)^(y>>>10)))>>>0;}let[a,b,c,d,e,f,g,z]=h;for(let i=0;i<64;i++){const t1=(z+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;z=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}[a,b,c,d,e,f,g,z].forEach((x,i)=>h[i]=(h[i]+x)>>>0);}
 return h.map(x=>x.toString(16).padStart(8,'0')).join('');
}
function definitionDigest(value){const serialized=stable(value);if(value&&typeof value==='object'){const old=digestCache.get(value);if(old?.serialized===serialized)return old.digest;const digest=businessDepthDefinitionDigest(serialized);digestCache.set(value,{serialized,digest});return digest;}return businessDepthDefinitionDigest(serialized);}
function frozen(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(frozen);Object.freeze(value)}return value}
frozen(pins);
export {pins as businessDepthSupplementSources};
export function businessDepthSupplementDefinition({form,modelSource,branch}={}){
 try{
  if(!form||!branch||branch.kind!=='depth-limit'||!equal(modelSource,pins.modelSource))return null;
  const binding=pins.bindings.find(b=>b.unit===form.unit&&b.av===form.av&&b.code===form.code&&b.selection===form.selection&&equal(b.rootSource,form.rootSource));
  if(!binding||['overlayFields','selectedDeltas','semanticDelta','overlayBranches'].some(k=>form[k]?.length||form[k]&&!Array.isArray(form[k])))return null;
  const candidates=binding.entries.filter(e=>equal(e.marker,branch)&&equal(at(form,e.markerPointer),e.marker));
  const exact=candidates.filter(e=>at(form,e.markerPointer)===branch);
  const e=exact.length===1?exact[0]:candidates.length===1?candidates[0]:null;if(!e)return null;
  for(const key of e.branchGuardsKeys){const g=binding.guardPool[key],b=at(form,g.at);if(!b||!equal({at:b.at,kind:b.kind,source:b.source},g.identity)||definitionDigest(b.schema)!==g.schemaSha256)return null;}
  for(const key of e.fieldGuardsKeys){const g=binding.guardPool[key];if(!equal(at(form,g.at),g.field))return null;}
  return e;
 }catch{return null;}
}
const known=e=>pins.bindings.some(b=>b.entries.includes(e));
export function businessDepthSupplementBinding(definition,prefix){
 if(!known(definition)||typeof prefix!=='string'||! /^(?:row(?:0|[1-9][0-9]*):)+$/.test(prefix))return null;
 const indices=[...prefix.matchAll(/row([0-9]+):/g)].map(x=>Number(x[1]));
 if(indices.length!==definition.rowBounds.length||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=definition.rowBounds[i].maxItems))return null;
 return {prefix,indices,rows:indices.map(i=>i+1),keys:definition.leafPaths.map(path=>prefix+path)};
}
export function businessDepthSupplementPlan({form,modelSource,branch,prefix,values={}}={}){
 const definition=businessDepthSupplementDefinition({form,modelSource,branch});if(!definition)return null;
 const binding=businessDepthSupplementBinding(definition,prefix),flat=!!values&&typeof values==='object'&&!Array.isArray(values);
 return {definition,binding,editable:!!binding&&flat,recorded:flat&&binding?Object.fromEntries(binding.keys.filter(k=>Object.hasOwn(values,k)).map(k=>[k,values[k]])):{},actualReferenceRead:false,businessValidated:false};
}
const directDescendant=(branch,arrayPath)=>branch.at?.startsWith(arrayPath+'[].')&&!branch.at.slice((arrayPath+'[].').length).includes('[]');
export function businessDepthRowBranches(form,modelSource,branches,arrayPath){return Array.isArray(branches)?branches.filter(b=>b?.kind==='depth-limit'&&directDescendant(b,arrayPath)&&businessDepthSupplementDefinition({form,modelSource,branch:b})):[];}
export function businessDepthRemainingBranches(form,modelSource,variant){if(!Array.isArray(variant?.branches)||!Array.isArray(variant?.fields))return variant?.branches||[];const delegated=new Set(variant.fields.filter(f=>f.type==='array').flatMap(f=>businessDepthRowBranches(form,modelSource,variant.branches,f.path)));return variant.branches.filter(b=>!delegated.has(b));}
export function businessDepthSupplementSource(definition,source,field=null){
 if(!known(definition)||typeof source!=='function'||field&&!definition.fields.includes(field))return false;
 let schema=definition.rawSchema;
 if(field){const suffix=field.source.pointer.slice(definition.marker.source.pointer.length);schema=at(schema,suffix);if(schema===undefined)return false;}
 source({title:'深层业务输入原定义',reference:field?field.source:definition.marker.source,content:{definitionOnly:true,path:field?.path||definition.marker.at,schema:clone(schema),actualReferenceRead:false,businessValidated:false}});return true;
}
export function businessDepthSupplementFieldLabel(form,modelSource,field){
 const b=pins.bindings.find(b=>b.unit===form?.unit);if(!b||!field)return null;
 const e=b.entries.find(e=>e.fields.some(f=>equal(f,field))&&businessDepthSupplementDefinition({form,modelSource,branch:at(form,e.markerPointer)}));if(!e)return null;
 const p=field.path;return p.endsWith('parentReservation.id')?'父预约身份':p.endsWith('parentReservation.expectedVersion')?'父预约读取版本':p.endsWith('dimensionReservation.id')?'维度预约身份':p.endsWith('dimensionReservation.expectedVersion')?'维度预约读取版本':p.endsWith('.kind')?'真实物理选择方式':p.endsWith('.coordinateUomId')?'区段坐标原单位':p.endsWith('.from')?'真实区段起点':p.endsWith('.before')?'真实区段终点（不含）':p.endsWith('.measurementDocumentRevisionId')?'原区段测量文档修订':p.endsWith('.selectedNativeQuantity.value')?'本件所选原量':p.endsWith('.selectedNativeQuantity.uomId')?'本件原量单位':p.endsWith('.exponent')?'单位原指数（不得为零）':p.endsWith('.uomId')?'真实原计量单位':'本件原物理选择';
}

import {types as nodeTypes} from 'node:util';
import {encodeBirthJSON,birthContentCodec} from '../本地出生内容/physicalBirthCodec.mjs';

// Pure data memoization only. No frame, owner, permission, epoch or admission is
// recorded. This OFF Node candidate excludes Proxy without invoking its traps.
const encodings=new WeakMap(),knownFrozenGraphs=new WeakSet();
function codecLimits(){
 const depth=Object.getOwnPropertyDescriptor(birthContentCodec.limits,'maxDepth'),bytes=Object.getOwnPropertyDescriptor(birthContentCodec.limits,'maxBytes');
 return depth&&bytes&&Object.hasOwn(depth,'value')&&Object.hasOwn(bytes,'value')&&Number.isSafeInteger(depth.value)&&depth.value>=0&&Number.isSafeInteger(bytes.value)&&bytes.value>=0?{depth:depth.value,bytes:bytes.value}:null;
}
function immutableJSON(value,maxDepth,stack=new Set(),depth=0){
 if(depth>maxDepth)return false;
 if(value===null||typeof value==='boolean'||typeof value==='string')return true;
 if(typeof value==='number')return Number.isSafeInteger(value);
 if(typeof value!=='object'||nodeTypes.isProxy(value))return false;
 if(knownFrozenGraphs.has(value))return true;
 if(!Object.isFrozen(value)||stack.has(value))return false;
 const proto=Object.getPrototypeOf(value),array=Array.isArray(value);
 if(array?proto!==Array.prototype:proto!==Object.prototype&&proto!==null)return false;
 const keys=Reflect.ownKeys(value);if(keys.some(k=>typeof k!=='string'))return false;
 let length;if(array){length=Object.getOwnPropertyDescriptor(value,'length')?.value;if(!Number.isSafeInteger(length)||length<0||keys.length!==length+1)return false;}
 stack.add(value);
 // Read one data descriptor at a time; do not create a second huge descriptor
 // object or array when a retained original contains large numeric arrays.
 const count=array?length:keys.length;
 for(let i=0;i<count;i++){
  const key=array?String(i):keys[i],d=Object.getOwnPropertyDescriptor(value,key);
  if(!d||!d.enumerable||!Object.hasOwn(d,'value')||!array&&!/^[\x00-\x7f]*$/.test(key)||!immutableJSON(d.value,maxDepth,stack,depth+1)){stack.delete(value);return false;}
 }
 stack.delete(value);knownFrozenGraphs.add(value);return true;
}
/** Same canonical codec and rejection rules as encodeBirthJSON. First encoding
 * still uses that encoder. Only scalar metadata is retained, never its numeric
 * UTF8 vector. Mutable/unsupported data is never memoized. Null-prototype data
 * remains rejected by the original codec, even if structurally frozen.
 */
export function encodeImmutableData(value){
 const object=value!==null&&typeof value==='object',limits=codecLimits(),cached=object?encodings.get(value):null;
 if(cached&&limits&&cached.depth===limits.depth&&cached.bytes===limits.bytes)return cached.result;
 const eligible=!!(object&&limits&&immutableJSON(value,limits.depth)),encoded=encodeBirthJSON(value);
 const result=Object.freeze({canonicalText:encoded.canonicalText,digest:encoded.digest,byteLength:encoded.byteLength,codec:encoded.codec});
 if(eligible)encodings.set(value,{depth:limits.depth,bytes:limits.bytes,result});
 return result;
}
export const immutableDataEncodingBoundary=Object.freeze({version:'LOCAL.QLT02.immutable-data-encoding.1',dataIdentityOnly:true,originalCodecRulesUnchanged:true,retainsNumericUTF8Vector:false,permissionOrAdmissionCache:false,nodeProxyDetection:true,browserAdoption:false});

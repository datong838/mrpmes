import {sha256} from '../../../../../../../交互原型/src/shared/localDigest.js';
import {isOffsetDateTime} from '../../../../../../../交互原型/src/shared/calendarTime.js';
export const birthContentCodec=Object.freeze({
 code:'LOCAL.QLT02.birth-content-json.1',issued:false,originalJSONv1Adopted:false,
 objectKeys:'UTF8 byte order; only ASCII keys admitted for these closed roles',
 arrays:'preserve array order; role-specific sorting occurs before encoding',
 strings:'Unicode scalar values, no NFC; quote/backslash and U+0000..001F escaped; short b/f/n/r/t; lowercase hex; slash and U+2028/U+2029 literal',
 numbers:'safe integer only, numeric -0 -> 0; SQL bigint/fixed-point are strings',
 bytes:'strict UTF8, no BOM, no whitespace',digest:'sha256 of exact canonical UTF8 bytes',
 limits:{maxDepth:100,maxBytes:33554432},
 boundary:'Named local runtime codec implementing the stated subset; not an issued JSON-v1 implementation/issuer equivalence proof.'
});
export class BirthContentError extends TypeError{constructor(code,path,message){super(`${code} ${path}: ${message}`);this.code=code;this.path=path;}}
export const fail=(code,path,message)=>{throw new BirthContentError(code,path,message);};
export function scalarString(s,path=''){
 if(typeof s!=='string')fail('STRING_REQUIRED',path,'expected string');
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){const d=s.charCodeAt(++i);if(!(d>=0xdc00&&d<=0xdfff))fail('UNPAIRED_SURROGATE',path,'strict Unicode scalar string required');}else if(c>=0xdc00&&c<=0xdfff)fail('UNPAIRED_SURROGATE',path,'strict Unicode scalar string required');}return s;
}
export function compareUtf8(a,b){const A=new TextEncoder().encode(scalarString(a)),B=new TextEncoder().encode(scalarString(b));for(let i=0;i<Math.min(A.length,B.length);i++)if(A[i]!==B[i])return A[i]-B[i];return A.length-B.length;}
function quote(s,path){scalarString(s,path);let out='"';const esc={'"':'\\"','\\':'\\\\','\b':'\\b','\f':'\\f','\n':'\\n','\r':'\\r','\t':'\\t'};for(const ch of s){const n=ch.codePointAt(0);out+=esc[ch]??(n<32?'\\u'+n.toString(16).padStart(4,'0'):ch);}return out+'"';}
export function plainDataObject(v,path=''){
 if(v===null||typeof v!=='object'||Array.isArray(v)||Object.getPrototypeOf(v)!==Object.prototype)fail('PLAIN_OBJECT_REQUIRED',path,'ordinary data object required');
 for(const k of Reflect.ownKeys(v)){if(typeof k!=='string')fail('SYMBOL_KEY',path,'JSON does not admit symbol keys');const d=Object.getOwnPropertyDescriptor(v,k);if(!d.enumerable||!Object.hasOwn(d,'value'))fail('NON_DATA_PROPERTY',path+'/'+k,'enumerable data properties only');}return v;
}
export function denseArray(v,path=''){
 if(!Array.isArray(v))fail('ARRAY_REQUIRED',path,'complete array required');
 const keys=Reflect.ownKeys(v);if(keys.length!==v.length+1)fail('ARRAY_SHAPE',path,'no sparse array or extra properties');
 for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));if(!d||!Object.hasOwn(d,'value')||!d.enumerable)fail('ARRAY_SHAPE',path+'/'+i,'dense data members required');}return v;
}
export function canonicalBirthJSON(value){const stack=new Set();function visit(v,path,depth){
 if(depth>birthContentCodec.limits.maxDepth)fail('JSON_DEPTH',path,'depth budget exceeded');
 if(v===null)return 'null';if(typeof v==='boolean')return v?'true':'false';if(typeof v==='string')return quote(v,path);
 if(typeof v==='number'){if(!Number.isSafeInteger(v))fail('UNSAFE_NUMBER',path,'only safe integer JSON numbers admitted');return Object.is(v,-0)?'0':String(v);}
 if(typeof v!=='object')fail('NON_JSON_VALUE',path,'undefined/functions/bigint not JSON values');
 if(stack.has(v))fail('JSON_CYCLE',path,'cyclic input');stack.add(v);let out;
 if(Array.isArray(v)){denseArray(v,path);out='['+v.map((x,i)=>visit(x,path+'/'+i,depth+1)).join(',')+']';}
 else{plainDataObject(v,path);const keys=Object.keys(v);for(const k of keys)if(!/^[\x00-\x7f]*$/.test(k))fail('KEY_ALPHABET',path+'/'+k,'this local role codec admits ASCII keys only');keys.sort(compareUtf8);out='{'+keys.map(k=>quote(k,path)+'\u003a'+visit(v[k],path+'/'+k,depth+1)).join(',')+'}';}
 stack.delete(v);return out;
 }return visit(value,'',0);}
export function encodeBirthJSON(value){const canonicalText=canonicalBirthJSON(value),bytes=new TextEncoder().encode(canonicalText);if(bytes.length>birthContentCodec.limits.maxBytes)fail('JSON_BYTES','','local byte budget exceeded');return {canonicalText,utf8Bytes:Object.freeze(Array.from(bytes)),byteLength:bytes.length,digest:sha256(canonicalText),codec:birthContentCodec.code};}
// A duplicate-aware parser is necessary: JSON.parse alone loses repeated keys.
export function parseBirthJSON(input){let text;if(typeof input==='string')text=input;else if(input instanceof Uint8Array){if(input[0]===239&&input[1]===187&&input[2]===191)fail('UTF8_BOM','','BOM not admitted');try{text=new TextDecoder('utf-8',{fatal:true}).decode(input);}catch{fail('UTF8_INVALID','','invalid UTF8');}}else fail('JSON_TEXT_REQUIRED','','string or Uint8Array required');scalarString(text);if(new TextEncoder().encode(text).length>birthContentCodec.limits.maxBytes)fail('JSON_BYTES','','local byte budget exceeded');let i=0;
 const ws=()=>{while(/[ \t\r\n]/.test(text[i]??'')&&i<text.length)i++;};
 function str(path){if(text[i]!=='"')fail('JSON_SYNTAX',path,'string required');const begin=i++;while(i<text.length){const c=text[i++];if(c==='"'){let v;try{v=JSON.parse(text.slice(begin,i));}catch{fail('JSON_SYNTAX',path,'invalid string literal');}return scalarString(v,path);}if(c==='\\'){if(i>=text.length)break;i++;}else if(c.charCodeAt(0)<32)fail('JSON_SYNTAX',path,'unescaped control');}fail('JSON_SYNTAX',path,'unterminated string');}
 function value(path,depth){if(depth>birthContentCodec.limits.maxDepth)fail('JSON_DEPTH',path,'depth budget exceeded');ws();const c=text[i];
  if(c==='"')return str(path);
  if(c==='{'){i++;ws();const o={},seen=new Set();if(text[i]==='}'){i++;return o;}while(i<text.length){ws();const k=str(path);if(seen.has(k))fail('DUPLICATE_KEY',path+'/'+k,'duplicate decoded object key');seen.add(k);ws();if(text[i++]!==':')fail('JSON_SYNTAX',path,'colon required');const v=value(path+'/'+k,depth+1);Object.defineProperty(o,k,{value:v,enumerable:true,writable:true,configurable:true});ws();if(text[i]==='}'){i++;return o;}if(text[i++]!==',')fail('JSON_SYNTAX',path,'comma required');}fail('JSON_SYNTAX',path,'unterminated object');}
  if(c==='['){i++;ws();const a=[];if(text[i]===']'){i++;return a;}while(i<text.length){a.push(value(path+'/'+a.length,depth+1));ws();if(text[i]===']'){i++;return a;}if(text[i++]!==',')fail('JSON_SYNTAX',path,'comma required');}fail('JSON_SYNTAX',path,'unterminated array');}
  for(const [word,v]of [['true',true],['false',false],['null',null]])if(text.startsWith(word,i)){i+=word.length;return v;}
  const n=text.slice(i).match(/^-?(?:0|[1-9][0-9]*)/);if(n){i+=n[0].length;if(/[.eE0-9]/.test(text[i]??''))fail('FLOAT_SYNTAX',path,'integer literal required');const v=Number(n[0]);if(!Number.isSafeInteger(v))fail('UNSAFE_NUMBER',path,'unsafe JSON number');return Object.is(v,-0)?0:v;}
  fail('JSON_SYNTAX',path,'unexpected token');
 }
 const out=value('',0);ws();if(i!==text.length)fail('JSON_SYNTAX','','trailing content');return out;
}
export function normalizeBirthInstant(value,path=''){
 scalarString(value,path);const m=value.match(/^(\d{4})-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.([0-9]{6})(?:Z|[+-]\d{2}:\d{2})$/);if(!m||Number(m[1])<1||!isOffsetDateTime(value))fail('UTC6_INSTANT',path,'valid calendar instant with exactly six fractional digits required');
 const ms=Date.parse(value);if(!Number.isSafeInteger(ms))fail('UTC6_INSTANT',path,'instant out of range');const total=BigInt(ms)*1000n+BigInt(m[2].slice(3));let millis=total/1000n,tail=total%1000n;if(tail<0n){millis--;tail+=1000n;}const iso=new Date(Number(millis)).toISOString(),out=iso.slice(0,-1)+String(tail).padStart(3,'0')+'Z';if(!/^[0-9]{4}-/.test(out)||out.startsWith('0000-'))fail('UTC6_INSTANT',path,'four-digit year required');return out;
}
export function deepFreeze(v){if(v&&typeof v==='object'){for(const x of Object.values(v))deepFreeze(x);Object.freeze(v);}return v;}

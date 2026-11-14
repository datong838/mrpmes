// Explicit synthetic brand/state control: not actual N issuer/owner.
export const registry=Object.freeze({synthetic:true});export const state={read:true,write:true,prepareCalls:0,validateCalls:0,failValidate:false,records:new Map()};
const must=(b)=>{if(!b)throw Error('synthetic gate denied')};
export function readNormalizedInputSchema(r){must(r===registry&&state.read);return{schemaState:'active_LOCAL',schemaVersion:'3',schemaRecord:{schemaURI:'synthetic'},policy:{body:{statement:'synthetic'}}};}
export function prepareNormalizedInput(r,q){must(r===registry&&state.write);state.prepareCalls++;const body=JSON.stringify(q.nativeRequest);const old=state.records.get(q.key);if(old){must(old.body===body);return old.token}const token=Object.freeze({syntheticToken:true});state.records.set(q.key,{body,token});return token;}
export function validatePreparedNormalizedInput(r,t){must(r===registry&&state.write&&!state.failValidate);state.validateCalls++;must([...state.records.values()].some(x=>x.token===t));return{synthetic:true};}
export function readPreparedNormalizedInput(r,t){must(r===registry&&state.read);const row=[...state.records].find(([k,x])=>x.token===t);must(row);return{key:row[0],body:JSON.parse(row[1].body),synthetic:true};}

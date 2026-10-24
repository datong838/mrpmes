// Local prototype evidence only. This is not command_receipt or business authorization.
const prefix='mrpmes-visual-review-attempts-v1';
const memory=new Map();
const memoryStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
export function reviewScope(role='all',client='desktop'){return JSON.stringify([role,client])}
export function reviewAttemptEvidence(original,current){
 if(original===null||original===undefined)return current;
 return {source:original.source,formSource:original.formSource,scenarioContext:original.scenarioContext};
}
export function createAttemptStore(storage=memoryStorage){
 const read=()=>{try{const x=JSON.parse(storage.getItem(prefix)||'[]');return Array.isArray(x)?x.filter(r=>r?.prototypeOnly===true&&typeof r.unit==='string'&&typeof r.requestKey==='string'&&typeof r.scope==='string'):[]}catch{return []}};
 const list=({scope,units})=>read().filter(r=>r.scope===scope&&(!units||units.includes(r.unit)));
 const find=({scope,unit,object,requestKey})=>list({scope,units:[unit]}).filter(r=>(!object||r.values?.object===object)&&(!requestKey||r.requestKey===requestKey)).at(-1)||null;
 const save=record=>{
  if(!record.prototypeOnly||!record.unit||!record.scope||!record.requestKey)throw Error('invalid prototype attempt');
  const rows=read(),i=rows.findIndex(r=>r.requestKey===record.requestKey),prior=rows[i];
  if(prior&&(prior.unit!==record.unit||prior.scope!==record.scope))throw Error('prototype key belongs to another scope');
  if(prior?.scenario==='unknown'&&prior.step==='result'){
   for(const key of ['scenario','step','values','version','reason','source','formSource','scenarioContext'])if(JSON.stringify(prior[key])!==JSON.stringify(record[key]))throw Error('unknown prototype attempt is immutable; lookup original only');
  }
  const safe=JSON.parse(JSON.stringify(record));if(i>=0)rows.splice(i,1);rows.push(safe);storage.setItem(prefix,JSON.stringify(rows));return safe;
 };
 return {find,list,save,durability:storage===memoryStorage?'memory':'session'};
}
export function browserAttemptStore(){try{return createAttemptStore(typeof window==='undefined'?memoryStorage:window.sessionStorage)}catch{return createAttemptStore(memoryStorage)}}
export function newReviewRequestKey(av){return 'DEMO-'+av.slice(-8)+'-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}

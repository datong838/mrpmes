const prefix='mrpmes-output-review-v1:';
const memory=new Map();
const memoryStorage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};
export const outputReviewPending=flow=>flow?.attempt==='unknown'||flow?.delivery==='unknown';
export function newOutputReviewKey(reportId){return 'DEMO-OUTPUT-'+reportId+'-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}
export function createOutputReviewStore(storage=memoryStorage){
 const key=(scope,reportId)=>prefix+JSON.stringify([scope,reportId]);
 function find({scope,reportId}){
  const raw=storage.getItem(key(scope,reportId));if(!raw)return null;
  const row=JSON.parse(raw);
  if(row.prototypeOnly!==true||row.scope!==scope||row.reportId!==reportId||!row.flow?.reviewKey?.startsWith('DEMO-OUTPUT-')||!row.flow.originalPreview)throw Error('invalid local output review');
  return row;
 }
 function save(row){
  if(row.prototypeOnly!==true||!row.scope||!row.reportId||!row.flow?.originalPreview||!row.flow.reviewKey?.startsWith('DEMO-OUTPUT-'))throw Error('invalid local output review');
  const prior=find(row);
  if(outputReviewPending(prior?.flow)){
   for(const field of ['step','job','attempt','delivery','reviewKey','originalPreview'])if(JSON.stringify(prior.flow[field])!==JSON.stringify(row.flow[field]))throw Error('unknown output review must retain original attempt');
   for(const field of ['outputClass','channel','scenario'])if(prior[field]!==row[field])throw Error('unknown output review cannot change original intent');
   if(!Number.isSafeInteger(row.flow.lookup)||row.flow.lookup<prior.flow.lookup)throw Error('lookup count cannot go backwards');
  }
  storage.setItem(key(row.scope,row.reportId),JSON.stringify(row));return row;
 }
 function clear({scope,reportId}){if(outputReviewPending(find({scope,reportId})?.flow))throw Error('unknown output review cannot reset');storage.removeItem(key(scope,reportId));}
 return {find,save,clear,durability:storage===memoryStorage?'memory':'session'};
}
export function browserOutputReviewStore(){try{return createOutputReviewStore(typeof window==='undefined'?memoryStorage:window.sessionStorage)}catch{return createOutputReviewStore(memoryStorage)}}

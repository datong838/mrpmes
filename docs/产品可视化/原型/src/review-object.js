export function taskObjectStamp(pageId,task){
 return task?.pageId===pageId?JSON.stringify(task):'no-task';
}
export function reviewObjectKey({pageId,selectedIndex=0,task,selection}){
 const stamp=taskObjectStamp(pageId,task);
 if(selection?.taskStamp===stamp&&selection.objectKey)return selection.objectKey;
 if(task?.pageId===pageId&&task.objectKey)return task.objectKey;
 return `DEMO-${pageId}-${String(selectedIndex+1).padStart(3,'0')}`;
}
const memory=new Map();
const fallback={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
export function createReviewObjectStore(storage=fallback){
 const key=(scope,pageId)=>'mrpmes-review-object-v1:'+scope+':'+pageId;
 function find({scope,pageId}){
  try{const value=JSON.parse(storage.getItem(key(scope,pageId))||'null');return value?.prototypeOnly===true&&value.scope===scope&&value.pageId===pageId&&typeof value.objectKey==='string'&&value.objectKey.startsWith('DEMO-')?value:null}catch{return null}
 }
 function save({scope,pageId,objectKey}){
  if(typeof objectKey!=='string'||!objectKey.startsWith('DEMO-'))throw Error('review object only');
  storage.setItem(key(scope,pageId),JSON.stringify({prototypeOnly:true,scope,pageId,objectKey}));
 }
 return {find,save,durability:storage===fallback?'memory':'session'};
}
export function browserReviewObjectStore(){try{return createReviewObjectStore(typeof window==='undefined'?fallback:window.sessionStorage)}catch{return createReviewObjectStore(fallback)}}

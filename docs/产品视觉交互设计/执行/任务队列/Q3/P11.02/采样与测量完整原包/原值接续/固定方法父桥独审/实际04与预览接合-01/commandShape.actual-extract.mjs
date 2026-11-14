import {types} from 'node:util';
const must=(v,m)=>{if(!v)throw Error(m)};
const text=(x,n)=>typeof x==='string'&&[...x].length>0&&[...x].length<=n;
const shapes={receive:['json','key'],query:[],readOriginal:['key'],transport:['mode'],sourceRead:['allowed'],sourceIssue:['allowed'],renewRead:[],renewBoth:[]};
function commandShape(c){
  must(c&&typeof c==='object'&&!Array.isArray(c)&&!types.isProxy(c)&&Object.getPrototypeOf(c)===Object.prototype,'plain command required');
  for(const k of Reflect.ownKeys(c)){
    const d=Object.getOwnPropertyDescriptor(c,k);
    must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'command accessors/symbols/nonenumerables denied');
  }
  must(Object.hasOwn(shapes,c.type),'known command type required');
  const fields=['type','expectedRevision',...shapes[c.type]];
  must(Object.keys(c).length===fields.length&&fields.every(k=>Object.hasOwn(c,k)),'closed command fields required');
  must(typeof c.expectedRevision==='string'&&/^(?:0|[1-9][0-9]*)$/.test(c.expectedRevision),'exact controller revision string required');
  if(c.type==='receive')must(typeof c.json==='string'&&text(c.key,128),'raw JSON string and stable key required');
  if(c.type==='readOriginal')must(text(c.key,128),'known original key required');
  if(c.type==='transport')must(['normal','lost','notfound'].includes(c.mode),'known LOCAL transport mode required');
  if(c.type==='sourceRead'||c.type==='sourceIssue')must(typeof c.allowed==='boolean','explicit boolean required');
}

export {commandShape};

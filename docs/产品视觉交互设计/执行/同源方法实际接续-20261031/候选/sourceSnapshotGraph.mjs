import {engineeringDigest} from '../../../交互原型/src/domains/engineeringBundle/localEngineeringCodec.js';
const PROFILE='local.source-snapshot.graph.1';
// Candidate only: a lossless JSON observation representation. A graph root is
// NOT a native body digest, a source owner, a current-read grant or an approval.
export function encodeSourceSnapshotGraph(value){
 const nodes=new Map(),objects=new WeakMap(),strings=new Map(),visiting=new WeakSet();
 const put=node=>{const id=engineeringDigest(node);if(!nodes.has(id))nodes.set(id,node);return id;};
 const encode=v=>{
  if(v===null)return put(['null']);
  if(typeof v==='string'){if(strings.has(v))return strings.get(v);const id=put(['string',v]);strings.set(v,id);return id;}
  if(typeof v==='boolean')return put(['boolean',v]);
  if(typeof v==='number'){if(!Number.isFinite(v))throw Error('finite_JSON_number_required');return put(Object.is(v,-0)?['negative_zero']:['number',v]);}
  if(typeof v!=='object')throw Error('JSON_observation_required');
  if(visiting.has(v))throw Error('cyclic_observation_rejected');if(objects.has(v))return objects.get(v);
  if(!Array.isArray(v)&&![Object.prototype,null].includes(Object.getPrototypeOf(v)))throw Error('plain_JSON_object_required');
  const descriptors=Object.getOwnPropertyDescriptors(v),keys=Object.keys(v);if(Reflect.ownKeys(v).some(k=>typeof k!=='string')||keys.some(k=>descriptors[k].get||descriptors[k].set))throw Error('data_properties_required');
  if(Array.isArray(v)){if(keys.length!==v.length||Array.from({length:v.length},(_,i)=>Object.hasOwn(v,i)).some(x=>!x)||Reflect.ownKeys(v).length!==keys.length+1)throw Error('dense_JSON_array_required');}
  else if(Reflect.ownKeys(v).length!==keys.length)throw Error('enumerable_JSON_fields_required');
  visiting.add(v);const node=Array.isArray(v)?['array',v.map(encode)]:['object',Object.keys(v).sort().map(key=>[key,encode(v[key])])];visiting.delete(v);const id=put(node);objects.set(v,id);return id;
 };
 const root=encode(value);return {profile:PROFILE,root,nodes:Object.fromEntries(nodes),sourceQualified:false,currentAuthorityEstablished:false,nativeContentDigestReplaced:false};
}
export function decodeSourceSnapshotGraph(graph){
 if(graph?.profile!==PROFILE||!graph.nodes||graph.sourceQualified!==false||graph.currentAuthorityEstablished!==false||graph.nativeContentDigestReplaced!==false)throw Error('observation_graph_required');
 const seen=new Map(),visiting=new Set();
 const decode=id=>{
  if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id)||!Object.hasOwn(graph.nodes,id))throw Error('missing_graph_node');if(visiting.has(id))throw Error('cyclic_graph_rejected');if(seen.has(id))return seen.get(id);
  const node=graph.nodes[id];if(!Array.isArray(node)||engineeringDigest(node)!==id)throw Error('changed_graph_node');visiting.add(id);let value;
  switch(node[0]){
   case 'null':if(node.length!==1)throw Error('invalid_null');value=null;break;
   case 'string':case 'boolean':case 'number':if(node.length!==2||typeof node[1]!==node[0]||node[0]==='number'&&!Number.isFinite(node[1]))throw Error('invalid_scalar');value=node[1];break;
   case 'negative_zero':if(node.length!==1)throw Error('invalid_zero');value=-0;break;
   case 'array':if(node.length!==2||!Array.isArray(node[1]))throw Error('invalid_array');value=Object.freeze(node[1].map(decode));break;
   case 'object':{if(node.length!==2||!Array.isArray(node[1]))throw Error('invalid_object');const keys=new Set(),pairs=node[1].map(pair=>{if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||keys.has(pair[0]))throw Error('duplicate_or_invalid_key');keys.add(pair[0]);return [pair[0],decode(pair[1])];});value=Object.freeze(Object.fromEntries(pairs));break;}
   default:throw Error('unknown_node_type');
  }
  visiting.delete(id);seen.set(id,value);return value;
 };return decode(graph.root);
}

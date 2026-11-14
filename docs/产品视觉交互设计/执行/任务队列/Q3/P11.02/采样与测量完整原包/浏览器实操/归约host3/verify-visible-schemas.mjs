import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {encodeBirthJSON} from '../../离线候选/本地出生内容/physicalBirthCodec.mjs';

// Public UI captures only. No owner restoration or runtime permission issuance.
const root=new URL('./',import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(new URL(name,root)));
const progress=read('actual-schema-body-capture-progress.json');
const metadata=read('actual-reconcile-schema-directory.visible.json');
const documents=read('actual-visible-document-byte-check.json').documents;
assert.equal(progress.index,39,'all actual schema choices must have returned');
assert.equal(progress.files.length,39);
assert.equal(metadata.length,39);
const schemas=[];
function pointer(resource,fragment){
  if(!fragment)return resource;
  assert.ok(fragment.startsWith('/'),'only actual JSON pointers are expected');
  return fragment.slice(1).split('/').reduce((o,k)=>{
    const key=decodeURIComponent(k).replaceAll('~1','/').replaceAll('~0','~');
    assert.ok(o&&Object.hasOwn(o,key),'missing schema pointer '+fragment);
    return o[key];
  },resource);
}
for(const saved of progress.files){
  const bytes=fs.readFileSync(new URL(saved.file,root)),s=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),saved.sha256);
  assert.equal(bytes.length,saved.utf8Bytes);
  assert.equal(s.id,saved.id);assert.equal(s.schemaUri,saved.schemaUri);
  const directory=metadata.find(m=>m.id===s.id);
  assert.ok(directory,'body must join actual directory');
  assert.equal(s.schemaUri,directory.schemaUri);
  assert.equal(s.schemaDigest,directory.schemaDigest);
  assert.equal(s.state,directory.state);
  assert.equal(s.state,'active_local');assert.equal(s.globalIssued,false);
  const encoded=encodeBirthJSON(s.schema);
  assert.equal(encoded.canonicalText,s.schemaBytes,'entire registered schema bytes');
  assert.equal(encoded.digest,s.schemaDigest,'entire registered schema digest');
  const resources={...s.closure,[s.schemaUri]:s.schema};let references=0;
  const visit=(node,base)=>{
    if(!node||typeof node!=='object')return;
    const current=typeof node.$id==='string'?node.$id:base;
    if(typeof node.$ref==='string'){
      const [uri,fragment='']=node.$ref.split('#');
      const target=resources[uri||current];
      assert.ok(target,'missing closure resource '+node.$ref);
      pointer(target,fragment);references++;
    }
    for(const value of Object.values(node)){
      if(Array.isArray(value))value.forEach(v=>visit(v,current));
      else if(value&&typeof value==='object')visit(value,current);
    }
  };
  for(const [uri,resource]of Object.entries(resources))visit(resource,uri);
  schemas.push({id:s.id,schemaUri:s.schemaUri,file:saved.file,sha256:saved.sha256,
    schemaDigest:s.schemaDigest,schemaBytes:encoded.byteLength,
    closureResources:Object.keys(resources).length,references,
    recordedValidation:s.validation,allocatedForWorkUnit:s.allocatedForWorkUnit??null});
}
assert.equal(new Set(schemas.map(s=>s.id)).size,39);
for(const d of documents)assert.ok(schemas.some(s=>s.id===d.contentSchemaRevisionId),'document schema body missing');
const result={scope:'same live Tab9 record: complete visible schema byte/digest and closed reference verification',
  passed:true,schemas,documentsJoined:documents.length,schemaBodiesComplete:true,
  schemaInstanceValidationPerformed:false,standardEngine:false,
  fullCurrentBornHeadSerialized:false,ownerRestored:false,global139:false,sql:false,wholePackageComplete:false};
fs.writeFileSync(new URL('actual-visible-schema-byte-check.json',root),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:true,schemas:schemas.length,documentsJoined:documents.length}));

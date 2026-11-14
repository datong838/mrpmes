import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {encodeBirthJSON as encode} from '../../本地出生内容/physicalBirthCodec.mjs';

// Evidence materialization only. No Root/producer/owner/authority is imported.
const offline = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const control = path.join(offline,'本地归约工作单元/actual-root-04-historical-proof');
const normal = path.join(offline,'独立测量事务角色复核/actual-reconcile-normal发布独审/runs/normal-02');
const read = p => JSON.parse(fs.readFileSync(p,'utf8'));
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const same = (a,b) => encode(a).canonicalText === encode(b).canonicalText;
const evidencePath = x => decodeURIComponent(x);

function expandHeadSchemas(head){
  const pools=head.schemaClosureCatalogs??{},result=[];
  for(const [ref,pool] of Object.entries(pools)){
    const encoded=encode(pool.registry);
    assert.equal(encoded.canonicalText,pool.canonicalText,'closure pool exact text');
    assert.equal(encoded.digest,pool.digest,'closure pool exact digest');
    assert.equal(ref,'sha256:'+pool.digest,'closure pool reference');
  }
  for(const record of head.currentSchemaRecords){
    const value=structuredClone(record);
    if(Object.hasOwn(value,'closureCatalogRef')){
      assert.ok(pools[value.closureCatalogRef],'actual captured closure reference must resolve');
      assert.equal(Object.hasOwn(value,'closure'),false,'do not overwrite an actual closure');
      value.closure=structuredClone(pools[value.closureCatalogRef].registry);
      delete value.closureCatalogRef;
    }
    result.push(value);
  }
  return result;
}
function merge(pre,committed){
  const values=new Map(pre.map(value=>[value.id,value]));let duplicates=0;
  for(const value of committed){
    if(values.has(value.id)){assert.ok(same(values.get(value.id),value),'existing actual schema may not change');duplicates++;}
    else values.set(value.id,value);
  }
  return {records:[...values.values()],duplicates};
}
function assertCollectionEqual(left,right){
  const actual=new Map(right.map(value=>[value.id,value]));assert.equal(left.length,actual.size);
  for(const value of left){assert.ok(actual.has(value.id));assert.ok(same(value,actual.get(value.id)),'complete actual post-head schema value differs');}
}

const cr=read(path.join(control,'committed-record.json')),ch=read(path.join(control,'current-head.json'));
const cdocs=cr.packet.documents.map(x=>read(evidencePath(x.artifact.file)));
const csource=cdocs.find(x=>x.role==='current137Source');assert.ok(csource);
const cpost=cr.packet.schemaRecords.map(x=>read(evidencePath(x.artifact.file)));
const cm=merge(expandHeadSchemas(csource.body.value.frame.bornHead),cpost);
assertCollectionEqual(cm.records,ch.currentSchemaRecords);

const recordFile=path.join(normal,'read-3-normal-published-record.json'),nr=read(recordFile);
const ndocs=nr.packet.documents.map(x=>({metadata:read(path.join(normal,x.metadataFile)),body:read(path.join(normal,x.bodyFile)),bodyFile:x.bodyFile}));
const nsource=ndocs.find(x=>x.metadata.role==='current137Source');assert.ok(nsource);
const npost=nr.packet.schemaRecords.map(x=>{
  const metadata=read(path.join(normal,x.metadataFile)),bytes=fs.readFileSync(path.join(normal,x.bodyFile),'utf8');
  return {...metadata,schema:JSON.parse(bytes),schemaBytes:bytes};
});
const nm=merge(expandHeadSchemas(nsource.body.value.frame.bornHead),npost);
assert.equal(nm.records.length,114,'same-owner actual source82 plus committed39/reused7');
assert.equal(nm.duplicates,7);
const destination=path.join(normal,'supplemental-schema-evidence');assert.ok(!fs.existsSync(destination),'preserve prior evidence');fs.mkdirSync(destination);
const records=nm.records.map((value,index)=>{
  const filename='schema-'+index+'.json';fs.writeFileSync(path.join(destination,filename),JSON.stringify(value,null,2)+'\n');
  return {id:value.id,file:filename,sha256:hash(path.join(destination,filename)),storedSchemaBytesPresent:Object.hasOwn(value,'schemaBytes')};
});
const manifest={scope:'derived evidence only: expand explicit captured closure pools and union actual same-owner pre-head plus actual committed activation records; no direct new Root read and no owner restoration',control:{owner:'actual04 only',preCount:csource.body.value.frame.bornHead.currentSchemaRecords.length,committedCount:cpost.length,duplicates:cm.duplicates,actualPostHeadCount:ch.currentSchemaRecords.length,allCompleteValuesMatchActualPostHead:true},normal:{actualRecord:{file:recordFile,sha256:hash(recordFile)},actualPreHeadSource:{file:path.join(normal,nsource.bodyFile),sha256:hash(path.join(normal,nsource.bodyFile))},preCount:nsource.body.value.frame.bornHead.currentSchemaRecords.length,committedCount:npost.length,duplicates:nm.duplicates,derivedCount:records.length,records},limits:['normal U.readHead and business checks ran before the original exporter failed','this is explicitly source-derived materialization, not a newly exported genuine head/proof','missing schemaBytes properties remain missing; no fabricated original bytes','no actual04 row or schema is copied into normal; actual04 checks the reconstruction method only','original harness firstFailure/passed flags remain unchanged','final dependency graph still requires the existing retained process normal finish path']};
fs.writeFileSync(path.join(destination,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({controlValuesMatch:true,normalSchemas:records.length,duplicates:nm.duplicates,storedSchemaBytesAbsent:records.filter(x=>!x.storedSchemaBytesPresent).length,ownerCreated:false,ownerInspectorUsed:false,harnessResultChanged:false}));

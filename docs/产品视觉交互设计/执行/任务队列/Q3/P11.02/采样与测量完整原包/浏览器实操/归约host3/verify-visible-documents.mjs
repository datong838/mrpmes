import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {encodeBirthJSON} from '../../离线候选/本地出生内容/physicalBirthCodec.mjs';

// Verifies archived visible bytes. It neither restores an owner nor grants
// source permission, and does not substitute for a serialized genuine head.
const root=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,root)));
const expected=read('actual-current-original-document-options.json');
const progress=read('actual-registered-documents-capture-progress.json');
assert.equal(progress.completed.length,expected.length,'all actually listed originals must be captured');
assert.equal(expected.length,20,'this exact actual record lists twenty documents');
const commit=read('actual-reconcile-local-commit.visible.json').localCommit;
const documents=[];
for(const item of expected){
  const saved=progress.completed.find(x=>x.id===item.id);assert.ok(saved,'missing listed original');
  const bytes=fs.readFileSync(new URL(saved.file,root)),doc=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),saved.sha256);
  assert.equal(bytes.length,saved.utf8Bytes);
  assert.equal(doc.id,item.id);assert.equal(doc.role,item.role);
  const encoded=encodeBirthJSON(doc.body);
  assert.equal(encoded.canonicalText,doc.bodyBytes,'complete original body and canonical bytes must agree');
  assert.equal(encoded.digest,doc.bodyDigest,'original digest must cover complete body');
  assert.equal(doc.byteStorage.byteLength,Buffer.byteLength(doc.bodyBytes,'utf8'));
  assert.equal(doc.allocatedForWorkUnit,commit.transactionId);
  assert.equal(doc.committedInWorkUnit,commit.transactionId);
  documents.push({id:doc.id,role:doc.role,file:saved.file,contentSchemaRevisionId:doc.contentSchemaRevisionId,bodyDigest:doc.bodyDigest,canonicalBodyBytes:encoded.byteLength});
}
assert.equal(new Set(documents.map(x=>x.id)).size,20);
assert.deepEqual(fs.readFileSync(new URL('actual-reconcile-current.visible.json',root)),fs.readFileSync(new URL('actual-reconcile-current-after-ui.visible.json',root)),'same current observation before and after UI integration');
const result={scope:'complete visible registered originals from the same actual Tab9 record; byte/data/commit joins only',passed:true,documents,fullBornHeadSerialized:false,schemaBodiesNotYetVerified:true,ownerRestored:false,global139:false,sql:false};
fs.writeFileSync(new URL('actual-visible-document-byte-check.json',root),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:true,documents:documents.length}));

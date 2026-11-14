import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import * as O from './moldDirectoryOrigin.mjs';
const checks=[];
function check(name,fn){fn();checks.push({name,passed:true});}
const tenant=randomUUID(),moldId=randomUUID(),subjectId=randomUUID(),actorId=randomUUID();
const at='2026-10-28T15:00:00.000000Z';
const mold={id:moldId,tenant_id:tenant,created_at:at,updated_at:at,row_version:'9223372036854775807',site_id:randomUUID(),code:'LOCAL-DIRECTORY-CAPTURE-1',item_id:null,owner_partner_id:null,cavity_count:2,received_on:null,status:'pending_qualification'};
const subject={id:subjectId,tenant_id:tenant,created_at:at,row_version:'1',subject_kind:'mold',object_id:moldId};
const {authority,boundary}=O.createMoldDirectoryAuthority({tenantId:tenant,observedAt:at});
let doc,reader,frame;
check('actual registration retains exact current six-column directory and mold row',()=>{
  doc=O.registerMoldDirectoryObservation(authority,{key:'original-1',mold,businessSubject:subject});
  assert.deepEqual(doc.body.mold,mold);assert.deepEqual(doc.body.businessSubject,subject);assert.equal(doc.body.mold.row_version,'9223372036854775807');
});
check('same registration key reads same immutable original without new identity',()=>{
  assert.equal(O.registerMoldDirectoryObservation(authority,{key:'original-1',mold,businessSubject:subject}),doc);
});
check('old eleven-column slot cannot masquerade as current directory',()=>{
  assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'bad-old-slot',mold,businessSubject:{...subject,mold_id:moldId}}),/exact current row/);
});
check('directory target must resolve to the actual registered mold row in same tenant',()=>{
  for(const bad of [{...subject,object_id:randomUUID()},{...subject,tenant_id:randomUUID()},{...subject,subject_kind:'mold_custody_control'}])assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'bad-target',mold,businessSubject:bad}));
});
check('missing columns, zero directory version and future observations are refused',()=>{
  const missing={...subject};delete missing.created_at;
  for(const bad of [missing,{...subject,row_version:'0'},{...subject,created_at:'2027-01-01T00:00:00.000000Z'}])assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'bad-capture',mold,businessSubject:bad}));
});
check('source capture never evaluates caller getters or proxy row traps',()=>{
  let evaluated=0;const accessor={...mold};Object.defineProperty(accessor,'code',{enumerable:true,get(){evaluated++;return mold.code;}});
  assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'accessor',mold:accessor,businessSubject:subject}));
  const proxy=new Proxy(mold,{get(target,key){evaluated++;return target[key];}});
  assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'proxy',mold:proxy,businessSubject:subject}));assert.equal(evaluated,0);
});
check('different IDs cannot duplicate the current same-site mold code',()=>{
  const next=randomUUID();assert.throws(()=>O.registerMoldDirectoryObservation(authority,{key:'duplicate-code',mold:{...mold,id:next},businessSubject:{...subject,id:randomUUID(),object_id:next}}),/site\/code/);
});
check('reader is actually issued and source is read under exact field purpose',()=>{
  ({reader}=O.issueMoldDirectoryReader(authority,{actorId,moldId,purpose:'custody_preparation',expiresAt:'2026-10-28T16:00:00.000000Z'}));frame=O.readMoldDirectoryOrigin(reader,moldId);assert.equal(O.verifyMoldDirectoryOrigin(reader,frame),frame);
});
check('cloned credentials, cloned frame and other reader cannot qualify the original',()=>{
  assert.throws(()=>O.readMoldDirectoryOrigin({},moldId));assert.throws(()=>O.verifyMoldDirectoryOrigin(reader,structuredClone(frame)));
  const other=O.issueMoldDirectoryReader(authority,{actorId,moldId,purpose:'custody_preparation',expiresAt:'2026-10-28T16:00:00.000000Z'});assert.throws(()=>O.verifyMoldDirectoryOrigin(other.reader,frame));
});
check('unregistered target remains unavailable; no authoritative zero/absence is invented',()=>{
  assert.throws(()=>O.issueMoldDirectoryReader(authority,{actorId,moldId:randomUUID(),purpose:'custody_preparation',expiresAt:'2026-10-28T16:00:00.000000Z'}));
});
check('captured data is recursively immutable and retains original NULL values',()=>{
  assert.throws(()=>{frame.mold.status='ready';},TypeError);assert.equal(frame.mold.status,'pending_qualification');assert.equal(frame.mold.item_id,null);assert.equal(frame.mold.owner_partner_id,null);
});
check('historical evidence purpose cannot become current custody preparation',()=>{
  const historical=O.issueMoldDirectoryReader(authority,{actorId,moldId,purpose:'historical_evidence',expiresAt:'2026-10-28T16:00:00.000000Z'});const h=O.readMoldDirectoryOrigin(historical.reader,moldId);assert.throws(()=>O.verifyMoldDirectoryOrigin(historical.reader,h),/historical evidence/);assert.equal(O.verifyMoldDirectoryOrigin(historical.reader,h,'historical_evidence'),h);
});
check('revocation is checked again for a previously genuine source frame',()=>{
  O.revokeMoldDirectoryReader(authority,reader);assert.throws(()=>O.verifyMoldDirectoryOrigin(reader,frame),/revoked/);assert.throws(()=>O.readMoldDirectoryOrigin(reader,moldId),/revoked/);
});
check('epoch change never renews an old credential; explicitly new reader is required',()=>{
  const fresh=O.issueMoldDirectoryReader(authority,{actorId,moldId,purpose:'custody_preparation',expiresAt:'2026-10-28T16:00:00.000000Z'});O.invalidateMoldDirectoryReaders(authority);assert.throws(()=>O.readMoldDirectoryOrigin(fresh.reader,moldId),/stale/);
  ({reader}=O.issueMoldDirectoryReader(authority,{actorId,moldId,purpose:'custody_preparation',expiresAt:'2026-10-28T16:00:00.000000Z'}));frame=O.readMoldDirectoryOrigin(reader,moldId);
});
check('new source generation rejects the old frame while retaining immutable original content',()=>{
  const next=randomUUID();O.registerMoldDirectoryObservation(authority,{key:'original-2',mold:{...mold,id:next,code:'LOCAL-DIRECTORY-CAPTURE-2'},businessSubject:{...subject,id:randomUUID(),object_id:next}});
  assert.throws(()=>O.verifyMoldDirectoryOrigin(reader,frame),/stale source frame/);
  frame=O.readMoldDirectoryOrigin(reader,moldId);assert.equal(O.verifyMoldDirectoryOrigin(reader,frame),frame);assert.equal(frame.sourceDocument,doc);
});
check('expiry is checked at the actual boundary, with no stale-frame exception',()=>{
  O.advanceMoldDirectoryTime(authority,'2026-10-28T16:00:00.000000Z');assert.throws(()=>O.verifyMoldDirectoryOrigin(reader,frame),/window/);
});
check('source registration does not claim full 493 custody readiness or enterprise IAM',()=>{
  assert.equal(boundary.full493Compatibility,false);assert.equal(boundary.enterpriseIAM,false);assert.equal(boundary.custodyOrMoldPublicationExecuted,false);assert.equal(frame.custodyReadiness,'not_evaluated');
});
const report={scope:'actual named local source registration/opaque reader candidate only; synthetic captured rows; no custody command, global authority, actual FK or master publication claim',checks,passed:true,sourceSHA256:createHash('sha256').update(fs.readFileSync(new URL('./moldDirectoryOrigin.mjs',import.meta.url))).digest('hex'),registration:doc};
fs.writeFileSync(new URL('local-source-reader-result.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:true,checks:checks.length}));

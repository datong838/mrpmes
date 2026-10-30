import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire}from'node:module';const require=createRequire(import.meta.url),m=require('./末稿核对.bundle.cjs');
const data=JSON.parse(fs.readFileSync('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/准确方法新草稿续审-20261030/真实新草稿与完整修订.json'));
const state=r=>({head:r.head,pending:null,registry:r.contractRegistry}),checks=[];
for(const name of ['first','second']){const s=state(data[name]),before=JSON.stringify(s),result=m.checkSavedSamplingMethodDraft161(s);assert.equal(result.draftVersion,name==='first'?'1':'2');assert.equal(result.instrumentCount,2);assert.equal(result.checkerPassed,false);assert.equal(JSON.stringify(s),before);checks.push(name+':actual saved draft with no mutation/report');}
const original=state(data.second);function reject(name,mutate){const s=structuredClone(original);mutate(s);assert.throws(()=>m.checkSavedSamplingMethodDraft161(s),undefined,name);checks.push(name);}
reject('pending result hides current head',s=>s.pending={key:'pending'});
reject('no current draft',s=>s.head=null);
reject('wrong current revision',s=>s.head.draft.current_revision_id=s.head.draft.id);
reject('wrong draft parent',s=>s.head.revision.draft_id=s.head.revision.id);
reject('different tenant',s=>s.head.revision.tenant_id=s.head.draft.id);
reject('wrong original body role',s=>s.head.revision.schema_revision_id=s.registry.line.id);
reject('missing instrument row',s=>s.head.instrumentSources.pop());
reject('wrong instrument parent',s=>s.head.instrumentSources[0].draft_revision_id=s.head.draft.id);
reject('instrument key rebound',s=>{s.head.instrumentSources[0].line_payload.instrumentId=s.head.draft.id;s.head.instrumentSources[0].line_digest=m.engineeringDigest(s.head.instrumentSources[0].line_payload);});
reject('duplicate source key',s=>s.head.instrumentSources[1]=structuredClone(s.head.instrumentSources[0]));
reject('missing original schema',s=>s.registry.schemas=[]);
reject('body changed without original digest',s=>s.head.revision.payload.methodName='quietly changed');
const copy=structuredClone(original);copy.head.revision.payload.methodName+='new';assert.notEqual(m.samplingMethodDraftReadFingerprint161(copy),m.samplingMethodDraftReadFingerprint161(original));checks.push('changed current content invalidates old check');
assert.equal(m.samplingMethodDraftReadFingerprint161(null),null);checks.push('revoked read has no valid check identity');
console.log(JSON.stringify({passed:true,count:checks.length,checks,scope:'content only, actual two saved records plus independent negatives'},null,2));

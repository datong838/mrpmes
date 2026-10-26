import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {initial,prepare,start} from '../../../交互原型/src/domains/documentReview/documentModel.js';import {fixture} from '../../../交互原型/src/domains/documentReview/approvalBindings.js';
const run=(s,c)=>start({...prepare(s),read:{intent:true}},c),base=()=>structuredClone(initial());
for(const c of ['document.publishRevision','content.access.publish']){const s={...base(),aclChoice:'ready'};assert.equal(run(s,c).sequence,1);}
const cases=[
 ['pub window',s=>{s.publications.ready.draft.body.until='2030-12-31T18:00:00+08:00';}],
 ['pub scope',s=>{s.publications.ready.draft.body.scope='其它工厂';}],
 ['pub draft id',s=>{s.publications.ready.draft.id='OTHER-DRAFT';}],
 ['pub draft CAS',s=>{s.publications.ready.draft.version='3';}],
 ['pub content digest',s=>{s.publications.ready.draft.contentDigest='f'.repeat(64);}],
 ['pub report',s=>{s.publications.ready.draft.validation='OTHER-REPORT';}],
 ['pub dependency',s=>{s.publications.ready.draft.dependencySnapshot='OTHER-DEPENDENCY';}],
 ['pub target',s=>{s.publications.ready.revision='OTHER-REV';}],
 ['pub target hash',s=>{s.publications.ready.contentHash='f'.repeat(64);}],
 ['pub owner',s=>{s.publications.ready.owner='OTHER-DOCUMENT';}],
 ['pub control',s=>{s.publications.ready.controlId='OTHER-CONTROL';}],
 ['pub truthy approval',s=>{s.publications.ready.draft.approval='ARBITRARY-NONEMPTY';}],
 ['pub authority window',s=>{s.publications.ready.draft.authorityUntil='2030-12-31T18:00:00+08:00';}],
 ['pub reviewer',s=>{s.publications.ready.draft.reviewer='OTHER-REVIEWER';}],
];
for(const [name,mutate] of cases){const s=base();mutate(s);const r=run(s,'document.publishRevision');assert.equal(r.sequence,0,name);assert.match(r.message,/绑定不符/,name);}
const aclCases=[['draft ID',a=>a.draft.id='OTHER-DRAFT'],['window',a=>a.draft.body.until='2030-12-31T18:00:00+08:00'],['owner',a=>a.owner='OTHER-DOC'],['digest',a=>a.draft.contentDigest='e'.repeat(64)],['report',a=>a.draft.validation='OTHER-REPORT'],['dependency',a=>a.draft.dependencySnapshot='OTHER-DEP'],['current revision',a=>a.currentRevisionId='OTHER-CURRENT'],['allow expansion',a=>a.allow.push('knowledge_edit')],['truthy approval',a=>a.draft.approval='ANY']];
for(const [name,mutate] of aclCases){const s={...base(),aclChoice:'ready'};mutate(s.acls.ready);const r=run(s,'content.access.publish');assert.equal(r.sequence,0,name);assert.match(r.message,/绑定不符/);}
let s={...base(),publication:'working'};s=run(s,'document.publication.createDraft');s=run({...s,scopeText:'新受众',validUntil:'2030-12-31T18:00:00+08:00'},'document.publication.reviseDraft');assert.equal(run(s,'document.publishRevision').sequence,s.sequence);
s={...base(),aclChoice:'working'};s=run(s,'content.access.createDraft');s=run({...s,scopeText:'新ACL受众',validUntil:'2030-12-31T18:00:00+08:00'},'content.access.reviseDraft');assert.equal(run(s,'content.access.publish').sequence,s.sequence);
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
for(const name of ['publication','acl']){const f=fixture(name);assert.equal(createHash('sha256').update(canonical(f.draft.body)).digest('hex'),f.draft.contentDigest);f.draft.body.until='2030-12-31T18:00:00+08:00';assert.notEqual(fixture(name).draft.body.until,f.draft.body.until);}
console.log(`DOC01 fixed registry: normal publication/ACL succeed; ${cases.length+aclCases.length} source-fixture mutations rejected after prepare; new/revised unapproved drafts remain rejected; cloned fixture cannot mutate registry; finite canonical summary SHA256 checked. Not real authorization/signature service.`);

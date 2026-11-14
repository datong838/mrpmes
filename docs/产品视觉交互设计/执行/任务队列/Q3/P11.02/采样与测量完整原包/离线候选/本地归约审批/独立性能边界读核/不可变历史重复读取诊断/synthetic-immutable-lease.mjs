// Pure data diagnostic only: no application imports, real owner, policy or producer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const checks=[],counts={gates:0,clonesAtPublish:0,clonesAtRead:0};
const deepFreeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
const owners=new WeakMap(),leases=new WeakMap();
function create(input){const owner=Object.freeze({});counts.clonesAtPublish++;const payload=deepFreeze(structuredClone(input));owners.set(owner,{payload,readAllowed:true,epoch:0,pending:false,world:1});return owner;}
function gate(s){counts.gates++;assert.equal(s.readAllowed,true,'live read denied');}
function read(owner){const s=owners.get(owner);assert.ok(s,'foreign owner');gate(s);const out=Object.freeze({payload:s.payload,epoch:s.epoch});leases.set(out,{s,epoch:s.epoch});return out;}
function verify(owner,lease){const s=owners.get(owner),p=leases.get(lease);assert.ok(s&&p?.s===s,'cloned/foreign lease');gate(s);assert.equal(p.epoch,s.epoch,'old epoch');return lease;}
function current(owner,lease){verify(owner,lease);assert.equal(owners.get(owner).pending,false,'current pending');return lease;}
function test(name,fn){fn();checks.push({name,passed:true});}
const original={id:'synthetic-only',falseValue:false,nullValue:null,int64:'9223372036854775807',decimal:'1.0000001',rows:[{id:'one'},{id:'two'}]},owner=create(original);
const one=read(owner),two=read(owner);
test('new observations share one deeply frozen payload but not lease identity',()=>{assert.notEqual(one,two);assert.equal(one.payload,two.payload);assert.ok(Object.isFrozen(one.payload.rows[0]));});
test('caller input mutation cannot change stored payload',()=>{original.rows[0].id='changed';assert.equal(one.payload.rows[0].id,'one');});
test('frozen content mutation rejects',()=>assert.throws(()=>{one.payload.rows[0].id='changed';}));
test('NULL false decimal and int64 strings preserved',()=>{assert.equal(one.payload.nullValue,null);assert.equal(one.payload.falseValue,false);assert.equal(one.payload.int64,'9223372036854775807');assert.equal(one.payload.decimal,'1.0000001');});
test('every read and verification executes a live gate',()=>{const before=counts.gates;read(owner);verify(owner,one);assert.equal(counts.gates,before+2);});
test('revocation denies reused content read and old lease verification',()=>{const s=owners.get(owner);s.readAllowed=false;s.epoch++;assert.throws(()=>read(owner),/live read denied/);assert.throws(()=>verify(owner,one),/live read denied/);});
test('restore never revives old epoch lease',()=>{const s=owners.get(owner);s.readAllowed=true;s.epoch++;assert.throws(()=>verify(owner,one),/old epoch/);});
const fresh=read(owner);
test('fresh authorized lease can reuse unchanged immutable content',()=>{assert.equal(fresh.payload,one.payload);assert.equal(verify(owner,fresh),fresh);});
test('cloned lease rejected',()=>assert.throws(()=>verify(owner,structuredClone(fresh)),/cloned\/foreign lease/));
test('foreign owner rejected',()=>assert.throws(()=>verify(create({other:true}),fresh),/cloned\/foreign lease/));
test('history pending does not become current-head permission',()=>{owners.get(owner).pending=true;assert.equal(verify(owner,fresh),fresh);assert.throws(()=>current(owner,fresh),/current pending/);});
test('gate error remains rejection, not absence',()=>{owners.get(owner).readAllowed=false;assert.throws(()=>read(owner),/live read denied/);});
test('no per-read content clone occurred',()=>assert.equal(counts.clonesAtRead,0));
const result={scope:'SYNTHETIC data/lease design only; no actual Root/source/approval execution or performance claim',passed:true,checks,counts,realBusinessProducer:false,realQualificationVerified:false,elapsedSpeedupClaim:false};
fs.writeFileSync(new URL('synthetic-result.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,checks:checks.length,counts}));

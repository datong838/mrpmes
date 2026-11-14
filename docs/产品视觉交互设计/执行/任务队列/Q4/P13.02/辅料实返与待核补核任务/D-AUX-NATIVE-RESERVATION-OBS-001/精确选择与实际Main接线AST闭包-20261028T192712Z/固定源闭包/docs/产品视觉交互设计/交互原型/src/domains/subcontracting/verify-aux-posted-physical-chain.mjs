import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createAuxNativePhysicalSource,AUX_NATIVE_PHYSICAL_URIS as U} from './subcontractAuxNativePhysicalSource.js';
import {postAuxSupplyRows} from './subcontractAuxSupplyPosting.js';
import {directLocalDigest as digest} from './subcontractDirectCreditLedger.js';

// Reuse ONLY the old isolated kernel fixture constructor, not its auto-running
// test suite or saved results. This is a closed mechanical owner with an actual
// zero reservation set, NOT the canonical Supply owner with unresolved M1 FK.
const fixtureUrl=new URL('./verify-aux-supply-posting.mjs',import.meta.url),original=fs.readFileSync(fixtureUrl,'utf8'),prefix=original.slice(0,original.indexOf('const snapshot='));
assert(prefix.includes('export function auxPostingFixture'));
const moduleText=prefix.replace(/from\s*(['"])(\.[^'"]+)\1/g,(_,q,spec)=>'from '+JSON.stringify(new URL(spec,fixtureUrl).href));
const {auxPostingFixture}=await import('data:text/javascript;base64,'+Buffer.from(moduleText).toString('base64'));
const copy=x=>structuredClone(x),checks=[];
function world(){
 const f=auxPostingFixture(),parentId=f.context.sourceParentId,ownerId=crypto.randomUUID();let posted=new Map(),readAllowed=true,readEpoch=0,allocationFailure=0,allocations=0;
 f.ledger.identities.add(ownerId);
 const source=createAuxNativePhysicalSource({ownerId,tenantId:f.context.tenantId,allocate:()=>{if(allocationFailure&&++allocations===allocationFailure)throw Error('controlled physical-source final allocation');const value=crypto.randomUUID();f.ledger.identities.add(value);return value;},readEnvironment:()=>({ownerId,tenantId:f.context.tenantId,actorId:f.context.actorId,epoch:readEpoch,readAllowed}),readInitialParent:()=>copy(f.ledger.parents.get(parentId)),readCurrentParent:id=>copy(f.ledger.parents.get(id)),readPostedMovement:id=>copy(posted.get(id)??null)});
 let guardEpoch=readEpoch;f.context.currentOwnerGuard=()=>readAllowed&&readEpoch===guardEpoch;
 function effect(){const result=postAuxSupplyRows(f),row=type=>copy(result.rows.find(r=>r.objectType===type).row);const actual={inventoryTxn:row('inventory_txn'),inventoryLine:row('inventory_txn_line'),inventoryLineData:row('inventory_txn_line_data'),parentBefore:copy(result.sourceBefore),parentAfter:copy(result.sourceAfter)};posted.set(actual.inventoryTxn.id,actual);return result;}
 function snapshot(){return{ledger:copy(f.ledger),posted:copy(posted),physical:source.snapshot()};}
 function restore(saved){f.ledger=copy(saved.ledger);posted=copy(saved.posted);source.restore(saved.physical);}
 return{f,source,effect,snapshot,restore,parentId,setReader:value=>{readAllowed=value;readEpoch++;},refreshGuard:()=>{guardEpoch=readEpoch;},failAt:value=>{allocationFailure=value;allocations=0;},clearPosted:id=>posted.delete(id)};
}
function span(origin,a,b){return[{origin:copy(origin),start:a+'.000000',end:b+'.000000'}];}
function ledgerDigest(w){return digest({parents:[...w.f.ledger.parents],orders:[...w.f.ledger.orders],supplies:[...w.f.ledger.supplies],events:[...w.f.ledger.events],identities:[...w.f.ledger.identities]});}
function check(name,fn){fn();checks.push(name);}
let evidence;
check('actual SupplyPosting typed rows feed private posted map then exact physical debit, never infer from changed total',()=>{
 const w=world(),opening=w.source.readPhysicalOrigins(w.parentId),origin=opening.slices[0].origin,first=w.effect();assert.equal(first.sourceAfter.quantity,'20.000000');assert.equal(w.source.readPhysicalOrigins(w.parentId).complete,false);
 const firstSource=w.source.recordPostedDebit({txnId:first.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')}),after=w.source.readPhysicalOrigins(w.parentId);assert.equal(after.complete,true);assert.equal(after.quantity,'20.000000');assert.deepEqual(after.slices,span(origin,'20','40'));assert.equal(after.journal.entryCount,1);assert.equal(first.formalQualityEffect,false);assert.equal(first.nativeAdmission,false);
 const oldOpeningBytes=opening.historicalOpening.opening.bytes;assert.equal(after.historicalOpening.opening.bytes,oldOpeningBytes);assert.equal(w.source.recordPostedDebit({txnId:first.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')}).repeated,true);assert.throws(()=>w.source.recordPostedDebit({txnId:first.outcome.inventoryTxnId,sourceIntervals:span(origin,'20','40')}));
 evidence={opening,actualTypedRows:first.rows,sourceResult:firstSource,current:after};
});
check('second actual posted transaction advances parent and full journal; precise remaining origin survives both debits',()=>{
 const w=world(),origin=w.source.readPhysicalOrigins(w.parentId).slices[0].origin,first=w.effect();w.source.recordPostedDebit({txnId:first.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')});const b=w.f.business,p=b.payload;p.sourceBalance.expectedVersion='5';p.subcontractOrder.expectedVersion='9';p.quantity.value='10';p.qualityScope.otherEligibilityProofs[0].quantity.value='10';p.qualityScope.coveredQuantity.value='10';p.originEventKey='second actual closed-fixture event';w.f.authority.key='LOCAL-AUX-SECOND';w.f.authority.commandReceiptId=crypto.randomUUID();w.f.authority.businessDigest=digest(b);const next=w.effect();w.source.recordPostedDebit({txnId:next.outcome.inventoryTxnId,sourceIntervals:span(origin,'20','30')});const after=w.source.readPhysicalOrigins(w.parentId);assert.equal(after.quantity,'10.000000');assert.deepEqual(after.slices,span(origin,'30','40'));assert.equal(after.journal.entryCount,2);assert.equal(after.profile.query.body.payload.entryCount,2);
});
check('owner epoch revoked by final kernel UUID is refused before any Map publication',()=>{
 const w=world(),before=ledgerDigest(w),saved=crypto.randomUUID;let calls=0;try{crypto.randomUUID=()=>{const value=saved.call(crypto);if(++calls===3)w.setReader(false);return value;};assert.throws(()=>w.effect(),/最终纯安装前/);}finally{crypto.randomUUID=saved;}assert.equal(calls,3);assert.equal(ledgerDigest(w),before);assert.equal(w.f.ledger.supplies.size,0);assert.equal(w.source.readPhysicalOrigins(w.parentId).complete,false);w.setReader(true);w.refreshGuard();assert.equal(w.source.readPhysicalOrigins(w.parentId).quantity,'40.000000');
});
check('last physical query allocation failure joins kernel rows, posted records, global IDs and opaque source checkpoint in one outer rollback',()=>{
 const w=world(),before=ledgerDigest(w),opening=w.source.readPhysicalOrigins(w.parentId),origin=opening.slices[0].origin,saved=w.snapshot();const first=w.effect();w.failAt(5);assert.throws(()=>w.source.recordPostedDebit({txnId:first.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')}),/final allocation/);w.restore(saved);assert.equal(ledgerDigest(w),before);assert.deepEqual(w.source.readPhysicalOrigins(w.parentId),opening);w.failAt(0);const retried=w.effect();assert.equal(w.source.recordPostedDebit({txnId:retried.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')}).quantity,'20.000000');
});
check('complete physical history rereads actual posted records; deleting the real transaction makes current presence unknown',()=>{
 const w=world(),origin=w.source.readPhysicalOrigins(w.parentId).slices[0].origin,r=w.effect();w.source.recordPostedDebit({txnId:r.outcome.inventoryTxnId,sourceIntervals:span(origin,'0','20')});w.clearPosted(r.outcome.inventoryTxnId);assert.equal(w.source.readPhysicalOrigins(w.parentId).complete,false);
});
check('physical opaque checkpoint is source-bound and cannot restore reader permission',()=>{
 const w=world(),other=world(),token=w.source.snapshot();assert.throws(()=>other.source.restore(token));assert.throws(()=>w.source.restore(copy(token)));w.setReader(false);w.source.restore(token);assert.equal(w.source.readPhysicalOrigins(w.parentId).complete,false);
});
const all=new Map(),source=evidence.current;function remember(record){if(!record||all.has(record.reference.id))return;all.set(record.reference.id,record);}Object.values(source.historicalOpening).forEach(remember);remember(source.profile.head);remember(source.profile.query);source.profile.journal.forEach(remember);
console.log(JSON.stringify({result:'pass',scope:'author cross-layer mechanical fixture: actual SupplyPosting kernel rows → private posted Map → physical original producer; actual zero reservation fixture only, NOT canonical M1-qualified source or normal Supply task',fixtureConstructorSourceSha256:createHash('sha256').update(prefix).digest('hex'),checks,evidence,selectedActualOriginals:[...all.values()],registryURIs:U,boundaries:{nativeAdmission:false,M1SourceQualified:false,fullTaskAccepted:false}}));

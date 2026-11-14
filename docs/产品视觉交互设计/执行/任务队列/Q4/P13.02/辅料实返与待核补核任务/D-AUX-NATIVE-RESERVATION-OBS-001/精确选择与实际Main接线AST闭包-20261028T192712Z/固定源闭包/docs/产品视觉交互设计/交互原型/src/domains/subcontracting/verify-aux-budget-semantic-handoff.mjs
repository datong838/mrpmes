import assert from 'node:assert/strict';
import * as M from './subcontractAuxSupplyModel.js';
import {auxSupplySourceDigest} from './subcontractAuxSupplySource.js';
const checks=[];
function check(name,fn){fn();checks.push(name);}
check('authorized reader handoff reobserves real budget, retaining same business digest and actual unknown foreign qualification',()=>{
 const o=M.openAuxSupplyTask(),before=M.readAuxReservationSource(o),digest=auxSupplySourceDigest(M.auxSupplyTaskView(o).source.facts);let ref=before.source.observation.id;
 assert.match(before.source.semanticDigest,/^[a-f0-9]{64}$/);
 for(const role of ['reviewer','warehouse','coordinator']){assert(M.setAuxSupplyRole(o,role));const now=M.readAuxReservationSource(o);assert.equal(now.source.semanticDigest,before.source.semanticDigest);assert.notEqual(now.source.observation.id,ref);ref=now.source.observation.id;assert.equal(now.source.purposeEpoch,0);assert.equal(now.source.knownHeldNative,'20.000000');assert.equal(now.source.held,null);assert.equal(M.auxSupplyTaskView(o).source.stock.available,null);assert.equal(auxSupplySourceDigest(M.auxSupplyTaskView(o).source.facts),digest);}
});
check('security withdrawal/restoration changes purpose epoch and cannot silently reuse previous material',()=>{
 const o=M.openAuxSupplyTask(),before=M.readAuxReservationSource(o),oldDigest=auxSupplySourceDigest(M.auxSupplyTaskView(o).source.facts);
 M.setAuxSupplyReadState(o,'denied');assert.equal(M.readAuxReservationSource(o).state,'unavailable');M.setAuxSupplyReadState(o,'ready');const current=M.readAuxReservationSource(o);assert.equal(current.source.purposeEpoch,2);assert.equal(current.source.knownHeldNative,null);assert.notEqual(auxSupplySourceDigest(M.auxSupplyTaskView(o).source.facts),oldDigest);assert.equal(M.prepareAuxSupply(o,M.makeAuxSupplyInput(o)).status,'blocked');const refreshed=M.readAuxReservationSource(o);assert.equal(refreshed.source.semanticDigest,before.source.semanticDigest);assert.equal(refreshed.source.knownHeldNative,'20.000000');assert.equal(refreshed.source.held,null);assert.equal(refreshed.source.purposeEpoch,2);
});
check('missing/restored universe remains unresolved until explicit refresh; raw reservation is not dropped',()=>{
 const o=M.openAuxSupplyTask(),before=M.readAuxReservationSource(o);M.setAuxSupplyReservationRead(o,true);assert.equal(M.readAuxReservationSource(o).source.knownHeldNative,null);M.setAuxSupplyReservationRead(o,false);assert.equal(M.readAuxReservationSource(o).source.knownHeldNative,null);assert.equal(M.prepareAuxSupply(o,M.makeAuxSupplyInput(o)).status,'blocked');const after=M.readAuxReservationSource(o);assert.deepEqual(after.source.rawReservations,before.source.rawReservations);assert.equal(after.source.purposeEpoch,2);assert.equal(after.source.held,null);
});
check('reader reobservation allocation failure rolls back private source/global IDs without undoing current role',()=>{
 const o=M.openAuxSupplyTask(),before=M.auxSupplyTaskView(o),saved=crypto.randomUUID;let n=0;
 try{crypto.randomUUID=()=>{if(++n===3)throw Error('controlled role observer allocation');return saved.call(crypto);};assert(M.setAuxSupplyRole(o,'reviewer'));}finally{crypto.randomUUID=saved;}
 const after=M.auxSupplyTaskView(o);assert.equal(after.role,'reviewer');assert.deepEqual(after.ledgerSnapshot,before.ledgerSnapshot);assert.equal(after.source.stock.reservationHeldObserved,null);assert.equal(after.source.facts.stockSet.knownHeldNative,null);assert.equal(after.source.stock.available,null);
});
check('ordinary repeated view is read-only and does not mint query IDs',()=>{
 const o=M.openAuxSupplyTask(),first=M.auxSupplyTaskView(o);for(let i=0;i<3;i++)assert.deepEqual(M.auxSupplyTaskView(o),first);
});
console.log(JSON.stringify({result:'pass',scope:'author actual canonical source reader-handoff/purpose-epoch semantics only; M1 remains unknown and no supply posted',checks}));

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {CASES,FIELD_DEFS,NODES,EDGES,getSnapshot,initialReading,readingReducer,visibleSources,graphView,totalMeasures,batchMeasures,cellText,safeTarget,publicSnapshot} from '../../../交互原型/src/domains/salesHandoff/handoffModel.js';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../..');
const map=JSON.parse(readFileSync(here+'/6字段读取来源与覆盖.json'));
assert.equal(map.actualActionCount,0);assert.equal(map.fieldCount,6);assert.deepEqual(map.formalWritePayloads,[]);assert.equal(map.executionAuthorized,false);
assert.deepEqual(FIELD_DEFS.map(f=>f.id),map.fields.map(f=>f.field.fieldId));
for(const pin of JSON.parse(readFileSync(here+'/实际来源节点指纹.json'))){assert.equal(createHash('sha256').update(readFileSync(resolve(root,pin.path))).digest('hex'),pin.sha256,pin.path);}
const original=JSON.stringify(CASES.map(c=>getSnapshot(c.id)));
let attempts=0;
for(const c of CASES){
 const snap=getSnapshot(c.id);assert.equal(snap.executionAuthorized,false);assert.deepEqual(snap.actionHints,[]);assert.equal(snap.sources.length,12);
 let r=initialReading();r=readingReducer(r,{type:'scenario',value:c.id});
 for(const group of ['all','sales','engineering','planning','quality','production','logistics','finance'])for(const status of ['all','clear','blocked','unknown','restricted']){
  r=readingReducer(r,{type:'group',value:group});r=readingReducer(r,{type:'status',value:status});
  const g=graphView(snap,r);assert.deepEqual(g.edges.map(({id,from,to,label})=>({id,from,to,label})),EDGES);assert.equal(g.nodes.length,NODES.length);
  for(const node of g.nodes)if(group!=='all'&&node.group!==group)assert.equal(node.matched,false);
  for(const sort of ['responsibility','oldest','risk']){r=readingReducer(r,{type:'sort',value:sort});visibleSources(snap,r);attempts++;}
 }
 r=readingReducer(r,{type:'query',value:'不存在的来源'});assert.equal(visibleSources(snap,r).length,0);assert.equal(graphView(snap,r).edges.length,15);
 r=readingReducer(r,{type:'query',value:'a'.repeat(200)});assert.equal(r.query.length,80);
 r=readingReducer(r,{type:'submit',value:'approve'});assert.ok(!('approved'in r));assert.equal(r.scenario,c.id);
 assert.equal(snap.records.length,c.id==='custody'?5:4);
 for(const record of snap.records){assert.equal(record.cells.length,6);for(const cell of record.cells){
  const selected=map.fields.find(f=>f.field.fieldId===cell.field);assert.ok(selected);
  if(cell.state==='visible'){
   assert.deepEqual(Object.keys(cell).sort(),['field','readViewId','sourceIdentity','state','value'].sort());assert.equal(cell.sourceIdentity.id,record.sourceId);
   if(cell.value===null)assert.equal(selected.column.nullable,true);else assert.equal(typeof cell.value,'string');
  }else{assert.equal('value'in cell,false);assert.equal('sourceIdentity'in cell,false);}
 }}
 const mainResponse=map.readContracts.find(x=>x.role==='response');assert.ok(mainResponse.required.includes('executionAuthorized'));
}
assert.equal(JSON.stringify(CASES.map(c=>getSnapshot(c.id))),original,'Reading cannot modify source snapshots');
const normal=getSnapshot('normal');assert.deepEqual(totalMeasures(normal),{known:true,unit:'kg',q:180,f:55,c:15,r:110});assert.equal(normal.ordinaryReturn,10);assert.equal(batchMeasures(normal.batches[0]).f,45);
normal.batches[0].shipment=100;normal.batches[0].close=0;normal.batches[0].reopen=0;assert.equal(batchMeasures(normal.batches[0]).r,0,'real zero is known zero');assert.equal(batchMeasures(normal.batches[0]).known,true);
assert.equal(totalMeasures(getSnapshot('zero')).r,0);assert.equal(totalMeasures(getSnapshot('zero')).known,true);
const incomplete=getSnapshot('incomplete');assert.equal(totalMeasures(incomplete).known,false);assert.equal(totalMeasures(incomplete).r,null);assert.equal(batchMeasures(incomplete.batches[0]).known,false);
const unitConflict=getSnapshot('normal');unitConflict.batches[1].unit='支';assert.equal(totalMeasures(unitConflict).known,false);const timeConflict=getSnapshot('normal');timeConflict.batches[1].asOf='2026-10-25T09:00:00+08:00';assert.equal(totalMeasures(timeConflict).known,false);
const custody=getSnapshot('custody');assert.equal(custody.physical.inventoryPointer,null);assert.equal(custody.physical.shipped,55);assert.ok(custody.physical.custodySources.length);assert.equal(custody.records[3].cells[5].value,'custody_only');assert.equal(custody.records[4].cells[5].value,'mixed');
const legacy=getSnapshot('legacy');assert.equal(legacy.records[3].cells[5].value,null);assert.ok(legacy.physical.inventoryPointer);assert.notEqual(cellText(legacy.records[3].cells[5]),cellText(incomplete.records[3].cells[5]));
const occurred=getSnapshot('occurred');assert.equal(occurred.physical.shipped,70);assert.equal(occurred.physical.posted,55);assert.equal(occurred.records[2].cells[2].value,'confirmed');assert.equal(occurred.records[2].cells[3].value,'partial');
const unknown=getSnapshot('unknown'),key=unknown.unknownAttempt.key;let state=initialReading();state=readingReducer(state,{type:'scenario',value:'unknown'});for(const type of ['query','sort','node','record','route','approve','submit'])state=readingReducer(state,{type,value:type==='node'?'delivery':'x'});assert.equal(getSnapshot('unknown').unknownAttempt.key,key);assert.equal(getSnapshot('unknown').executionAuthorized,false);
const restricted=getSnapshot('restricted'),finance=NODES.find(n=>n.id==='settlement');assert.equal(safeTarget(restricted,finance),null);assert.equal(restricted.sources.find(x=>x.node==='settlement').record,null);
const injected=getSnapshot('restricted');injected.secretCost='DENIED_COST_CANARY';injected.records[0].cells[1].value='DENIED_CREDIT_CANARY';injected.records[0].cells[1].sourceIdentity={id:'DENIED_ORIGINAL_CANARY'};injected.sources.find(x=>x.node==='settlement').record='DENIED_FINANCE_RECORD';injected.sources.find(x=>x.node==='settlement').costDetail='DENIED_COST_CANARY';
assert.ok(!JSON.stringify(publicSnapshot(injected)).includes('DENIED_'),'No masked value/source or unselected private keys in authorised view');
const app=readFileSync(resolve(root,'docs/产品视觉交互设计/交互原型/src/App.jsx'),'utf8');for(const n of NODES.filter(n=>n.route))assert.ok(app.includes(n.route),'existing route '+n.route);
console.log(`SAL06 limited readonly checks: ${CASES.length} snapshots / 6 fields / 12 nodes / 15 fixed edges / ${attempts} filter+sort variants; Q/F/C/R, real0/unknown, ordinary-return preservation, custody/legacy, pending original key, privacy projection, fixed existing route strings. Not runtime ACL or full Schema/business validation.`);

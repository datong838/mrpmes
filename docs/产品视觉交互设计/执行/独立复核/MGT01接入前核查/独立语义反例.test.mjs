import test from'node:test';import assert from'node:assert/strict';
import{initial,metrics,comparison,view}from'../../../交互原型/src/domains/managementOverview/overviewModel.js';
const debt=()=>metrics(initial()).find(x=>x.id==='overdue');
test('default legitimate comparison, denied and unknown preserve original boundaries',()=>{assert.equal(comparison(debt()).state,'comparable');for(const readState of ['denied','unknown'])assert.deepEqual(view({...initial(),readState}).metrics,[]);});
test('subset inventory must not carry the plant-only consigned quantity through explanation',()=>{const inv=metrics({...initial(),scope:'subset'}).find(x=>x.id==='inventory');assert.equal(inv.parts[1][1],'未纳入本子范围');assert.ok(!inv.explanation.includes('30吨代管'),'current subset explanation must not reuse excluded plant quantity 30');});
test('prior comparison without source snapshot must remain unavailable',()=>{const r=debt();delete r.comparison.sourceSnapshot;assert.notEqual(comparison(r).state,'comparable','same names/complete flags do not identify a real prior original');});
test('future-asOf data cannot be labelled as prior-period comparison',()=>{const r=debt();r.comparison.asOf='2026-10-30T17:00:00+08:00';assert.notEqual(comparison(r).state,'comparable','future period is not prior to 2026-10-23');});
test('invalid prior cutoffs cannot yield an explained comparable amount',()=>{const r=debt();r.comparison.asOf='NOT-A-TIME';r.comparison.knowledgeCutAt='';assert.notEqual(comparison(r).state,'comparable','missing/invalid temporal source is not a legitimate prior read');});

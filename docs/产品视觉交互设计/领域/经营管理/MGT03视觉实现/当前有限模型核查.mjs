// Preserve the original author file verbatim. Execute all its assertions while
// explicitly migrating the one superseded "today form change stays pending" expectation.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {initial,exposureBusinessDay,prepare,start,perform} from '../../../交互原型/src/domains/priceRiskPlan/riskModel.js';
const here=path.dirname(fileURLToPath(import.meta.url)),app=path.resolve(here,'../../../交互原型'),req=createRequire(path.join(app,'package.json')),{build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const historical=fs.readFileSync(path.join(here,'有限模型核查.mjs'),'utf8');
const old="s.lotsA='1';s=query(s);r=query(s);assert.equal(r.sequence,0);assert(r.pending);assert.equal(r.allocations.length,2);";
const current="s.lotsA='1';s=query(s);r=query(s);assert.equal(r.sequence,1);assert.equal(r.pending,null);assert.equal(r.allocations.length,4);assert.equal(r.lotsA,'1');assert.equal(r.history[0].key,'MGT03-ORIGINAL-1');assert.equal(r.history[0].result.unmatchedLots,2);";
assert.equal(historical.split(old).length,2,'only the documented old expectation may migrate');
const b=await build({stdin:{contents:historical.replace(old,current),resolveDir:here,loader:'js'},bundle:true,write:false,format:'cjs',platform:'node'});assert.equal(b.warnings.length,0);const mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);
const ready=s=>({...prepare(s),read:true});let s={...initial(),actor:'analyst'};
assert.equal(exposureBusinessDay(s).date,'2026-10-23');assert.equal(s.businessDate,'2026-10-26');assert.equal(start(ready(s),'exposure.publishSnapshot').history.length,1);
for(const asOf of ['2026-01-01T00:00:00+08:00','2025-12-31T16:00:00Z'])assert.equal(exposureBusinessDay({...s,asOf}).date,'2026-01-01');
assert.equal(exposureBusinessDay({...s,asOf:'2026-12-31T23:59:59.999+08:00'}).date,'2026-12-31');
for(const asOf of ['2025-12-31T23:59:59+08:00','2027-01-01T00:00:00+08:00'])assert.equal(exposureBusinessDay({...s,asOf}).ok,false);
for(const exposureCalendar of [null,{...s.exposureCalendar,zone:'UTC'},{...s.exposureCalendar,scope:'OTHER'}])assert(perform({...s,exposureCalendar},'exposure.publishSnapshot').error);
assert(perform({...s,asOf:'2026-10-24T17:00:00+08:00'},'exposure.publishSnapshot').error,'new business day does not reissue an approval');
console.log('Current finite entry: all original legal/refusal/precision/B-R/source-pin assertions retained; only the documented current-form unknown expectation migrated to immutable original recovery. Independent scope calendar boundaries/default23/other actions26 validated. Historical script bytes unchanged.');

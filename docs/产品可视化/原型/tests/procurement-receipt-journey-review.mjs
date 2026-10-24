import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const m=await server.ssrLoadModule('/src/procurement-receipt-journey.js'),ui=await server.ssrLoadModule('/src/ProcurementReceiptJourneyReview.jsx');
 const product=JSON.parse(fs.readFileSync('public/data/product.json','utf8')),pins=JSON.parse(fs.readFileSync('src/procurement-receipt-journey-sources.json','utf8'));
 let checks=0;const check=fn=>{fn();checks++};
 check(()=>assert.ok(m.procurementJourneyMatches(product)));
 for(const pin of pins.bindings){
  check(()=>{for(const ref of [pin.source,pin.resultSource]){const bytes=fs.readFileSync(path.resolve('../../../',ref.path));assert.equal(createHash('sha256').update(bytes).digest('hex'),ref.sha256);if(ref.pointer){let node=JSON.parse(bytes);for(const part of ref.pointer.split('/').slice(1)){const key=part.replaceAll('~1','/').replaceAll('~0','~');node=node[key];assert.notEqual(node,undefined)}}}});
  check(()=>{const changed=structuredClone(product);changed.actions.find(x=>x.unit===pin.unit).av+='-wrong';assert.equal(m.procurementJourneyMatches(changed),false)});
 }
 check(()=>{const changed=structuredClone(product);changed.model.sha256='wrong';assert.equal(m.procurementJourneyMatches(changed),false)});
 const graphUnits=new Set(m.procurementJourneyNodes.flatMap(n=>m.procurementJourneyAnchors(n.id).map(a=>a.unit)));
 check(()=>assert.deepEqual([...graphUnits].sort(),pins.bindings.map(a=>a.unit).sort()));
 const releases=m.procurementJourneyAnchors('release');check(()=>{assert.equal(releases.length,2);assert.notEqual(releases[0].av,releases[1].av);assert.deepEqual(releases.map(x=>x.pageId).sort(),['BUY-01','BUY-02'])});
 for(const [scene] of m.procurementJourneyScenes){check(()=>{const d=m.procurementJourneyReading(scene);assert.equal(d.actualExecutionQualified,null);assert.equal(d.actualBusinessCalls,0);assert.equal(d.syntheticOnly,true);assert.ok(d.focus.every(id=>m.procurementJourneyNodes.some(n=>n.id===id)))});}
 check(()=>assert.match(m.procurementJourneyReading('partial_confirmation').text,/不再加40库存/));
 check(()=>assert.match(m.procurementJourneyReading('future_price').text,/历史80不随新报价重价/));
 check(()=>assert.match(m.procurementJourneyReading('appended').text,/不自动推进现行许可头/));
 check(()=>assert.match(m.procurementJourneyReading('unmeasured').text,/实际测得零与未测不同/));
 check(()=>assert.match(m.procurementJourneyReading('unknown').text,/不换键再采购或入库/));
 check(()=>{for(const e of m.procurementJourneyBranches){assert.ok(m.procurementJourneyNodes.some(n=>n.id===e.from));assert.ok(m.procurementJourneyNodes.some(n=>n.id===e.to));assert.ok(e.kind&&e.label)}});
 check(()=>{const markup=renderToStaticMarkup(React.createElement(ui.ProcurementReceiptJourneyReview,{product,source:()=>{},onNavigate:()=>{}}));assert.ok(markup.includes('采购承诺、真实收货与价税独立责任链'));assert.equal((markup.match(/data-procurement-node=/g)||[]).length,17);assert.equal((markup.match(/data-procurement-anchor=/g)||[]).length,2);assert.ok(!markup.includes('模拟提交'))});
 const proof={passed:true,checks,graphNodes:m.procurementJourneyNodes.length,accurateNodeUnits:graphUnits.size,syntheticScenes:m.procurementJourneyScenes.length,sourceFingerprints:true,browserExecuted:false,scope:'精确来源/身份失配阻断/双发布AV/合成截点效力边界/只读SSR；不是完整Schema或正式MES验收'};
 fs.writeFileSync('../核查/采购责任链独立有限检查.json',JSON.stringify(proof,null,2)+'\n');process.stdout.write(JSON.stringify(proof)+'\n');
}finally{await server.close()}

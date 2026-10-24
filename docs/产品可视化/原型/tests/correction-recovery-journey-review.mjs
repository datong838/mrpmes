import React from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
const repo=path.resolve('../../..'),product=JSON.parse(await fs.readFile('public/data/product.json','utf8')),pins=JSON.parse(await fs.readFile('src/correction-recovery-journey-sources.json','utf8'));
const server=await createServer({configFile:false,root:process.cwd(),cacheDir:'node_modules/.vite-correction-recovery',server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[],entries:[]},appType:'custom'});
let checks=0;const check=x=>{assert.ok(x);checks++};
try{
 const m=await server.ssrLoadModule('/src/correction-recovery-journey.js');check(m.correctionRecoveryMatches(product));
 for(const b of pins.bindings){
  for(const ref of [b.source,b.resultSource,b.responseSource]){const bytes=await fs.readFile(path.join(repo,ref.path));check(createHash('sha256').update(bytes).digest('hex')===ref.sha256);let v=JSON.parse(bytes);for(const k of (ref.pointer||'').split('/').slice(1))v=v[k.replace(/~1/g,'/').replace(/~0/g,'~')];check(v!==undefined)}
  const swap=structuredClone(product);swap.actions.find(a=>a.unit===b.unit).av='other';check(!m.correctionRecoveryMatches(swap));
  const wrong=structuredClone(product);wrong.actions.find(a=>a.unit===b.unit).detail.canonicalResponseSchema.sha256='changed';check(!m.correctionRecoveryMatches(wrong));
  const r=JSON.parse(await fs.readFile(path.join(repo,b.resultSource.path),'utf8'));check(r.oneOf[0].properties.nativeEffectStage.enum.includes('adjustment_draft_registered'));check(r.oneOf[0].properties.nativeEffectStage.enum.includes('allocation_reversed_not_refunded'));check(r.oneOf[0].allOf[0].then.properties.nativeInvocationCountThisRequest.const===0);check(r.oneOf[1].properties.nativeEffectCommitted.const===false);
 }
 check(new Set(pins.bindings.map(b=>b.unit)).size===2);check(new Set(pins.bindings.map(b=>b.code)).size===1);check(new Set(pins.bindings.map(b=>b.page)).size===2);
 const bad=structuredClone(product);bad.model.sha256='other';check(!m.correctionRecoveryMatches(bad));
 const {CorrectionRecoveryJourneyReview:C}=await server.ssrLoadModule('/src/CorrectionRecoveryJourneyReview.jsx');
 const html=render(React.createElement(C,{product}));check(html.includes('data-correction-recovery-graph="controlled"'));check(pins.bindings.every(b=>html.includes('data-correction-recovery-unit="'+b.unit+'"')));check(!render(React.createElement(C,{product:bad})).includes('data-correction-recovery-unit='));
 console.log(JSON.stringify({passed:true,checks,accurateEntrypoints:2,graphs:m.correctionRecoveryGraphs.length,scenes:m.correctionRecoveryScenes.length,browserExecuted:false,scope:'两同名准确入口/原结果语义、来源与错源拒套、受控图SSR；非完整Schema或运行恢复验收。'}));
}finally{await server.close()}

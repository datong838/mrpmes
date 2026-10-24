import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const product=JSON.parse(fs.readFileSync('public/data/product.json','utf8'));
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
let checks=0;const check=f=>{f();checks++};
try{
 const {journeyRelations:all,crossJourneyEdges:cross,relationKinds,mainJourneyIds,journeySupportBands}=await server.ssrLoadModule('/src/journey-relations.js');
 const {flowDefinitions}=await server.ssrLoadModule('/src/design.js');
 const {JourneyRelationships}=await server.ssrLoadModule('/src/JourneyRelationships.jsx');
 check(()=>assert.deepEqual(Object.keys(all).sort(),flowDefinitions.map(f=>f.id).sort()));
 check(()=>assert.equal(new Set(['main',...mainJourneyIds,...journeySupportBands.flatMap(b=>b.ids)]).size,17));
 const root=path.resolve('../../..');let groups=0,localEdges=0;const sources=new Map();
 for(const [id,chain] of Object.entries(all)){
  check(()=>assert.ok(chain.groups.length>=3&&chain.groups.length<=5,id));
  const ids=new Set(chain.groups.map(g=>g.id));check(()=>assert.equal(ids.size,chain.groups.length));groups+=ids.size;
  for(const g of chain.groups){check(()=>assert.ok(g.title&&g.text&&g.pages.length));for(const p of g.pages)check(()=>assert.ok(product.pages.some(x=>x.pageId===p),id+':'+p));}
  for(const e of chain.edges){check(()=>assert.ok(ids.has(e.from)&&ids.has(e.to)&&e.from!==e.to&&relationKinds[e.kind]&&e.label));localEdges++;}
  for(const g of chain.groups)check(()=>assert.ok(chain.edges.some(e=>e.from===g.id||e.to===g.id),'孤立子模块 '+id+g.id));
  for(const source of chain.sources){check(()=>assert.ok(fs.existsSync(path.join(root,source.path))&&source.section));sources.set(source.path,source);}
  const html=renderToStaticMarkup(React.createElement(JourneyRelationships,{selected:id,product,onNavigate:()=>{},source:()=>{}}));
  check(()=>assert.equal((html.match(/data-journey-map-node=/g)||[]).length,17));
  check(()=>assert.equal((html.match(/data-journey-module=/g)||[]).length,chain.groups.length));
  check(()=>assert.equal((html.match(/data-local-journey-edge=/g)||[]).length,chain.edges.length));
  check(()=>assert.ok(html.includes('独立比较情境')&&html.includes('关系图的方案依据')));
 }
 for(const e of cross)check(()=>assert.ok(all[e.from]&&all[e.to]&&e.from!==e.to&&relationKinds[e.kind]&&e.label));
 check(()=>assert.ok(cross.some(e=>e.from==='sales'&&e.to==='planning')));
 check(()=>assert.ok(all.planning.edges.some(e=>e.kind==='feedback')));
 check(()=>assert.ok(all.platform.summary.includes('并')||all.platform.summary.includes('独立')));
 const {PlanningDispatchJourneyReview}=await server.ssrLoadModule('/src/PlanningDispatchJourneyReview.jsx');
 const planningHtml=renderToStaticMarkup(React.createElement(PlanningDispatchJourneyReview,{product,source:()=>{},onNavigate:()=>{}}));
 check(()=>assert.equal((planningHtml.match(/data-planning-journey-scene=/g)||[]).length,16));
 check(()=>assert.equal(new Set([...planningHtml.matchAll(/data-planning-journey-scene="([^"]+)"/g)].map(m=>m[1])).size,16));
 check(()=>assert.ok(planningHtml.includes('pdj-grouped-scenes')&&planningHtml.includes('不是前后操作步骤')));
 const result={revision:'VIS346',passed:true,checks,chains:17,groups,localEdges,crossEdges:cross.length,sources:[...sources.values()],scope:'关系端点/孤立节点/现行工作区/来源路径及17链SSR暴露；非真实业务或逐状态实屏验收'};
 fs.writeFileSync('../核查/VIS346-关系拓扑与离线渲染.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,checks,groups,localEdges,crossEdges:cross.length}));
}finally{await server.close()}

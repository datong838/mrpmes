import test from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import{createHash}from'node:crypto';import path from'node:path';import{fileURLToPath}from'node:url';
const app=fileURLToPath(new URL('../../../交互原型/',import.meta.url)),req=createRequire(path.join(app,'package.json')),{build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js'),b=await build({entryPoints:[path.join(app,'src/domains/accountAccess/accessModel.js')],bundle:true,write:false,format:'cjs',platform:'node'}),mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);const M=mod.exports,submission=s=>{const r=M.currentRequest(s);if(M.action(s).authorityMode==='none')r.idempotencyKey=M.fixture(s).request.idempotencyKey+'-'+(s.seq+1);return r;},hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

const select=key=>M.reducer(M.initial(),{type:'SELECT',key});
const artifacts=s=>{const request=submission(s),report=M.reportBody(s),decision={localOnly:true,exactCode:M.action(s).code,actorEmployee:M.fixture(s).actorEmployee,request,scope:M.getScope(request),dependency:M.fixture(s).dependency,result:'allow',formalEffect:'none'};return{bodyDigest:hash(request.body||request.proposedBody||{}),reportDigest:hash(report),decisionDigest:hash(decision),readRecord:{report,decision}};};
const commit=(s,a)=>M.reducer({...s,ack:true},{type:'COMMIT',frame:M.frame(s),artifacts:a});
test('真实UI固定决策形状正控制',()=>{const s=select('access.role.createDraft'),a=artifacts(s),r=commit(s,a);assert(r.last);assert.equal(r.last.raw.result.contentDigest,hash(M.currentRequest(s).body));});
for(const [name,key,mutate]of [
 ['bodyDigest','access.role.createDraft',a=>a.bodyDigest='0'.repeat(64)],
 ['reportDigest','access.role.previewCopy',a=>a.reportDigest='0'.repeat(64)],
 ['decisionDigest','access.role.suspend',a=>a.decisionDigest='0'.repeat(64)],
 ['readRecord实际内容','access.role.createDraft',a=>a.readRecord.report.dependency='OTHER']
])test('实际JSON摘要/原件不一致拒绝 '+name,()=>{const s=select(key),a=artifacts(s);mutate(a);const r=commit(s,a);assert.equal(r.last,null);assert.equal(r.history.length,0);assert(r.error.length);});

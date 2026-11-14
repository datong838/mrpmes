import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {fxSourceDocumentStore,explicitLocalFxSupplement,verifyLocalFxSupplementContent as verify} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxSource.mjs';
import {digest} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollExact.mjs';
const root='/Users/ddt/work/projects/aiagent/mrpmes/',evidence='docs/产品视觉交互设计/执行/任务队列/Q5/P19.03/02-原发布责任与原款清偿核实/换币与现金后继/';
const initial=JSON.parse(await fs.readFile(root+evidence+'浏览器8820/05-现金初始完整来源.json','utf8')),origin=initial.origin,base=initial.source,baseDocs=initial.documents.filter(d=>d.codec.startsWith(base.profileCode+'.'));
const store=fxSourceDocumentStore(),source=await explicitLocalFxSupplement(origin,base,baseDocs,store),good={source,documents:store.documents};
const check=x=>verify(x.source,origin,base,baseDocs,x.documents),results=[];
async function rehash(input){const x=structuredClone(input),known=new Map();function refs(v){if(!v||typeof v!=='object')return v;if(v.documentRevisionId&&v.schemaRevisionId&&v.digest&&known.has(v.documentRevisionId))return structuredClone(known.get(v.documentRevisionId));if(Array.isArray(v))return v.map(refs);const out=Object.fromEntries(Object.entries(v).map(([k,b])=>[k,refs(b)]));for(const k of Object.keys(out)){if(k.endsWith('_document_revision_id')&&known.has(out[k])){const pre=k.slice(0,-'_document_revision_id'.length),r=known.get(out[k]);out[pre+'_digest']=r.digest;out[pre+'_schema_revision_id']=r.schemaRevisionId;}}return out;}for(const d of x.documents){d.body=refs(d.body);d.reference.digest=await digest(d.body);known.set(d.reference.documentRevisionId,d.reference);}x.source=refs(x.source);return x;}
async function counter(name,mutate,redigest=true){const x=structuredClone(good);mutate(x);try{const value=await check(redigest?await rehash(x):x);results.push({name,rejected:false,accepted:value});await fs.writeFile(new URL('FX初始源-首轮被接收-'+name+'.json',import.meta.url),JSON.stringify(x,null,2));}catch(e){results.push({name,rejected:true,error:e.message});}}
const positive=await check(good);await fs.writeFile(new URL('FX初始源-独立实际正例.json',import.meta.url),JSON.stringify(good,null,2));
await counter('账户USD借GBP维度',x=>x.source.bankAccountProjections[0].currencyCode='GBP');
await counter('银行child借另一款根',x=>x.source.bankEvents[1].parent_event_id=x.source.bankEvents[2].id);
await counter('当前版指另一员工款行',x=>x.source.lines[0].current_revision_id=x.source.revisions[1].id);
await counter('估值率父借另一币',x=>x.source.valuations[0].rate_revision_id=x.source.fxRates[1].id);
await counter('原率登记时刻借观察时刻',x=>{x.source.fxRates[0].created_at=x.source.times.observed;x.documents.find(d=>d.localSchemaRole==='rate_snapshot').body.row.created_at=x.source.times.observed;});
await counter('行源事件键换可重发键',x=>x.source.lines[0].source_event_key='another-key');
await counter('回执绑定夹额外授权字段',x=>x.source.initialReceiptEvidence[0].formalApprovalIssued=true);
await counter('率批准绑定夹额外授权字段',x=>x.source.initialApprovalBindings[0].formalApprovalIssued=true);
await counter('转换绑定夹额外授权字段',x=>x.source.conversions[0].formalApprovalIssued=true);
await counter('文档封套夹额外授权字段',x=>x.documents[0].formalApprovalIssued=true,false);
await counter('文档封套夹未知注释字段',x=>x.documents[0].unrecognizedMetadata='not hashed or verified',false);
const sourcePath=root+'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxSource.mjs',bytes=await fs.readFile(sourcePath);await fs.writeFile(new URL('FX初始源-发现时源码.mjs.txt',import.meta.url),bytes);
const report={scope:'Independent new FX source content tests, actual8820 immutable source inputs, no private business owner or Browser operation',positive,results,sourcePin:{path:sourcePath,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')}};await fs.writeFile(new URL('FX初始源-独立首轮反例.actual.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));

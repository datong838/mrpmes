import assert from'node:assert/strict';import fs from'node:fs';import{createPrivateKey,createPublicKey,sign,verify,createHash}from'node:crypto';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';import path from'node:path';
const dir=path.dirname(fileURLToPath(import.meta.url)),app=fileURLToPath(new URL('../../../交互原型/',import.meta.url)),req=createRequire(path.join(app,'package.json')),{build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js'),frozen=process.argv.includes('--frozen'),archive=JSON.parse(fs.readFileSync(path.join(dir,'32-QPOL完整材料来源首修后与审批根扩展独立证据.json'),'utf8')),root=path.resolve(app,'../../..'),src=path.join(app,'src/domains/qualityPolicyMaterials/sources'),texts=Object.fromEntries(Object.entries(archive.sourceText).map(([k,v])=>[path.basename(k),v])),read=n=>frozen?texts[n]:fs.readFileSync(path.join(src,n),'utf8'),bytesha=s=>createHash('sha256').update(s).digest('hex');
const before=Object.fromEntries(Object.keys(texts).map(n=>[n,bytesha(read(n))]));if(frozen)for(const[k,v]of Object.entries(archive.before))assert.equal(bytesha(texts[path.basename(k)]),v);
const b=await build({stdin:{contents:"export * as R from './src/domains/qualityPolicyMaterials/sources/sourceReader.js';export * as C from './src/domains/qualityPolicyMaterials/sources/sourceCodec.js';",resolveDir:app,loader:'js'},bundle:true,write:false,platform:'node',format:'cjs',plugins:frozen?[{name:'frozen-source',setup(b){b.onLoad({filter:/qualityPolicyMaterials\/sources\/.*\.(js|json)$/},a=>({contents:texts[path.basename(a.path)],loader:a.path.endsWith('.json')?'json':'js',resolveDir:path.dirname(a.path)}))}}]:[]}),mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);const{R,C}=mod.exports,base=JSON.parse(read('sourcePackage.json')),authority=JSON.parse(read('trustAnchors.json')),key=createPrivateKey(fs.readFileSync(path.resolve(app,'../领域/质量/政策组合接续/QPOL-SOURCES-ROOT-1/offline-keys/external-synthetic-root.teaching-only.pem'))),publicKey=createPublicKey({key:Buffer.from(authority.publicKeySpkiBase64,'base64'),format:'der',type:'spki'}),NOW='2026-10-27T09:30:00.000000Z',clone=structuredClone,sha=v=>createHash('sha256').update(C.canonical(v)).digest('hex');
function signed(mutate){const e=clone(base);mutate(e.payload);for(const[t,rows]of Object.entries(e.payload.rows))e.payload.sourceManifest.rowCounts[t]=rows.length;e.payload.sourceManifest.memberSetDigest=sha(e.payload.rows);e.payloadDigest=sha(e.payload);e.signatureBase64=sign(null,Buffer.from(C.canonical(e.payload)),key).toString('base64');assert(verify(null,Buffer.from(C.canonical(e.payload)),publicKey,Buffer.from(e.signatureBase64,'base64')),'independent Node verify of legal teaching-root signature');return e;}
function relations(p){for(const[t,rows]of Object.entries(p.rows)){const c=p.modelContracts[t];for(const r of rows)for(const f of c.foreignKeys){const tuple=f.columns.map(k=>r[k]);if(tuple.includes(null))continue;assert(p.rows[f.target].some(x=>C.canonical(f.target_columns.map(k=>x[k]))===C.canonical(tuple)),t+' FK');}for(const cols of [c.primaryKey,...(c.unique??[])]){const values=rows.map(r=>cols.map(k=>r[k])).filter(x=>!x.includes(null)).map(C.canonical);assert.equal(new Set(values).size,values.length,t+' unique');}}}

const cases=[],add=(name,mutate,expected='incomplete')=>cases.push({name,mutate,expected});
const row=(p,t,id)=>p.rows[t].find(x=>x.id===id),flow=p=>p.flows[0],rec=(p,f)=>row(p,'command_receipt',f.receiptId),ev=(p,f,stage)=>p.events.find(x=>x.workflow===f.label&&x.stage===stage);
function chain(p,f){let prev=null;for(const e of p.events.filter(e=>e.workflow===f.label)){e.previousDigest=prev;const q=clone(e);delete q.eventDigest;e.eventDigest=sha(q);prev=e.eventDigest;}f.eventTailDigest=prev;}
function mutateB(p,fn){const f=flow(p);fn(f.executionRequest,p,f);rec(p,f).payload_digest=sha(f.executionRequest);ev(p,f,'publish').originalRequest=clone(f.executionRequest);chain(p,f);}
add('原合法来源/未来草稿scope可读',()=>{},'ok');
add('必要集合flows全缺',p=>p.flows=[]);
add('必要qualityObligation族缺',p=>delete p.families.qualityObligation);
add('同数重复flow替代本族profile',p=>p.flows[1]=clone(p.flows[0]));
add('同数他族flow替代本族profile',p=>p.flows[1]=clone(p.flows[4]));
add('未知额外family不可冒完整',p=>p.families.other=clone(p.families.qualityObligation));
add('两族别名指同一组根不可冒完整',p=>p.families.qualityObligation=clone(p.families.qualityExemptionScope));
for(const [field,value] of [['subject_id',p=>flow(p).resultSubjectId],['command_code',()=> 'rule.publisherKey.revoke'],['payload_digest',()=> 'a'.repeat(64)],['dependency_digest',()=> 'b'.repeat(64)],['route_rule_revision_id',p=>p.rows.business_rule_revision.find(x=>x.id!==p.rootPolicyAttestation.policyRevisionId)?.id??p.rows.business_rule_revision[0].id]])add('审批实例 '+field,p=>row(p,'approval_instance',flow(p).approvalId)[field]=value(p));
add('审批步骤不得借今天稿4替原提交2',p=>p.rows.approval_step.find(x=>x.approval_id===flow(p).approvalId).subject_row_version='4');
for(const [name,fn] of [
 ['approvalRef',(b,p)=>b.approvalRef=p.flows[1].approvalId],
 ['draftRevision',(b,p)=>b.payload.draftRevisionId=p.flows[1].revisionId],
 ['content',(b)=>b.payload.contentDigest='a'.repeat(64)],
 ['dependencyID',(b,p)=>b.payload.dependencySnapshot.id=p.flows[1].dependencyId],
 ['dependencyCAS',(b)=>b.payload.dependencySnapshot.expectedVersion='2'],
 ['reportID',(b,p)=>b.payload.validationReportId=p.flows[1].reportId],
 ['draftCAS',(b)=>b.payload.draft.expectedVersion='4'],
 ['bindingCAS',(b)=>b.payload.approvalBinding.expectedVersion='2']])add('真实执行B '+name,p=>mutateB(p,fn));
for(const field of ['draft_id','source_command_revision_id','target_schema_revision_id','schema_revision_id'])add('报告父边 '+field,p=>{const f=flow(p),r=row(p,'draft_validation_report',f.reportId),g=p.flows[1],other=row(p,'draft_validation_report',g.reportId);r[field]=other[field];});
add('依赖原schemaManifest',p=>row(p,'draft_dependency_snapshot',flow(p).dependencyId).schema_manifest_digest='a'.repeat(64));
add('依赖input水位',p=>row(p,'draft_dependency_snapshot',flow(p).dependencyId).input_watermark='a'.repeat(64));
add('原receipt键必须回显同B',p=>flow(p).originalResponse.receipt.idempotencyKey='QPOL-WRONG-KEY');
for(const field of ['conversionId','resultSubjectId','sourceDraftId','sourceDraftRevisionId','approvalBindingId','keyRevisionId','keyControlId'])add('完整R结果 '+field,p=>{const f=flow(p),v=p.flows[3];f.originalResponse.result[field]=v.originalResponse.result[field];});
for(const field of ['contentDigest','lineMappingDigest'])add('完整R结果 '+field,p=>flow(p).originalResponse.result[field]='a'.repeat(64));
add('完整R affectedObjects对象',p=>flow(p).originalResponse.receipt.affectedObjects[0].objectId=p.flows[1].draftId);
add('完整R affectedObjects CAS',p=>flow(p).originalResponse.receipt.affectedObjects[0].revisionRef.committedVersion='5');
add('事件review真实actor',p=>{const f=flow(p);ev(p,f,'review1').actor=p.actors.applicant;chain(p,f);});
add('事件原receipt不得别步替代',p=>{const f=flow(p);ev(p,f,'review1').originalReceiptId=ev(p,f,'submit').originalReceiptId;chain(p,f);});
add('事件原request内容摘要',p=>{const f=flow(p);ev(p,f,'submit').originalRequest.contentDigest='a'.repeat(64);chain(p,f);});
add('事件publish效力不得换对象',p=>{const f=flow(p);ev(p,f,'publish').after.resultId=p.flows[3].resultId;chain(p,f);});
add('原执行不得早于binding窗',p=>row(p,'approval_command_binding',flow(p).bindingId).starts_at='2026-10-25T00:00:00.000000Z');
for(const[t,k]of [['approval_command_binding','bindingId'],['draft_validation_report','reportId'],['draft_dependency_snapshot','dependencyId']])add('原执行不得晚于历史窗口 '+t,p=>row(p,t,flow(p)[k]).expires_at='2026-10-23T00:00:00.000000Z');
add('今天历史TTL过期不反转过去采纳',p=>{const f=flow(p);for(const[t,k]of [['approval_command_binding','bindingId'],['draft_validation_report','reportId'],['draft_dependency_snapshot','dependencyId']])row(p,t,f[k]).expires_at='2026-10-25T00:00:00.000000Z';},'ok');
const results=[];for(const c of cases){let fk=true,fkError=null;try{const e=signed(p=>{c.mutate(p);try{relations(p)}catch(error){fk=false;fkError=error.message}});const actual=await R.verifySourcePackage(e,{now:NOW});results.push({name:c.name,expected:c.expected,actual:actual.status,pass:actual.status===c.expected,legalTeachingSignature:true,modelRelationsValid:fk,modelRelationError:fkError,diagnostics:actual.issues??actual.errors??actual.reason??null});}catch(error){results.push({name:c.name,expected:c.expected,pass:false,constructionError:error.message});}}
const after=Object.fromEntries(Object.keys(texts).map(n=>[n,bytesha(read(n))]));assert.deepEqual(before,after);const out={kind:frozen?'独立冻结首修源必要父边审查':'独立当前稳定源必要父边修后复核',before,after,sourceStable:true,total:results.length,passed:results.filter(x=>x.pass).length,results};const output=process.argv.find(x=>x.startsWith('--output='));if(output)fs.writeFileSync(path.join(dir,output.slice(9)),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));process.exitCode=results.every(x=>x.pass)?0:1;

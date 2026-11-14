import fs from'node:fs';import {F,P,D,N,tuple}from'./syntheticBrands.mjs';
const calls={};for(const [kind,obj]of Object.entries({F,P,D,N}))for(const [name,fn]of Object.entries(obj))obj[name]=function(...args){calls[kind+'.'+name]=(calls[kind+'.'+name]??0)+1;return fn(...args);};
const here=new URL('./',import.meta.url);function prepareCode(file,out){let code=fs.readFileSync(new URL(file,here),'utf8');for(const name of ['F','P','D','N'])code=code.replace(new RegExp(`import \\* as ${name} from '[^']+';`),`import {${name}} from './syntheticBrands.mjs';`);fs.writeFileSync(new URL(out,here),'// TEST ONLY synthetic imports for API call counts, not physical source.\n'+code);}
prepareCode('submitMaterialSource.03-before-sync-dedup.source.txt','synthetic-before-sync-dedup.mjs');prepareCode('submitMaterialSource.mjs','synthetic-after-sync-dedup.mjs');
const cases=[];
for(const [label,file]of [['before','./synthetic-before-sync-dedup.mjs'],['after','./synthetic-after-sync-dedup.mjs']]){
 const M=await import(file),T=tuple(),S=M.createSubmitMaterialSource(T.request);
 M.reviewSubmitMaterialPolicy(S.control,{key:'review',reviewerIdentityOriginalId:T.people[1].id,reason:'Explicit independent synthetic local policy review.'});
 const a=M.issueSubmitMaterialSchemaActor(S.control,{identityOriginalId:T.people[0].id,purpose:'submit_material.schema_author',validUntil:T.s.end}),r=M.issueSubmitMaterialSchemaActor(S.control,{identityOriginalId:T.people[1].id,purpose:'submit_material.schema_review',validUntil:T.s.end});
 for(const[action,actor,version]of [['declare',a.actor,'0'],['check',r.actor,'1'],['activate',r.actor,'2']])M.transitionSubmitMaterialSchemas(S.source,actor,{key:action,action,expectedVersion:version});
 const t=M.issueSubmitMaterialPurpose(S.control,{identityOriginalId:T.people[2].id,purpose:'current_initial_submission_material',validUntil:T.s.end}).token;
 for(const k of Object.keys(calls))delete calls[k];
 const f=M.readInitialSubmitMaterial(S.source,t,{preparedFrame:T.prepared(),businessDate:'2026-10-29',inspectedAt:T.s.now});const read={...calls};
 for(const k of Object.keys(calls))delete calls[k];M.verifyInitialSubmitMaterial(S.source,t,f);const verify={...calls};
 cases.push({label,read,verify,boundary:f.boundary,domainResultCreated:false});
}
const after=cases[1],passed=after.read['F.readResultFoundation']===1&&after.read['P.readMeasurementPhysicalContext']===1&&after.read['F.verifyResultFoundation']===1&&after.read['P.verifyMeasurementPhysicalContext']===1&&(after.verify['F.readResultFoundation']??0)===0&&(after.verify['P.readMeasurementPhysicalContext']??0)===0&&after.verify['F.verifyResultFoundation']===1&&after.verify['P.verifyMeasurementPhysicalContext']===1&&after.read['N.verifyPreparedNormalizedInput']===1&&after.verify['N.verifyPreparedNormalizedInput']===1;
const out={scope:'synthetic API-boundary call counts only; no live internal timings, no speedup ratio, no actual business source',cases,passed,acrossEventAuthorizationCached:false,awaitRemoved:false,realRootPrefix:false};fs.writeFileSync(new URL('synchronous-call-counts.json',here),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({passed,cases:cases.map(x=>({label:x.label,read:x.read,verify:x.verify}))}));if(!passed)process.exitCode=1;

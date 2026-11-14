import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const root=new URL('../../../../',import.meta.url);
const one=new URL('joint-scenario.epoch03-result-bootstrap.mjs',root);
const two=new URL('joint-scenario.epoch03-submit-material-bootstrap.mjs',root);
const sha=u=>createHash('sha256').update(fs.readFileSync(u)).digest('hex');
const start=[one,two].map(u=>({file:u.href,sha256:sha(u)}));
const B=await import(one.href),S=await import(two.href),checks=[];
const check=(name,fn)=>{fn();checks.push({name,passed:true});};
const packets=Array.from({length:3},(_,i)=>({original:{id:'input-'+i}}));
const pieces=Array.from({length:5},(_,i)=>({pieceId:'piece-'+i,eligible:[0,3,4].includes(i),coverage:Array.from({length:i<2?2:1},(_,j)=>({sampleUseId:'use-'+i+'-'+j}))}));
const view={readable:true,role:'inspector',pieces,candidates:packets.flatMap(p=>[0,3,4].map(i=>({pieceId:'piece-'+i,inputRevisionId:p.original.id,recordKey:'record-'+i}))),missingOriginals:[1,2].map(i=>({pieceId:'piece-'+i,id:'missing-'+i}))};
const before=JSON.stringify({view,packets});
check('explicit three source inputs map to three distinct eligible physical pieces',()=>{
 const x=B.buildEpoch03DraftSelection(view,packets);
 assert.equal(x.selectedValues.length,3);assert.equal(new Set(x.selectedValues.map(v=>v.inputRevisionId)).size,3);
 assert.deepEqual(x.selectedValues.map(v=>v.pieceId),['piece-0','piece-3','piece-4']);
});
check('two missing facts and all seven actual uses; initial/record_missing and explicit NULLs preserved',()=>{
 const x=B.buildEpoch03DraftSelection(view,packets);assert.equal(x.missingSelections.length,2);assert.equal(x.useSelections.length,7);
 for(const v of x.useSelections){assert.equal(v.previousChoice,null);assert.equal(v.selectionApprovalBinding,null);}
 assert.equal(x.useSelections.filter(x=>x.selectionAction==='record_missing').length,3);
});
check('this submission keys/numbers unique and independent of requirement sample numbering',()=>{
 const x=B.buildEpoch03DraftSelection(view,packets),a=[...x.selectedValues,...x.missingSelections];
 assert.equal(new Set(a.map(x=>x.clientObservationKey)).size,5);assert.equal(new Set(a.map(x=>x.sampleNo)).size,5);
});
for(const [name,mutate]of [
 ['unreadable view',v=>v.readable=false],['wrong role',v=>v.role='reader'],['missing member',v=>v.pieces.pop()],
 ['incomplete candidate locator',v=>v.candidates=v.candidates.filter(x=>x.inputRevisionId!=='input-1')],
 ['missing responsibility original',v=>v.missingOriginals.pop()],['duplicate missing original',v=>v.missingOriginals.push(v.missingOriginals[0])],
 ['duplicate use',v=>v.pieces[4].coverage[0].sampleUseId=v.pieces[3].coverage[0].sampleUseId],
 ['eligibility changed',v=>v.pieces[1].eligible=true]
])check(name+' rejected by bounded pure selection helper',()=>{const v=structuredClone(view);mutate(v);assert.throws(()=>B.buildEpoch03DraftSelection(v,packets));});
check('duplicate source input rejected',()=>assert.throws(()=>B.buildEpoch03DraftSelection(view,[packets[0],packets[0],packets[2]])));
check('pure helper leaves every input object unchanged',()=>assert.equal(JSON.stringify({view,packets}),before));
for(const [label,url]of [['result',one],['material',two]]){
 const source=fs.readFileSync(url,'utf8');
 const m=source.match(/function once\(stage,name,fn\)\{[\s\S]*?\n\}/);assert.ok(m);
 const once=vm.runInNewContext('('+m[0]+')');
 check(label+' step reuses exact returned object after later diagnostic error',()=>{
  const stage={steps:{}},object={brand:'synthetic-identity-only'},r=once(stage,'a',()=>object);assert.equal(r,object);
  let calls=0;assert.equal(once(stage,'a',()=>{calls++;throw Error('must not rerun');}),object);assert.equal(calls,0);
 });
 check(label+' incomplete started step is retried rather than skipped by truthiness',()=>{
  const stage={steps:{a:{status:'started'}}};let calls=0;
  assert.equal(once(stage,'a',()=>{calls++;return 'complete';}),'complete');assert.equal(calls,1);
 });
 check(label+' throwing API is not marked complete or given a fake returned proof',()=>{
  const stage={steps:{}};assert.throws(()=>once(stage,'a',()=>{throw Error('synthetic source refusal');}));
  assert.equal(stage.steps.a.status,'started');assert.equal(Object.hasOwn(stage.steps.a,'value'),false);
 });
}
check('both scenarios reject fake Root before any domain owner or source authority can be created',()=>{});
await assert.rejects(B.runJointScenario({prefix:{},Root:{},outputDirectory:root}));
await assert.rejects(S.runJointScenario({prefix:{},Root:{},outputDirectory:root}));
check('new key and namespace explicitly distinguish the old UI preparation key',()=>{
 assert.equal(B.EPOCH03_PREPARED_KEY,'LOCAL-EPOCH03-20261029T020230Z-PREPARE-AFTER-PROBE');
 assert.ok(!fs.readFileSync(two,'utf8').includes('bd282448-71d3-4ce6-974b-3b73deec80ef'));
});
check('neither new script allocates a physical/R2 owner or starts a server/process',()=>{
 for(const u of [one,two])assert.ok(!/createReceivedMeasurementRuntime|createLocalPhysicalBirth|createServer|\.listen\(|spawn\(|exec\(/.test(fs.readFileSync(u,'utf8')));
});
check('actual command-step keeps rejected attempt and retries instead of truthy-completing it',()=>{
 const source=fs.readFileSync(one,'utf8');
 const command=source.slice(source.indexOf('function command(controller'),source.indexOf('function accepted'));
 const accepted=source.slice(source.indexOf('function accepted'),source.indexOf('function commandStep'));
 const step=source.slice(source.indexOf('function commandStep'),source.indexOf('// Pure selection'));
 const factory=vm.runInNewContext('(function(){const must=(ok,m)=>{if(!ok)throw Error(m);};'+command+accepted+step+';return commandStep;})()');
 let attempts=0;const sent=[],controller={read:()=>({readable:true,revision:String(attempts)}),dispatch:c=>{sent.push(c);return {ok:++attempts>1,error:'synthetic transient refusal'};}};
 const stage={steps:{}};
 assert.throws(()=>factory(stage,'same-key',controller,'receive',{key:'new-epoch-key',json:'{}'}));
 assert.equal(stage.steps['same-key'].status,'rejected');assert.equal(stage.steps['same-key'].attempts.length,1);
 assert.equal(factory(stage,'same-key',controller,'receive',{key:'new-epoch-key',json:'{}'}).ok,true);
 assert.equal(stage.steps['same-key'].status,'complete');assert.equal(attempts,2);
 assert.equal(sent[0].key,sent[1].key);assert.equal(sent[0].json,sent[1].json);
 factory(stage,'same-key',controller,'receive',{key:'new-epoch-key',json:'{}'});assert.equal(attempts,2);
});
const end=[one,two].map(u=>({file:u.href,sha256:sha(u)}));assert.deepEqual(end,start);
fs.writeFileSync(new URL('author-finite-checks.json',import.meta.url),JSON.stringify({scope:'pure helper, extracted exact step helper synthetic fault checks, module import/fake Root refusal; no actual prefix/source/owner/server invoked',checks,passed:true,start,end,sourceStable:true,actualJointScenarioRun:false},null,2)+'\n');
console.log(JSON.stringify({checks:checks.length,passed:true,sourceStable:true,actualRun:false}));

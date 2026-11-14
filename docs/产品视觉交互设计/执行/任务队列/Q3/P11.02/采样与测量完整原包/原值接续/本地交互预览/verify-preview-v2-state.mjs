// Finite controller state-machine diagnostic with synthetic provider stubs.
// This is deliberately not an opaque-owner/source qualification test.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {types} from 'node:util';
const file=new URL('./receiverPreviewController.v2.mjs',import.meta.url),text=fs.readFileSync(file,'utf8');
const sha=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex'),before=sha();
const load=new Function('types','R','P','M','ActualRoot',text.replace(/^import .*;$/gm,'').replace('export function createReceiverPreviewController','function createReceiverPreviewController')+'\nreturn createReceiverPreviewController;');
function fixture({pending=false}={}){
  const s={pending:pending?'external':null,mode:'normal',epoch:0,read:true,issue:true,grants:0,calls:[],packets:new Map()};
  const packet=(key,body)=>({status:'completed',receipt:{key,receiptId:'receipt-'+key,inputRevisionId:'input-'+key},original:{id:'input-'+key,body}});
  for(const key of ['baseline','known2'])s.packets.set(key,packet(key,{marker:key,items:[{recordKey:key}]}));
  const physical={tenantId:'tenant',siteId:'site',facts:Array.from({length:5},(_,i)=>({pieceId:'p'+i,physicalSourceEligible:i<3,coverage:[]}))};
  const M={measurementMethodSourceBoundary:{sourceGuardAndBodyAdoptionComplete:false},readMeasurementReceiverContext(token,purpose){assert.ok(s.read&&token.epoch===s.epoch&&token.purpose===purpose);if(purpose==='receive_original_value')assert.ok(s.issue);return{tenantId:'tenant',siteId:'site',accountId:'account',employeeId:'employee',personId:'person',purpose,observedAt:'synthetic'};},verifyMeasurementReceiverContext(){},setMeasurementSourceAccess(_authority,patch){if(Object.hasOwn(patch,'readAllowed'))s.read=patch.readAllowed;if(Object.hasOwn(patch,'issueAllowed'))s.issue=patch.issueAllowed;s.epoch++;}};
  const method={authority:{},issue(_identity,purpose){s.grants++;return{purpose,epoch:s.epoch};}};
  const R={receivedMeasurementBoundary:{resultSetSubmitted:false},inspectReceivedMeasurementRuntime(){return{pending:s.pending!==null};},renewReceivedMeasurementReaders(_owner,t){M.readMeasurementReceiverContext(t.receiveMethodReader,'receive_original_value');M.readMeasurementReceiverContext(t.readMethodReader,'read_original');},renewReceivedMeasurementReadAccess(_owner,t){M.readMeasurementReceiverContext(t,'read_original');},readReceivedMeasurementSchemas(){return{declarations:[{role:'input',id:'schema'}]};},setReceivedMeasurementTransport(_authority,mode){s.mode=mode;},readReceivedMeasurementByKey(_owner,key){s.calls.push(key);if(s.pending===key&&s.mode==='notfound')return{status:'unknown',key};const p=s.packets.get(key);if(!p)return{status:'not_found'};if(s.pending===key)s.pending=null;return structuredClone(p);},receiveMeasurementOriginal(_owner,{key,json}){assert.equal(s.pending,null);const body=JSON.parse(json),p=packet(key,body);s.packets.set(key,p);if(s.mode==='lost'){s.pending=key;return{status:'unknown',key};}return structuredClone(p);}};
  const P={readMeasurementPhysicalContext(){return physical;},verifyMeasurementPhysicalContext(){}};
  const Root={localPhysicalBirthView(){return{readable:true,rawReadable:true,aggregate:{pieces:physical.facts.map(f=>({id:f.pieceId,clientPieceKey:'synthetic-'+f.pieceId}))}};}};
  const prefix={state:{},retainedFixedMethodReception:{reader:{},receiver:{owner:{},authority:{}},method,physicalReader:{},received:structuredClone(s.packets.get('baseline'))}};
  const create=load(types,R,P,M,Root);
  return {s,create,prefix,Root};
}
const checks=[];
function test(name,fn){try{fn();checks.push({name,passed:true});}catch(e){checks.push({name,passed:false,error:e.stack});}}
const f=fixture(),c=f.create({prefix:f.prefix,Root:f.Root,knownKeys:['baseline','known2']});
const dispatch=(type,rest={})=>c.dispatch({type,expectedRevision:c.read().revision,...rest});
test('idle known keys each resolved from provided owner; newest known supplies template',()=>{assert.equal(c.read().inputTemplate.marker,'known2');assert.equal(c.read().inputTemplateKind,'confirmed_original');assert.deepEqual(c.read().history.map(h=>h.key),['baseline','known2']);assert.ok(f.s.calls.includes('known2'));});
test('view does not issue grants',()=>{const n=f.s.grants;c.read();c.read();assert.equal(f.s.grants,n);assert.equal(n,2);});
const submitted=' { "marker":"pending-new", "items":[{"recordKey":"new"}] }\n';
test('lost receive retains exact submitted draft, never confirms it from a query',()=>{dispatch('transport',{mode:'lost'});const n=f.s.calls.filter(k=>k==='pending').length;const r=dispatch('receive',{key:'pending',json:submitted});assert.equal(r.result.status,'unknown');assert.equal(r.view.inputTemplateKind,'pending_submitted_draft');assert.equal(r.view.inputTemplate.marker,'pending-new');assert.equal(r.view.draftTemplate,submitted);assert.equal(r.view.history.length,2);assert.equal(f.s.calls.filter(k=>k==='pending').length,n);});
test('rendering pending view repeatedly does not query pending key',()=>{const n=f.s.calls.filter(k=>k==='pending').length;c.read();c.read();assert.equal(f.s.calls.filter(k=>k==='pending').length,n);assert.equal(c.read().pendingKey,'pending');});
test('notfound query preserves draft and pending key',()=>{dispatch('transport',{mode:'notfound'});const r=dispatch('query');assert.equal(r.result.status,'unknown');assert.equal(r.view.draftTemplate,submitted);assert.equal(r.view.pendingKey,'pending');});
test('old original read during pending does not replace submitted draft or clear key',()=>{const r=dispatch('readOriginal',{key:'baseline'});assert.equal(r.result.receipt.key,'baseline');assert.equal(r.view.pendingKey,'pending');assert.equal(r.view.inputTemplate.marker,'pending-new');assert.match(r.view.notice,/当前待核原键仍保留/);});
test('unknown foreign original key rejected without API lookup',()=>{const n=f.s.calls.filter(k=>k==='foreign').length;assert.equal(dispatch('readOriginal',{key:'foreign'}).ok,false);assert.equal(f.s.calls.filter(k=>k==='foreign').length,n);});
test('withdrawn source masks all draft/key/count/actor/stage/notice fields',()=>{const r=dispatch('sourceRead',{allowed:false});assert.deepEqual(Object.keys(r.view).sort(),['version','revision','readable','restricted','message'].sort());assert.ok(!Object.hasOwn(r,'result'));});
test('restore alone cannot revive old grants; explicit read renewal restores pending draft only',()=>{assert.equal(dispatch('sourceRead',{allowed:true}).view.readable,false);const r=dispatch('renewRead');assert.equal(r.view.readable,true);assert.equal(r.view.pendingKey,'pending');assert.equal(r.view.draftTemplate,submitted);assert.equal(r.view.receiveAvailable,false);});
test('actual confirmation switches template to last confirmed original',()=>{dispatch('transport',{mode:'normal'});const r=dispatch('query');assert.equal(r.result.status,'completed');assert.equal(r.view.pendingKey,null);assert.equal(r.view.inputTemplateKind,'confirmed_original');assert.equal(r.view.inputTemplate.marker,'pending-new');assert.deepEqual(r.view.history.map(h=>h.key),['baseline','known2','pending']);});
test('subsequent old history read does not replace latest confirmed template',()=>{const r=dispatch('readOriginal',{key:'baseline'});assert.equal(r.view.inputTemplate.marker,'pending-new');assert.equal(r.result.original.body.marker,'baseline');});
test('returned draft/template cannot mutate private state',()=>{const view=c.read();assert.throws(()=>{view.inputTemplate.marker='changed';});assert.equal(c.read().inputTemplate.marker,'pending-new');});
test('constructor refuses existing pending before issuing any grant',()=>{const g=fixture({pending:true});assert.throws(()=>g.create({prefix:g.prefix,Root:g.Root,knownKeys:['baseline']}));assert.equal(g.s.grants,0);});
test('constructor rejects foreign/not-found supplied key rather than inventing history',()=>{const g=fixture();assert.throws(()=>g.create({prefix:g.prefix,Root:g.Root,knownKeys:['foreign']}));assert.ok(g.s.calls.includes('foreign'));});
test('constructor knownKeys rejects accessor/proxy/hole/duplicates before effects',()=>{let n=0,a=[];Object.defineProperty(a,'0',{enumerable:true,get(){n++;return'baseline';}});for(const knownKeys of [a,new Proxy([],{}),new Array(1),['baseline','baseline']]){const g=fixture();assert.throws(()=>g.create({prefix:g.prefix,Root:g.Root,knownKeys}));assert.equal(g.s.grants,0);}assert.equal(n,0);});
assert.equal(before,sha());
const output=new URL('./preview-v2-state-first.json',import.meta.url);if(fs.existsSync(output))throw Error('preserve first diagnostic');
fs.writeFileSync(output,JSON.stringify({scope:'Exact controller source loaded with explicit synthetic provider stubs; state-machine checks only, not genuine source/owner/Root/HTTP/browser proof.',sourceBefore:before,sourceAfter:sha(),stable:before===sha(),checks,passed:checks.every(x=>x.passed)},null,2)+'\n');
console.log(JSON.stringify({checks:checks.length,passed:checks.every(x=>x.passed),sha:before}));if(checks.some(x=>!x.passed))process.exitCode=1;

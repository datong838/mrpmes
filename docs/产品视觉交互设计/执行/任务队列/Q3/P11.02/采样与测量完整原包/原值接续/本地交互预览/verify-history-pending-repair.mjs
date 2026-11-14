// Exact source-branch diagnostic; synthetic metadata, no Root/owner/producer.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const url=new URL('./receiverPreviewController.mjs',import.meta.url),source=fs.readFileSync(url,'utf8');
const sha=()=>createHash('sha256').update(fs.readFileSync(url)).digest('hex'),before=sha();
const observer=source.slice(source.indexOf('  function observeResult('),source.indexOf('  function dispatch('));
const branch=source.slice(source.indexOf("        case 'readOriginal':"),source.indexOf("        case 'transport':"));
const complete=key=>({status:'completed',receipt:{key,inputRevisionId:'input-'+key},original:{id:'input-'+key}});
let reads=0;
const R={readReceivedMeasurementByKey(_owner,key){reads++;return complete(key);}};
// The diagnostic provides only local synthetic metadata and lexical owner.
const actualBranch=new Function('R','history','initialPending','key',`
 let owner=Object.freeze({}),pendingKey=initialPending,notice='',result=null;
 const must=(ok,msg)=>{if(!ok)throw Error(msg);};
 ${observer}
 const c={key};switch('readOriginal'){${branch}}
 return {pendingKey,notice,result};
`);
const invoke=(pending,key,api=R)=>actualBranch(api,new Set(['old']),pending,key);
const checks=[];
function test(name,fn){try{fn();checks.push({name,passed:true});}catch(e){checks.push({name,passed:false,error:e.stack});}}
test('known old original readable during another pending attempt, private key retained',()=>{const r=invoke('current','old');assert.equal(r.pendingKey,'current');assert.match(r.notice,/历史原件/);assert.match(r.notice,/当前待核原键仍保留/);assert.equal(r.result.receipt.key,'old');});
test('exact current pending completed response clears only itself',()=>{const r=invoke('current','current');assert.equal(r.pendingKey,null);assert.match(r.notice,/实际确认/);});
test('exact current pending unknown stays pending',()=>{const r=invoke('current','current',{readReceivedMeasurementByKey(){return{status:'unknown'};}});assert.equal(r.pendingKey,'current');assert.match(r.notice,/待核/);});
test('known history readable without pending',()=>assert.equal(invoke(null,'old').pendingKey,null));
test('foreign key rejected before API read while pending',()=>{const n=reads;assert.throws(()=>invoke('current','foreign'));assert.equal(reads,n);});
test('foreign key rejected before API read when idle',()=>{const n=reads;assert.throws(()=>invoke(null,'foreign'));assert.equal(reads,n);});
test('read rendering retains explicit guard before its confirmed-key read',()=>{const read=source.slice(source.indexOf('  function read(){'),source.indexOf('  function observeResult('));assert.match(read,/for\(const key of history\)/);assert.ok(read.indexOf("must(key!==pendingKey")<read.indexOf('R.readReceivedMeasurementByKey(owner,key)'));assert.ok(!read.includes('R.readReceivedMeasurementByKey(owner,pendingKey)'));});
assert.equal(before,sha());
const output=new URL('./history-pending-repair-01.json',import.meta.url);if(fs.existsSync(output))throw Error('preserve first evidence');
fs.writeFileSync(output,JSON.stringify({scope:'Exact source-branch diagnostic with synthetic response metadata; no genuine owner/prefix/controller execution.',sourceBefore:before,sourceAfter:sha(),stable:before===sha(),observer,branch,checks,passed:checks.every(c=>c.passed)},null,2)+'\n');
console.log(JSON.stringify({checks:checks.length,passed:checks.every(c=>c.passed),sha:before}));if(checks.some(c=>!c.passed))process.exitCode=1;

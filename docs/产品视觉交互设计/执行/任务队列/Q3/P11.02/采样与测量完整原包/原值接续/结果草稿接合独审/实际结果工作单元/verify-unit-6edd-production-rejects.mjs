// Actual production module imported only to reject synthetic/unbranded constructor DTOs.
// No actual source, root, work-unit namespace or future business ID is created.
import fs from'node:fs';import{createHash}from'node:crypto';import * as U from '../../结果集接续读核/初次结果实际工作单元/initialResultPublicationUnit.mjs';
const source=new URL('../../结果集接续读核/初次结果实际工作单元/initialResultPublicationUnit.mjs',import.meta.url),dest=new URL('./unit-6edd-production-rejects-first.json',import.meta.url);if(fs.existsSync(dest))throw Error('preserve first');const sha=()=>createHash('sha256').update(fs.readFileSync(source)).digest('hex'),start=sha(),checks=[];let getters=0;
function rejected(name,request){try{U.createInitialResultPublicationUnit(request);checks.push({name,passed:false,error:'unexpected created controller'});}catch(e){checks.push({name,passed:true,error:String(e)});}}
rejected('empty DTO cannot construct private quality world',{});
rejected('exact three field DTO cannot impersonate genuine closed source lease',{prefix:{},lease:{},sourceReady:{}});
const accessors={lease:{},sourceReady:{}};Object.defineProperty(accessors,'prefix',{enumerable:true,get(){getters++;return {};}});rejected('accessor request refused without invoking getter',accessors);
const proxy=new Proxy({prefix:{},lease:{},sourceReady:{}},{get(){getters++;throw Error('trap must not run');}});rejected('proxy request refused before reading fields',proxy);
checks.push({name:'no untrusted getters/traps were executed',passed:getters===0,count:getters});const out={scope:'real hard-import constructor brand/shape rejection only, no Root or source owner created',startSHA256:start,endSHA256:sha(),checks};out.sourceStable=out.startSHA256===out.endSHA256;out.passed=out.sourceStable&&checks.every(c=>c.passed);fs.writeFileSync(dest,JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));if(!out.passed)process.exitCode=1;

import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {initial,reducer,receivingNavigation} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/receiving/receivingModel.js";
const out=path.dirname(fileURLToPath(import.meta.url)),root='/Users/ddt/work/projects/aiagent/mrpmes',routeFile=path.join(root,'docs/产品视觉交互设计/交互原型/src/shared/taskRoute.js'),bytes=fs.readFileSync(routeFile),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),before=sha(bytes),route=await import('data:text/javascript;base64,'+bytes.toString('base64'));
const cases=[['#warehouse?intent=receipt-price',true],['#warehouse',false],['#warehouse?object=local-example',false],['#warehouse?intent=receipt-price&object=local-example',false],['#warehouse?intent=receipt-price&intent=receipt-price',false],['#warehouse?intent=unknown',false],['#warehouse?intent=receipt-price?x=y',false],['#warehouse?%69ntent=receipt-price',false],['#warehouse?task=recovery-five&intent=receipt-price',false],['#inspection?intent=receipt-price',false],['#task-route?task=recovery-five',false],['#warehouse?case=demo?intent=receipt-price',false]],checks=[];
for(const [hash,valid]of cases)for(const context of ['fresh','unknown','dirty']){
 const r=route.readTaskRoute(hash);let s=initial();if(context==='unknown')s=reducer(s,{type:'FIELD',key:'mode',value:'unknown'});if(context==='dirty')s=reducer(s,{type:'DRAFT',key:'quantity',value:'99.000001'});const original=JSON.stringify(s);
 const receiverApplies=r.route==='warehouse'&&!r.taskUnavailable;
 const intent=receiverApplies?r.navigationIntent:null,p=reducer(s,{type:'NAVIGATION_INTENT',intent});
 assert.equal(r.navigationIntent==='receipt-price',valid);const focused=valid&&context==='fresh';assert.equal(p.action==='price',focused);
 if(!focused)assert.equal(JSON.stringify(p),original);assert.equal(p.history.length,0);assert.equal(p.legacy.physical,'100');assert.equal(p.mode,context==='unknown'?'unknown':'normal');
 checks.push({hash,context,route:r.route,taskUnavailable:r.taskUnavailable,intent:r.navigationIntent,notice:Boolean(r.navigationNotice),receiverApplies,view:receivingNavigation(p,intent).status,action:p.action,noBusiness:true});
}
assert.equal(sha(fs.readFileSync(routeFile)),before,'M5候选源码变化，不能混截点');
console.log(JSON.stringify({scope:'LIVE applied parser plus LIVE applied receiving model 36 combinations, no browser effects',routeLive:routeFile,sourceSha256:before,total:checks.length,checks}));

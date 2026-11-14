import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {initial,reducer,receivingNavigation} from './receivingModel.navigation-candidate.mjs';
const out=path.dirname(fileURLToPath(import.meta.url)),root='/Users/ddt/work/projects/aiagent/mrpmes',routeFile=path.join(root,'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/WH01价格导航补丁候选/修订2/taskRoute.candidate.mjs'),bytes=fs.readFileSync(routeFile),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),before=sha(bytes),route=await import('data:text/javascript;base64,'+bytes.toString('base64'));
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
fs.writeFileSync(path.join(out,'共享候选与接收候选组合36例.json'),JSON.stringify({scope:'M5修订2准确字节与Q4接收候选的纯函数组合；不运行App/浏览器effects，不授公共采用',routeCandidate:routeFile,sourceSha256:before,sourceStable:true,total:checks.length,checks},null,2)+'\n');console.log(JSON.stringify({passed:checks.length,sourceStable:true}));

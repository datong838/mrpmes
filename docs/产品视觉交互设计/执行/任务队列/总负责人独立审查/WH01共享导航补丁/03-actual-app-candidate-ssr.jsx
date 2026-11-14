import React from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules/react/index.js';
import {renderToPipeableStream} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules/react-dom/server.node.js';import {PassThrough} from 'node:stream';import fs from 'node:fs';import assert from 'node:assert/strict';import {App} from '__APP__';
async function render(hash){globalThis.window={location:{hash}};let error;return await new Promise((resolve,reject)=>{let html='';const stream=new PassThrough();stream.on('data',c=>html+=c);stream.on('end',()=>error?reject(error):resolve(html));const r=renderToPipeableStream(<App/>,{onAllReady(){r.pipe(stream)},onError(e){error=e},onShellError:reject})})}
const checks=[];for(const [hash,component,intent,notice]of [
 ['#warehouse?intent=receipt-price','ReceivingWorkspace','receipt-price',false],
 ['#warehouse','ReceivingWorkspace',null,false],
 ['#warehouse?filter=missing-price','ReceivingWorkspace',null,false],
 ['#warehouse?intent=receipt-price&case=other','ReceivingWorkspace',null,true],
 ['#warehouse?task=recovery-five&intent=receipt-price','TaskUnavailable',null,true],
 ['#procurement?intent=receipt-price','ProcurementWorkspace',null,true],
 ['#task-route?task=recovery-five','TaskJourneyWorkspace',null,false]
]){const html=await render(hash);const match=html.match(/data-domain="([^"]+)" data-props="([^"]*)"/);assert.ok(match,html.slice(-1000));assert.equal(match[1],component);const props=JSON.parse(match[2].replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&amp;','&'));if(component==='ReceivingWorkspace'){assert.deepEqual(Object.keys(props).sort(),['navigationIntent','navigationNotice','taskKey']);assert.equal(props.navigationIntent,intent);assert.equal(!!props.navigationNotice,notice)}else{assert.deepEqual(Object.keys(props),['taskKey']);if(component==='TaskJourneyWorkspace')assert.equal(props.taskKey,'recovery-five')}if(notice)assert.ok(html.includes('导航链接未通过安全核对'));else assert.ok(!html.includes('导航链接未通过安全核对'));checks.push({hash,component,props,passed:true});}
fs.writeFileSync('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/WH01共享导航补丁/05-actual-app-candidate-ssr-result.json',JSON.stringify({scope:'Actual full App candidate JSX and actual candidate parser rendered; domain and TaskJourney bodies isolated prop probes. Tests App selection/Unavailable/notice/prop boundaries, not Receiving business or browser use/effects',checks,count:checks.length},null,2)+'\n');console.log(JSON.stringify({checks:checks.length,passed:true}));

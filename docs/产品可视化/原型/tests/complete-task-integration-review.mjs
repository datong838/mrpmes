import fs from 'node:fs';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const product=JSON.parse(fs.readFileSync('public/data/product.json')),model=JSON.parse(fs.readFileSync('public/data/model.json'));
let checks=0;const ck=(v,message)=>{assert.ok(v,message);checks++};
const server=await createServer({configFile:false,cacheDir:'/tmp/mes-complete-task-integration',optimizeDeps:{noDiscovery:true,include:[],entries:[]},server:{middlewareMode:true,hmr:false,ws:false},appType:'custom'});
const rows=[];
try{
 for(const [name,pageId,unit,av,marker,title] of [
 ['EngineeringBundleObjectDetails','ENG-02','UNIT515-4cd527a897c3902b39cf12a0','AV458-9e3285faecd590269f11','data-engineering-bundle-task-review','完整组包演练'],
 ['ScheduleObjectDetails','PLN-02','UNIT515-e07d2fa54ba3a6f9c820a2cb','AV458-375d1b0f10602da4a4fd','data-schedule-release-task-review','完整采纳演练']]){
  const mod=await server.ssrLoadModule('/src/'+name+'.jsx');let sourceCalls=0;
  const props={detail:{objectKey:'TEACHING-ONLY',requiredRoles:['spec','route','bom','quality']},page:product.pages.find(p=>p.pageId===pageId),product,model,source:()=>sourceCalls++,initialSection:'exercise'};
  const html=renderToStaticMarkup(React.createElement(mod[name],props));
  ck(html.includes(marker+'="'+unit+'"'),'exact isolated task on correct details');
  ck(html.includes(title),'independent tab available');
  ck(html.includes('教学数据'),'teaching status visible');
  ck(!html.includes('role="dialog"'),'no business form auto opening');
  ck(sourceCalls===0,'initial render does not open source');
  ck(!html.includes('data-review-request-key'),'no request key output');
  const wrongModel={...model,source:{...model.source,sha256:'wrong'}};
  const blocked=renderToStaticMarkup(React.createElement(mod[name],{...props,model:wrongModel}));
  ck(!blocked.includes(marker+'="'+unit+'"'),'wrong model refuses lesson');
  const wrongProduct=structuredClone(product);wrongProduct.pages.find(p=>p.pageId===pageId).actualActions.find(a=>a.unit===unit).exposedAsButton=false;
  const unavailable=renderToStaticMarkup(React.createElement(mod[name],{...props,product:wrongProduct}));
  ck(!unavailable.includes(marker+'="'+unit+'"'),'hidden action refuses lesson');
  const source=fs.readFileSync('src/'+(name==='EngineeringBundleObjectDetails'?'EngineeringBundleTaskReview':'ScheduleReleaseTaskReview')+'.jsx','utf8');
  ck(/type="date"[^>]+onInput=/.test(source),'date input event compatibility');
  ck(!/localStorage|sessionStorage|fetch\(/.test(source),'lesson no storage or network calls');
  rows.push({unit,av,pageId,code:product.actions.find(a=>a.unit===unit).code,kind:'isolated_complete_task_lesson',fullActionValidated:false});
 }
 const proof={revision:'VIS328',passed:true,checks,rows,browserUnits:[],scope:'两准确专用详情演练接线、拒错模型/隐藏动作、初始无弹窗或键输出与日期事件兼容；不代真实业务验收'};
 fs.writeFileSync('../核查/完整任务演练公共接线有限验证.json',JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify({passed:true,checks}));
}finally{await server.close();}

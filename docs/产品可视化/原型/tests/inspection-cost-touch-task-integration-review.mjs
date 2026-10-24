import fs from 'node:fs';import assert from 'node:assert/strict';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {createServer} from 'vite';
const product=JSON.parse(fs.readFileSync('public/data/product.json')),model=JSON.parse(fs.readFileSync('public/data/model.json'));let checks=0;const ck=(v,m)=>{assert.ok(v,m);checks++};const rows=[];const server=await createServer({configFile:false,cacheDir:'/tmp/mes-inspection-cost-touch-task-integration',optimizeDeps:{noDiscovery:true,include:[],entries:[]},server:{middlewareMode:true,hmr:false,ws:false},appType:'custom'});
try{
 for(const[name,pageId,unit,marker]of[
 ['QualityObservationObjectDetails','QLT-02','UNIT515-8302c0dde39d23d627ff026d','data-inspection-result-task'],
 ['CostObjectDetails','FIN-05','UNIT515-bb234b7d0768d9ce71969a13','data-cost-publish-task-review']]){
 const m=await server.ssrLoadModule('/src/'+name+'.jsx');let calls=0;const props={detail:{objectKey:'ONLY-TEACHING'},page:product.pages.find(p=>p.pageId===pageId),product,model,source:()=>calls++,initialSection:'exercise'};
 const html=renderToStaticMarkup(React.createElement(m[name],props));ck(html.includes(marker+'="'+unit+'"'),'specific details mounts exact lesson');ck(html.includes('教学'),'teaching visible');ck(!html.includes('role="dialog"'),'no auto business dialog');ck(calls===0,'no auto source');
 const bad=renderToStaticMarkup(React.createElement(m[name],{...props,model:{...model,source:{...model.source,sha256:'wrong'}}}));ck(!bad.includes(marker+'="'+unit+'"'),'wrong model refuses');
 const hidden=structuredClone(product);hidden.pages.find(p=>p.pageId===pageId).actualActions.find(a=>a.unit===unit).exposedAsButton=false;ck(!renderToStaticMarkup(React.createElement(m[name],{...props,product:hidden})).includes(marker+'="'+unit+'"'),'hidden source refuses lesson');
 const a=product.actions.find(a=>a.unit===unit);rows.push({unit,av:a.av,code:a.code,pageId,fullActionValidated:false});
 }
 const host=await server.ssrLoadModule('/src/TouchStartHandoverHost.jsx'),unit='UNIT515-e5ae2e9df21b031514d8d730',a=product.actions.find(x=>x.unit===unit),props={pageId:'SHOP-01',client:'touch',actions:[a],product,model,source:()=>{throw Error('no auto source')}};
 const render=p=>renderToStaticMarkup(React.createElement(host.default,p));const h=render(props);ck(h.includes('data-touch-start-review="'+unit+'"'),'touch exact lesson');ck(!h.includes('<details class="business-group touch-start-exercise-host" open'),'folded by default');ck(!h.includes('role="dialog"'),'touch no auto business dialog');
 for(const client of ['desktop','web','mobile','management','edge'])ck(render({...props,client})==='','other client refuses touch lesson');
 for(const pageId of ['SHOP-02','QLT-02','FIN-05'])ck(render({...props,pageId})==='','other workspace refuses');
 for(const actions of [[],{},null,[{...a,av:'wrong'}],[{...a,unit:'wrong'}]])ck(render({...props,actions})==='','wrong action selection refuses');
 ck(!render({...props,model:{...model,source:{...model.source,sha256:'wrong'}}}).includes('data-touch-start-review='),'wrong model refuses touch');
 rows.push({unit,av:a.av,code:a.code,pageId:'SHOP-01',fullActionValidated:false});
 const app=fs.readFileSync('src/App.jsx','utf8');ck(app.includes('<FieldWorkspace model={model}'),'model passed to actual field workspace');ck(app.includes("touch&&page.pageId==='SHOP-01'"),'actual App limits touch host');
 const proof={revision:'VIS330',passed:true,checks,rows,browserUnits:[],scope:'三准确独立教案的专业详情/SHOP01仅touch接线；拒错模型/隐藏动作/端页及初始不弹窗，不代真实业务/认证或设备验收'};fs.writeFileSync('../核查/检验成本触摸完整任务公共接线有限验证.json',JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify({passed:true,checks}));
}finally{await server.close()}

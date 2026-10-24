import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const data=JSON.parse(fs.readFileSync('public/data/product.json','utf8')),model=JSON.parse(fs.readFileSync('public/data/model.json','utf8'));
const forms=JSON.parse(fs.readFileSync('public/data/forms.json','utf8'));
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
const ui=await server.ssrLoadModule('/src/App.jsx');const dbUI=await server.ssrLoadModule('/src/DatabaseDetails.jsx');const reportUI=await server.ssrLoadModule('/src/report-design.js');const evidenceUI=await server.ssrLoadModule('/src/SourceDrawer.jsx');const roleUI=await server.ssrLoadModule('/src/RoleWorkspace.jsx');const router=await server.ssrLoadModule('/src/router.js');const managementUI=await server.ssrLoadModule('/src/ManagementWorkspace.jsx');let checks=[];
const noop=()=>{};const ctx={product:data,model,source:noop,openAction:noop,flash:noop,client:'desktop',role:'all',query:'',setQuery:noop};
function check(name,f){f();checks.push({name,passed:true})}
try{
 const evidenceStore=await server.ssrLoadModule('/src/attempt-store.js');
 check('早期原记录缺情境/表单来源时不借今天数据填补或改原unknown',()=>{
  const current={source:{path:'today'},formSource:{path:'today-form'},scenarioContext:{groups:['today']}},original={prototypeOnly:true,unit:'UNIT-OLD',scope:'all',requestKey:'DEMO-OLD-KEY',scenario:'unknown',step:'result',source:{path:'original'},values:{object:'DEMO-OLD'}};
  const evidence=evidenceStore.reviewAttemptEvidence(original,current);assert.equal(evidence.source.path,'original');assert.equal(evidence.formSource,undefined);assert.equal(evidence.scenarioContext,undefined);assert.equal(evidenceStore.reviewAttemptEvidence(null,current),current);
  const records=new Map(),storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)},store=evidenceStore.createAttemptStore(storage);store.save(original);store.save({...original,...evidence,lookupCount:1});const restored=store.find({scope:'all',unit:'UNIT-OLD',requestKey:'DEMO-OLD-KEY'});assert.equal(restored.scenarioContext,undefined);assert.equal(restored.formSource,undefined);assert.equal(restored.lookupCount,1);
 });
 const reviewPresentation=await server.ssrLoadModule('/src/ReviewScenario.jsx');
 check('早期原尝试呈现明确提示，保原合成值且不改快照或业务版本',()=>{
  const old={objectKey:'DEMO-SAL-01-001',groups:[{title:'原尝试摘要',rows:[['当时单位','180 kg']]}]},before=JSON.stringify(old);const legacy=renderToStaticMarkup(React.createElement(reviewPresentation.ReviewScenarioSnapshot,{snapshot:old,compact:true}));assert.ok(legacy.includes('较早的评审情境快照'));assert.ok(legacy.includes('180 kg'));assert.equal(JSON.stringify(old),before);const current=renderToStaticMarkup(React.createElement(reviewPresentation.ReviewScenarioSnapshot,{snapshot:{...old,presentationRevision:reviewPresentation.reviewPresentationRevision},compact:true}));assert.ok(!current.includes('较早的评审情境快照'));
 });
 const paymentProjection=await server.ssrLoadModule('/src/finance-payment-review.js'),paymentDetailUI=await server.ssrLoadModule('/src/PaymentObjectDetails.jsx');
 check('原款100与既有用途/拟核销独立，空白未知、超额负试算保留且不造原行',()=>{
  const over=paymentProjection.paymentObjectReview('DEMO-FIN-03-001','25','confirmed');assert.equal(over.available,20);assert.equal(over.trialRemaining,-5);assert.equal(over.validAmount,false);assert.equal(over.payment.values.amount,'100.0000');assert.equal(over.allocations.length,0);assert.ok(!Object.hasOwn(over.payment.values,'paid_on'));assert.equal(paymentProjection.paymentObjectReview('D','','unknown').proposed,null);assert.equal(paymentProjection.paymentObjectReview('D','0','confirmed').proposed,0);assert.equal(paymentProjection.paymentObjectReview('D','0','confirmed').canAllocate,false);assert.equal(paymentProjection.paymentObjectReview('D','20','unknown').canAllocate,false);assert.equal(paymentProjection.paymentObjectReview('D','20','confirmed').canAllocate,true);
  const page=data.pages.find(p=>p.pageId==='FIN-03');for(const initialSection of ['payment','allocations','prepare'])renderToStaticMarkup(React.createElement(paymentDetailUI.PaymentObjectDetails,{detail:over,page,model,product:data,source:noop,initialSection}));
 });
 const shipmentProjection=await server.ssrLoadModule('/src/warehouse-shipment-review.js'),shipmentDetailUI=await server.ssrLoadModule('/src/ShipmentObjectDetails.jsx');
 check('实际发货60与拟40/20件分开，未读旧件数/时刻/通知状态不补造',()=>{
  const detail=shipmentProjection.warehouseShipmentReview('DEMO-WH-04-001'),page=data.pages.find(p=>p.pageId==='WH-04');assert.equal(detail.approved-detail.posted,detail.remaining);assert.equal(detail.prepared.materialized,false);assert.equal(detail.prepared.pieces,20);assert.equal(detail.sections[1].records[0].values.quantity,'60.000000');assert.ok(!Object.hasOwn(detail.sections[1].records[0].values,'piece_count'));assert.ok(!Object.hasOwn(detail.sections[0].records[1].values,'shipped_at'));assert.ok(!Object.hasOwn(detail.sections[0].records[0].values,'state'));assert.equal(detail.knownDesignIssue,'VIS-DB-0001');
  for(const section of detail.sections){for(const record of section.records){const table=model.tables.find(t=>t.name===record.table);assert.ok(table);for(const column of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===column))}renderToStaticMarkup(React.createElement(shipmentDetailUI.ShipmentObjectDetails,{detail,page,model,product:data,source:noop,initialSection:section.id}));}
 });
 check('通知状态列宽冲突已单列待评审提案，当前模型保持原16',()=>{
  const proposal=JSON.parse(fs.readFileSync('../方案差异/通知状态列宽差异提案.json','utf8')),raw=fs.readFileSync('../../../'+proposal.modelSource.path),selected=JSON.parse(raw);
  assert.equal(createHash('sha256').update(raw).digest('hex'),proposal.modelSource.sha256);assert.equal(proposal.status,'pending_user_review_not_adopted');const table=selected.tables.find(t=>t.name==='delivery_notice');assert.equal(table.columns.find(c=>c.name==='state').type,'varchar(16)');assert.ok(table.check_constraints.some(c=>c.expression.includes('partially_fulfilled')));assert.equal('partially_fulfilled'.length,19);assert.equal(proposal.proposal.jsonPatch[1].value,'varchar(32)');assert.equal(proposal.limitedVerification.runtimeSqlExecuted,false);
 });
 const orderProjection=await server.ssrLoadModule('/src/order-object-review.js'),orderDetailUI=await server.ssrLoadModule('/src/OrderObjectDetails.jsx');
 check('订单六对象原生粒度分开，净额不冒每腿/整行量且B无零占位',()=>{
  const page=data.pages.find(p=>p.pageId==='SAL-03');
  for(const series of ['A','B']){const detail=orderProjection.orderObjectReview('DEMO-SAL-03-001',series);assert.equal(detail.totals.r,detail.totals.q-detail.totals.f-detail.totals.c);assert.equal(detail.totals.r,series==='A'?30:50);assert.ok(!Object.hasOwn(detail.sections[0].records[1].values,'ordered_qty'));assert.ok(!Object.hasOwn(detail.sections[0].records[0].values,'row_version'));
   for(const section of detail.sections){for(const record of section.records){const table=model.tables.find(t=>t.name===record.table);assert.ok(table);for(const key of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===key),record.table+'.'+key);if(record.values.quantity)assert.ok(Number(record.values.quantity)>0)}renderToStaticMarkup(React.createElement(orderDetailUI.OrderObjectDetails,{detail,page,model,product:data,source:noop,initialSection:section.id}));}
   if(series==='B'){assert.equal(detail.sections[2].records.length,0);assert.equal(detail.sections[3].records.length,0)}
  }
 });
 const salesReview=await server.ssrLoadModule('/src/SalesWorkspace.jsx');
 check('需求转单共享件数口径，空白不补0且超源余量受阻',()=>{
  const valid=salesReview.salesDemandReview('120');assert.equal(valid.uom,'件');assert.equal(valid.original-valid.converted,valid.available);assert.equal(valid.available,180);assert.equal(valid.valid,true);assert.equal(salesReview.salesDemandReview('').proposed,null);assert.equal(salesReview.salesDemandReview('181').valid,false);assert.equal(salesReview.salesDemandReview('0').proposed,0);assert.equal(salesReview.salesDemandReview('0').valid,false);
 });
 const reviewObjects=await server.ssrLoadModule('/src/review-object.js');
 check('仅合成对象视图会话恢复按岗位端面工作区隔离，新任务仍优先',()=>{
  const records=new Map(),storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)},scope='ROLE-01/desktop',pageId='SAL-03';
  reviewObjects.createReviewObjectStore(storage).save({scope,pageId,objectKey:'DEMO-SAL-03-002'});const store=reviewObjects.createReviewObjectStore(storage);assert.equal(store.find({scope,pageId}).objectKey,'DEMO-SAL-03-002');assert.equal(store.find({scope:'ROLE-02/desktop',pageId}),null);assert.equal(store.find({scope,pageId:'FIN-03'}),null);assert.throws(()=>store.save({scope,pageId,objectKey:'real-business-id'}));
  assert.equal(reviewObjects.reviewObjectKey({pageId,task:{pageId,objectKey:'DEMO-SAL-03-001'},selection:{objectKey:'DEMO-SAL-03-002',taskStamp:'no-task',restoredWithoutTask:true}}),'DEMO-SAL-03-001');
 });
 check('显式选对象可覆盖原任务阅读，新任务或原上下文变化不串用旧覆盖',()=>{
  const pageId='SAL-03',task={pageId,id:'TASK-A',objectKey:'DEMO-SAL-03-001',queryAsOf:'T1',revision:'R3'},selection={objectKey:'DEMO-SAL-03-002',taskStamp:reviewObjects.taskObjectStamp(pageId,task)};
  assert.equal(reviewObjects.reviewObjectKey({pageId,task,selection}),'DEMO-SAL-03-002');assert.equal(reviewObjects.reviewObjectKey({pageId,task:{...task,id:'TASK-B',objectKey:'DEMO-SAL-03-004'},selection}),'DEMO-SAL-03-004');assert.equal(reviewObjects.reviewObjectKey({pageId,task:{...task,revision:'R4'},selection}),'DEMO-SAL-03-001');
  assert.equal(reviewObjects.reviewObjectKey({pageId:'FIN-03',task,selectedIndex:1,selection}),'DEMO-FIN-03-002');assert.equal(reviewObjects.reviewObjectKey({pageId,selection:{objectKey:'DEMO-SAL-03-006',taskStamp:'no-task'}}),'DEMO-SAL-03-006');
 });
 const branchState=await server.ssrLoadModule('/src/form-branch-state.js');
 check('指定订单行采用分支差异，切回单位价清不相容维度但不改其它行',()=>{
  const branch=forms.actions.find(a=>a.code==='order.createDraft').branches.find(b=>b.at==='payload.lines[]'&&b.kind==='oneOf');
  const values={'row0:payload.lines[].pricingMode':'"unit"','row0:payload.lines[].priceBasis':'"weight"','row1:payload.lines[].pricingMode':'"unit"','row0:payload.lines[].quantity.value':'0'};
  const fixed=branchState.branchTrialChanges(branch.variants[1],values,'row0:');assert.equal(fixed.length,2);for(const c of fixed){assert.ok(c.key.startsWith('row0:'));values[c.key]=c.after;}
  const back=branchState.branchTrialChanges(branch.variants[0],values,'row0:');assert.ok(back.some(c=>c.kind==='clear_incompatible'&&c.key==='row0:payload.lines[].priceBasis'));for(const c of back){if(c.after===undefined)delete values[c.key];else values[c.key]=c.after;}
  assert.equal(values['row1:payload.lines[].pricingMode'],'"unit"');assert.equal(values['row0:payload.lines[].quantity.value'],'0');assert.equal(values['row0:payload.lines[].pricingMode'],'"unit"');assert.ok(!Object.hasOwn(values,'row0:payload.lines[].priceBasis'));
 });
 const businessFormUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('订单行互斥分支能定位原行子字段，标量日期分支仍定位父层',()=>{
  const order=forms.actions.find(a=>a.code==='order.createDraft'),branch=order.branches.find(b=>b.at==='payload.lines[]'&&b.kind==='oneOf');
  for(const variant of branch.variants){const parent=businessFormUI.branchFieldParent(branch,variant);assert.equal(parent,'payload.lines[]');const direct=variant.fields.filter(f=>f.path.startsWith(parent+'.')&&!f.path.slice(parent.length+1).includes('.'));assert.ok(direct.some(f=>f.path.endsWith('.pricingMode')));assert.ok(direct.some(f=>f.path.endsWith('.priceBasis')));}
  const equivalence=forms.actions.find(a=>a.code==='engineering.publishEquivalence'),date=equivalence.branches.find(b=>b.at==='payload.validTo'&&b.kind==='oneOf');for(const variant of date.variants)assert.equal(businessFormUI.branchFieldParent(date,variant),'payload');
 });
 const formArrays=await server.ssrLoadModule('/src/form-array-state.js');
 check('移除明细行清同一行嵌套试填并保持其它数组与真实0',()=>{
  const values={'row0:payload.lines[].quantity':'0','row1:payload.lines[].item.id':'DEMO-B','row1:row0:payload.lines[].parts[].quantity':'4','row1:payload.lines[].evidence[0]':'DEMO-REF','row1:payload.other[].id':'OTHER','payload.codes[2]':'X'};
  assert.equal(formArrays.arrayRecordedCount(values,'payload.lines'),2);assert.equal(formArrays.arrayRecordedCount(values,'payload.codes'),3);
  const removed=formArrays.arrayMemberKeys(values,'payload.lines','',1);assert.equal(removed.length,3);const kept=Object.fromEntries(Object.entries(values).filter(([key])=>!removed.includes(key)));
  assert.equal(kept['row0:payload.lines[].quantity'],'0');assert.equal(kept['row1:payload.other[].id'],'OTHER');assert.equal(kept['payload.codes[2]'],'X');assert.equal(formArrays.arrayRecordedCount(kept,'payload.lines'),1);
  assert.deepEqual(formArrays.arrayMemberKeys(values,'payload.codes','',2),['payload.codes[2]']);assert.equal(formArrays.arrayRecordedCount(values,'payload.lines[].parts','row1:'),1);
 });
 const platformUI=await server.ssrLoadModule('/src/PlatformWorkspace.jsx');
 check('平台有限释放双真实证明及紧急未知计数拒绝',()=>{
  const release={kind:'interactive_edit_session',owner:'ended_verified',origin:'completed_verified',registryUnknown:false};assert.equal(platformUI.platformReleaseDemo(release),true);
  for(const patch of [{kind:'quality_fence'},{owner:'unknown'},{origin:'unknown'},{registryUnknown:true}])assert.equal(platformUI.platformReleaseDemo({...release,...patch}),false);
  const emergency={independent:true,scope:true,window:true,maxUses:3,observedUses:2,reviewDeadline:true};assert.equal(platformUI.platformEmergencyDemo(emergency),true);assert.equal(platformUI.platformEmergencyDemo({...emergency,observedUses:3}),false);assert.equal(platformUI.platformEmergencyDemo({...emergency,independent:false}),false);
 });
 check('516导入固定分支与工资身份候选保原源边界',()=>{
  for(const code of ['import.preview','import.commitValidated']){const f=forms.actions.find(f=>f.code===code);assert.equal(f.selection,'516-fixed-import-native.oneOf/1');assert.ok(f.rootSource.pointer.endsWith('/oneOf/1'));assert.equal(f.fields.find(f=>f.path==='schemaVersion').constraints.const,'u21-import-input.2.native464');assert.ok(!f.fields.find(f=>f.path==='payload.targetCommandCode').constraints.enum.includes('energy.confirmReading'));assert.ok(f.candidateOverlayNotMaterialized);assert.ok(f.selectedDeltas.some(d=>d.id==='D516-IMPORT-TARGET-ENUM'))}
  for(const code of ['rule.wageSharing.createDraft','rule.wageSharing.reviseDraft']){const f=forms.actions.find(f=>f.code===code);assert.ok(f.overlayFields.some(x=>x.path==='payload.parameters.liabilityIdentityDefinition'&&x.required));assert.equal(f.fields.find(x=>x.path==='payload.scope.matchingDateBasis').constraints.const,'payroll_period');assert.ok(![...f.fields,...f.overlayFields].some(x=>x.path.includes('creationReceiptId')));assert.ok(f.branches.some(b=>b.at==='payload.parameters'&&b.kind==='allOf'));}
 });
 const businessManagement=await server.ssrLoadModule('/src/BusinessManagementWorkspace.jsx');
 check('经营前后指标缺源/不同粒度/零分母不算改善，多腿旧占量共预算',()=>{
  const comparable={complete:true,sameGrain:true,sameMetric:true,sameCurrency:true,sameUnit:true,denominator:100};assert.equal(businessManagement.managementComparableDemo(comparable),true);for(const patch of [{complete:false},{sameGrain:false},{sameCurrency:false},{denominator:0},{denominator:null}])assert.equal(businessManagement.managementComparableDemo({...comparable,...patch}),false);
  assert.deepEqual(businessManagement.managementLegDemo({open:10,matched:7,reversed:0,proposed:4}),{remaining:3,valid:false});assert.deepEqual(businessManagement.managementLegDemo({open:10,matched:7,reversed:2,proposed:4}),{remaining:5,valid:true});assert.equal(businessManagement.managementLegDemo({open:10,matched:0,reversed:0,proposed:0.5}).valid,false);
 });
 check('516 C01现代敞口业务投影与C02准确商品身份候选',()=>{
  const f=forms.actions.find(f=>f.code==='exposure.publishSnapshot');assert.equal(f.selection,'516-C01.modern373-public-business-projection');for(const name of ['knowledgeCutAt','scope','riskFactors','sourceSnapshot','positionSnapshot'])assert.ok(f.fields.some(f=>f.path==='payload.'+name));assert.ok(!f.fields.some(f=>['dependencySnapshotId','subjectId'].includes(f.path)));assert.equal(f.fields.find(f=>f.path==='schemaVersion').constraints.const,'u24-exposure.design.2');
  const trade=forms.actions.find(f=>f.code==='hedge.recordTrade');assert.equal(trade.overlayFields.length,4);for(const [name,max] of [['contractNumber',64],['externalTradeReference',200]])assert.equal(trade.fields.find(f=>f.path==='payload.'+name).constraints.maxLength,max);assert.ok(trade.selectedDeltas.some(d=>d.id==='C02'));
 });
 const attemptUI=await server.ssrLoadModule('/src/attempt-store.js');
 check('未知原尝试同会话恢复、输入不可改、原键查询与岗位端对象隔离',()=>{
  const local=new Map(),storage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},store=attemptUI.createAttemptStore(storage);
  const original={prototypeOnly:true,unit:'UNIT-DEMO',av:'AV-DEMO',scope:attemptUI.reviewScope('ROLE-01','desktop'),requestKey:'DEMO-ORIGINAL-1',step:'result',scenario:'unknown',values:{object:'DEMO-ORDER-A',quantity:'40'},reason:'保原实际意图',version:'R03',source:{path:'original',sha256:'original'},formSource:{path:'original-form'},lookupCount:0};store.save(original);
  const reloaded=attemptUI.createAttemptStore(storage),restored=reloaded.find({scope:original.scope,unit:original.unit,object:'DEMO-ORDER-A'});assert.deepEqual(restored,original);
  assert.equal(reloaded.find({scope:attemptUI.reviewScope('ROLE-02','desktop'),unit:original.unit}),null);assert.equal(reloaded.find({scope:attemptUI.reviewScope('ROLE-01','mobile'),unit:original.unit}),null);assert.equal(reloaded.find({scope:original.scope,unit:original.unit,object:'DEMO-ORDER-B'}),null);
  assert.throws(()=>reloaded.save({...restored,scenario:'normal'}),/immutable/);assert.throws(()=>reloaded.save({...restored,values:{...restored.values,quantity:'80'}}),/immutable/);
  reloaded.save({...restored,lookupCount:1});assert.equal(reloaded.find({scope:original.scope,unit:original.unit}).scenario,'unknown');assert.equal(reloaded.find({scope:original.scope,unit:original.unit}).requestKey,original.requestKey);assert.equal(reloaded.find({scope:original.scope,unit:original.unit}).lookupCount,1);
 });
 check('同任务动作保对象只读，原unknown可按准确键索引且不混其它对象',()=>{
  const action=data.actions.find(a=>a.code==='import.preview');const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action:{...action,reviewObject:'DEMO-ADM-02-002'},form:forms.actions.find(f=>f.unit===action.unit),onClose:noop}));assert.ok(html.includes('DEMO-ADM-02-002'));assert.ok(/readonly/i.test(html));assert.ok(html.includes('切换对象须返回任务选择'));
  const local=new Map(),store=attemptUI.createAttemptStore({getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)});const scope=attemptUI.reviewScope();for(const suffix of ['A','B'])store.save({prototypeOnly:true,unit:action.unit,scope,requestKey:'DEMO-'+suffix,step:'result',scenario:'unknown',values:{object:'DEMO-'+suffix}});assert.equal(store.list({scope,units:[action.unit]}).length,2);assert.equal(store.find({scope,unit:action.unit,requestKey:'DEMO-A'}).values.object,'DEMO-A');assert.equal(store.find({scope,unit:action.unit,object:'DEMO-B'}).requestKey,'DEMO-B');
 });
 const terminalUI=await server.ssrLoadModule('/src/terminal-actions.js');
 check('端面展示逐unit/AV而非动作名猜测，复杂配置/原生收模与离线边界',()=>{
  const d=terminalUI.terminalPresentationDirectory;assert.equal(d.rows.length,613);assert.equal(d.runtimeAdmission,false);assert.deepEqual(d.offlineFormalAllowlist,[]);
  for(const pin of d.sources)assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+pin.path)).digest('hex'),pin.sha256);
  const sourceData=JSON.parse(fs.readFileSync('../../../'+d.unitSourceData.path,'utf8'));assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+d.unitSourceData.path)).digest('hex'),d.unitSourceData.sha256);for(const row of d.rows){const sourceIndex=Number(row.sourcePointer.split('/')[2]);assert.equal(sourceData.actions[sourceIndex].unit,row.unit);const a=data.actions.find(a=>a.unit===row.unit);assert.equal(a.av,row.av);if(row.mobile||row.touch)assert.ok(['interactive_main','interactive_subtask'].includes(a.caller))}
  const all=data.actions;assert.ok(!terminalUI.terminalTaskActions('EQ-01',all,'mobile').some(a=>a.code==='resource.publishCapacity'));assert.ok(!terminalUI.terminalTaskActions('MOLD-02',all,'mobile').some(a=>a.code==='mold.receiveCustodyTransfer'));assert.ok(terminalUI.terminalTaskActions('EQ-02',all,'mobile').some(a=>a.code==='maintenance.acceptAssignment'));assert.ok(!terminalUI.terminalTaskActions('FIN-04',all,'mobile').some(a=>a.code==='payment.registerActual'));
  assert.equal(d.rows.filter(r=>r.mobile).length,86);assert.equal(d.rows.filter(r=>r.touch).length,54);
 });
 const scenarioUI=await server.ssrLoadModule('/src/ReviewScenario.jsx');
 check('合成情境详情保真实0/未知与负余量，不把展示摘要作正式事实',()=>{
  const snapshot={objectKey:'DEMO-FIN-05-001',groups:[{title:'净替换预算',rows:[['原预算','100 CNY'],['贡献','110 CNY'],['剩余','-10 CNY'],['真实0',0],['未采集',null]]}],limitations:['合成不是正式准入']};
  const html=renderToStaticMarkup(React.createElement(scenarioUI.ReviewScenarioSnapshot,{snapshot}));assert.ok(html.includes('-10 CNY'));assert.ok(html.includes('未知 / 待核'));assert.ok(html.includes('合成不是正式准入'));assert.ok(html.includes('DEMO-FIN-05-001'));
 });
 const costInputUI=await server.ssrLoadModule('/src/FinanceWorkspace.jsx');
 check('成本情境输入缺项不转0，真实0与负余量分开保留',()=>{
  assert.deepEqual(costInputUI.costDemoReplacement({otherHeads:40,newHead:NaN,sourceBudget:100}),{contribution:null,remaining:null});assert.deepEqual(costInputUI.costDemoReplacement({otherHeads:40,newHead:0,sourceBudget:100}),{contribution:40,remaining:60});assert.deepEqual(costInputUI.costDemoReplacement({otherHeads:40,newHead:70,sourceBudget:100}),{contribution:110,remaining:-10});
 });
 const peopleInputUI=await server.ssrLoadModule('/src/PeopleWorkspace.jsx');
 check('工资稿缺项不成已发布0责任，未发布仍沿原80/70',()=>{
  assert.deepEqual(peopleInputUI.payrollDemoLiability({published:80,draft:NaN,paid:70,draftPublished:false}),{currentBasis:80,remaining:10});assert.deepEqual(peopleInputUI.payrollDemoLiability({published:80,draft:NaN,paid:70,draftPublished:true}),{currentBasis:null,remaining:null});assert.deepEqual(peopleInputUI.payrollDemoLiability({published:80,draft:0,paid:70,draftPublished:true}),{currentBasis:0,remaining:-70});
 });
 const ai=await server.ssrLoadModule('/src/ai-context.js');
 check('AI报表绑定当前预览并保未知/撤权/依赖变化边界',()=>{
  const params={product:data,view:'reports',id:'RPT-001',role:'ROLE-25',client:'management'};
  const empty=ai.aiContext(params);assert.equal(empty.id,'RPT-001');assert.equal(empty.kind,'report');assert.equal(ai.aiResult(empty,'事实查询','normal').state,'waiting_input');
  const snapshot={reportId:'RPT-001',date:'2026-10-21',variant:'commitment_series',scenario:'complete',cells:reportUI.reportDemo(data.reports[0],'commitment_series','complete').cells,complete:true};
  const full=ai.aiContext({...params,reportSnapshot:snapshot});assert.equal(ai.aiResult(full,'事实查询','normal').kind,'query_answer');
  const missing=ai.aiContext({...params,reportSnapshot:{...snapshot,scenario:'incomplete',complete:false}});assert.notEqual(full.key,missing.key);assert.equal(ai.aiResult(missing,'事实查询','normal').state,'waiting_input');
  assert.equal(ai.aiResult(full,'事实查询','denied').state,'failed');assert.equal(ai.aiResult(full,'草稿','stale').state,'waiting_input');assert.equal(ai.aiResult(full,'知识引用','revoked').kind,'none');
  assert.notEqual(ai.aiContext({...params,role:'ROLE-20'}).key,empty.key);assert.equal(ai.aiContext({...params,id:'RPT-014',reportSnapshot:snapshot}).available,false);
 });
 check('知识编写原文66条与现行516具名业务输入不漏项',()=>{
  const kb=JSON.parse(fs.readFileSync('src/knowledge-sources.json','utf8'));assert.equal(kb.domains.length,11);assert.equal(kb.domains.reduce((n,d)=>n+d.sections.length,0),66);
  for(const row of kb.domains){assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+row.source.path)).digest('hex'),row.source.sha256)}
  const selected=forms.actions.filter(f=>f.selection==='actualB.516-declared-business-projection');assert.ok(selected.length>20);
  for(const f of selected){const d=data.actions.find(a=>a.unit===f.unit).detail;const names=new Set(f.fields.filter(x=>!x.path.includes('.')).map(x=>x.path));for(const field of d.actualB.fields){assert.ok(names.has(field.pointer.split('/')[1]),f.code+field.pointer)}assert.ok(!names.has('currentSource')&&!names.has('iamVector'))}
  const submit=forms.actions.find(f=>f.code==='wiki.submitRevision');assert.ok(submit.fields.some(f=>f.path==='sourceAssessment'));
 });
 check('516 D01输出采用350 sealed v2而非旧重复参数表单',()=>{
  const f=forms.actions.find(x=>x.code==='output.createJob');assert.equal(f.selection,'516-D01.output350-sealed-v2');
  const paths=new Set(f.fields.map(x=>x.path));for(const p of ['payload.snapshotId','payload.outputClass','payload.snapshotContentDigest','payload.datasetContractDigest','payload.templateExpectedVersion','payload.templateBindingDigest'])assert.ok(paths.has(p),p);
  assert.ok(!paths.has('payload.parameters')&&!paths.has('payload.dataSnapshotDigest'));
  assert.equal(f.fields.find(x=>x.path==='schemaVersion').constraints.const,'u24-output-sealed.design.2');
 });
 check('515准确内层保制造替代条件与合法原依据，不暴露服务证明',()=>{
  assert.equal(forms.actions.filter(x=>x.selection==='515-selected-native-inner.business-projection').length,49);
  const f=forms.actions.find(x=>x.code==='engineering.publishEquivalence'),paths=new Set(f.fields.map(x=>x.path));
  for(const p of ['payload.qualityApproval','payload.qualityScope','payload.customerEvidence','payload.scopeContent','existingSourceAndScopeApproval'])assert.ok(paths.has(p),p);
  assert.ok(f.branches.some(x=>x.at==='payload'&&x.kind==='allOf'&&x.schema.length===3));
  assert.ok(!paths.has('preparedSourceEvidence'));
  for(const code of ['order.applyApprovedChange','order.close','order.reopen']){const x=forms.actions.find(f=>f.code===code);assert.ok(x.fields.some(f=>f.path==='payload.impactContent'));assert.ok(!x.fields.some(f=>['payload.sourceContext','payload.remainingContext'].includes(f.path)))}
 });
 const pathUI=await server.ssrLoadModule('/src/DomainPaths.jsx');const flowDesign=await server.ssrLoadModule('/src/design.js');
 check('全部深入场景节点指向真实工作区与显式人工准确入口',()=>{
  for(const key of Object.keys(pathUI.domainPaths))assert.ok(flowDesign.flowDefinitions.some(f=>f.id===key),'深入图须有可导航入口 '+key);for(const scenes of Object.values(pathUI.domainPaths))for(const scene of scenes){assert.equal(scene.edges.length,scene.steps.length-1,scene.name);for(const [title,pageId,code,av] of scene.steps){const page=data.pages.find(p=>p.pageId===pageId);assert.ok(page,title);if(code){const action=data.actions.find(a=>a.code===code&&(!av||a.av===av)&&page.actualActions.some(x=>x.unit===a.unit&&x.exposedAsButton));assert.ok(action,title+' '+code);assert.ok(['interactive_main','interactive_subtask'].includes(action.caller),code)}}}
 });
 const shopUI=await server.ssrLoadModule('/src/ShopWorkspace.jsx');
 check('报工六更正身份保同一业务正文而只呈一个合成原报告任务入口',()=>{
  const page=data.pages.find(p=>p.pageId==='SHOP-02'),actions=data.actions.filter(a=>page.actualActions.some(x=>x.unit===a.unit));
  const aliases=actions.filter(a=>a.code==='production.correctReport');assert.equal(aliases.length,6);
  const refs=aliases.map(a=>JSON.parse(fs.readFileSync('../../../'+a.detail.fiveSchemaRoles.logicalRequest.path,'utf8')).properties.business.$ref);assert.equal(new Set(refs).size,1);assert.equal(refs[0],'urn:mrpmes:integration465:production449.business.correction');
  assert.equal(shopUI.shopVisibleActions(page.pageId,actions).filter(a=>a.code==='production.correctReport').length,1);
  for(const a of aliases){const form=forms.actions.find(x=>x.unit===a.unit);assert.deepEqual([...form.fields.find(x=>x.path==='payload.correctionMode').constraints.enum].sort(),['full_reversal_and_replace','labor_only','scoped_adjustment'])}
 });
 const procurementUI=await server.ssrLoadModule('/src/ProcurementWorkspace.jsx');
 check('转换责任未结不能冒未加工可退，辅料pending不隐去实际credit',()=>{
  assert.deepEqual(procurementUI.conversionBudgets({allocated:100,released:0,attribution:60,loss:10,processed:80}),{responsibility:30,unprocessed:20});
  assert.deepEqual(procurementUI.conversionBudgets({allocated:100,released:0,attribution:80,loss:10,processed:100}),{responsibility:10,unprocessed:0});
  assert.deepEqual(procurementUI.auxiliaryBalance({supply:100,consumed:30,restored:0,returned:10,pending:true,unknown:false}),{physical:60,blocked:true});
  assert.equal(procurementUI.auxiliaryBalance({supply:100,consumed:30,restored:0,returned:10,pending:false,unknown:true}).blocked,true);
 });
 const financeUI=await server.ssrLoadModule('/src/FinanceWorkspace.jsx');
 check('资金镜像不二扣与成本同atom净替换，两个成熟AV保持分工',()=>{
  assert.equal(financeUI.paymentDemoBudget({payment:100,allocated:0,direct:60,payroll:20}),20);
  assert.equal(financeUI.paymentDemoBudget({payment:100,allocated:30,direct:60,payroll:20}),-10);
  assert.deepEqual(financeUI.costDemoReplacement({otherHeads:40,newHead:70,sourceBudget:100}),{contribution:110,remaining:-10});
  assert.equal(financeUI.costDemoReplacement({otherHeads:40,newHead:60,sourceBudget:100}).remaining,0);
  const obs=data.actions.find(a=>a.av===financeUI.maturityObservationAV),admit=data.actions.find(a=>a.av===financeUI.maturityAdmissionAV);assert.equal(obs.code,admit.code);assert.notEqual(obs.unit,admit.unit);assert.notEqual(obs.detail.event.eventType,admit.detail.event.eventType);
 });
 const peopleUI=await server.ssrLoadModule('/src/PeopleWorkspace.jsx');
 check('工资候选不切正式责任、超付不裁零与十二申诉来源保真',()=>{
  assert.deepEqual(peopleUI.payrollDemoLiability({published:80,draft:85,paid:70,draftPublished:false}),{currentBasis:80,remaining:10});
  assert.equal(peopleUI.payrollDemoLiability({published:80,draft:85,paid:70,draftPublished:true}).remaining,15);
  assert.equal(peopleUI.payrollDemoLiability({published:80,draft:60,paid:70,draftPublished:true}).remaining,-10);
  const src=peopleUI.appealSource;assert.equal(src.transitions.length,12);assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+src.source.path)).digest('hex'),src.source.sha256);
  assert.deepEqual(src.transitions.find(x=>x.action==='linkPublication').toStates,['remedy_pending']);assert.deepEqual(src.transitions.find(x=>x.action==='close').fromStates,['result_published']);
 });
 const equipmentUI=await server.ssrLoadModule('/src/EquipmentWorkspace.jsx');
 check('维修拆出不双还原holder，有限恢复必须同basis两类pass',()=>{
  const b=equipmentUI.partDemoBalances({issued:10,installed:7,removed:2});assert.deepEqual(b,{originalHolder:3,newHolder:2,inService:5,loss:0});assert.equal(b.originalHolder+b.newHolder+b.inService+b.loss,10);
  const ready={sameBasis:true,safety:'pass',functional:'pass',independent:true,currentClear:true,windowCurrent:true};assert.equal(equipmentUI.equipmentRestoreDemo(ready),true);
  for(const k of ['sameBasis','independent','currentClear','windowCurrent'])assert.equal(equipmentUI.equipmentRestoreDemo({...ready,[k]:false}),false,k);
  assert.equal(equipmentUI.equipmentRestoreDemo({...ready,functional:'unknown'}),false);assert.equal(equipmentUI.equipmentRestoreDemo({...ready,safety:'fail'}),false);
 });
 const energyUI=await server.ssrLoadModule('/src/EnergyWorkspace.jsx');
 check('回卷负原差保留、未知不补零，未分摊不双扣',()=>{
  assert.deepEqual(energyUI.energyCounterDemo({from:950,to:50,modulus:1000,wraps:1,multiplier:2,complete:true}),{raw:-900,quantity:200});
  assert.equal(energyUI.energyCounterDemo({from:950,to:50,multiplier:2,complete:false}).quantity,null);
  assert.deepEqual(energyUI.energyReservedDemo({total:100,lineNet:90,unallocatedNet:10}),{netConsumed:100,available:0});
  assert.deepEqual(energyUI.energyReservedDemo({total:90,lineNet:80,unallocatedNet:0}),{netConsumed:80,available:10});
 });
 const energyReading=await server.ssrLoadModule('/src/energy-reading-review.js');
 const energyDetails=await server.ssrLoadModule('/src/EnergyReadingObjectDetails.jsx');
 check('能源原观察/后端点确认/回卷试算分责，不造正式用量或补时刻',()=>{
  const key='DEMO-ENE-01-002',unknown=energyReading.energyReadingObjectReview(key),wrap=energyReading.energyReadingObjectReview(key,{counter:'wrap',confirmation:'confirmed',measurement:'estimated'}),corrected=energyReading.energyReadingObjectReview(key,{counter:'wrap',confirmation:'corrected'}),withdrawn=energyReading.energyReadingObjectReview(key,{confirmation:'withdrawn'});
  assert.equal(unknown.raw,-900);assert.equal(unknown.trialQuantity,null);assert.equal(unknown.control.values.current_revision_id,null);assert.equal(unknown.observations[1].values.cumulative_value,'50.000000');
  assert.equal(wrap.trialQuantity,200);assert.equal(wrap.observations[1].values.measurement_kind,'estimated');assert.equal(wrap.revisions[0].values.measurement_kind,'estimated');assert.equal(energyReading.energyReadingObjectReview(key,{confirmation:'confirmed'}).revisions[0].values.measurement_kind,'measured');
  assert.deepEqual(corrected.revisions[0].values,{});assert.equal(withdrawn.control.values.current_revision_id,null);assert.equal(withdrawn.revisionCollection,'history_not_read');
  const page=data.pages.find(p=>p.pageId==='ENE-01');
  for(const detail of [unknown,wrap,corrected,withdrawn]){assert.equal(detail.confirmedUsage,null);assert.deepEqual(detail.usageIntervals,[]);for(const record of [...detail.observations,detail.control,...detail.revisions,detail.segment]){assert.ok(record.key.startsWith(key));assert.ok(!Object.hasOwn(record.values,'read_at'));assert.ok(!Object.hasOwn(record.values,'version'));const table=model.tables.find(t=>t.name===record.table);for(const col of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===col));}for(const initialSection of ['observations','confirmation','sequence','usage']){const html=renderToStaticMarkup(React.createElement(energyDetails.EnergyReadingObjectDetails,{...ctx,page,detail,initialSection}));assert.ok(html.includes('读数原值、确认与用量分开看'));}}
 });
 const countReviewUI=await server.ssrLoadModule('/src/stock-count-review.js'),countDetailsUI=await server.ssrLoadModule('/src/StockCountObjectDetails.jsx');
 check('盘点逐行三基准先折回再差额，空白与真0、未保存和实际过账分开',()=>{
  const f=countReviewUI.stockCountTrial;
  const initial=f({book:8,currentBefore:6,countText:'7',mode:'physical',measurementBasis:'cutoff_consistent'}),late=f({book:8,currentBefore:6,countText:'5',mode:'physical',measurementBasis:'observed_vector',netMovementText:'-2'});
  assert.equal(initial.delta,-1);assert.equal(initial.after,5);assert.equal(late.atCutoff,7);assert.equal(late.delta,-1);assert.equal(late.after,5);assert.notEqual(late.delta,5-8);
  for(const mode of ['lagging','missing','drift'])assert.equal(f({mode,countText:'0',measurementBasis:'cutoff_consistent'}).delta,null);
  assert.equal(f({mode:'physical',countText:'0'}).delta,null);assert.equal(f({mode:'physical',countText:'0',measurementBasis:'cutoff_consistent'}).delta,-80);assert.equal(f({mode:'physical',countText:'',measurementBasis:'cutoff_consistent'}).count,null);assert.equal(f({mode:'physical',countText:'-1',measurementBasis:'cutoff_consistent'}).count,null);assert.equal(f({mode:'physical',countText:'79',measurementBasis:'observed_vector',netMovementText:''}).delta,null);
  assert.equal(f({mode:'physical',countText:'80',measurementBasis:'cutoff_consistent'}).noChange,true);assert.equal(f({mode:'physical',countText:'0',measurementBasis:'cutoff_consistent'}).after,-2);
  const page=data.pages.find(p=>p.pageId==='WH-03');
  for(const mode of ['lagging','missing','drift','physical']){const detail=countReviewUI.stockCountObjectReview('DEMO-WH-03-002',{mode,countText:'0',measurementBasis:'cutoff_consistent'});assert.equal(detail.trial.adjustmentPosted,false);assert.deepEqual(detail.adjustments,[]);assert.equal(detail.observationCollection,'not_recorded_in_demo');assert.ok(!Object.hasOwn(detail.bookLine.values,'counted_qty'));assert.ok(!Object.hasOwn(detail.header.values,'snapshot_at'));if(['lagging','missing'].includes(mode))assert.ok(!Object.hasOwn(detail.bookLine.values,'book_qty'));for(const initialSection of ['basis','book','observations','post'])renderToStaticMarkup(React.createElement(countDetailsUI.StockCountObjectDetails,{...ctx,page,detail,initialSection}));}
 });
 const fieldCountUI=await server.ssrLoadModule('/src/FieldCountReview.jsx');
 check('现场盲盘不夹账量差额进办理摘要，试填0不冒测量已记录',()=>{
  const key='DEMO-WH-03-002',blind=fieldCountUI.fieldCountScenario(key,{quantity:'0'}),visible=fieldCountUI.fieldCountScenario(key,{quantity:'0',visibility:'book'});assert.equal(blind.objectKey,key);assert.equal(blind.groups[0].rows[1][1],0);assert.ok(!JSON.stringify(blind).includes('80'));assert.ok(JSON.stringify(visible).includes('80'));assert.ok(!Object.hasOwn(blind,'objectDetail'));const html=renderToStaticMarkup(React.createElement(fieldCountUI.FieldCountReview,{objectKey:key,actions:data.actions.filter(a=>a.code==='inventory.recordPhysicalCount'),openAction:noop}));assert.ok(!html.includes('80 kg'));assert.ok(html.includes('尚未保存原观察'));assert.ok(html.includes('现场主量试填'));
 });
 check('盘点三基准深入链保独立批准和原键恢复并有当前463正文',()=>{
  const scene=pathUI.domainPaths.warehouse.find(s=>s.name==='盘点三基准到真实调整');assert.ok(scene);assert.ok(scene.steps.some(s=>s[2]==='inventory.recordPhysicalCount'));assert.ok(scene.steps.some(s=>s[2]==='inventory.approveCount'));assert.ok(scene.steps.some(s=>s[2]==='inventory.postCountAdjustment'));assert.ok(scene.branch.includes('不得直接5−8误扣3'));assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+scene.reference.path)).digest('hex'),scene.reference.sha256);
 });
 const maintenanceReviewUI=await server.ssrLoadModule('/src/maintenance-object-review.js'),maintenanceDetailsUI=await server.ssrLoadModule('/src/MaintenanceObjectDetails.jsx');
 check('维修原装与拆出件数保原行，量纲/责任/时刻未读不伪造，处置选择不冲旧事实',()=>{
  const page=data.pages.find(p=>p.pageId==='EQ-02');for(const assignment of ['offered','accepted','declined']){const detail=maintenanceReviewUI.maintenanceObjectReview('DEMO-EQ-02-002',{assignment,partKind:'wrong',wrongEvidence:true});assert.deepEqual(detail.balances,{originalHolder:3,newHolder:2,inService:5,loss:0});assert.equal(detail.warehouseReturnCreated,false);assert.deepEqual(detail.newReversals,[]);assert.deepEqual(detail.control.values,{});assert.ok(!Object.hasOwn(detail.order.values,'reported_at'));assert.ok(!Object.hasOwn(detail.order.values,'equipment_id'));assert.deepEqual(detail.partUses.map(r=>[r.values.effect_kind,r.values.piece_count]),[['installed',7],['removed_to_custody',2]]);for(const record of [detail.order,detail.control,...detail.partUses]){assert.ok(record.key.startsWith('DEMO-EQ-02-002'));assert.ok(!Object.hasOwn(record.values,'quantity'));assert.ok(!Object.hasOwn(record.values,'origin_issue_line_created_at'));const table=model.tables.find(t=>t.name===record.table);for(const col of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===col));}for(const initialSection of ['order','parts','custody','prepare']){const html=renderToStaticMarkup(React.createElement(maintenanceDetailsUI.MaintenanceObjectDetails,{...ctx,page,detail,initialSection}));assert.ok(html.includes('维修责任与备件实际去向'));}}
 });
 const payrollReviewUI=await server.ssrLoadModule('/src/payroll-liability-review.js'),payrollDetailsUI=await server.ssrLoadModule('/src/PayrollLiabilityObjectDetails.jsx');
 check('工资原单不随新责任覆盖、草稿不切basis，超付保负且净付不造一条原分量',()=>{
  const page=data.pages.find(p=>p.pageId==='HR-03'),make=payrollReviewUI.payrollObjectReview;
  assert.equal(make('DEMO-HR-03-002',{draftText:'85'}).currentBasis,80);assert.equal(make('DEMO-HR-03-002',{draftText:'85',stage:'published'}).remaining,15);assert.equal(make('DEMO-HR-03-002',{draftText:'60',stage:'published'}).remaining,-10);assert.equal(make('DEMO-HR-03-002',{draftText:'',stage:'published'}).currentBasis,null);assert.equal(make('DEMO-HR-03-002',{draftText:'0',stage:'published'}).remaining,-70);
  for(const stage of ['draft','published']){const detail=make('DEMO-HR-03-002',{draftText:'60',stage,paymentMode:'refund',paymentKnown:true});assert.equal(detail.originalStatement.values.net_payable_amount,'80.0000');assert.deepEqual(detail.control.values,{});assert.deepEqual(detail.run.values,{});assert.equal(detail.paidNet,70);assert.equal(detail.allocationCollection,'not_read');assert.deepEqual(detail.newAllocations,[]);assert.equal(detail.newPaymentSent,false);for(const initialSection of ['liability','draft','payments','boundaries'])renderToStaticMarkup(React.createElement(payrollDetailsUI.PayrollLiabilityObjectDetails,{...ctx,page,detail,initialSection}));}
 });
 const qualityObjectUI=await server.ssrLoadModule('/src/quality-observation-review.js'),qualityDetailsUI=await server.ssrLoadModule('/src/QualityObservationObjectDetails.jsx');
 check('质量原值0与false保真，预留不推样件或物理效果，失败损坏与未知不混放行',()=>{
  const make=qualityObjectUI.qualityObservationObjectReview,key='DEMO-QLT-02-002';assert.equal(make(key,{rawKind:'zero'}).rawExample.value,0);assert.equal(make(key,{rawKind:'false'}).rawExample.value,false);assert.equal(make(key,{rawKind:'missing'}).rawExample.hasValue,false);assert.equal(make(key,{rawKind:'na'}).observation.values.observation_kind,'not_applicable');assert.equal(make(key,{attempt:'unknown'}).outcomeCollection,'not_read');assert.deepEqual(make(key).pieceControl.values,{});const damaged=make(key,{attempt:'failed_damaged'});assert.equal(damaged.outcomes[0].values.physical_effect,'damaged');assert.equal(damaged.outcomes[0].values.actual_operator_id,null);
  const page=data.pages.find(p=>p.pageId==='QLT-02');for(const rawKind of ['zero','false','missing','na']){const detail=make(key,{rawKind,attempt:'failed_damaged',knownFail:true,complete:false});assert.equal(detail.decision,'incomplete');assert.equal(detail.knownFail,true);assert.equal(detail.formalResultSetCreated,false);assert.equal(detail.releaseGranted,false);for(const record of [detail.piece,detail.pieceControl,detail.observation,...detail.outcomes]){const table=model.tables.find(t=>t.name===record.table);for(const col of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===col));assert.ok(!Object.hasOwn(record.values,'collected_at'));assert.ok(!Object.hasOwn(record.values,'actual_reporter_id'));}for(const initialSection of ['raw','pieces','attempt','decision'])renderToStaticMarkup(React.createElement(qualityDetailsUI.QualityObservationObjectDetails,{...ctx,page,detail,initialSection}));}
 });
 const shopObjectUI=await server.ssrLoadModule('/src/shop-report-review.js'),shopDetailsUI=await server.ssrLoadModule('/src/ShopReportObjectDetails.jsx');
 check('报工产出量不冒支重/完成，实际劳动不平铺叠加，更正准备绑定当前对象不猜版本',()=>{
  const key='DEMO-SHOP-02-002',detail=shopObjectUI.shopReportObjectReview(key),page=data.pages.find(p=>p.pageId==='SHOP-02');assert.deepEqual(detail.outputs.map(r=>r.record.values.output_qty),['90.000000','10.000000','2.000000']);for(const row of detail.outputs){assert.ok(!Object.hasOwn(row.record.values,'weight_kg'));assert.ok(!Object.hasOwn(row.record.values,'piece_count'));assert.ok(!Object.hasOwn(row.record.values,'quality_status'));assert.ok(!Object.hasOwn(row.plan.values,'completion_role'));for(const record of [row.record,row.plan]){const table=model.tables.find(t=>t.name===record.table);for(const col of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===col));}}assert.equal(detail.sharedLabor.actualMinutes,60);assert.equal(detail.sharedLabor.reportA+detail.sharedLabor.reportB,60);assert.equal(detail.sharedLabor.sourceRows,'not_read');assert.deepEqual(detail.physicalCorrections,[]);assert.deepEqual(detail.newInventoryTransactions,[]);const prep=shopObjectUI.shopCorrectionPreparation(key,'labor_only');assert.equal(prep.values.object,key);assert.ok(!prep.note.includes('版5'));assert.ok(prep.note.includes('控制版本尚未读取'));for(const initialSection of ['outputs','roles','labor','correction'])renderToStaticMarkup(React.createElement(shopDetailsUI.ShopReportObjectDetails,{...ctx,page,detail,initialSection}));
 });
 check('新评审不默填R03对象版本，未知可先阅读预览但不代准确CAS',()=>{
  const action=data.actions.find(a=>a.code==='energy.channel.register'),form=forms.actions.find(f=>f.unit===action.unit);const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action:{...action,reviewObject:'DEMO-ENE-VERSION-UNREAD'},form,onClose:noop}));assert.ok(html.includes('未读取 / 待核'));assert.ok(html.includes('不默认版本'));assert.ok(html.includes('不代本动作各对象的准确CAS'));assert.ok(!html.includes('value="R03"'));
 });
 const inventoryObjectUI=await server.ssrLoadModule('/src/inventory-balance-review.js'),inventoryDetailsUI=await server.ssrLoadModule('/src/InventoryBalanceObjectDetails.jsx');
 check('库存80跨70可用10隔离两原桶，预约汇总不造单行，支重群组未读不补0',()=>{
  const page=data.pages.find(p=>p.pageId==='WH-02');for(const mode of ['incomplete','complete']){const detail=inventoryObjectUI.inventoryBalanceObjectReview('DEMO-WH-02-002',{mode,lineage:true});assert.deepEqual(detail.balances.map(r=>[r.values.stock_status,r.values.quantity]),[['available','70.000000'],['hold','10.000000']]);assert.equal(detail.totalAcrossStatuses,80);assert.equal(detail.availableBucket-detail.reservedAggregate,detail.exampleFree);assert.equal(detail.runtimeAvailability,null);assert.equal(detail.reservationCollection,'not_read');assert.equal(detail.dimensionCollection,'not_read');assert.equal(detail.inventoryMutation,false);for(const record of detail.balances){assert.equal(record.values.owner_partner_id,null);assert.ok(!Object.hasOwn(record.values,'piece_count'));assert.ok(!Object.hasOwn(record.values,'weight_kg'));const table=model.tables.find(t=>t.name===record.table);for(const col of Object.keys(record.values))assert.ok(table.columns.some(c=>c.name===col));}for(const initialSection of ['buckets','reservations','dimensions','lineage']){const html=renderToStaticMarkup(React.createElement(inventoryDetailsUI.InventoryBalanceObjectDetails,{...ctx,page,detail,initialSection}));assert.ok(html.includes('库存分桶、预约与可用范围'));if(initialSection==='buckets')assert.ok(html.includes('本经营主体自有（原字段明确NULL）'));}}
 });
 const nativeRecordUI=await server.ssrLoadModule('/src/NativeRecordCard.jsx');
 check('原生记录已读0/false/NULL保真，未读字段和准确来源折叠但不丢失',()=>{
  const page={fields:[{fieldId:'A',table:'inspection_result',column:'numeric_value',label:'数值'},{fieldId:'B',table:'inspection_result',column:'bool_value',label:'布尔值'},{fieldId:'D',table:'inspection_result',column:'uom_id',label:'单位'}]};
  for(const [column,value] of [['numeric_value',0],['bool_value',false]]){const record={table:'inspection_result',key:'DEMO-NATIVE-READ-'+column,title:'独立值类型示例',values:{[column]:value}},html=renderToStaticMarkup(React.createElement(nativeRecordUI.NativeRecordCard,{...ctx,page,record}));assert.ok(html.includes('<strong>'+value+'</strong>'));assert.ok(html.includes('待核字段 · 2项'));assert.ok(html.includes('尚未读取 · 待核'));assert.ok(html.includes('记录粒度、字段与来源'));assert.ok(!html.includes('<details open'));assert.ok(html.includes('字段依据'));}
  const ownerHTML=renderToStaticMarkup(React.createElement(nativeRecordUI.NativeRecordCard,{...ctx,page:{fields:[{fieldId:'C',table:'inventory_balance',column:'owner_partner_id',label:'货权'}]},record:{table:'inventory_balance',key:'DEMO-OWN',title:'已知自有',values:{owner_partner_id:null}},nullLabels:{owner_partner_id:'本例自有（明确NULL）'}}));assert.ok(ownerHTML.includes('本例自有（明确NULL）'));
 });

 const evidenceValueUI=await server.ssrLoadModule('/src/EvidenceView.jsx');
 check('字段依据中文读取状态仅作呈现，不改原对象和原始字段身份',()=>{
  const original={table:'inventory_balance',readState:'synthetic_value',prototypeOnly:true,note:'合成不代真实查询'},before=JSON.stringify(original);const html=renderToStaticMarkup(React.createElement(evidenceValueUI.EvidenceView,{data:original}));assert.ok(html.includes('实际数据表'));assert.ok(html.includes('本例读取状态'));assert.ok(html.includes('已读合成示例'));assert.ok(html.includes('inventory_balance'));assert.equal(JSON.stringify(original),before);
 });
 check('583当前字段精确517指针逐项解析回同身份，历史定位不盖现行',()=>{
  const reference=data.source.product.readBinding,file=fs.readFileSync('../../../'+reference.path),current=JSON.parse(file);assert.equal(createHash('sha256').update(file).digest('hex'),reference.sha256);for(const page of data.pages)for(const field of page.fields){const ref=field.currentPosition;assert.equal(ref.path,reference.path);assert.equal(ref.sha256,reference.sha256);assert.ok(/^\/fields\/\d+$/.test(ref.pointer));const actual=current.fields[Number(ref.pointer.split('/').pop())];assert.equal(actual.fieldId,field.fieldId);assert.equal(actual.pageId,page.pageId);assert.equal(actual.table,field.table);assert.equal(actual.column,field.column);assert.equal(actual.bindingKind,field.bindingKind);}assert.equal(data.pages.flatMap(p=>p.fields).length,583);
 });
 const contentUI=await server.ssrLoadModule('/src/ContentWorkspace.jsx');
 check('内容读取不可跨路径拼接字段，global deny与后台身份保持',()=>{
  const p={iam:true,object:true,publication:true,member:true,source:true,purpose:true,fields:true};
  assert.equal(contentUI.completeContentPathDemo([{...p,fields:false},{...p,object:false}]),false);assert.equal(contentUI.completeContentPathDemo([p]),true);assert.equal(contentUI.completeContentPathDemo([p],true),false);
  const page=data.pages.find(p=>p.pageId==='DOC-03');const scheduled=data.actions.find(a=>a.code==='formula.applyScheduledRetirement');assert.equal(page.actualActions.find(x=>x.unit===scheduled.unit).exposedAsButton,false);assert.equal(scheduled.caller,'background_step');
 });
 const qualityUI=await server.ssrLoadModule('/src/QualityWorkspace.jsx');
 check('质量已知失败不因缺源消失，纯记录不自动accepted',()=>{
  assert.equal(qualityUI.qualityDecision({complete:false,knownFail:true,criterion:true,allSatisfied:false}),'incomplete');
  assert.equal(qualityUI.qualityDecision({complete:true,knownFail:true,criterion:true,allSatisfied:true}),'rejected');
  assert.equal(qualityUI.qualityDecision({complete:true,knownFail:false,criterion:false,allSatisfied:true}),'recorded');
  assert.equal(qualityUI.qualityDecision({complete:true,knownFail:false,criterion:true,allSatisfied:true}),'accepted');
 });
 check('515原措施身份/完成时刻差异独立保真，未冒共享Schema已物化',()=>{
  const f=forms.actions.find(x=>x.code==='qualityCase.submitMeasure'),delta=f.semanticDelta;
  assert.equal(delta.id,'D515-P2-01');assert.equal(delta.notMaterializedToSharedSchemas,true);assert.equal(delta.unitKey,f.unit);assert.equal(delta.inputDelta.newCompletionTime.required,true);
  assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+delta.source.path)).digest('hex'),delta.source.sha256);
  const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action:data.actions.find(a=>a.unit===f.unit),form:f,onClose:noop}));assert.ok(html.includes('原共享Schema尚未物化本差异'));assert.ok(html.includes('原措施预期版本')||html.includes('本次措施身份'));
 });
 check('现行范围无漏收且字段/FK来自完整161',()=>{assert.equal(data.pages.length,56);assert.equal(data.actions.length,613);assert.equal(data.entries.length,618);assert.equal(model.tables.length,911);assert.equal(model.tables.reduce((s,t)=>s+t.columns.length,0),13852);assert.equal(model.tables.reduce((s,t)=>s+t.foreign_keys.length,0),7835);assert.equal(new Set(data.pages.flatMap(p=>p.actualActions.map(a=>a.unit))).size,613)});
 check('全部583字段保稳定身份并有明确当前绑定',()=>{assert.equal(data.pages.flatMap(p=>p.fields).length,583);assert.equal(new Set(data.pages.flatMap(p=>p.fields.map(f=>f.fieldId))).size,583);for(const p of data.pages)for(const f of p.fields){assert.ok(f.label&&f.fieldId&&((f.table&&f.column)||f.bindingKind==='authorized_producer'),JSON.stringify(f))}});
 check('全部外键真实目标及完整目标列存在',()=>{const by=new Map(model.tables.map(t=>[t.name,t]));for(const t of model.tables)for(const f of t.foreign_keys){assert.ok(by.has(f.target),f.target);assert.equal(f.columns.length,f.target_columns.length);assert.ok(f.columns.every(c=>t.columns.some(x=>x.name===c)));assert.ok(f.target_columns.every(c=>by.get(f.target).columns.some(x=>x.name===c)))}});
 for(const client of ['desktop','web','mobile','touch','management','edge'])check(`56工作区在${client}入口均可离线渲染`,()=>{for(const page of data.pages){const html=renderToStaticMarkup(React.createElement(ui.Workspace,{...ctx,client,page}));assert.ok(html.length>400,page.pageId)}});
 check('22输出族详细页可渲染且关联页真实存在',()=>{for(const r of data.reports){renderToStaticMarkup(React.createElement(ui.Reports,{...ctx,selected:r.reportId}));assert.ok(r.relatedPages.every(id=>data.pages.some(p=>p.pageId===id)))}});
 check('39知识库详细页可渲染且引用工作区真实',()=>{for(const l of data.libraries){renderToStaticMarkup(React.createElement(ui.Knowledge,{...ctx,selected:l.libraryId}));assert.ok(l.referencingPages.every(id=>data.pages.some(p=>p.pageId===id)))}});
 check('29规则详细页可渲染且不产生发布效力',()=>{for(const r of data.rules){const html=renderToStaticMarkup(React.createElement(ui.Rules,{...ctx,selected:r.parameterFamily}));assert.ok(html.includes('仅编辑评审意见，不发布规则'))}});
 check('911张表字段详细页可渲染',()=>{for(const t of model.tables){const html=renderToStaticMarkup(React.createElement(ui.Database,{...ctx,tableId:t.name}));assert.ok(html.includes(t.name))}});
 check('613准确动作原型可渲染并保来源引用',()=>{for(const action of data.actions){const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action,form:forms.actions.find(f=>f.unit===action.unit),onClose:noop}));assert.ok(html.includes(action.code));assert.ok(action.source.path)}});
 check('全部613公共业务输入保准确选择和非空结构或条件分支',()=>{assert.equal(forms.actions.length,613);for(const f of forms.actions){assert.ok(!f.error,f.code);assert.ok(f.fields.length||f.branches.length,f.code);assert.ok(f.rootSource.path&&f.rootSource.sha256,f.code);assert.ok(!f.selection.includes('execution'),f.code)}});
 check('911表约束与生命周期全部可展开渲染',()=>{for(const table of model.tables){renderToStaticMarkup(React.createElement(dbUI.ConstraintDetails,{table}));renderToStaticMarkup(React.createElement(dbUI.LifecycleDetails,{table}))}});
 check('全部阅读图及各域首条深入路径离线渲染',()=>{for(const selected of ['main','sales','engineering','planning','production','quality','mold','procurement','subcontract','warehouse','finance','people','equipment','energy','platform','improvement','correction'])renderToStaticMarkup(React.createElement(ui.Flows,{...ctx,selected}))});
 check('22输出逐粒度有中文列名、未知保留及非适用分流',()=>{for(const r of data.reports)for(const v of r.grainVariants){const normal=reportUI.reportDemo(r,v,'complete'),incomplete=reportUI.reportDemo(r,v,'incomplete');assert.equal(normal.cells.length,r.mainColumns.length);assert.ok(normal.cells.every(c=>reportUI.reportLabels[c.key]),r.reportId);for(const c of incomplete.cells)if(normal.cells.find(x=>x.key===c.key).value.startsWith('不适用'))assert.ok(c.value.startsWith('不适用'))}});
 check('公开业务投影不展开服务当前来源/权限proof为输入',()=>{for(const f of forms.actions)for(const row of f.fields)assert.ok(!['currentSource','authorityVector','domainManifest','iamVector','domainGuard','preparedSourceEvidence'].includes(row.path.split('.')[0]),f.code+' '+row.path)});
 check('all selected source drawers render',()=>{for(const action of data.actions)renderToStaticMarkup(React.createElement(evidenceUI.SourceDrawer,{product:data,data:{title:action.code,reference:action.source,content:action.detail},onClose:noop}))});
 check('25岗位视图按现行映射展开且不遗漏关联工作区',()=>{assert.equal(Object.keys(data.roles).length,25);for(const [selected,role] of Object.entries(data.roles)){const pages=data.pages.filter(p=>p.roleViews.includes(role.viewId)).map(p=>p.pageId).sort(),lib=data.libraries.find(l=>l.libraryId===role.libraryId);assert.ok(pages.length,selected);assert.deepEqual(pages,[...lib.referencingPages].sort());const html=renderToStaticMarkup(React.createElement(roleUI.RoleWorkspace,{...ctx,selected,onRoleChange:noop,openTask:noop}));assert.ok(html.includes('未连接真实任务队列'))}});
 check('评审链接保持端面/岗位且不将参数当权限',()=>{assert.deepEqual(router.getRoute('#database/a%2Fb?client=mobile'),['database','a/b']);assert.equal(router.readViewParameters('#role/ROLE-06?client=mobile').role,'ROLE-06');assert.equal(router.readViewParameters('#overview?role=ROLE-99').role,'all');assert.equal(router.hrefFor('reports','RPT-001',{},'#workspace/MGT-01?client=management&role=ROLE-25'),'#reports/RPT-001?client=management&role=ROLE-25')});
 check('管理视图缺项保待核且指标只来自当前工作区输出',()=>{const page=data.pages.find(p=>p.pageId==='MGT-01');const html=renderToStaticMarkup(React.createElement(managementUI.ManagementWorkspace,{...ctx,page,initialView:{complete:false}}));assert.ok(html.includes('待补证'));assert.ok(!html.includes('演示员工'));for(const id of [...html.matchAll(/RPT-[0-9]{3}/g)].map(x=>x[0]))assert.ok(page.reports.includes(id),id)});
 const nativeDetailRegistry=await server.ssrLoadModule('/src/native-object-details.js');
 const employmentObjectUI=await server.ssrLoadModule('/src/employment-object-review.js'),employmentDetailsUI=await server.ssrLoadModule('/src/EmploymentObjectDetails.jsx');
 check('任职相邻与重叠、班组空档和资格日不互相冒充',()=>{const a=employmentObjectUI.employmentObjectReview('DEMO-HR-01-002'),b=employmentObjectUI.employmentObjectReview('DEMO-HR-01-002',{assignment:'overlap',member:'restored',qualification:'open'}),c=employmentObjectUI.employmentObjectReview('DEMO-HR-01-002',{assignment:'concurrent',qualification:'instant'});assert.equal(a.comparison.overlapMinutes,0);assert.equal(b.comparison.overlapMinutes,60);assert.equal(c.comparison.conclusion,'policy_required');assert.equal(a.memberExample.inRange,false);assert.equal(b.memberExample.inRange,true);assert.equal(b.qualificationExample.validTo,null);assert.equal(c.qualificationExample.invalidInstantInput,true);assert.equal(c.qualificationExample.validFrom,c.qualificationExample.validTo);for(const d of [a,b,c]){assert.equal(d.segmentCollection,'not_read');assert.equal(d.renewalCollection,'not_read');assert.equal(d.originalAssignmentMutated,false);assert.equal(d.historicalLaborRewritten,false);for(const record of [d.employee,d.assignmentRecord,d.scope,d.control,d.contract]){const table=model.tables.find(t=>t.name===record.table);assert.ok(table);assert.equal(Object.keys(record.values).length,0);assert.ok(!Object.hasOwn(record.values,'version'));assert.ok(record.key.startsWith(d.objectKey));}}});
 check('任职四详情分层可读且未读主读字段与独立资格子任务分开',()=>{assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('employment-grains-v1'),employmentDetailsUI.EmploymentObjectDetails);assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('toString'),null);const page=data.pages.find(p=>p.pageId==='HR-01'),detail=employmentObjectUI.employmentObjectReview('DEMO-HR-01-002',{assignment:'overlap',qualification:'open'});for(const initialSection of ['identity','segments','membership','contracts']){const html=renderToStaticMarkup(React.createElement(employmentDetailsUI.EmploymentObjectDetails,{...ctx,page,detail,initialSection}));assert.ok(html.includes('员工身份、任职与资格分开核对'));if(initialSection==='segments')assert.ok(html.includes('重叠60分钟')&&html.includes('不能以空集合'));if(initialSection==='membership')assert.ok(html.includes('真实无期示例（NULL）')&&html.includes('主页面28字段'));}const q=model.tables.find(t=>t.name==='operator_qualification'),snapshot=model.tables.find(t=>t.name==='resource_operator_qualification_snapshot');assert.equal(q.columns.find(c=>c.name==='valid_to').nullable,true);assert.equal(snapshot.columns.find(c=>c.name==='valid_to').nullable,true);});
 check('工作区五页签可准确深链且不把参数当端面授权',()=>{for(const panel of Object.keys(router.workspacePanelLabels)){const hash=router.hrefFor('workspace','HR-01',{panel},'#flows/people?client=web&role=ROLE-20');assert.equal(router.readWorkspacePanel(hash),panel);assert.equal(router.readViewParameters(hash).client,'web');assert.equal(router.readViewParameters(hash).role,'ROLE-20');}assert.equal(router.readWorkspacePanel('#workspace/HR-01?panel=toString'),'tasks');assert.equal(router.readWorkspacePanel('#database/employee?panel=details'),'tasks');assert.ok(!router.hrefFor('workspace','SAL-01',{},'#workspace/HR-01?panel=details').includes('panel='));assert.ok(!router.hrefFor('database','employee',{panel:'details'}).includes('panel='));});
 const domainUI=await server.ssrLoadModule('/src/DomainPaths.jsx');
 check('56深入路径逐场景可渲染且详情深链限桌面Web阅读',()=>{let total=0;for(const [selected,scenes] of Object.entries(domainUI.domainPaths))for(let initialSceneIndex=0;initialSceneIndex<scenes.length;initialSceneIndex++){total++;const desktop=renderToStaticMarkup(React.createElement(domainUI.DomainPaths,{...ctx,selected,initialSceneIndex,client:'desktop'}));assert.ok(desktop.includes('查看对象详情'));assert.ok(desktop.includes('本节点依据'));const mobile=renderToStaticMarkup(React.createElement(domainUI.DomainPaths,{...ctx,selected,initialSceneIndex,client:'mobile'}));assert.ok(!mobile.includes('查看对象详情'));assert.ok(mobile.includes('本节点依据'));}assert.equal(total,56);});
 const scenarioDisplayUI=await server.ssrLoadModule('/src/ReviewScenario.jsx');
 const fieldQualityUI=await server.ssrLoadModule('/src/FieldQualityReview.jsx');
 check('现场质量试填0和false保真，缺测NA不夹旧隐藏值',()=>{
  const value=s=>s.groups[0].rows.find(r=>r[0]==='本次原值')[1];
  const numeric=fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002',{raw:'0'});
  const zeroText=fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002',{raw:'0.00000000000000001'});
  const bool=fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002',{type:'boolean',boolean:'false'});
  const literal=fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002',{type:'text',raw:'missing'}).groups[0].rows.find(r=>r[0]==='本次原值');assert.equal(scenarioDisplayUI.displayReviewRowValue(literal[1],literal[3]),'missing');assert.notEqual(scenarioDisplayUI.displayReviewValue('missing'),'missing');
  assert.equal(value(numeric),'0');assert.equal(value(zeroText),'0.00000000000000001');assert.equal(value(bool),false);
  assert.equal(value(fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002')),null);
  for(const kind of ['missing','not_applicable']){
   const sample=fieldQualityUI.fieldQualityScenario('DEMO-QLT-02-002',{kind,raw:'HIDDEN-OLD-VAL',boolean:'false',reason:'DEMO-REASON'});
   assert.equal(value(sample),null);const row=sample.groups[0].rows.find(r=>r[0]==='本次原值');assert.equal(scenarioDisplayUI.displayReviewRowValue(row[1],row[3]),kind==='missing'?'无测量值（缺测）':'无测量值（不适用）');assert.ok(!JSON.stringify(sample).includes('HIDDEN-OLD-VAL'));
   assert.ok(JSON.stringify(sample).includes('DEMO-REASON'));
  }
  for(const sample of [numeric,bool]){assert.equal(sample.advisoryOnly,true);assert.equal(sample.objectKey,'DEMO-QLT-02-002');}
 });
 check('移动触摸质量准备限原准确submitResult展示候选，来源仍分人工与接收',()=>{
  const page=data.pages.find(p=>p.pageId==='QLT-02'),actions=data.actions.filter(a=>page.actualActions.some(x=>x.unit===a.unit));
  for(const client of ['mobile','touch']){
   const allowed=terminalUI.terminalTaskActions(page.pageId,actions,client);
   assert.equal(allowed.filter(a=>a.code==='inspection.submitResult').length,1);
   const html=renderToStaticMarkup(React.createElement(fieldQualityUI.FieldQualityReview,{objectKey:'DEMO-QLT-02-002',actions:allowed,openAction:noop}));
   assert.ok(html.includes('人工原值录入')&&html.includes('已有原输入接收'));
   assert.ok(html.includes('尚未填写')&&html.includes('不直接放行'));
  }
 });
 check('员工84条入向外键分页逐条保原列组合不丢行或去重',()=>{
  const links=model.tables.flatMap(t=>t.foreign_keys.filter(f=>f.target==='employee').map(f=>({...f,owner:t.name})));
  assert.equal(links.length,84);
  const first=dbUI.foreignKeyWindow(links,model),all=[];
  assert.equal(first.pages,14);assert.equal(first.pageSize,6);
  for(let p=0;p<first.pages;p++){const view=dbUI.foreignKeyWindow(links,model,'',p);assert.ok(view.rows.length<=6);all.push(...view.rows);}
  assert.deepEqual(all,links);assert.equal(dbUI.foreignKeyWindow(links,model,'',999).page,13);
  assert.equal(dbUI.foreignKeyWindow(links,model,'',-1).page,0);
 });
 check('外键筛选按真实表名中文和列搜索，空窗口不误称原表无关系',()=>{
  const table=model.tables.find(t=>t.name==='employee');
  const links=model.tables.flatMap(t=>t.foreign_keys.filter(f=>f.target===table.name).map(f=>({...f,owner:t.name})));
  const found=dbUI.foreignKeyWindow(links,model,'OPERATOR_QUALIFICATION employee_id');
  assert.ok(found.rows.length);assert.ok(found.matched.every(f=>(f.owner+' '+f.target+' '+f.columns.join(' ')).toLowerCase().includes('operator_qualification')));
  const empty=dbUI.foreignKeyWindow(links,model,'NO_SUCH_FK_7CE');assert.equal(empty.matched.length,0);assert.equal(empty.pages,1);
  const html=renderToStaticMarkup(React.createElement(dbUI.ForeignKeyGraph,{table,links:empty.rows,direction:'in',model}));
  assert.ok(html.includes('当前图示范围没有外键'));assert.ok(!html.includes('本方向没有声明'));
 });
 const engineeringObjectUI=await server.ssrLoadModule('/src/engineering-bundle-review.js');
 const engineeringDetailsUI=await server.ssrLoadModule('/src/EngineeringBundleObjectDetails.jsx');
 check('工程父B20按自身10基准得C2，两损耗与基准不冒正式发布',()=>{
  for(const loss of ['extra_on_net','loss_fraction_of_input'])for(const basis of ['per_basis','per_execution']){
   const d=engineeringObjectUI.engineeringBundleObjectReview('DEMO-ENG-02-002',{loss,basis,check:'passed',budget:'exhausted'});
   assert.equal(d.bomExample.root*d.bomExample.childPerRoot,d.bomExample.child);
   assert.equal(d.bomExample.child/d.bomExample.childBasis*d.bomExample.leafPerBasis,d.bomExample.leaf);
   assert.equal(d.bomExample.leaf,2);assert.equal(d.lossExample.input,loss==='extra_on_net'?'99':'100');
   assert.equal(d.formulaLine.values.formula_output_basis,basis);assert.equal(d.formalPublishEligible,null);
   assert.equal(d.memberCollection,'not_read');assert.equal(d.conversionCollection,'not_read');assert.deepEqual(d.newPublishedRevisions,[]);
   for(const r of [d.control,d.childBom,d.formulaLine,d.routeStep]){
    const t=model.tables.find(t=>t.name===r.table);assert.ok(t);
    for(const c of Object.keys(r.values))assert.ok(t.columns.some(x=>x.name===c),r.table+'.'+c);
   }
   assert.equal(Object.keys(d.control.values).length,0);assert.ok(!Object.hasOwn(d.routeStep.values,'standard_minutes'));
  }
 });
 check('工程四详情确实注册，五检查和质量集合边界完整分层可渲染',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('engineering-bundle-grains-v1'),engineeringDetailsUI.EngineeringBundleObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ENG-02'),detail=engineeringObjectUI.engineeringBundleObjectReview('DEMO-ENG-02-002');
  for(const initialSection of ['bundle','bom','route','validation']){
   const html=renderToStaticMarkup(React.createElement(engineeringDetailsUI.EngineeringBundleObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('工程整包成员与BOM原基准'));
   if(initialSection==='bom')assert.ok(html.includes('20件')&&html.includes('2件')&&html.includes('不能再用根A'));
   if(initialSection==='validation')assert.ok(html.includes('质量可能多组集合')&&html.includes('不是实际原报告'));
  }
 });
 const scheduleObjectUI=await server.ssrLoadModule('/src/schedule-object-review.js');
 const scheduleDetailsUI=await server.ssrLoadModule('/src/ScheduleObjectDetails.jsx');
 check('排程无解耗尽映射真实blocked，未仿真不造none行或新预约',()=>{
  for(const [simulation,expected] of [['none',null],['feasible','feasible'],['infeasible','blocked'],['timeout','blocked'],['incomplete','incomplete']]){
   const d=scheduleObjectUI.scheduleObjectReview('DEMO-PLN-02-002',{simulation,snapshot:'complete',candidate:'B',frozenCandidate:'A',hard:'none'});
   assert.equal(d.simulationRecord?.values.state||null,expected);
   assert.equal(d.exampleCandidateSame,false);assert.equal(d.formalReleaseEligible,null);
   assert.equal(d.inputSourceCollection,'not_read');assert.equal(d.candidateRows,'not_read');assert.equal(d.releaseCollection,'not_read');
   assert.deepEqual(d.newBookings,[]);assert.deepEqual(d.newReservations,[]);assert.equal(d.inventoryMutation,false);
   for(const key of ['captured_at','expires_at','input_digest'])assert.ok(!Object.hasOwn(d.inputSnapshot.values,key));
   if(d.simulationRecord){const t=model.tables.find(t=>t.name===d.simulationRecord.table);for(const c of Object.keys(d.simulationRecord.values))assert.ok(t.columns.some(col=>col.name===c));assert.ok(!Object.hasOwn(d.simulationRecord.values,'termination_code'));}
  }
 });
 check('排程四详情实际注册且候选变更不借旧仿真或原批准',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('schedule-grains-v1'),scheduleDetailsUI.ScheduleObjectDetails);
  const page=data.pages.find(p=>p.pageId==='PLN-02'),detail=scheduleObjectUI.scheduleObjectReview('DEMO-PLN-02-002',{simulation:'timeout',candidate:'B',frozenCandidate:'A'});
  for(const initialSection of ['snapshot','simulation','resources','release']){
   const html=renderToStaticMarkup(React.createElement(scheduleDetailsUI.ScheduleObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('排程冻结、求解与正式承诺'));
   if(initialSection==='simulation')assert.ok(html.includes('受阻（blocked）')&&html.includes('候选标签已改'));
   if(initialSection==='release')assert.ok(html.includes('预留不扣实物库存')&&html.includes('不显示成没有历史派工'));
  }
 });
 const edgeQueueUI=await server.ssrLoadModule('/src/edge-queue-review.js');
 check('采集材料部分收件后断网不回退，打印unknown不并入采集待同步',()=>{
  const original=edgeQueueUI.initialEdgeMaterials(),before=JSON.stringify(original);
  assert.deepEqual(edgeQueueUI.edgeMaterialCounts(original),{pending:2,received:0,total:2});
  const partial=edgeQueueUI.receiveEdgeMaterials(original,{partial:true});
  assert.equal(JSON.stringify(original),before);
  assert.deepEqual(edgeQueueUI.edgeMaterialCounts(partial),{pending:1,received:1,total:2});
  const disconnected=edgeQueueUI.receiveEdgeMaterials(partial,{online:false});assert.equal(disconnected,partial);
  assert.deepEqual(edgeQueueUI.edgeMaterialCounts(disconnected),{pending:1,received:1,total:2});
  const complete=edgeQueueUI.receiveEdgeMaterials(disconnected,{online:true});
  assert.deepEqual(edgeQueueUI.edgeMaterialCounts(complete),{pending:0,received:2,total:2});
  assert.deepEqual(complete.map(x=>x.key),original.map(x=>x.key));
  assert.ok(complete.every(x=>x.businessState==='not_evaluated'));
  assert.deepEqual(edgeQueueUI.receiveEdgeMaterials(complete),complete);
  assert.ok(complete.every(x=>x.key!=='DEMO-PRINT-002'));
 });
 const reviewProgressUI=await server.ssrLoadModule('/src/ReviewProgress.jsx');
 check('建设快照分列原生摘要完整验证，不把有限检查换算完成率',()=>{
  const snapshot=JSON.parse(fs.readFileSync('public/data/review-progress.json','utf8'));
  assert.equal(snapshot.workspaces.length,56);
  assert.equal(snapshot.workspaceCounts.partialNative,snapshot.workspaces.filter(r=>r.presentation==='native_partial').length);
  assert.equal(snapshot.workspaceCounts.scenarioSummary,snapshot.workspaces.filter(r=>r.presentation==='selected_scenario_summary').length);
  assert.equal(snapshot.workspaceCounts.fullValidated,snapshot.workspaces.filter(r=>r.fullObjectValidated).length);
  assert.equal(snapshot.workspaceCounts.partialNative+snapshot.workspaceCounts.scenarioSummary+snapshot.workspaceCounts.unclassified,56);
  assert.equal(snapshot.productRuntimeImplemented,false);
  assert.ok(snapshot.workspaces.every(r=>r.recordPointer.startsWith('/workspaces/')));
  const html=renderToStaticMarkup(React.createElement(reviewProgressUI.ReviewProgress,{...ctx,initialReview:snapshot}));
  assert.ok(html.includes('各自口径，不折算完成率')&&html.includes('部分原生详情')&&html.includes('完整对象验证记录'));
  assert.ok(html.includes('阅读与制作记录')&&html.includes('有限检查不能替代业务评审'));
 });
 const subcontractObjectUI=await server.ssrLoadModule('/src/subcontract-object-review.js');
 const subcontractDetailsUI=await server.ssrLoadModule('/src/SubcontractObjectDetails.jsx');
 check('委外主料200与辅料100独立，不从零余量制造质量或付款',()=>{
  for(const returned of ['partial','closed'])for(const physicalEffect of ['return_unprocessed','process_now','bind_processed']){
   const d=subcontractObjectUI.subcontractObjectReview('DEMO-BUY-03-002',{returned,physicalEffect,auxState:'unknown'}),r=d.responsibilityExample;
   assert.equal(r.dispatched-r.returned-r.approvedLoss,r.remaining);assert.equal(r.remaining,returned==='closed'?0:50);
   assert.equal(d.responsibilityActual,null);assert.equal(d.receiptCollection,'not_read');assert.equal(d.sourceAllocationCollection,'not_read');
   assert.equal(d.auxExample.physicalRemaining,60);assert.equal(d.auxExample.blocked,true);
   assert.equal(d.auxSupply.values.included_in_price,false);assert.equal(d.auxSupply.values.ownership_party_id,null);
   for(const record of [d.order,d.dispatch,d.auxSupply]){const t=model.tables.find(t=>t.name===record.table);assert.ok(t);for(const col of Object.keys(record.values))assert.ok(t.columns.some(c=>c.name===col));}
   assert.deepEqual(d.newInventoryTransactions,[]);assert.deepEqual(d.newReceipts,[]);assert.deepEqual(d.newPayments,[]);
  }
  assert.equal(subcontractObjectUI.subcontractObjectReview('DEMO-BUY-03-002',{pricing:''}).pricingExample.candidate,null);
 });
 check('委外四详情实际注册，直交绑定与回收物理效果和计价独立',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('subcontract-grains-v1'),subcontractDetailsUI.SubcontractObjectDetails);
  const page=data.pages.find(p=>p.pageId==='BUY-03'),detail=subcontractObjectUI.subcontractObjectReview('DEMO-BUY-03-002',{returned:'closed',pricing:'1200'});
  assert.equal(detail.pricingExample.delta,200);
  for(const initialSection of ['responsibility','handover','auxiliary','pricing']){
   const html=renderToStaticMarkup(React.createElement(subcontractDetailsUI.SubcontractObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('委外在外责任、回收与独立费用'));
   if(initialSection==='responsibility')assert.ok(html.includes('不等质量可用')&&html.includes('真实来源分配'));
   if(initialSection==='handover')assert.ok(html.includes('不新建采购实收')&&html.includes('未加工原料真实返还'));
   if(initialSection==='auxiliary')assert.ok(html.includes('不含在加工价（false）')&&html.includes('与主料200kg责任不混加'));
  }
 });
 const conversionObjectUI=await server.ssrLoadModule('/src/conversion-object-review.js');
 const conversionDetailsUI=await server.ssrLoadModule('/src/ConversionObjectDetails.jsx');
 check('独立转换R30不代P20，全部加工后R10仍P0不能释放',()=>{
  const partial=conversionObjectUI.conversionObjectReview('DEMO-BUY-04-002',{releaseQty:'30'});
  assert.equal(partial.responsibility,30);assert.equal(partial.unprocessed,20);assert.equal(partial.exampleReleaseAllowed,false);
  assert.equal(conversionObjectUI.conversionObjectReview('DEMO-BUY-04-002',{releaseQty:'20'}).exampleReleaseAllowed,true);
  const all=conversionObjectUI.conversionObjectReview('DEMO-BUY-04-002',{processing:'all',releaseQty:'10'});
  assert.equal(all.responsibility,10);assert.equal(all.unprocessed,0);assert.equal(all.exampleReleaseAllowed,false);
  assert.equal(conversionObjectUI.conversionObjectReview('DEMO-BUY-04-002',{releaseQty:''}).releaseCandidate,null);
  assert.deepEqual(conversionObjectUI.conversionBudgets({allocated:10,released:12,attribution:1,loss:0,processed:4}),{responsibility:-3,unprocessed:-6});
  for(const d of [partial,all]){assert.equal(d.actualResponsibility,null);assert.equal(d.actualUnprocessed,null);assert.equal(d.batchCollection,'not_read');assert.equal(d.inputCollection,'not_read');assert.deepEqual(d.newStocks,[]);assert.deepEqual(d.newOutputs,[]);assert.deepEqual(d.newLosses,[]);assert.deepEqual(d.newResolutions,[]);}
 });
 check('转换四详情实际注册，输出绑定/双量纲/原反向不伪实收',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('conversion-grains-v1'),conversionDetailsUI.ConversionObjectDetails);
  const page=data.pages.find(p=>p.pageId==='BUY-04'),detail=conversionObjectUI.conversionObjectReview('DEMO-BUY-04-002',{processing:'all',unknown:true});
  for(const initialSection of ['budgets','output','measurement','closure']){
   const html=renderToStaticMarkup(React.createElement(conversionDetailsUI.ConversionObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('转换责任余量与真实未加工量'));
   if(initialSection==='budgets')assert.ok(html.includes('P仍0')&&html.includes('已加工待重新归属'));
   if(initialSection==='output')assert.ok(html.includes('不再实收')&&html.includes('不强写hold'));
   if(initialSection==='measurement')assert.ok(html.includes('118/120')&&html.includes('不裁0'));
   if(initialSection==='closure')assert.ok(html.includes('不造record_loss枚举')&&html.includes('unknown'));
  }
 });
 const moldObjectUI=await server.ssrLoadModule('/src/mold-custody-review.js');
 const moldDetailsUI=await server.ssrLoadModule('/src/MoldCustodyObjectDetails.jsx');
 check('模具任务阶段不补当前保管位置，旧缺头不造现代state',()=>{
  for(const transfer of ['prepared','dispatched','received','legacy_unknown']){
   const d=moldObjectUI.moldCustodyObjectReview('DEMO-MOLD-02-002',{transfer});
   assert.equal(d.eventCollection,'not_read');assert.equal(d.productionEligibility,null);assert.equal(d.actualDirection,null);
   assert.deepEqual(d.newTransfers,[]);assert.deepEqual(d.newEvents,[]);assert.equal(d.replayedPhysicalMovement,false);
   if(transfer==='legacy_unknown'){assert.equal(d.task,null);assert.equal(d.control,null);assert.equal(d.eventExamples.length,0);}
   else{assert.equal(d.task.values.transfer_state,transfer);assert.equal(Object.keys(d.control.values).length,0);assert.equal(d.eventExamples.length,transfer==='prepared'?0:transfer==='received'?2:1);if(transfer==='received')assert.ok(!Object.hasOwn(d.task.values,'receive_event_id'));else assert.equal(d.task.values.receive_event_id,null);}
   for(const r of [d.task,d.control,...d.eventExamples].filter(Boolean)){const t=model.tables.find(t=>t.name===r.table);assert.ok(t);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));assert.ok(!Object.hasOwn(r.values,'occurred_at'));}
  }
 });
 check('模具四详情真实注册，接收未读/旧头与资格分责可呈现',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('mold-custody-grains-v1'),moldDetailsUI.MoldCustodyObjectDetails);
  const page=data.pages.find(p=>p.pageId==='MOLD-02');
  for(const transfer of ['dispatched','received','legacy_unknown'])for(const initialSection of ['transfer','events','current','correction']){
   const detail=moldObjectUI.moldCustodyObjectReview('DEMO-MOLD-02-002',{transfer});
   const html=renderToStaticMarkup(React.createElement(moldDetailsUI.MoldCustodyObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('模具交接两段事实与当前保管头'));
   if(initialSection==='transfer'&&transfer==='dispatched')assert.ok(html.includes('该任务尚无接收事件引用（NULL）'));
   if(initialSection==='events')assert.ok(html.includes('不填入occurred_at'));
   if(initialSection==='current')assert.ok(html.includes('不由received直接设ready'));
  }
 });
 const moldMaintenanceUI=await server.ssrLoadModule('/src/mold-maintenance-review.js');
 const moldMaintenanceDetailsUI=await server.ssrLoadModule('/src/MoldMaintenanceObjectDetails.jsx');
 check('模具次数kg和期初分开，费用无权未知零实际四情境不混',()=>{
  const unknown=moldMaintenanceUI.moldMaintenanceObjectReview('DEMO-MOLD-03-002');
  assert.equal(unknown.lifeExample.totalCycles,null);assert.equal(unknown.lifeExample.totalKg,null);
  assert.ok(!Object.hasOwn(unknown.expenseView,'amount'));assert.ok(!Object.hasOwn(unknown.expenseView,'currency'));
  assert.ok(!JSON.stringify(unknown).includes('360.0000'));
  const known=moldMaintenanceUI.moldMaintenanceObjectReview('DEMO-MOLD-03-002',{life:'known'});
  assert.equal(known.lifeExample.openingCycles+12,known.lifeExample.totalCycles);assert.equal(known.lifeExample.openingKg+400,known.lifeExample.totalKg);
  assert.equal(moldMaintenanceUI.moldMaintenanceObjectReview('X',{expense:'unknown'}).expenseView.amount,null);
  assert.equal(moldMaintenanceUI.moldMaintenanceObjectReview('X',{expense:'no_charge'}).expenseView.amount,'0.0000');
  assert.equal(moldMaintenanceUI.moldMaintenanceObjectReview('X',{expense:'actual'}).expenseView.amount,'360.0000');
  assert.equal(moldMaintenanceUI.moldMaintenanceObjectReview('X',{expense:'UNRECOGNIZED'}).expenseView.kind,'withheld');
  assert.equal(known.reassessmentActual,'not_read');assert.equal(known.technicalReady,null);assert.deepEqual(known.newExpenseAllocations,[]);
  for(const r of [known.use,known.request,known.maintenance]){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));}
 });
 check('模具维护四详情实际注册，金额不因模具可读而下发或视完工即ready',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('mold-maintenance-grains-v1'),moldMaintenanceDetailsUI.MoldMaintenanceObjectDetails);
  const page=data.pages.find(p=>p.pageId==='MOLD-03'),detail=moldMaintenanceUI.moldMaintenanceObjectReview('DEMO-MOLD-03-002');
  for(const initialSection of ['life','maintenance','expense','reassessment']){
   const html=renderToStaticMarkup(React.createElement(moldMaintenanceDetailsUI.MoldMaintenanceObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('模具寿命、维修与费用独立责任'));
   if(initialSection==='life')assert.ok(html.includes('不完整')&&html.includes('不能从0开始累计'));
   if(initialSection==='maintenance')assert.ok(html.includes('不据此直接ready')&&html.includes('没有maintenance→acceptance直接列'));
   if(initialSection==='expense')assert.ok(html.includes('无权读取')&&!html.includes('360.0000'));
   if(initialSection==='reassessment')assert.ok(html.includes('不声明当前模具已经retired')&&html.includes('仅待资格，不是可生产'));
  }
 });
 const moldQualificationUI=await server.ssrLoadModule('/src/mold-qualification-review.js');
 const moldQualificationDetailsUI=await server.ssrLoadModule('/src/MoldQualificationObjectDetails.jsx');
 check('模具验收四目的三结论均不代真实资格，维修正向仍待恢复',()=>{
  for(const basis of Object.keys(moldQualificationUI.qualificationBasisLabels))for(const decision of Object.keys(moldQualificationUI.qualificationDecisionLabels)){
   const d=moldQualificationUI.moldQualificationObjectReview('DEMO-MOLD-01-002',{basis,decision});
   assert.equal(d.actualQualification,null);assert.equal(d.actualCurrentState,null);assert.equal(d.actualDefinitionRevisionId,null);
   assert.equal(d.pathPreview.grantsExecution,false);assert.equal(d.guarantee,null);assert.equal(d.guaranteeCollection,'not_read');
   assert.deepEqual(d.newAcceptances,[]);assert.deepEqual(d.newInspections,[]);assert.deepEqual(d.newDraftConversions,[]);
   if(basis==='maintenance'&&decision==='accepted')assert.equal(d.pathPreview.effect,'awaiting_maintenance_restore');
   if(basis==='technical_observation'||decision!=='accepted')assert.equal(d.pathPreview.effect,'not_granted');
  }
  assert.equal(moldQualificationUI.qualificationPathPreview('toString','accepted').effect,'unresolved');
  const d=moldQualificationUI.moldQualificationObjectReview('X',{guarantee:'known'});
  assert.notEqual(d.guarantee.values.guaranteed_tonnes,null);assert.equal(d.guarantee.values.guarantee_end,null);
  for(const r of [d.mold,d.guarantee,d.acceptance]){
   const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));
   assert.ok(!Object.hasOwn(r.values,'id'));assert.ok(!Object.hasOwn(r.values,'status'));
  }
 });
 check('模具资格四详情真实注册，定义历史与供应保证不混',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('mold-qualification-grains-v1'),moldQualificationDetailsUI.MoldQualificationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='MOLD-01'),detail=moldQualificationUI.moldQualificationObjectReview('DEMO-MOLD-01-002',{basis:'maintenance'});
  for(const initialSection of ['identity','scope','acceptance','current']){
   const html=renderToStaticMarkup(React.createElement(moldQualificationDetailsUI.MoldQualificationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('模具定义、验收目的与当前资格'));
   if(initialSection==='identity')assert.ok(html.includes('不补R03')&&html.includes('没有mold_revision表'));
   if(initialSection==='scope')assert.ok(html.includes('供应商号不能冒客户')&&html.includes('不造一条保证吨位NULL'));
   if(initialSection==='acceptance')assert.ok(html.includes('仍须独立办理维修后恢复')&&html.includes('没有生成已通过记录或ready'));
   if(initialSection==='current')assert.ok(html.includes('过期、来源不全或刷新失败保待核'));
  }
 });
 const quoteObjectUI=await server.ssrLoadModule('/src/quote-object-review.js');
 const quoteDetailsUI=await server.ssrLoadModule('/src/QuoteObjectDetails.jsx');
 check('报价pending无正式行，真零保零、总额无假单位价和双容量不裁负',()=>{
  const pending=quoteObjectUI.quoteObjectReview('Q',{zero:true});assert.equal(pending.line,null);assert.equal(pending.priceExample,null);
  const unit=quoteObjectUI.quoteObjectReview('Q',{priceKnown:true,zero:true});assert.equal(unit.line.values.unit_price,'0.00000000');assert.equal(unit.line.values.total_amount,null);
  const total=quoteObjectUI.quoteObjectReview('Q',{quoteMode:'fixed',priceKnown:true});assert.equal(total.line.values.unit_price,null);assert.equal(total.line.values.total_amount,'2500.0000');
  const q=total.quantityExample;assert.equal(q.sourceRemaining,60);assert.equal(q.targetRemaining,10);assert.ok(q.proposed>q.targetRemaining);
  assert.equal(quoteObjectUI.quoteQuantityBudget(100,60,80,50,40).valid,false);
  const over=quoteObjectUI.quoteQuantityBudget(100,120,0,50,40);assert.equal(over.sourceRemaining,-20);assert.equal(over.valid,false);
  for(const d of [pending,unit,total]){assert.equal(d.actualRemaining,null);assert.equal(d.actualScope,null);assert.deepEqual(d.newAcceptances,[]);assert.deepEqual(d.newReversals,[]);assert.equal(d.paymentEffect,false);assert.equal(d.wagePriceChanged,false);}
  for(const r of [unit.line,total.line,total.revision,total.scope,total.capacity]){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));}
 });
 check('报价四详情真实注册，原价快照/目标身份与新旧范围分开',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('quote-grains-v1'),quoteDetailsUI.QuoteObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SAL-02'),detail=quoteObjectUI.quoteObjectReview('DEMO-SAL-02-002');
  for(const initialSection of ['price','capacity','snapshot','lifecycle']){
   const html=renderToStaticMarkup(React.createElement(quoteDetailsUI.QuoteObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('报价原价、双重容量与不可变采纳'));
   if(initialSection==='price')assert.ok(html.includes('pending仅在严格草稿正文保存')&&html.includes('确定零价仍为known'));
   if(initialSection==='capacity')assert.ok(html.includes('超过目标剩余，不能采用')&&html.includes('实际可用量仍未知'));
   if(initialSection==='snapshot')assert.ok(html.includes('零价款承诺仍有真实状态控制')&&html.includes('不接工资或员工报销'));
   if(initialSection==='lifecycle')assert.ok(html.includes('不逐行生成破碎报价')&&html.includes('工艺销售价同步不改工资工价'));
  }
 });
 const demandObjectUI=await server.ssrLoadModule('/src/demand-object-review.js');
 const demandDetailsUI=await server.ssrLoadModule('/src/DemandObjectDetails.jsx');
 check('需求六用途沿原枚举、全转剩0合法且无真实授权/转换伪值',()=>{
  const f=forms.actions.find(a=>a.code==='demand.createDraft').fields.find(f=>f.path==='payload.kind');
  assert.deepEqual(Object.keys(demandObjectUI.demandKinds),f.constraints.enum);
  const all=demandObjectUI.demandObjectReview('D',{conversion:'180'});assert.equal(all.example.valid,true);assert.equal(all.example.remainingAfter,0);
  for(const value of ['','0','-1','181','1e2','1.2345678'])assert.equal(demandObjectUI.salesDemandReview(value).valid,false);
  const internal=demandObjectUI.demandObjectReview('D',{demandKind:'internal_replenishment'});assert.equal(internal.partner,null);assert.equal(internal.demand.values.partner_id,null);
  for(const kind of Object.keys(demandObjectUI.demandKinds)){
   const d=demandObjectUI.demandObjectReview('D',{demandKind:kind});assert.equal(d.demand.values.kind,kind);assert.equal(d.actualAuthorization,null);assert.equal(d.actualRemaining,null);assert.equal(d.actualCurrentRevisionId,null);assert.deepEqual(d.newConversions,[]);assert.deepEqual(d.newOrders,[]);assert.deepEqual(d.newClosures,[]);assert.equal(d.automaticallyConfirmed,false);
   for(const r of [d.demand,d.revision,d.partner,d.conversion].filter(Boolean)){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));}
  }
 });
 check('需求四详情实际注册，净量不冒单腿、转单不冒承诺',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('demand-grains-v1'),demandDetailsUI.DemandObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SAL-01'),detail=demandObjectUI.demandObjectReview('DEMO-SAL-01-002',{conversion:'180'});
  for(const initialSection of ['identity','revision','remaining','target']){
   const html=renderToStaticMarkup(React.createElement(demandDetailsUI.DemandObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('需求来源、固定修订与转单净剩余'));
   if(initialSection==='identity')assert.ok(html.includes('客户来料')&&html.includes('不换成kg'));
   if(initialSection==='revision')assert.ok(html.includes('不把数量300')&&html.includes('不出生正式需求ID'));
   if(initialSection==='remaining')assert.ok(html.includes('转后剩0件')&&html.includes('不造零关闭行'));
   if(initialSection==='target')assert.ok(html.includes('首屏不冒全文件有效')&&html.includes('不自动确认工程'));
  }
 });
 const orderChangeUI=await server.ssrLoadModule('/src/order-change-review.js');
 const orderChangeDetailsUI=await server.ssrLoadModule('/src/OrderChangeObjectDetails.jsx');
 check('订单新Q是绝对量且负余不裁0，依赖变化不替原批准',()=>{
  const bad=orderChangeUI.orderChangeObjectReview('C',{changeQty:'70'});assert.equal(bad.trial.afterRemaining,-10);assert.equal(bad.trial.delta,-30);assert.equal(bad.trial.canPrepareExample,false);
  const good=orderChangeUI.orderChangeObjectReview('C',{changeQty:'90'});assert.equal(good.trial.afterRemaining,10);assert.equal(good.trial.delta,-10);assert.equal(good.trial.canPrepareExample,true);
  for(const dependency of ['changed','missing','toString'])assert.equal(orderChangeUI.orderChangeTrial('90',dependency).canPrepareExample,false);
  assert.equal(orderChangeUI.orderChangeTrial('1e2').newQuantity,null);
  for(const d of [bad,good]){assert.equal(d.actualApplyEligible,null);assert.equal(d.actualApprovedContent,null);assert.deepEqual(d.newApplications,[]);assert.deepEqual(d.newCommitments,[]);assert.deepEqual(d.newClosures,[]);assert.equal(d.restoredReservations,false);assert.equal(d.inventoryChanged,false);assert.equal(d.proposedLine.values.new_due_on,null);}
  assert.equal(good.reopenExample.originalClose-good.reopenExample.alreadyReopened,good.reopenExample.remaining);
  for(const r of [good.request,good.proposedLine,good.application]){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));assert.ok(!Object.hasOwn(r.values,'original_version'));}
 });
 check('订单变更四详情实际注册，原申请与当前影响/一次应用分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('order-change-grains-v1'),orderChangeDetailsUI.OrderChangeObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SAL-04'),detail=orderChangeUI.orderChangeObjectReview('DEMO-SAL-04-002');
  for(const initialSection of ['quantity','impact','application','lifecycle']){
   const html=renderToStaticMarkup(React.createElement(orderChangeDetailsUI.OrderChangeObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('订单变更差异、当前影响与有界恢复'));
   if(initialSection==='quantity')assert.ok(html.includes('-10 kg')&&html.includes('绝对新总量，不是增量'));
   if(initialSection==='impact')assert.ok(html.includes('不提前改订单或释放材料')&&html.includes('多个申请基于同旧版'));
   if(initialSection==='application')assert.ok(html.includes('换key也不能再建承诺')&&html.includes('不能半应用'));
   if(initialSection==='lifecycle')assert.ok(html.includes('超原腿余量，不可办理')&&html.includes('全范围真零且实际终结可无零腿'));
  }
 });
 const customerObjectUI=await server.ssrLoadModule('/src/customer-confirmation-review.js');
 const customerDetailsUI=await server.ssrLoadModule('/src/CustomerConfirmationObjectDetails.jsx');
 check('客户原话不冒核证事实，响应时间不借接收，解A不清B',()=>{
  for(const confirmation of ['incomplete','failed','satisfied','adverse'])for(const oneSignalResolved of [false,true]){
   const d=customerObjectUI.customerConfirmationObjectReview('C',{confirmation,oneSignalResolved});
   assert.equal(d.observation.values.claimed_decision,'conditional');assert.equal(d.actualCustomerRespondedAt,null);assert.ok(!Object.hasOwn(d.observation.values,'claimed_responded_at'));
   assert.equal(Object.keys(d.fact.values).length,0);assert.equal(d.actualVerification,null);assert.equal(d.actualAuthority,null);assert.equal(d.actualPurposeEligibility,null);assert.equal(d.actualFormalApplication,null);assert.deepEqual(d.newFacts,[]);assert.deepEqual(d.newResolutions,[]);assert.deepEqual(d.newApplications,[]);assert.equal(d.automaticallyGranted,false);
   if(confirmation==='adverse'){assert.equal(d.case.values.has_pending_adverse_signal,true);assert.equal(d.signalExample.filter(s=>!s.resolved).length,oneSignalResolved?1:2);}else{assert.ok(!Object.hasOwn(d.case.values,'has_pending_adverse_signal'));assert.deepEqual(d.signalExample,[]);}
   for(const r of [d.observation,d.fact,d.case]){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));}
  }
 });
 check('客户确认四详情真实注册，核证/接受/目标适用不合并',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('customer-confirmation-grains-v1'),customerDetailsUI.CustomerConfirmationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SAL-05'),detail=customerObjectUI.customerConfirmationObjectReview('DEMO-SAL-05-002',{confirmation:'adverse',oneSignalResolved:true});
  for(const initialSection of ['observation','authority','conditions','current']){
   const html=renderToStaticMarkup(React.createElement(customerDetailsUI.CustomerConfirmationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('客户原话、独立核证与受限用途'));
   if(initialSection==='observation')assert.ok(html.includes('不拿收件时间代签署时间')&&html.includes('原话声称附条件同意'));
   if(initialSection==='authority')assert.ok(html.includes('联系人不是签署授权')&&html.includes('unknown不当永久有效'));
   if(initialSection==='conditions')assert.ok(html.includes('不生成passed报告或accepted fact')&&html.includes('不提供绕过工程发布的独立按钮'));
   if(initialSection==='current')assert.ok(html.includes('B仍未处理')&&html.includes('本例仍有未处置信号（true）')&&html.includes('不把旧accepted'));
  }
 });
 const specificationUI=await server.ssrLoadModule('/src/specification-object-review.js');
 const specificationDetailsUI=await server.ssrLoadModule('/src/SpecificationObjectDetails.jsx');
 check('规格固定3与拟正式字段分开，枚举存text且不补实测/公差/定义版',()=>{
  const draft=specificationUI.specificationObjectReview('S'),fixed=specificationUI.specificationObjectReview('S',{spec:'published'});
  assert.equal(draft.formal.values.length_mm,'1000.000000');assert.equal(draft.proposed.values.length_mm,'1200.000000');assert.ok(!Object.hasOwn(draft.proposed.values,'revision_no'));
  assert.equal(fixed.proposed,null);assert.equal(fixed.displayedLength,1000);assert.equal(draft.displayedLength,1200);
  const enumeration=specificationUI.specificationObjectReview('S',{param:'enum'});assert.equal(enumeration.definitionType,'enum');assert.equal(enumeration.parameter.values.value_kind,'text');assert.equal(enumeration.parameter.values.number_value,null);assert.equal(enumeration.parameter.values.uom_id,null);assert.ok(!Object.hasOwn(enumeration.parameter.values,'text_value'));
  for(const drawing of ['valid','revoked','missing']){
   const d=specificationUI.specificationObjectReview('S',{drawing});assert.equal(d.actualDrawingUseAllowed,null);assert.equal(d.actualPieceMass,null);assert.equal(d.actualTolerance,null);assert.equal(d.actualDefinitionRevision,null);assert.equal(d.actualConversion,null);assert.deepEqual(d.newFormalRevisions,[]);assert.deepEqual(d.newDefinitions,[]);assert.deepEqual(d.newConversions,[]);assert.equal(d.oldFormalOverwritten,false);
   for(const r of [d.item,d.formal,d.draft,d.proposed,d.parameter]){const t=model.tables.find(t=>t.name===r.table);for(const col of Object.keys(r.values))assert.ok(t.columns.some(c=>c.name===col));}
  }
 });
 check('规格四详情真实注册，固定定义/真实量纲与图纸政策分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('specification-grains-v1'),specificationDetailsUI.SpecificationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ENG-01'),detail=specificationUI.specificationObjectReview('DEMO-ENG-01-002',{param:'enum',drawing:'revoked'});
  for(const initialSection of ['revisions','parameters','units','drawing']){
   const html=renderToStaticMarkup(React.createElement(specificationDetailsUI.SpecificationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('规格新旧差异、参数类型与真实量纲'));
   if(initialSection==='revisions')assert.ok(html.includes('不拿D4就造正式revision_no=4')&&html.includes('原已发布版不解锁覆盖'));
   if(initialSection==='parameters')assert.ok(html.includes('enum由原allowed_values约束并用text存储')&&html.includes('false是真值'));
   if(initialSection==='units')assert.ok(html.includes('不自动写piece_mass_kg')&&html.includes('0.001000'));
   if(initialSection==='drawing')assert.ok(html.includes('图纸撤回示例')&&html.includes('找不到政策不默认全可选'));
  }
 });
 const equivalenceObjectUI=await server.ssrLoadModule('/src/engineering-equivalence-review.js');
 const equivalenceDetailsUI=await server.ssrLoadModule('/src/EngineeringEquivalenceObjectDetails.jsx');
 check('等价范围三值有限数学不当业务准入，倒数1/3不截小数',()=>{
  const truth=equivalenceObjectUI.scopeTruthExample;
  assert.equal(truth('all_dimensions_any_within',[true,null]),null);assert.equal(truth('any_dimension_any_member',[true,null]),true);
  assert.equal(truth('all_dimensions_any_within',[false,null]),false);assert.equal(truth('any_dimension_any_member',[false,null]),null);
  assert.equal(truth('all_dimensions_any_within',[]),null);assert.equal(truth('toString',[true]),null);
  for(const purpose of ['statistics','manufacturing_substitution'])for(const scope of ['unknown','match','miss']){
   const d=equivalenceObjectUI.engineeringEquivalenceObjectReview('E',{purpose,scope,evidence:true});
   assert.equal(d.exactExample.reverse.numerator,'1');assert.equal(d.exactExample.reverse.denominator,'3');assert.equal(d.exactExample.indirectProduct,'6');assert.notEqual(d.exactExample.indirectProduct,d.exactExample.directProduct);
   assert.equal(d.actualCurrentEligibility,null);assert.equal(d.actualBinding,null);assert.equal(d.actualMatchPolicy,null);assert.deepEqual(d.newRules,[]);assert.deepEqual(d.newBindings,[]);assert.deepEqual(d.newMembers,[]);assert.deepEqual(d.newTaskApplications,[]);assert.equal(d.physicalSubstitutionExecuted,false);assert.equal(d.oldFactsRewritten,false);
  }
 });
 check('工程替代四详情真实注册，统计/制造、时间、完整源分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('engineering-equivalence-grains-v1'),equivalenceDetailsUI.EngineeringEquivalenceObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ENG-03'),detail=equivalenceObjectUI.engineeringEquivalenceObjectReview('DEMO-ENG-03-002',{purpose:'manufacturing_substitution',scope:'match',evidence:true,cut:'started',fresh:false});
  for(const initialSection of ['cutover','ratio','scope','admission']){
   const html=renderToStaticMarkup(React.createElement(equivalenceDetailsUI.EngineeringEquivalenceObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('工程替代方向、精确比例与受限消费'));
   if(initialSection==='cutover')assert.ok(html.includes('不回写原报工')&&html.includes('不传播全部在制'));
   if(initialSection==='ratio')assert.ok(html.includes('1/3，非0.333333')&&html.includes('A→C=5冲突'));
   if(initialSection==='scope')assert.ok(html.includes('OR逻辑可得到真')&&html.includes('历史只有日期则精确值未知，不补午夜'));
   if(initialSection==='admission')assert.ok(html.includes('allOf必需条件')&&html.includes('eligible不自动执行物理替代'));
  }
 });
 const productionSourceUI=await server.ssrLoadModule('/src/production-source-review.js');
 const productionSourceDetailsUI=await server.ssrLoadModule('/src/ProductionSourceObjectDetails.jsx');
 check('齐套采纳重算不重复供给，出生订单/备货不伪造当前分配或批准',()=>{
  assert.equal(productionSourceUI.materialGapExample().gap,50);
  assert.equal(productionSourceUI.materialGapExample({adopted:true}).gap,0);
  const late=productionSourceUI.materialGapExample({adopted:true,late:true});assert.equal(late.newSupply,50);assert.equal(late.onTimeSupply,40);assert.equal(late.gap,10);
  const hidden=productionSourceUI.materialGapExample({adopted:false,late:true});assert.equal(hidden.effectiveLate,false);assert.equal(hidden.lateSupply,0);assert.equal(hidden.gap,50);
  const order=productionSourceUI.productionSourceObjectReview('P');assert.equal(order.originExamples.length,2);assert.equal(order.originExamples.reduce((s,r)=>s+Number(r.values.source_quantity),0),100);assert.ok(order.originExamples.every(r=>!Object.hasOwn(r.values,'order_allocation_id')));
  const stock=productionSourceUI.productionSourceObjectReview('P',{origin:'stock'});assert.equal(stock.originExamples[0].values.order_allocation_id,null);assert.equal(stock.originExamples[0].values.sales_order_line_id,null);assert.ok(stock.originExamples[0].values.stock_reason);
  assert.deepEqual(productionSourceUI.productionSourceObjectReview('P',{origin:'unsupported'}).originExamples,[]);
  for(const d of [order,stock]){assert.equal(d.actualApprovalBinding,null);assert.equal(d.actualCurrentCustomerScope,null);assert.equal(d.actualReleaseEligible,null);assert.deepEqual(d.newOrders,[]);assert.deepEqual(d.newOrigins,[]);assert.deepEqual(d.newAllocations,[]);assert.deepEqual(d.newPurchases,[]);assert.deepEqual(d.newAssignments,[]);assert.equal(d.inventoryChanged,false);assert.ok(!Object.hasOwn(d.order.values,'planned_pieces'));assert.ok(!Object.hasOwn(d.order.values,'planned_weight_kg'));}
 });
 check('生产来源四详情真实注册，原出生/当前需求/释放与排程分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('production-source-grains-v1'),productionSourceDetailsUI.ProductionSourceObjectDetails);
  const page=data.pages.find(p=>p.pageId==='PLN-01'),detail=productionSourceUI.productionSourceObjectReview('DEMO-PLN-01-002',{origin:'stock',adopted:true,late:true});
  for(const initialSection of ['gap','origins','current','release']){
   const html=renderToStaticMarkup(React.createElement(productionSourceDetailsUI.ProductionSourceObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('生产来源出生、当前分配与齐套时点'));
   if(initialSection==='gap')assert.ok(html.includes('不改原单为60')&&html.includes('时点缺口10'));
   if(initialSection==='origins')assert.ok(html.includes('不造假allocation')&&html.includes('没有production_order_line'));
   if(initialSection==='current')assert.ok(html.includes('不能判no_customer_business_scope')&&html.includes('不终身免客户门'));
   if(initialSection==='release')assert.ok(html.includes('不自动派人、预约、领料、开工')&&html.includes('不造formalLineId'));
  }
 });
 const dispatchUI=await server.ssrLoadModule('/src/dispatch-object-review.js');
 const dispatchDetailsUI=await server.ssrLoadModule('/src/DispatchObjectDetails.jsx');
 check('只读派工不虚构开工、全预约或预留身份，独立预留不扣实物',()=>{
  const d=dispatchUI.dispatchObjectReview('DEMO-PLN-03-002');
  assert.equal(d.objectKey,'DEMO-PLN-03-002');assert.equal(d.material.values.reserved_qty,'30.000000');
  assert.equal(d.materialExample.stock,80);assert.equal(d.materialExample.balance,50);
  assert.equal(d.actualStartEligible,null);assert.equal(d.actualOccupancy,null);
  assert.equal(d.actualBookingCollection,'not_read');assert.equal(d.actualMaterialCollection,'not_read');
  assert.deepEqual(d.assignment.values,{});assert.deepEqual(d.booking.values,{});
  assert.ok(!Object.hasOwn(d.material.values,'reservation_id'));
  assert.deepEqual(d.newAssignments,[]);assert.deepEqual(d.newBookings,[]);
  assert.deepEqual(d.newReservations,[]);assert.equal(d.inventoryChanged,false);
  assert.deepEqual(data.pages.find(p=>p.pageId==='PLN-03').selectedActions,[]);
 });
 check('派工四详情只读注册，纯人工不造设备、数量差额不授开工',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('dispatch-grains-v1'),dispatchDetailsUI.DispatchObjectDetails);
  const page=data.pages.find(p=>p.pageId==='PLN-03');
  const detail=dispatchUI.dispatchObjectReview('DEMO-PLN-03-002',{resourceCase:'manual'});
  assert.equal(detail.manual,true);
  for(const initialSection of ['assignment','resources','material','handoff']){
   const html=renderToStaticMarkup(React.createElement(dispatchDetailsUI.DispatchObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('派工承诺与现场事实'));
   if(initialSection==='resources')assert.ok(html.includes('纯人工任务')&&html.includes('取消预约不清实际占用'));
   if(initialSection==='material')assert.ok(html.includes('预留后实物仍80')&&html.includes('实际用途可用量'));
   if(initialSection==='handoff')assert.ok(html.includes('接收不等开工')&&html.includes('重印有独立作业身份'));
  }
 });
 const remainingUI=await server.ssrLoadModule('/src/schedule-remaining-review.js');
 const remainingDetailsUI=await server.ssrLoadModule('/src/ScheduleRemainingObjectDetails.jsx');
 check('余量处置字面精度与上限，缺源NULL不冒0或新正式额度',()=>{
  for(const closeQty of ['35','0','-1','1e1','1.0000001',''])assert.equal(remainingUI.remainingQuantityTrial({closeQty}).closeValid,false);
  assert.equal(remainingUI.remainingQuantityTrial({closeQty:'30'}).closeAfter,'0');
  assert.equal(remainingUI.remainingQuantityTrial({closeQty:'0.000001'}).closeAfter,'29.999999');
  assert.equal(remainingUI.remainingQuantityTrial({reopenQty:'20'}).effectiveCancellation,'0');
  assert.equal(remainingUI.remainingQuantityTrial({reopenQty:'20.000001'}).reopenValid,false);
  const unknown=remainingUI.scheduleRemainingObjectReview('P',{scope:'incomplete',closeQty:'10',reopenQty:'5'});
  assert.ok(Object.values(unknown.balance.values).every(v=>v===null));
  assert.equal(unknown.trial.closeAfter,null);assert.equal(unknown.trial.reopenValid,false);
  for(const d of [unknown,remainingUI.scheduleRemainingObjectReview('P')]){
   assert.equal(d.actualActionEligible,null);assert.equal(d.actualClosureCapacity,null);
   assert.deepEqual(d.newClosures,[]);assert.deepEqual(d.newReopens,[]);assert.deepEqual(d.newConsumptions,[]);
   assert.equal(d.oldClosedChanged,false);assert.equal(d.physicalStockChanged,false);
  }
 });
 check('余量四详情原关闭与新意图分账，独立耗尽例不改当前拟量',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('schedule-remaining-grains-v1'),remainingDetailsUI.ScheduleRemainingObjectDetails);
  const page=data.pages.find(p=>p.pageId==='PLN-04');
  const detail=remainingUI.scheduleRemainingObjectReview('DEMO-PLN-04-002',{reopenQty:'5'});
  assert.equal(detail.balance.values.closed_qty,'20.000000');assert.equal(detail.intent.values.used_qty,'5.000000');
  for(const initialSection of ['balance','scope','closure','intent']){
   const html=renderToStaticMarkup(React.createElement(remainingDetailsUI.ScheduleRemainingObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('余量处置与恢复额度'));
   if(initialSection==='balance')assert.ok(html.includes('max(100−40−20−10,0)=30'));
   if(initialSection==='scope')assert.ok(html.includes('已经开工不一概禁余量调整'));
   if(initialSection==='closure')assert.ok(html.includes('15 kg')&&html.includes('不能把20当当前可消费余额'));
   if(initialSection==='intent')assert.ok(html.includes('额度余0，再派1拒绝')&&html.includes('与本次拟恢复数量独立'));
  }
 });
 const executionUI=await server.ssrLoadModule('/src/execution-object-review.js');
 const executionDetailsUI=await server.ssrLoadModule('/src/ExecutionObjectDetails.jsx');
 check('执行扫码只解析合成登记码，共享换量剔旧，结束不清实际hold',()=>{
  assert.equal(executionUI.locateExecutionExample('DEMO-TASK-001'),true);
  assert.equal(executionUI.locateExecutionExample('wrong-task'),false);
  assert.equal(executionUI.locateExecutionExample(''),false);
  assert.equal(executionUI.executionSharedExample('5').total,9);
  assert.equal(executionUI.executionSharedExample('7').total,11);
  assert.equal(executionUI.executionSharedExample('7').exampleFits,false);
  assert.equal(executionUI.executionSharedExample('bad').total,null);
  for(const ended of [false,true]){
   const d=executionUI.executionObjectReview('E',{ended,cover:'missing'});
   assert.equal(d.hold.values.is_active,true);assert.equal(d.actualExecutionEnded,null);
   assert.equal(d.actualStartEligible,null);assert.equal(d.actualPhaseEligible,null);
   assert.deepEqual(d.execution.values,{});assert.equal(d.exampleCovered,false);
   assert.ok(!Object.hasOwn(d.phase.values,'started_at'));assert.ok(!Object.hasOwn(d.hold.values,'current_phase_fact_id'));
   assert.deepEqual(d.newExecutions,[]);assert.deepEqual(d.newPhaseFacts,[]);
   assert.deepEqual(d.newClearResolutions,[]);assert.deepEqual(d.newReports,[]);assert.equal(d.deviceCommandSent,false);
  }
 });
 check('执行四详情分层注册，阶段非固定企业三步，未清占用独立保留',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('execution-grains-v1'),executionDetailsUI.ExecutionObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SHOP-01'),detail=executionUI.executionObjectReview('DEMO-SHOP-01-002',{ended:true,newDemand:'7',cover:'missing'});
  for(const initialSection of ['execution','phase','holds','finish']){
   const html=renderToStaticMarkup(React.createElement(executionDetailsUI.ExecutionObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('实际执行与跨阶段占用'));
   if(initialSection==='execution')assert.ok(html.includes('登录代录者不等实际员工'));
   if(initialSection==='phase')assert.ok(html.includes('不是固定三步模板')&&html.includes('不先清再占制造空闲'));
   if(initialSection==='holds')assert.ok(html.includes('4 + 7 = 11')&&html.includes('遗漏一条活跃hold'));
   if(initialSection==='finish')assert.ok(html.includes('本地选择执行已结束例')&&html.includes('is_active=true保留'));
  }
 });
 const actualObservationUI=await server.ssrLoadModule('/src/actual-observation-review.js');
 const actualObservationDetailsUI=await server.ssrLoadModule('/src/ActualObservationObjectDetails.jsx');
 check('清最后已知占用后未知，历史false不造今天hold，核实入账不互代',()=>{
  const historical=actualObservationUI.actualObservationObjectReview('O',{observation:'historical'});
  assert.equal(historical.observation.values.adopted_to_current,false);
  assert.equal(historical.observation.values.observed_state,'occupied');assert.equal(historical.currentExample,'unknown');
  const idle=actualObservationUI.actualObservationObjectReview('O',{observation:'idle',cleared:true});
  assert.equal(idle.observation.values.adopted_to_current,true);assert.equal(idle.currentExample,'unknown');
  const unassigned=actualObservationUI.actualObservationObjectReview('O',{observation:'unassigned'});
  assert.equal(unassigned.currentExample,'occupied');assert.deepEqual(unassigned.newHolds,[]);
  for(const d of [historical,idle,unassigned]){
   assert.equal(d.actualCurrentState,null);assert.equal(d.actualPosting,null);
   assert.equal(d.actualNewIdleObservation,null);assert.equal(d.actualOccurrenceVerification,null);
   assert.ok(!Object.hasOwn(d.observation.values,'observed_at'));
   assert.deepEqual(d.occurrence.values,{});assert.deepEqual(d.restriction.values,{});
   assert.deepEqual(d.newObservations,[]);assert.deepEqual(d.newClearResolutions,[]);assert.deepEqual(d.newApplications,[]);
  }
 });
 check('现场观察四详情分层注册，原观察/未归属/限制与三核验分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('actual-observation-grains-v1'),actualObservationDetailsUI.ActualObservationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SHOP-03');
  const detail=actualObservationUI.actualObservationObjectReview('DEMO-SHOP-03-002',{observation:'historical',cleared:true});
  for(const initialSection of ['current','history','unassigned','occurrence']){
   const html=renderToStaticMarkup(React.createElement(actualObservationDetailsUI.ActualObservationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('现场观察与独立清空'));
   if(initialSection==='current')assert.ok(html.includes('清最后已知占用后仍未知'));
   if(initialSection==='history')assert.ok(html.includes('false')&&html.includes('不补秒'));
   if(initialSection==='unassigned')assert.ok(html.includes('不造assignment')&&html.includes('共享需求未知不填0'));
   if(initialSection==='occurrence')assert.ok(html.includes('发生 / 身份 / 对账三核验')&&html.includes('不默认reported或not_requested'));
  }
 });
 const qualityPlanUI=await server.ssrLoadModule('/src/quality-plan-review.js');
 const qualityPlanDetailsUI=await server.ssrLoadModule('/src/QualityPlanObjectDetails.jsx');
 check('十原标准模式不丢，原false与record_only NULL不塞聚合criterion_set',()=>{
  assert.equal(qualityPlanUI.qualityCriterionModes.length,10);
  const d=qualityPlanUI.qualityPlanObjectReview('Q',{standard:'matched',indicator:'boolean'});
  assert.equal(d.selectedModes.length,2);assert.equal(d.booleanExamples.exact.expected_boolean,false);
  assert.equal(d.booleanExamples.recordOnly.expected_boolean,null);
  assert.equal(d.aggregateExample.criterion_mode,'criterion_set');
  assert.ok(Object.entries(d.aggregateExample).filter(([k])=>k!=='criterion_mode').every(([,v])=>v===null));
  assert.deepEqual(d.inspection.values,{});assert.equal(d.actualResolution,null);
  assert.equal(d.actualInspectionEligible,null);assert.equal(d.actualMethodAvailability,null);
  assert.deepEqual(d.newPlans,[]);assert.deepEqual(d.newInspections,[]);assert.deepEqual(d.newResults,[]);assert.deepEqual(d.newReleases,[]);
  assert.equal(qualityPlanUI.qualityPlanObjectReview('Q',{indicator:'enum'}).selectedModes.length,3);
 });
 check('质量任务四详情分层注册，逐源选择不丢来源，固定方法不代当前许可',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('quality-plan-grains-v1'),qualityPlanDetailsUI.QualityPlanObjectDetails);
  const page=data.pages.find(p=>p.pageId==='QLT-01'),detail=qualityPlanUI.qualityPlanObjectReview('DEMO-QLT-01-002',{standard:'matched',indicator:'boolean'});
  for(const initialSection of ['inspection','sources','criteria','methods']){
   const html=renderToStaticMarkup(React.createElement(qualityPlanDetailsUI.QualityPlanObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('检验要求与标准来源'));
   if(initialSection==='inspection')assert.ok(html.includes('inspection列表不替全部待检义务'));
   if(initialSection==='sources')assert.ok(html.includes('选择matched不产生真实成功解析')&&html.includes('S=2、J=1'));
   if(initialSection==='criteria')assert.ok(html.includes('expected_boolean = false')&&html.includes('expected_boolean = NULL'));
   if(initialSection==='methods')assert.ok(html.includes('破坏样本方法不能共享')&&html.includes('listed_alternative仅本源受准列表'));
  }
 });
 const qualityReleaseUI=await server.ssrLoadModule('/src/quality-release-review.js');
 const qualityReleaseDetailsUI=await server.ssrLoadModule('/src/QualityReleaseObjectDetails.jsx');
 check('质量用途原份额不盲加，额度反向不自动恢复，终态账户不冒可用',()=>{
  assert.equal(qualityReleaseUI.qualityReleaseObjectReview('R').rightsExample.quantityForPurpose,null);
  assert.equal(qualityReleaseUI.qualityReleaseObjectReview('R',{rights:'disjoint',scope:'customerA'}).rightsExample.quantityForPurpose,90);
  assert.equal(qualityReleaseUI.qualityReleaseObjectReview('R',{rights:'disjoint',scope:'customerB'}).rightsExample.quantityForPurpose,70);
  assert.equal(qualityReleaseUI.qualityReleaseObjectReview('R',{rights:'disjoint',scope:'bad'}).rightsExample.quantityForPurpose,null);
  const d=qualityReleaseUI.qualityReleaseObjectReview('R');assert.equal(d.quotaExample.available,3);assert.equal(d.quotaExample.restored,0);
  assert.equal(d.originExample.stock+d.originExample.custody+d.originExample.consumed+d.originExample.delivered,20);
  assert.equal(d.actualAvailableQuantity,null);assert.equal(d.actualRemainingAllowance,null);
  assert.ok(!Object.hasOwn(d.release.values,'customer_id'));assert.ok(!Object.hasOwn(d.release.values,'exemption_basis_id'));
  for(const key of ['newReleases','newUses','newReversals','newStockTransactions','newScopeMovements'])assert.deepEqual(d[key],[]);
 });
 check('质量两账四详情分层注册，客户B不借A许可，许可/原量/实际处置分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('quality-release-grains-v1'),qualityReleaseDetailsUI.QualityReleaseObjectDetails);
  const page=data.pages.find(p=>p.pageId==='QLT-03'),detail=qualityReleaseUI.qualityReleaseObjectReview('DEMO-QLT-03-002',{rights:'disjoint',scope:'customerB'});
  for(const initialSection of ['rights','quota','origin','disposition']){
   const html=renderToStaticMarkup(React.createElement(qualityReleaseDetailsUI.QualityReleaseObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('质量用途与免检两本账'));
   if(initialSection==='rights')assert.ok(html.includes('客户B不能用客户A的20'));
   if(initialSection==='quota')assert.ok(html.includes('10−7+0=3 kg')&&html.includes('不加2变成5'));
   if(initialSection==='origin')assert.ok(html.includes('独立20=8+4+5+3')&&html.includes('已耗5和交付3不再供新发料'));
   if(initialSection==='disposition')assert.ok(html.includes('不宣布全部召回闭合'));
  }
 });
 const qualityCaseUI=await server.ssrLoadModule('/src/quality-case-review.js');
 const qualityCaseDetailsUI=await server.ssrLoadModule('/src/QualityCaseObjectDetails.jsx');
 check('客诉数量未知不补零，措施/独立验证/客户回应选择不造关闭事实',()=>{
  const d=qualityCaseUI.qualityCaseObjectReview('C',{measure:'completed',effect:'effective',independent:true,reply:true});
  assert.equal(d.caseRecord.values.total_qty,null);assert.equal(d.caseRecord.values.defect_qty,null);
  assert.equal(d.closePreparation,true);assert.equal(d.actualCloseEligible,null);assert.equal(d.actualClosedAt,null);
  assert.equal(d.actualCompletedAt,null);assert.equal(d.actualOwner,null);
  for(const key of ['newMeasures','newChecks','newReplies','newClosures','newReturns','newRefunds'])assert.deepEqual(d[key],[]);
  for(const effect of ['ineffective','inconclusive','bad'])assert.equal(qualityCaseUI.qualityCaseObjectReview('C',{measure:'completed',effect,independent:true,reply:true}).closePreparation,false);
  assert.equal(qualityCaseUI.qualityCaseObjectReview('C',{measure:'planned',effect:'effective',independent:true,reply:true}).closePreparation,false);
 });
 check('客诉四详情原措施身份、完整证据与父全集关闭，跨域效果独立',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('quality-case-grains-v1'),qualityCaseDetailsUI.QualityCaseObjectDetails);
  const page=data.pages.find(p=>p.pageId==='QLT-04'),detail=qualityCaseUI.qualityCaseObjectReview('DEMO-QLT-04-002',{measure:'completed',effect:'effective',independent:true,reply:true});
  for(const initialSection of ['case','measure','effect','close']){
   const html=renderToStaticMarkup(React.createElement(qualityCaseDetailsUI.QualityCaseObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('客诉措施与独立效果'));
   if(initialSection==='case')assert.ok(html.includes('NULL不算0%缺陷率'));
   if(initialSection==='measure')assert.ok(html.includes('不造第二completed项或固定版本5')&&html.includes('单证据列不吞证据数组'));
   if(initialSection==='effect')assert.ok(html.includes('received_only也不等accepted'));
   if(initialSection==='close')assert.ok(html.includes('实际关闭资格仍未知')&&html.includes('不让请求ID子集排除未完成项'));
  }
 });
 const supplierQuotationUI=await server.ssrLoadModule('/src/supplier-quotation-review.js');
 const supplierQuotationDetailsUI=await server.ssrLoadModule('/src/SupplierQuotationObjectDetails.jsx');
 check('供应商来价追加拒绝保原许可，未知边界不填无限NULL，不造原价或采用',()=>{
  for(const quote of ['append','reject'])assert.equal(supplierQuotationUI.supplierQuotationObjectReview('S',{quote}).activeRevisionExample,'R1');
  assert.equal(supplierQuotationUI.supplierQuotationObjectReview('S',{quote:'approve'}).activeRevisionExample,'R2');
  assert.equal(supplierQuotationUI.supplierQuotationObjectReview('S',{quote:'revoke'}).activeRevisionExample,null);
  assert.deepEqual(supplierQuotationUI.supplierQuotationObjectReview('S').scope.values,{});
  const d=supplierQuotationUI.supplierQuotationObjectReview('S',{limit:'explicit',comparable:true});
  assert.equal(d.scope.values.max_quantity,null);assert.equal(d.scope.values.valid_until,null);
  assert.ok(!Object.hasOwn(d.scope.values,'unit_price'));assert.ok(!Object.hasOwn(d.revision.values,'received_at'));
  assert.equal(d.actualComparable,null);assert.equal(d.actualAdoptionEligible,null);assert.equal(d.externalMessagesSent,false);
  for(const key of ['newRequests','newQuotes','newDecisions','newAdoptions','newOrders'])assert.deepEqual(d[key],[]);
 });
 check('采购来价四详情分层注册，正式申请/许可/阶梯与未来采用分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('supplier-quotation-grains-v1'),supplierQuotationDetailsUI.SupplierQuotationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='BUY-01'),detail=supplierQuotationUI.supplierQuotationObjectReview('DEMO-BUY-01-002',{quote:'reject',limit:'explicit'});
  for(const initialSection of ['request','revision','scope','adoption']){
   const html=renderToStaticMarkup(React.createElement(supplierQuotationDetailsUI.SupplierQuotationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('采购申请与供应商来价'));
   if(initialSection==='request')assert.ok(html.includes('submitted不等所有行数量已批'));
   if(initialSection==='revision')assert.ok(html.includes('拒R2保R1')&&html.includes('不拿R1/R2名称造UUID'));
   if(initialSection==='scope')assert.ok(html.includes('本例明示无期（NULL）')&&html.includes('不写NULL正式价行或补0'));
   if(initialSection==='adoption')assert.ok(html.includes('24.0000 CNY/kg')&&html.includes('新价只影响未来20'));
  }
 });
 const purchaseOrderUI=await server.ssrLoadModule('/src/purchase-order-review.js');
 const purchaseOrderDetailsUI=await server.ssrLoadModule('/src/PurchaseOrderObjectDetails.jsx');
 check('采购主量不重复分配，未交不减合格，免费映射confirmed零而非新状态',()=>{
  const d=purchaseOrderUI.purchaseOrderObjectReview('P');
  assert.equal(d.allocationExamples.reduce((s,a)=>s+Number(a.orderQuantity),0),100);
  assert.equal(d.receiptExample.ordered-d.receiptExample.received,20);
  assert.equal(d.priceExample.unitPrice,null);assert.equal(d.line.values.price_state,'pending');
  const free=purchaseOrderUI.purchaseOrderObjectReview('P',{priceState:'free'});
  assert.equal(free.line.values.price_state,'confirmed');assert.equal(free.priceExample.unitPrice,'0.0000');
  assert.deepEqual(purchaseOrderUI.purchaseOrderObjectReview('P',{alloc:'exception'}).allocationExamples,[]);
  assert.ok(!Object.hasOwn(d.line.values,'due_on'));assert.ok(!Object.hasOwn(d.order.values,'supplier_id'));
  for(const key of ['newOrders','newAllocations','newReceipts','newCommercialRevisions','newPayments'])assert.deepEqual(d[key],[]);
  assert.equal(d.actualRemainingQuantity,null);assert.equal(d.actualReleaseEligible,null);
 });
 check('采购四详情分层注册，双单位分配/隔离/未来商业分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('purchase-order-grains-v1'),purchaseOrderDetailsUI.PurchaseOrderObjectDetails);
  const page=data.pages.find(p=>p.pageId==='BUY-02'),detail=purchaseOrderUI.purchaseOrderObjectReview('DEMO-BUY-02-002',{priceState:'free'});
  for(const initialSection of ['order','allocations','receipt','commercial']){
   const html=renderToStaticMarkup(React.createElement(purchaseOrderDetailsUI.PurchaseOrderObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('采购分配与原商业事实'));
   if(initialSection==='order')assert.ok(html.includes('两个岗位发布保各自身份与批准'));
   if(initialSection==='allocations')assert.ok(html.includes('60.000000')&&html.includes('不表示无计划'));
   if(initialSection==='receipt')assert.ok(html.includes('100−80=20未交')&&html.includes('不能用100−70=30'));
   if(initialSection==='commercial')assert.ok(html.includes('confirmed+0.0000')&&html.includes('旧实收80保原价'));
  }
 });
 const receiptUI=await server.ssrLoadModule('/src/receipt-object-review.js');
 const receiptDetailsUI=await server.ssrLoadModule('/src/ReceiptObjectDetails.jsx');
 check('收货模式与确认状态不同，未称重NULL不填0，确认不重收或双计父子价',()=>{
  const d=receiptUI.receiptObjectReview('R',{receiptMode:'unplanned',inheritance:'inherit'});
  assert.equal(d.receipt.values.receipt_mode,'unplanned');assert.equal(d.line.values.confirmation_state,'temporary');
  assert.equal(d.line.values.received_weight_kg,null);assert.equal(d.line.values.price_state,'pending');
  assert.equal(receiptUI.receiptObjectReview('R',{weightCase:'measured'}).line.values.received_weight_kg,'80.000000');
  assert.equal(d.confirmationExample.parentResidual+d.confirmationExample.childScope,100);
  assert.equal(d.confirmationExample.additionalInventory,0);assert.equal(d.actualReceivedAt,null);
  assert.equal(d.actualExceptionPermission,null);assert.equal(d.actualQualityEligible,null);
  assert.ok(!Object.hasOwn(d.line.values,'supplier_delivery_ref'));
  for(const key of ['newReceipts','newBindings','newConfirmations','newCommercialRevisions','newInventoryTransactions'])assert.deepEqual(d[key],[]);
 });
 check('收货四详情分层注册，80实物例与100确认价scope例不串源',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('receipt-grains-v1'),receiptDetailsUI.ReceiptObjectDetails);
  const page=data.pages.find(p=>p.pageId==='WH-01'),detail=receiptUI.receiptObjectReview('DEMO-WH-01-002',{receiptMode:'unplanned',inheritance:'inherit'});
  for(const initialSection of ['physical','binding','pricing','handoff']){
   const html=renderToStaticMarkup(React.createElement(receiptDetailsUI.ReceiptObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('收货五轴与分量计价'));
   if(initialSection==='physical')assert.ok(html.includes('真实未称重的独立例（NULL）')&&html.includes('不新增receipt_mode=temporary'));
   if(initialSection==='binding')assert.ok(html.includes('100/40与上一视图80是独立案例'));
   if(initialSection==='pricing')assert.ok(html.includes('60+40=100')&&html.includes('inherited_from_revision_id'));
   if(initialSection==='handoff')assert.ok(html.includes('goodsReceiptId是业务到货')&&html.includes('沿原键查原结果'));
  }
 });
 const transportUI=await server.ssrLoadModule('/src/transport-object-review.js');
 const transportDetailsUI=await server.ssrLoadModule('/src/TransportObjectDetails.jsx');
 check('运输未知不写零，部分卸90分类60加30与短10不重生货，核费不付款',()=>{
  assert.equal(transportUI.transportObjectReview('T').quantityExample,null);
  assert.equal(transportUI.transportObjectReview('T',{stop:'refused'}).quantityExample,null);
  const d=transportUI.transportObjectReview('T',{stop:'partial'}),q=d.quantityExample;
  assert.equal(q.accepted+q.refused,q.unloaded);assert.equal(q.unloaded+q.shortage,q.loaded);
  assert.equal(Number(d.freightExample.charge)-Number(d.freightExample.credit),Number(d.freightExample.net));
  assert.equal(d.actualLoadedWeightKg,null);assert.equal(d.actualCapacityDecision,null);
  assert.equal(d.actualCustomerAcceptance,null);assert.equal(d.actualReturnReceipt,null);assert.equal(d.actualPayment,null);
  assert.deepEqual(d.trip.values,{});assert.deepEqual(d.delivery.values,{});
  for(const key of ['newTrips','newAdmissions','newShipments','newReturns','newExpenseApplications','newPayments'])assert.deepEqual(d[key],[]);
 });
 check('运输四详情分层注册，原件采用/保管客户分类/整组费用与付款独立',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('transport-grains-v1'),transportDetailsUI.TransportObjectDetails);
  const page=data.pages.find(p=>p.pageId==='WH-05'),detail=transportUI.transportObjectReview('DEMO-WH-05-002',{stop:'partial'});
  for(const initialSection of ['trip','event','quantity','freight']){
   const html=renderToStaticMarkup(React.createElement(transportDetailsUI.TransportObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('运输责任与客户分类'));
   if(initialSection==='trip')assert.ok(html.includes('换路线/车辆不重生货量'));
   if(initialSection==='event')assert.ok(html.includes('缺签署的回单可登记pending，不能admit'));
   if(initialSection==='quantity')assert.ok(html.includes('卸载90=接受60+拒30')&&html.includes('整车loaded/capacity判断未知'));
   if(initialSection==='freight')assert.ok(html.includes('150−50=100必须整组原子采用')&&html.includes('反向credit恢复原负分量'));
  }
 });
 const fulfillmentRiskUI=await server.ssrLoadModule('/src/fulfillment-risk-review.js');
 const fulfillmentRiskDetailsUI=await server.ssrLoadModule('/src/FulfillmentRiskObjectDetails.jsx');
 check('履约只读风险不造订单处置或物理/商业效果，原未知不填零',()=>{
  const d=fulfillmentRiskUI.fulfillmentRiskObjectReview('F',{risk:'shipment'});
  assert.equal(d.selectedRisk,'shipment');assert.equal(d.actualMaterialGap,null);assert.equal(d.actualShipment,null);
  assert.equal(d.actualCustomerAcceptance,null);assert.equal(d.actualHandoffAcceptance,null);assert.equal(d.actualInvoiceEligibility,null);
  assert.equal(d.commitmentExample.quantity-d.commitmentExample.fulfilled-d.commitmentExample.closed,20);
  assert.deepEqual(d.action.values,{});assert.deepEqual(d.occurrence.values,{});assert.deepEqual(d.application.values,{});
  assert.deepEqual(data.pages.find(p=>p.pageId==='SAL-06').selectedActions,[]);
  for(const key of ['newOrderActions','newPhysicalApplications','newShipments','newHandoffs','newInvoices'])assert.deepEqual(d[key],[]);
 });
 check('履约四详情只读注册，独立承诺/发生与入账/交接接受分别核',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('fulfillment-risk-grains-v1'),fulfillmentRiskDetailsUI.FulfillmentRiskObjectDetails);
  const page=data.pages.find(p=>p.pageId==='SAL-06'),detail=fulfillmentRiskUI.fulfillmentRiskObjectReview('DEMO-SAL-06-002',{risk:'shipment'});
  for(const initialSection of ['risks','order','physical','handoff']){
   const html=renderToStaticMarkup(React.createElement(fulfillmentRiskDetailsUI.FulfillmentRiskObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('履约风险与跨岗责任'));
   if(initialSection==='risks')assert.ok(html.includes('各域截点不同不拼成同一实时结论'));
   if(initialSection==='order')assert.ok(html.includes('100−60−20=20')&&html.includes('普通退回不自动重开合同'));
   if(initialSection==='physical')assert.ok(html.includes('custody_only不假造库存过账')&&html.includes('不再发一次货补系统'));
   if(initialSection==='handoff')assert.ok(html.includes('消息已读不是已办')&&html.includes('不从通知已读或角色名称补签收'));
  }
 });
 const settlementUI=await server.ssrLoadModule('/src/settlement-object-review.js');
 const settlementDetailsUI=await server.ssrLoadModule('/src/SettlementObjectDetails.jsx');
 check('结算固定金额不造单价，准备情境不造债务或接受释放',()=>{
  const d=settlementUI.settlementObjectReview('S',{hasPrice:true,released:true});
  assert.deepEqual(d.fixedAmountExample,{billing_mode:'amount_only',quantity:null,uom_id:null,unit_price:null});
  assert.equal(d.physicalExample.delivered,100);assert.equal(d.physicalExample.accepted,60);
  assert.equal(d.releaseExample.originalQuantity-d.releaseExample.releasedQuantity,15);
  for(const key of ['actualEligibleQuantity','actualPrice','actualCapacity','actualRelease'])assert.equal(d[key],null);
  for(const key of ['document','line','source','snapshot','allocation','release'])assert.deepEqual(d[key].values,{});
  for(const key of ['newDebts','newBindings','newReleases','newRefunds'])assert.deepEqual(d[key],[]);
 });
 check('结算四详情保留原价税、双侧容量和非循环反向顺序',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('settlement-grains-v1'),settlementDetailsUI.SettlementObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-01'),detail=settlementUI.settlementObjectReview('DEMO-FIN-01-002');
  for(const initialSection of ['source','price','binding','release']){
   const html=renderToStaticMarkup(React.createElement(settlementDetailsUI.SettlementObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('结算来源与接受两本容量'));
   if(initialSection==='source')assert.ok(html.includes('报价接受不是第十种')&&html.includes('折让补版本1'));
   if(initialSection==='price')assert.ok(html.includes('不把总额除件数假造单价')&&html.includes('八位单价'));
   if(initialSection==='binding')assert.ok(html.includes('付款不阻断合法补源')&&html.includes('不再生一笔债'));
   if(initialSection==='release')assert.ok(html.includes('独立20−5=15')&&html.includes('形成循环'));
  }
 });
 const invoiceUI=await server.ssrLoadModule('/src/invoice-object-review.js');
 const invoiceDetailsUI=await server.ssrLoadModule('/src/InvoiceObjectDetails.jsx');
 check('税票情境不产生实际作废或减债，票面和未清分开',()=>{
  const d=invoiceUI.invoiceObjectReview('I',{invoiceState:'void'});
  assert.equal(d.scenario,'void');assert.equal(d.independentExample.daysOverdue,6);
  for(const k of ['actualDebtRemaining','actualUnbilled','actualAging','actualPeriodReadiness'])assert.equal(d[k],null);
  for(const k of ['document','invoice','line','allocation','voidRecord'])assert.deepEqual(d[k].values,{});
  for(const k of ['newInvoices','newDebts','newVoids','newPayments','newPeriodClosures'])assert.deepEqual(d[k],[]);
 });
 check('税票四详情区分债务、票面、指定账龄和共享期间事实',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('invoice-grains-v1'),invoiceDetailsUI.InvoiceObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-02'),detail=invoiceUI.invoiceObjectReview('DEMO-FIN-02-002');
  for(const initialSection of ['invoice','allocation','aging','period']){
   const html=renderToStaticMarkup(React.createElement(invoiceDetailsUI.InvoiceObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('税票与账款分别核对'));
   if(initialSection==='invoice')assert.ok(html.includes('不加成160')&&html.includes('不按100−60算未清40'));
   if(initialSection==='allocation')assert.ok(html.includes('无金额不等0冲减')&&html.includes('不删原票'));
   if(initialSection==='aging')assert.ok(html.includes('独立逾期日差：6天')&&html.includes('不改为5天'));
   if(initialSection==='period')assert.ok(html.includes('同period/scope')&&html.includes('期望0不证明真实全集为0'));
  }
 });
 const periodUI=await server.ssrLoadModule('/src/period-object-review.js');
 const periodDetailsUI=await server.ssrLoadModule('/src/PeriodObjectDetails.jsx');
 check('关期ready与valid情境不造预检零数、栅栏版本或许可',()=>{
  const d=periodUI.periodObjectReview('P',{periodState:'ready',grant:'valid'});
  assert.equal(d.scopeCatalog.length,6);
  for(const k of ['actualBlockerCount','actualFenceVersion','actualSourceWatermark','actualGrantRemaining'])assert.equal(d[k],null);
  for(const k of ['period','scope','precheck','grant','use'])assert.deepEqual(d[k].values,{});
  for(const k of ['newPrechecks','newClosures','newGrants','newCorrections'])assert.deepEqual(d[k],[]);
 });
 check('关期四详情区分六叶目录、真实零水位、有限重开和回放消费',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('period-grains-v1'),periodDetailsUI.PeriodObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-06'),detail=periodUI.periodObjectReview('DEMO-FIN-06-002');
  for(const initialSection of ['scope','precheck','grant','recovery']){
   const html=renderToStaticMarkup(React.createElement(periodDetailsUI.PeriodObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('关账范围与受限恢复'));
   if(initialSection==='scope')assert.ok(html.includes('非六条已读实记录')&&html.includes('状态待核'));
   if(initialSection==='precheck')assert.ok(html.includes('真实水位0合法，缺scope行不是0')&&html.includes('不能伪版本0'));
   if(initialSection==='grant')assert.ok(html.includes('需要再关')&&html.includes('不补grant ID'));
   if(initialSection==='recovery')assert.ok(html.includes('不再消耗许可次数或推进水位')&&html.includes('不重复关闭'));
  }
 });
 const costObjectUI=await server.ssrLoadModule('/src/cost-object-review.js');
 const costDetailsUI=await server.ssrLoadModule('/src/CostObjectDetails.jsx');
 check('成本净替换保负余量与原未知，零分母不冒不完整或0单价',()=>{
  const d=costObjectUI.costObjectReview('C',{sourcesComplete:true,denominator:'zero'});
  assert.equal(d.contributionExample.contribution,110);assert.equal(d.contributionExample.remaining,-10);
  assert.equal(d.zeroDenominatorExample.unitCost,null);assert.equal(d.zeroDenominatorExample.total,100);
  assert.equal(d.incompletePreview.createsCalculation,false);assert.equal(d.incompletePreview.total,null);
  assert.equal(costObjectUI.costObjectReview('C',{newHead:'60'}).contributionExample.remaining,0);
  assert.equal(costObjectUI.costObjectReview('C',{newHead:''}).contributionExample.remaining,null);
  for(const k of ['calculation','context','allocation','scope','event'])assert.deepEqual(d[k].values,{});
  for(const k of ['newCalculations','newContexts','newPublications','newJournalEntries'])assert.deepEqual(d[k],[]);
 });
 check('成本四详情保原档、当前head、规范经济根和用途余额分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('cost-grains-v1'),costDetailsUI.CostObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-05'),detail=costObjectUI.costObjectReview('DEMO-FIN-05-002');
  for(const initialSection of ['sources','archive','budget','publication']){
   const html=renderToStaticMarkup(React.createElement(costDetailsUI.CostObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('成本冻结与经济来源预算'));
   if(initialSection==='sources')assert.ok(html.includes('单位成本未定义NULL')&&html.includes('不新建calculation/context/allocation'));
   if(initialSection==='archive')assert.ok(html.includes('今天发布者/来源回写旧档')&&html.includes('原档无法解释则阻断复用'));
   if(initialSection==='budget')assert.ok(html.includes('余−10保异常')&&html.includes('直接100已覆盖时不能再叠40/60'));
   if(initialSection==='publication')assert.ok(html.includes('还受B当前20限制')&&html.includes('不自动总账、库存估值或付款'));
  }
 });
 const expenseUI=await server.ssrLoadModule('/src/expense-object-review.js');
 const expenseDetailsUI=await server.ssrLoadModule('/src/ExpenseObjectDetails.jsx');
 check('费用情境不造生命周期事件、处置证明或退款，六claim保持未知',()=>{
  const d=expenseUI.expenseObjectReview('E',{expenseEffect:'active',claimState:'resolved'});
  assert.equal(d.claims.length,6);assert.ok(d.claims.every(c=>c.actualResolution===null));
  assert.equal(d.replacementExample.paid-d.replacementExample.newExpense,20);
  assert.equal(d.actualSignedAmount,null);assert.equal(d.actualCurrentEligibility,null);
  for(const k of ['expense','control','event','financial'])assert.deepEqual(d[k].values,{});
  for(const k of ['newExpenses','newLifecycleEvents','newPayments','newInterestCharges'])assert.deepEqual(d[k],[]);
 });
 check('费用四详情保三性质、三版本、限制和破坏性反向以及金融例外分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('expense-grains-v1'),expenseDetailsUI.ExpenseObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-07'),detail=expenseUI.expenseObjectReview('DEMO-FIN-07-002');
  for(const initialSection of ['nature','lifecycle','claims','special']){
   const html=renderToStaticMarkup(React.createElement(expenseDetailsUI.ExpenseObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('费用性质与独立生命周期'));
   if(initialSection==='nature')assert.ok(html.includes('credit请求正幅度、正式负效力')&&html.includes('不造外债或付款'));
   if(initialSection==='lifecycle')assert.ok(html.includes('不要求先全清零')&&html.includes('两批准'));
   if(initialSection==='claims')assert.ok(html.includes('不称银行已退款')&&html.includes('金融计划代清'));
   if(initialSection==='special')assert.ok(html.includes('no_charge为明确0')&&html.includes('未把日息逐日'));
  }
 });
 const payrollDraftUI=await server.ssrLoadModule('/src/payroll-draft-review.js');
 const payrollDraftDetailsUI=await server.ssrLoadModule('/src/PayrollDraftObjectDetails.jsx');
 check('工资原分钟与分配守恒，扣项方向和未读取草算总额分开',()=>{
  const d=payrollDraftUI.payrollDraftObjectReview('W');
  assert.equal(d.sharingExample.totalAllocated,60);assert.equal(d.componentSignExample.stored,10);assert.equal(d.componentSignExample.netEffect,-10);
  const invalid=payrollDraftUI.payrollDraftObjectReview('W',{share:'invalid',sourceComplete:true});
  assert.equal(invalid.sharingExample.totalAllocated,70);assert.equal(invalid.sharingExample.conserved,false);
  assert.equal(payrollDraftUI.payrollDraftObjectReview('W',{component:'notnet'}).componentSignExample.netEffect,0);
  for(const k of ['actualPayrollTotal','actualCommissionTotal','actualSourceCompleteness'])assert.equal(d[k],null);
  for(const k of ['run','line','commission','commissionLine','expenseAllocation'])assert.deepEqual(d[k].values,{});
  for(const k of ['newRuns','newStatements','newLiabilityBases','newPayments'])assert.deepEqual(d[k],[]);
 });
 check('工资草算四详情保来源时点、项目方向、提成真实归属及独立发布',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('payroll-draft-grains-v1'),payrollDraftDetailsUI.PayrollDraftObjectDetails);
  const page=data.pages.find(p=>p.pageId==='HR-02'),detail=payrollDraftUI.payrollDraftObjectReview('DEMO-HR-02-002',{share:'invalid'});
  for(const initialSection of ['sources','component','commission','handoff']){
   const html=renderToStaticMarkup(React.createElement(payrollDraftDetailsUI.PayrollDraftObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('工资来源与提成分项草算'));
   if(initialSection==='sources')assert.ok(html.includes('40＋30=70超过原60')&&html.includes('今天离职不抹原劳动'));
   if(initialSection==='component')assert.ok(html.includes('不能先存−10又减一次')&&html.includes('不择一硬写所有企业'));
   if(initialSection==='commission')assert.ok(html.includes('没有legal_entity_id')&&html.includes('模型列可NULL就删必填'));
   if(initialSection==='handoff')assert.ok(html.includes('不创建正式statement/basis/payment')&&html.includes('不入通用Wiki'));
  }
 });
 const restorationUI=await server.ssrLoadModule('/src/equipment-restoration-review.js');
 const restorationDetailsUI=await server.ssrLoadModule('/src/EquipmentRestorationObjectDetails.jsx');
 check('设备恢复专业全齐不冒实际资格或清hold，停机并集与责任分列',()=>{
  const d=restorationUI.equipmentRestorationObjectReview('R',{basis:'same',safety:'pass',functional:'pass',independent:true,clear:true,window:'current'});
  assert.equal(d.actualTechnicalEligibility,null);assert.equal(d.actualFieldAvailability,null);assert.equal(d.actualDowntimeHours,null);
  assert.equal(d.downtimeUnionExample.unavailableHours,3);assert.equal(d.downtimeUnionExample.responsibilityHours,4);
  assert.equal(restorationUI.equipmentRestorationObjectReview('R',{downtime:'unknown'}).downtimeUnionExample,null);
  for(const k of ['safetyAcceptance','functionAcceptance','restoration','qualification','downtime'])assert.deepEqual(d[k].values,{});
  for(const k of ['newAcceptances','newRestorations','newEndedDowntimes','newDeviceCommands','newSchedules'])assert.deepEqual(d[k],[]);
 });
 check('设备恢复四详情保同basis双验收、有限技术资格与物理停机分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('equipment-restoration-grains-v1'),restorationDetailsUI.EquipmentRestorationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='EQ-03'),detail=restorationUI.equipmentRestorationObjectReview('DEMO-EQ-03-002');
  for(const initialSection of ['acceptance','restoration','downtime','handoff']){
   const html=renderToStaticMarkup(React.createElement(restorationDetailsUI.EquipmentRestorationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('设备验收与有限恢复'));
   if(initialSection==='acceptance')assert.ok(html.includes('不同账号不证明不同自然人')&&html.includes('两条功能合格不代安全加功能'));
   if(initialSection==='restoration')assert.ok(html.includes('equipment.id不冒resource.id')&&html.includes('关一维修单不放掉另一故障'));
   if(initialSection==='downtime')assert.ok(html.includes('3小时')&&html.includes('验收时间复制结束所有停机'));
   if(initialSection==='handoff')assert.ok(html.includes('不下达PLC开机')&&html.includes('不重做验收或恢复'));
  }
 });
 const capabilityUI=await server.ssrLoadModule('/src/equipment-capability-review.js');
 const capabilityDetailsUI=await server.ssrLoadModule('/src/EquipmentCapabilityObjectDetails.jsx');
 check('设备并发独占NULL与共享最低3独立于标准产能和真实当前可用',()=>{
  const d=capabilityUI.equipmentCapabilityObjectReview('EQ');
  assert.equal(d.capacityExample.capacity_qty,2);assert.equal(d.capacityExample.sufficient,false);
  assert.equal(capabilityUI.equipmentCapabilityObjectReview('EQ',{capacity:'3'}).capacityExample.sufficient,true);
  assert.equal(capabilityUI.equipmentCapabilityObjectReview('EQ',{capacityMode:'exclusive'}).capacityExample.capacity_qty,null);
  assert.deepEqual(d.unknownStandardRateExample,{capacity_per_hour:null,capacity_uom_id:null});
  for(const k of ['actualPublishedDefinition','actualAvailableCapacity','actualTechnicalQualification'])assert.equal(d[k],null);
  for(const k of ['equipment','operation','resource','capacity','calendar','commissioning','qualification'])assert.deepEqual(d[k].values,{});
  for(const k of ['newDefinitions','newCapacities','newCalendars','newCommissionings','newBookings'])assert.deepEqual(d[k],[]);
 });
 check('设备能力四详情保真实T、两种量纲、日历保留和投用资格分层',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('equipment-capability-grains-v1'),capabilityDetailsUI.EquipmentCapabilityObjectDetails);
  const page=data.pages.find(p=>p.pageId==='EQ-01'),detail=capabilityUI.equipmentCapabilityObjectReview('DEMO-EQ-01-002');
  for(const initialSection of ['definition','capacity','calendar','commission']){
   const html=renderToStaticMarkup(React.createElement(capabilityDetailsUI.EquipmentCapabilityObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('设备能力与现场准入四层'));
   if(initialSection==='definition')assert.ok(html.includes('没有equipment_revision表')&&html.includes('不补未来发布ID'));
   if(initialSection==='capacity')assert.ok(html.includes('低于3，准备受阻')&&html.includes('不是同一量纲'));
   if(initialSection==='calendar')assert.ok(html.includes('不抹原预约或清现场hold')&&html.includes('不取浏览器时区'));
   if(initialSection==='commission')assert.ok(html.includes('保养到期形成责任任务')&&html.includes('不伪造已保养'));
  }
 });
 const energyAllocationUI=await server.ssrLoadModule('/src/energy-allocation-review.js');
 const energyAllocationDetailsUI=await server.ssrLoadModule('/src/EnergyAllocationObjectDetails.jsx');
 check('能源未分摊只扣一次，反量与释保留不重耗，量价原未知分别保留',()=>{
  const d=energyAllocationUI.energyAllocationObjectReview('EA');
  assert.deepEqual(d.quantityExample,{total:100,line:90,reserved:10,netConsumed:100,available:0});
  assert.equal(energyAllocationUI.energyAllocationObjectReview('EA',{reservation:'release'}).quantityExample.available,10);
  assert.equal(energyAllocationUI.energyAllocationObjectReview('EA',{reservation:'reverse'}).quantityExample.available,20);
  assert.equal(energyAllocationUI.energyAllocationObjectReview('EA',{boundary:'children'}).quantityExample.total,90);
  assert.deepEqual(d.quantityOnlyExample,{amount:null,currency_code:null,valuation_id:null});
  assert.equal(d.repriceExample.quantity_delta,0);assert.equal(d.repriceExample.amount_delta,20);
  for(const k of ['actualAvailableQuantity','actualNetAmount','actualEconomicRemaining'])assert.equal(d[k],null);
  for(const k of ['newRuns','newReversals','newReleases','newAdjustments','newPayments'])assert.deepEqual(d[k],[]);
 });
 check('能源四详情保三互斥模式、四预算、原NULL及费用谱系',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('energy-allocation-grains-v1'),energyAllocationDetailsUI.EnergyAllocationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ENE-02'),detail=energyAllocationUI.energyAllocationObjectReview('DEMO-ENE-02-002');
  for(const initialSection of ['boundary','quantity','valuation','economic']){
   const html=renderToStaticMarkup(React.createElement(energyAllocationDetailsUI.EnergyAllocationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('能源分摊与量价双重责任'));
   if(initialSection==='boundary')assert.ok(html.includes('不能把父100+子40+50+残差10算200')&&html.includes('换行ID不重置额度'));
   if(initialSection==='quantity')assert.ok(html.includes('available只减一次')&&html.includes('不默认平均'));
   if(initialSection==='valuation')assert.ok(html.includes('原run/line保持NULL')&&html.includes('数量变化固定0'));
   if(initialSection==='economic')assert.ok(html.includes('负余量保异常')&&html.includes('不填0秒'));
  }
 });
 const documentUI=await server.ssrLoadModule('/src/document-object-review.js');
 const documentDetailsUI=await server.ssrLoadModule('/src/DocumentObjectDetails.jsx');
 check('文件三片不齐与clean发布情境不造实际摘要、权限或交付',()=>{
  const d=documentUI.documentObjectReview('DOC',{scan:'clean',publication:'published'});
  assert.equal(d.uploadExample.acknowledgedParts,3);assert.equal(documentUI.documentObjectReview('DOC',{upload:'verified'}).uploadExample.acknowledgedParts,4);
  for(const k of ['actualByteVerification','actualScanConclusion','actualPublication','actualReadEligibility','actualDelivery'])assert.equal(d[k],null);
  for(const k of ['transfer','revision','release','event','access'])assert.deepEqual(d[k].values,{});
  for(const k of ['newTransfers','newRevisions','newPublications','newReadTickets','newDeliveries'])assert.deepEqual(d[k],[]);
 });
 check('文件四详情保分阶段字节、独立发布、路径交集和未知交付',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('document-grains-v1'),documentDetailsUI.DocumentObjectDetails);
  const page=data.pages.find(p=>p.pageId==='DOC-01'),detail=documentUI.documentObjectReview('DEMO-DOC-01-002');
  for(const initialSection of ['upload','publication','access','delivery']){
   const html=renderToStaticMarkup(React.createElement(documentDetailsUI.DocumentObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('文件原件与受权交付'));
   if(initialSection==='upload')assert.ok(html.includes('不伪跨存储ACID')&&html.includes('不增aborted物理枚举'));
   if(initialSection==='publication')assert.ok(html.includes('不补假hash或0')&&html.includes('初始化只pending'));
   if(initialSection==='access')assert.ok(html.includes('不能拼成完整授权')&&html.includes('不造ACK'));
   if(initialSection==='delivery')assert.ok(html.includes('不自动重发')&&html.includes('不承诺追回已送字节'));
  }
 });
 const knowledgeObjectUI=await server.ssrLoadModule('/src/knowledge-object-review.js');
 const knowledgeObjectDetailsUI=await server.ssrLoadModule('/src/KnowledgeObjectDetails.jsx');
 check('知识固定R1不随当前R2，评估三模式保不适用未知，active不造读权',()=>{
  const d=knowledgeObjectUI.knowledgeObjectReview('K',{index:'active',sourceState:'valid'});
  assert.equal(d.membershipExample.follow_current,false);assert.equal(d.membershipExample.approvedMember,'R1');
  assert.deepEqual(d.assessmentExample,{mode:'incomplete',result:'unknown'});
  assert.deepEqual(knowledgeObjectUI.knowledgeObjectReview('K',{readAck:'not_required'}).assessmentExample,{mode:'not_required',result:'not_applicable'});
  for(const k of ['actualCurrentReadEligibility','actualIndexReadiness','actualAssessment'])assert.equal(d[k],null);
  for(const k of ['article','reference','membership','legacyAcl','access','task','generation'])assert.deepEqual(d[k].values,{});
  for(const k of ['newArticles','newMemberships','newGenerations','newReadAcknowledgements','newBusinessActions'])assert.deepEqual(d[k],[]);
 });
 check('知识四详情区分接受草稿、固定挂载、索引封存与本人测评',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('knowledge-grains-v1'),knowledgeObjectDetailsUI.KnowledgeObjectDetails);
  const page=data.pages.find(p=>p.pageId==='DOC-02'),detail=knowledgeObjectUI.knowledgeObjectReview('DEMO-DOC-02-002');
  for(const initialSection of ['article','membership','index','reading']){
   const html=renderToStaticMarkup(React.createElement(knowledgeObjectDetailsUI.KnowledgeObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('知识修订与岗位受权引用'));
   if(initialSection==='article')assert.ok(html.includes('接受仍草稿')&&html.includes('不等所有文章或索引改完'));
   if(initialSection==='membership')assert.ok(html.includes('不作现代宽权限旁路')&&html.includes('R1换R2'));
   if(initialSection==='index')assert.ok(html.includes('任务generation号与代次version/state不是同一根')&&html.includes('不切半成品救召回'));
   if(initialSection==='reading')assert.ok(html.includes('已读不代表岗位资格')&&html.includes('不能先送模型后遮蔽'));
  }
 });
 const outputObjectUI=await server.ssrLoadModule('/src/output-object-review.js');
 const outputObjectDetailsUI=await server.ssrLoadModule('/src/OutputObjectDetails.jsx');
 check('输出完整空0行与缺源区分，ready情境不造快照产物或打印证据',()=>{
  const d=outputObjectUI.outputObjectReview('O',{output:'ready',originalPrint:'confirmed'});
  assert.equal(d.emptyCompleteExample.rowCount,0);assert.equal(d.incompleteExample.rowCount,null);assert.equal(d.incompleteExample.formalAllowed,false);
  for(const k of ['actualSnapshotCompleteness','actualArtifactReadiness','actualPrintExecution'])assert.equal(d[k],null);
  for(const k of ['dataset','template','legacyTemplate','snapshot','job','formula','formulaControl'])assert.deepEqual(d[k].values,{});
  for(const k of ['newSnapshots','newJobs','newArtifacts','newReprints','newInventoryTransactions'])assert.deepEqual(d[k],[]);
 });
 check('输出四详情保现代模板、封存和完整性、公式流程、补打原执行分责',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('output-grains-v1'),outputObjectDetailsUI.OutputObjectDetails);
  const page=data.pages.find(p=>p.pageId==='DOC-03'),detail=outputObjectUI.outputObjectReview('DEMO-DOC-03-002');
  for(const initialSection of ['contract','snapshot','formula','delivery']){
   const html=renderToStaticMarkup(React.createElement(outputObjectDetailsUI.OutputObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('受控输出与原执行责任'));
   if(initialSection==='contract')assert.ok(html.includes('旧label版不冒现代模板ID')&&html.includes('模板列不授数据权'));
   if(initialSection==='snapshot')assert.ok(html.includes('不可变快照不编CAS1')&&html.includes('不另交一份覆盖'));
   if(initialSection==='formula')assert.ok(html.includes('不装人工后台按钮')&&html.includes('partial批准仍submitted无binding'));
   if(initialSection==='delivery')assert.ok(html.includes('不二次包装、库存、发货')&&html.includes('不造ID'));
  }
 });
 const authorityUI=await server.ssrLoadModule('/src/authority-object-review.js');
 const authorityDetailsUI=await server.ssrLoadModule('/src/AuthorityObjectDetails.jsx');
 check('权限次数未知不当0，显式情境不造派任授权或使用',()=>{
  const d=authorityUI.authorityObjectReview('A',{scope:'global',emergency:'active'});
  assert.deepEqual(d.usageExample,{maximum:3,observed:null,remaining:null});
  assert.equal(authorityUI.authorityObjectReview('A',{useCount:'2'}).usageExample.remaining,1);
  assert.equal(authorityUI.authorityObjectReview('A',{useCount:'99'}).usageExample.remaining,null);
  for(const k of ['actualAuthorityDecision','actualScopeCompleteness','actualRemainingUses'])assert.equal(d[k],null);
  for(const k of ['control','assignment','terms','delegation','request','grant','use'])assert.deepEqual(d[k].values,{});
  for(const k of ['newRoles','newAssignments','newDelegations','newEmergencyGrants','newUses'])assert.deepEqual(d[k],[]);
 });
 check('权限四详情区分实际派任、四范围语义、有限代理和全部紧急使用',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('authority-grains-v1'),authorityDetailsUI.AuthorityObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ADM-01'),detail=authorityUI.authorityObjectReview('DEMO-ADM-01-002');
  for(const initialSection of ['assignment','scope','delegation','emergency']){
   const html=renderToStaticMarkup(React.createElement(authorityDetailsUI.AuthorityObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('身份范围与有限授权'));
   if(initialSection==='assignment')assert.ok(html.includes('未知期限不是无限期')&&html.includes('不自授工资/资金'));
   if(initialSection==='scope')assert.ok(html.includes('指定空集')&&html.includes('显式tenant_all')&&html.includes('不由空数组推导'));
   if(initialSection==='delegation')assert.ok(html.includes('不把代理或紧急授权再转授')&&html.includes('已提交历史不回滚'));
   if(initialSection==='emergency')assert.ok(html.includes('全部use/outcome包含unknown计数')&&html.includes('不造命令签收'));
  }
 });
 const recoveryUI=await server.ssrLoadModule('/src/recovery-object-review.js');
 const recoveryDetailsUI=await server.ssrLoadModule('/src/RecoveryObjectDetails.jsx');
 check('纠正路由示例次数不造实际应用，外部占用证据保未知',()=>{
  const d=recoveryUI.recoveryObjectReview('R',{route:'native_apply',releaseResult:'completed'});
  assert.equal(d.routeExample.nativeInvocations,1);
  for(const route of ['read_resolution','denied','already_applied'])assert.equal(recoveryUI.recoveryObjectReview('R',{route}).routeExample.nativeInvocations,0);
  assert.equal(recoveryUI.recoveryObjectReview('R',{route:'invalid'}).routeExample.nativeInvocations,null);
  for(const k of ['actualPlanState','actualDomainEffect','actualHoldRelease','actualAuditCompleteness'])assert.equal(d[k],null);
  for(const k of ['audit','plan','payload','scope','application','binding','receipt','snapshot'])assert.deepEqual(d[k].values,{});
  assert.ok(Object.values(d.holdObservation).every(v=>v===null));
  for(const k of ['newApplications','newReceipts','newReleases','resentCommands'])assert.deepEqual(d[k],[]);
 });
 check('审计四详情保缺口、有限批准、双终止证据和两层回执一次效力',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('recovery-grains-v1'),recoveryDetailsUI.RecoveryObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ADM-03'),detail=recoveryUI.recoveryObjectReview('DEMO-ADM-03-002');
  for(const initialSection of ['audit','correction','hold','recovery']){
   const html=renderToStaticMarkup(React.createElement(recoveryDetailsUI.RecoveryObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('审计证据与有限纠正'));
   if(initialSection==='audit')assert.ok(html.includes('不只藏明细列')&&html.includes('不拼今天数据补回执'));
   if(initialSection==='correction')assert.ok(html.includes('撤付款核销不是银行退款')&&html.includes('缺完整下游闭包'));
   if(initialSection==='hold')assert.ok(html.includes('外部登记服务不是新MES数据库表')&&html.includes('不造回执或快照UUID'));
   if(initialSection==='recovery')assert.ok(html.includes('不相加为两笔')&&html.includes('不重新释放或重发业务'));
  }
 });
 const fundsUI=await server.ssrLoadModule('/src/funds-object-review.js');
 const fundsDetailsUI=await server.ssrLoadModule('/src/FundsObjectDetails.jsx');
 check('资金观察未知和已知零分开，拆票预测与账源不增真实效力',()=>{
  const d=fundsUI.fundsObjectReview('F',{billState:'received',split:true,planState:'published',cashConfirm:true});
  assert.equal(d.observationExample.receivedAmount,60);assert.equal(d.observationExample.admittedAmount,null);
  assert.equal(fundsUI.fundsObjectReview('F').observationExample.receivedAmount,null);
  for(const billState of ['zero','dishonoured'])assert.equal(fundsUI.fundsObjectReview('F',{billState}).observationExample.receivedAmount,0);
  assert.equal(d.splitExample.children.reduce((a,b)=>a+b,0),d.splitExample.effectiveFace);
  assert.equal(d.planExample.available,20);assert.equal(d.balanceExample.balance,70);
  for(const k of ['actualBankReceipt','actualAdmission','actualAvailablePlan','actualBalance'])assert.equal(d[k],null);
  for(const k of ['payment','bill','identity','control','observation','admission','planControl','revision','line','allocation','bank','cash','custody'])assert.deepEqual(d[k].values,{});
  for(const k of ['newPayments','newBills','newAdmissions','newPlanMatches','newCustodyEvents'])assert.deepEqual(d[k],[]);
 });
 check('资金四详情保观察准入、实际预测、安全摘要与择一余额口径',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('funds-grains-v1'),fundsDetailsUI.FundsObjectDetails);
  const page=data.pages.find(p=>p.pageId==='FIN-04'),detail=fundsUI.fundsObjectReview('DEMO-FIN-04-002');
  for(const initialSection of ['actual','bill','plan','accounts']){
   const html=renderToStaticMarkup(React.createElement(fundsDetailsUI.FundsObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('资金事实与票据分层'));
   if(initialSection==='actual')assert.ok(html.includes('B的40未知')&&html.includes('不造第二payment'));
   if(initialSection==='bill')assert.ok(html.includes('子票60＋子票40＝100')&&html.includes('不累计200'));
   if(initialSection==='plan')assert.ok(html.includes('历史R3')&&html.includes('不随新修订复制'));
   if(initialSection==='accounts')assert.ok(html.includes('不返回密文')&&html.includes('叠加成40')&&html.includes('真实余额未知'));
  }
 });
 const configurationUI=await server.ssrLoadModule('/src/configuration-object-review.js');
 const configurationDetailsUI=await server.ssrLoadModule('/src/ConfigurationObjectDetails.jsx');
 check('导入坏单元不冻结，准备情境不造规则身份或物化',()=>{
  const d=configurationUI.configurationObjectReview('C',{importState:'complete',valid:'passed',sim:'passed',approved:true,offline:'ack'});
  assert.deepEqual(d.previewExample,{physicalRows:3,businessUnits:2,validUnits:1,invalidUnits:1,frozenInputSet:null});
  assert.equal(d.sourceRepetitions.allowedPrimaryEffects,1);
  for(const k of ['actualInputCompleteness','actualTargetReceipt','actualRuleEligibility','actualDeviceAuthority','actualMaterialization'])assert.equal(d[k],null);
  for(const k of ['template','manifestItem','batch','inputSet','rowRevision','definition','ruleRevision','ruleControl','terminal','binding','capture','consumption','draft','draftRevision','claim'])assert.deepEqual(d[k].values,{});
  for(const k of ['newImports','newRules','newDeviceBindings','newConsumptions','newMaterializations'])assert.deepEqual(d[k],[]);
 });
 check('配置四详情保业务单元、治理分责、原身份与真实物化边界',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('configuration-grains-v1'),configurationDetailsUI.ConfigurationObjectDetails);
  const page=data.pages.find(p=>p.pageId==='ADM-02'),detail=configurationUI.configurationObjectReview('DEMO-ADM-02-002');
  for(const initialSection of ['import','rules','source','draft']){
   const html=renderToStaticMarkup(React.createElement(configurationDetailsUI.ConfigurationObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('配置导入与来源治理'));
   if(initialSection==='import')assert.ok(html.includes('3物理行组成2单元')&&html.includes('不造reconciliationTaskId'));
   if(initialSection==='rules')assert.ok(html.includes('独立expected不抄实际输出')&&html.includes('payroll_period'));
   if(initialSection==='source')assert.ok(html.includes('主效力仍一次')&&html.includes('不靠改schemaVersion字符串升级'));
   if(initialSection==='draft')assert.ok(html.includes('不截前500项冒齐')&&html.includes('未覆盖其全部原生子对象'));
  }
 });
 const metricsUI=await server.ssrLoadModule('/src/management-metrics-review.js');
 const metricsDetailsUI=await server.ssrLoadModule('/src/ManagementMetricsDetails.jsx');
 check('经营完整情境仍不造指标风险或因果，完整空与未知分开',()=>{
  const d=metricsUI.managementMetricsReview('M',{complete:true,mode:'forecast'});
  assert.equal(d.comparisonExample.percentagePointChange,-4);assert.equal(d.comparisonExample.causalEffect,null);
  assert.equal(d.completenessExamples[0].count,0);assert.equal(d.completenessExamples[1].count,null);
  for(const k of ['actualMetricValues','actualCompleteness','actualRiskConclusion','actualCausalAttribution'])assert.equal(d[k],null);
  for(const k of ['context','dataset','snapshot'])assert.deepEqual(d[k].values,{});
  for(const k of ['newSnapshots','newDecisions','newDomainActions'])assert.deepEqual(d[k],[]);
 });
 check('经营四详情保双截点、原指标委派、四读取状态及另权下钻',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('management-metrics-v1'),metricsDetailsUI.ManagementMetricsDetails);
  const page=data.pages.find(p=>p.pageId==='MGT-01'),detail=metricsUI.managementMetricsReview('DEMO-MGT-01-002');
  assert.equal(page.actualActions.length,0);
  for(const initialSection of ['context','metric','completeness','drill']){
   const html=renderToStaticMarkup(React.createElement(metricsDetailsUI.ManagementMetricsDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('经营指标与证据口径'));
   if(initialSection==='context')assert.ok(html.includes('知识截点')&&html.includes('预测或模拟填进实际'));
   if(initialSection==='metric')assert.ok(html.includes('下降4个百分点')&&html.includes('不从当前200行算全量'));
   if(initialSection==='completeness')assert.ok(html.includes('完整空全集')&&html.includes('必要源未齐仅受权诊断'));
   if(initialSection==='drill')assert.ok(html.includes('本页只读')&&html.includes('gross仅规模'));
  }
 });
 const improvementUI=await server.ssrLoadModule('/src/improvement-object-review.js');
 const improvementDetailsUI=await server.ssrLoadModule('/src/ImprovementObjectDetails.jsx');
 check('改进接责验证情境不造事实，重开示意清当前而保旧pass',()=>{
  const d=improvementUI.improvementObjectReview('I',{assignment:'accepted',link:'effective',verdict:'pass',approved:true});
  assert.deepEqual(d.cycleExample,{before:1,after:2,currentPlan:null,currentAssignment:null,currentVerification:null,oldPassRetained:true});
  assert.equal(d.energyComparisonExample.intensityChangePercent,-12);assert.equal(d.energyComparisonExample.totalChangePercent,10);assert.equal(d.energyComparisonExample.causalEffect,null);
  for(const k of ['actualCurrentResponsibility','actualDomainValidity','actualVerification','actualClosure'])assert.equal(d[k],null);
  for(const k of ['task','plan','assignment','measure','result','link','verification','comparison','event'])assert.deepEqual(d[k].values,{});
  for(const k of ['newTasks','newAssignments','newLinks','newVerifications','newClosures','executedDomainCommands'])assert.deepEqual(d[k],[]);
 });
 check('改进四详情保旧责任、精确原结果、自然人独立和关闭复核',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('improvement-grains-v1'),improvementDetailsUI.ImprovementObjectDetails);
  const page=data.pages.find(p=>p.pageId==='MGT-02'),detail=improvementUI.improvementObjectReview('DEMO-MGT-02-002');
  for(const initialSection of ['responsibility','measures','verification','history']){
   const html=renderToStaticMarkup(React.createElement(improvementDetailsUI.ImprovementObjectDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('改进责任与证据闭环'));
   if(initialSection==='responsibility')assert.ok(html.includes('拒新邀约不解除旧责任')&&html.includes('不默认管理员承责'));
   if(initialSection==='measures')assert.ok(html.includes('旧设备07/能源08')&&html.includes('关联失败仅查原关联key'));
   if(initialSection==='verification')assert.ok(html.includes('强度下降12%')&&html.includes('总耗上升10%'));
   if(initialSection==='history')assert.ok(html.includes('普通查看者无权只显示未知')&&html.includes('不能代人accept/verify/close'));
  }
 });
 const marketRiskUI=await server.ssrLoadModule('/src/market-risk-review.js');
 const marketRiskDetailsUI=await server.ssrLoadModule('/src/MarketRiskDetails.jsx');
 check('风险吨和实际匹配手分别预算，不兼容净额未知，情境不造交易资金',()=>{
  const d=marketRiskUI.marketRiskReview('H',{trade:'approved'});
  assert.equal(d.riskExample.gross,120);assert.equal(d.riskExample.signedNet,null);
  assert.equal(marketRiskUI.marketRiskReview('H',{riskMode:'compatible'}).riskExample.signedNet,0);
  assert.equal(d.coverageExample.remaining,10);assert.equal(d.closeExample.remainingLots,3);
  assert.equal(marketRiskUI.marketRiskReview('H',{reversed:2}).closeExample.remainingLots,5);
  for(const lots of ['','0','0.5','-2','2147483648','NaN'])assert.equal(marketRiskUI.marketRiskReview('H',{lots}).closeExample.proposedLots,null);
  for(const k of ['actualMarketObservation','actualExposure','actualCoverageAvailable','actualCloseAvailable','actualProfit'])assert.equal(d[k],null);
  for(const k of ['series','observation','economic','snapshot','context','root','view','coverage','trade','close','settlement','planLine'])assert.deepEqual(d[k].values,{});
  for(const k of ['newPriceApprovals','newSnapshots','newCoverageMatches','newTrades','newCloseMatches','newPayments'])assert.deepEqual(d[k],[]);
 });
 check('商品四详情保价格原件、阶段根、旧NULL占量和owner冻结合约',()=>{
  assert.equal(nativeDetailRegistry.nativeObjectDetailComponent('market-risk-grains-v1'),marketRiskDetailsUI.MarketRiskDetails);
  const page=data.pages.find(p=>p.pageId==='MGT-03'),detail=marketRiskUI.marketRiskReview('DEMO-MGT-03-002');
  for(const initialSection of ['price','snapshot','coverage','trade']){
   const html=renderToStaticMarkup(React.createElement(marketRiskDetailsUI.MarketRiskDetails,{...ctx,page,detail,initialSection}));
   assert.ok(html.includes('价格敞口与真实成交分层'));
   if(initialSection==='price')assert.ok(html.includes('不自动以前日价格填补')&&html.includes('不改历史成交价'));
   if(initialSection==='snapshot')assert.ok(html.includes('同经济根100，非200')&&html.includes('不相容不能写净0风险'));
   if(initialSection==='coverage')assert.ok(html.includes('40−25−5＝10')&&html.includes('旧NULL view真实占量不当0'));
   if(initialSection==='trade')assert.ok(html.includes('法人字段仅受权报告/托管范围')&&html.includes('只正整数≤2147483647'));
  }
 });
 const detailHostUI=await server.ssrLoadModule('/src/NativeObjectDetailHost.jsx');
 check('按需详情host沿唯一登记分派，未知类型不误套其它对象',()=>{
  const page=data.pages.find(p=>p.pageId==='MGT-03');
  const html=renderToStaticMarkup(React.createElement(detailHostUI.default,{...ctx,page,detail:marketRiskUI.marketRiskReview('HOST-002')}));
  assert.ok(html.includes('价格敞口与真实成交分层'));
  const unknown=renderToStaticMarkup(React.createElement(detailHostUI.default,{detail:{kind:'unregistered'}}));
  assert.ok(unknown.includes('此对象详情仍待核对')&&!unknown.includes('价格敞口'));
 });
 const fieldProduction=await server.ssrLoadModule('/src/FieldProductionReview.jsx');
 check('现场报工保原文本和独立量纲，隐藏无耗用理由不夹带，未知不补0',()=>{
  const empty=fieldProduction.fieldProductionScenario('P');
  const get=(d,k)=>d.groups[0].rows.find(r=>r[0]===k)[1];
  assert.equal(get(empty,'单条产出数量原文本'),null);
  const d=fieldProduction.fieldProductionScenario('P',{quantity:'0',pieces:'2',weight:'0.030',unit:'kg',route:'direct_issue',reason:'hidden',minutes:'60'});
  assert.equal(get(d,'单条产出数量原文本'),'0');
  assert.equal(get(d,'重量原文本（kg）'),'0.030');
  assert.equal(get(d,'实际劳动分钟原文本'),'60');
  assert.equal(get(d,'无耗用原因说明'),null);
  assert.equal(get(fieldProduction.fieldProductionScenario('P',{route:'none',reason:'真实原因'}),'无耗用原因说明'),'真实原因');
  assert.equal(d.advisoryOnly,true);assert.ok(!Object.hasOwn(d,'consumptions'));
  assert.equal(get(fieldProduction.fieldProductionScenario('P',{route:'direct_remainder'}),'耗用路径意向'),'从已确认直接余料耗用');
 });
 check('现场人工报工分组保多产出边界，无自动报工和更正现场按钮',()=>{
  const html=renderToStaticMarkup(React.createElement(fieldProduction.FieldProductionReview,{objectKey:'P',actions:[],openAction:()=>{}}));
  for(const text of ['本次实际产出','耗用如何发生','实际劳动与来源核对','尚未填写','数量、件数、重量分开保留'])assert.ok(html.includes(text));
  assert.ok(html.includes('disabled=')&&!html.includes('默认版本1'));
 });
 const sourceDrawerUI=await server.ssrLoadModule('/src/SourceDrawer.jsx');
 const readingIndex=JSON.parse(fs.readFileSync('src/workspace-reading-index.json','utf8'));
 check('56工作区正文入口保独立说明及稳定ID，错引用不套本页来源',()=>{
  assert.equal(Object.keys(readingIndex.pages).length,56);
  for(const page of data.pages){
   const entries=readingIndex.pages[page.pageId];assert.ok(entries.links.length>=1);
   assert.equal(entries.referencePath,page.pageSource.path);
   const html=renderToStaticMarkup(React.createElement(sourceDrawerUI.SourceDrawer,{data:{title:page.name,pageId:page.pageId,reference:page.pageSource,content:{}},product:data,onClose:()=>{}}));
   assert.ok(html.includes('从业务说明继续读正文'));
   for(const link of entries.links){assert.ok(link.docId&&link.sha256.length===64);assert.ok(html.includes(encodeURIComponent(link.docId)));}
  }
  const html=renderToStaticMarkup(React.createElement(sourceDrawerUI.SourceDrawer,{data:{title:'不匹配',pageId:'SAL-03',reference:{path:'other',pointer:'/pages/2'},content:{}},onClose:()=>{}}));
  assert.ok(!html.includes('从业务说明继续读正文'));
 });
 const modalFocus=await server.ssrLoadModule('/src/useModalFocus.js');
 check('弹窗Tab边界只在首尾包围，空集合回容器，正向反向均保持内部',()=>{
  assert.equal(modalFocus.modalBoundaryTarget(0,3,true),2);
  assert.equal(modalFocus.modalBoundaryTarget(2,3,false),0);
  assert.equal(modalFocus.modalBoundaryTarget(-1,3,false),0);
  assert.equal(modalFocus.modalBoundaryTarget(-1,3,true),2);
  assert.equal(modalFocus.modalBoundaryTarget(1,3,false),null);
  assert.equal(modalFocus.modalBoundaryTarget(0,0,false),-1);
 });
 const databaseMap=await server.ssrLoadModule('/src/DatabaseWorkspaceMap.jsx');
 check('工作区到表只取已登记根与字段，合并重叠、不推断外键，缺表显式待核',()=>{
  const page=data.pages.find(p=>p.pageId==='SAL-03'),mapping=databaseMap.workspaceTableMap(page,model);
  assert.equal(mapping.rows.length,6);assert.deepEqual(mapping.unresolved,[]);
  assert.equal(mapping.rows.find(r=>r.table.name==='sales_order_line').root,true);
  assert.equal(mapping.rows.find(r=>r.table.name==='sales_order').root,false);
  for(const p of data.pages){const d=databaseMap.workspaceTableMap(p,model);assert.equal(d.unresolved.length,0);assert.equal(new Set(d.rows.map(r=>r.table.name)).size,d.rows.length);}
  assert.deepEqual(databaseMap.workspaceTableMap({roots:['unread_table'],fields:[]},model).unresolved,['unread_table']);
  assert.deepEqual(databaseMap.workspaceTableMap(null,model).rows,[]);
 });
 const terminalGallery=await server.ssrLoadModule('/src/TerminalGallery.jsx');
 check('六端实屏样例各有真实页及独立端型，截图存在，Web/硬件/离线边界保留',()=>{
  assert.equal(new Set(terminalGallery.terminalExamples.map(x=>x.client)).size,6);
  for(const example of terminalGallery.terminalExamples){
   assert.ok(data.pages.some(p=>p.pageId===example.pageId));
   const b=fs.readFileSync('public/terminal-previews/'+example.client+'.jpg');
   assert.equal(b.readUInt16BE(0),0xffd8);
   let offset=2,dimensions=null;
   while(offset+8<b.length){
    assert.equal(b[offset++],0xff);
    while(b[offset]===0xff)offset++;
    const marker=b[offset++];if(marker===0xd9||marker===0xda)break;
    if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
    const length=b.readUInt16BE(offset);assert.ok(length>=2);
    if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
     dimensions={width:b.readUInt16BE(offset+5),height:b.readUInt16BE(offset+3)};break;
    }
    offset+=length;
   }
   assert.deepEqual(dimensions,{width:1280,height:720});
  }
  const html=renderToStaticMarkup(React.createElement(terminalGallery.TerminalGallery,{source:()=>{}}));
  assert.ok(html.includes('当前复用专业任务布局')&&html.includes('正式离线白名单为空'));
  assert.ok(html.includes('进入工作区不会自动恢复截图中的对象'));
 });
 const routingDetails=await server.ssrLoadModule('/src/RoutingDetails.jsx');
 check('路由原理由计数与现行约束声明分开，不以旧412冒目录现3',()=>{
  const table=model.tables.find(t=>t.name==='business_subject'),row=model.routing.find(r=>r.table===table.name);
  const incoming=model.tables.flatMap(t=>t.foreign_keys.filter(f=>f.target===table.name)).length;
  const review=routingDetails.routingSummaryReview(table,row,incoming);
  assert.equal(review.statedUnique,412);assert.equal(review.uniqueDeclarations,3);assert.equal(review.uniqueDiff,true);
  const html=renderToStaticMarkup(React.createElement(routingDetails.RoutingDetails,{table,model,incomingCount:incoming}));
  assert.ok(html.includes('VIS-DB-0002')&&html.includes('保留原文')&&html.includes('412个'));
  const missing=routingDetails.routingSummaryReview(table,{reason:'未列计数'},incoming);
  assert.equal(missing.statedUnique,null);assert.equal(missing.uniqueDiff,false);
 });
 check('月载荷显示认证租户到UTC月，普通表不从业务日期猜分区',()=>{
  for(const name of ['production_report_line_data','production_report']){
   const table=model.tables.find(t=>t.name===name),incoming=model.tables.flatMap(t=>t.foreign_keys.filter(f=>f.target===name)).length;
   const html=renderToStaticMarkup(React.createElement(routingDetails.RoutingDetails,{table,model,incomingCount:incoming}));
   if(name.endsWith('_data'))assert.ok(html.includes('created_at所属UTC月')&&html.includes('tenant_id,id,created_at'));
   else assert.ok(html.includes('本行未声明分区键')&&html.includes('occurred_at,business_date,posted_at'));
  }
 });
 const scopedLabels=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('劳动线长仅准确劳动路径，批准绑定与客户权源配置分开命名',()=>{
  for(const path of ['payload.body.laborEntries[].isLeader','payload.laborEntries[].isLeader','payload.replacement.laborEntries[].isLeader','payload.laborChanges[].replacement.isLeader','payload.physicalLaborChanges[].replacement.isLeader']){
   assert.equal(scopedLabels.fieldLabel({path}),'本条劳动的线长标识');
   assert.ok(scopedLabels.fieldBusinessHint({path}).includes('不由这个值授运行权限'));
  }
  assert.equal(scopedLabels.fieldLabel({path:'payload.teamMember.isLeader'}),'isLeader');
  assert.equal(scopedLabels.fieldLabel({path:'frozenDraft.authority'}),'批准、意图与范围绑定');
  assert.equal(scopedLabels.fieldLabel({path:'payload.authority'}),'authority');
  assert.equal(scopedLabels.fieldLabel({path:'payload.parameters.customerConfirmationPolicy'}),'客户确认政策');
  assert.equal(scopedLabels.fieldLabel({path:'payload.parameters.customerConfirmationPolicy.authority'}),'客户确认权源与有效性配置');
  assert.equal(scopedLabels.fieldLabel({path:'row2:payload.parameters.customerConfirmationPolicy.authority.channels[]'}),'第3行 / 允许的客户确认渠道');
 });
 const directory=await server.ssrLoadModule('/src/ActionDirectory.jsx');
 check('全部工作区准确任务可分页检索，同名变体不合并，规则按真实族命名',()=>{
  for(const p of data.pages){
   const ids=new Set(p.actualActions.filter(a=>a.exposedAsButton).map(a=>a.unit));
   const actions=data.actions.filter(a=>ids.has(a.unit));
   const entries=actions.map(a=>directory.actionDirectoryEntry(a,data.rules));
   const collected=[];const first=directory.actionDirectoryWindow(entries);
   for(let page=0;page<first.pages;page++)collected.push(...directory.actionDirectoryWindow(entries,{page}).visible.map(e=>e.action.unit));
   assert.deepEqual(collected,actions.map(a=>a.unit));
   for(const category of new Set(entries.map(e=>e.category)))assert.equal(directory.actionDirectoryWindow(entries,{category}).total,entries.filter(e=>e.category===category).length);
  }
  const p=data.pages.find(p=>p.pageId==='ADM-02'),ids=new Set(p.actualActions.filter(a=>a.exposedAsButton).map(a=>a.unit));
  const entries=data.actions.filter(a=>ids.has(a.unit)).map(a=>directory.actionDirectoryEntry(a,data.rules));
  assert.equal(entries.length,111);
  assert.equal(entries.filter(e=>e.category==='RULE_AUTHOR').length,54);
  assert.ok(entries.filter(e=>e.category==='RULE_AUTHOR').every(e=>e.family!=='unresolved_author'));
  const wrong=directory.actionDirectoryEntry({code:'rule.engineeringSpec.createDraft',unit:'unselected',av:'unselected',detail:{}},data.rules);assert.equal(wrong.family,'');
  assert.equal(directory.actionDirectoryWindow(entries,{query:'draft.cancelEditable'}).total,2);
  for(const [family,name] of [['engineeringSpec','工程必需内容及客户确认'],['quality_exemption_scope','免检范围和数量权利'],['quality_obligation','强制质量义务']]){
   const rows=directory.actionDirectoryWindow(entries,{category:'RULE_AUTHOR',family});assert.equal(rows.total,2);assert.ok(rows.visible.every(e=>e.label.includes(name)));
  }
  assert.equal(directory.actionDirectoryWindow(entries,{query:'没有这项任务'}).total,0);
  assert.equal(directory.actionDirectoryWindow(entries,{category:'RULE_AUTHOR',family:'engineeringSpec',page:9}).page,0);
 });
 const platformAuthors=await server.ssrLoadModule('/src/PlatformWorkspace.jsx');
 check('29族作者资料区分准确数组与两族候选对象，不用候选代码伪匹配',()=>{
  let selected=0;
  const ids=new Set(data.pages.find(p=>p.pageId==='ADM-02').actualActions.filter(a=>a.exposedAsButton).map(a=>a.unit));
  const human=data.actions.filter(a=>ids.has(a.unit));
  for(const rule of data.rules){
   const authors=platformAuthors.selectedRuleAuthors(rule,human);
   const rows=platformAuthors.ruleBusinessSummaryRows(rule);assert.ok(rows.length>=3);assert.ok(rows.every(([,v])=>typeof v==='string'&&v.trim()));
   assert.ok(rows.some(([key,value])=>key==='来源与正式效力'&&value===rule.sourceAndFinal)||!rule.sourceAndFinal);
   if(['accountSecurity','cashAccount'].includes(rule.parameterFamily)){assert.deepEqual(authors,[]);assert.ok(!Array.isArray(rule.authorEntries));}
   else {assert.equal(authors.length,2);selected+=authors.length;}
  }
  assert.equal(selected,54);
  assert.deepEqual(platformAuthors.selectedRuleAuthors({authorEntries:{candidateCodes:['rule.engineeringSpec.createDraft']}},data.actions),[]);
  assert.deepEqual(platformAuthors.selectedRuleAuthors({authorEntries:[null,'not-an-entry',{unitKey:'unknown',actionVariantKey:'unknown'}]},data.actions),[]);
 });
 const webTools=await server.ssrLoadModule('/src/WebToolsReview.jsx');
 check('Web工具评审不伪装设备连接、离线权或称重成功，输出入口只取本页已列族',()=>{
  assert.equal(webTools.webToolReviewState.manifest,null);assert.deepEqual(webTools.webToolReviewState.offlineFormalAllowlist,[]);
  for(const page of data.pages){
   const html=renderToStaticMarkup(React.createElement(webTools.WebToolsReview,{page,source:noop,onClientChange:noop}));
   assert.ok(html.includes('尚未取得终端能力清单')&&html.includes('重量不会自动成为收货')&&html.includes('不自动重打'));
   assert.equal(html.includes('查看本工作区输出'),page.reports.length>0);
   assert.ok(!html.includes('type="file"')&&!html.includes('navigator.mediaDevices'));
  }
 });
 const policyWords=await server.ssrLoadModule('/src/customer-policy-presentation.js');
 check('工程客户六政策中文只作用准确路径，否不取消独立义务、草稿不冒最终满足',()=>{
  for(const code of ['rule.engineeringSpec.createDraft','rule.engineeringSpec.reviseDraft']){
   const form=forms.actions.find(a=>a.code===code);
   const html=renderToStaticMarkup(React.createElement(scopedLabels.BusinessForm,{form,values:{},onChange:noop}));
   for(const text of ['确认义务与适用用途','客户可见字段与附件','全部条件与解除方式','独立职责与客户决定保护','完整来源与评价预算'])assert.ok(html.includes(text));
   assert.ok(html.includes('选否不能取消新政策')&&html.includes('最终不得剩余deferred')&&html.includes('union_obligations_intersect_restrictions'));
   assert.ok(html.includes('value="&quot;customer_contract&quot;"')&&html.includes('客户合同义务'));
  }
  assert.equal(policyWords.customerPolicyLabel({path:'payload.other.required'}),undefined);
  assert.equal(policyWords.customerPolicyOptionLabel({path:'payload.other.origin'},'customer_contract'),undefined);
  assert.equal(policyWords.customerPolicyLabel({path:'row2:payload.parameters.customerConfirmationPolicy.condition.allowedKinds[]'}),'允许的条件类型');
  assert.equal(policyWords.customerPolicyOptionLabel({path:'row2:payload.parameters.requiredBuiltinFieldCodes[]'},'linearMassKgM'),'米重（kg/m）');
 });
 check('AI跟随同端同岗当前评审对象，改对象不沿旧任务截点或借其它页选择',()=>{
  const page=data.pages.find(p=>p.pageId==='SAL-03'),task={pageId:'SAL-03',objectKey:'DEMO-SAL-03-001',queryAsOf:'2026-10-21T09:00:00+08:00'};
  const params={product:data,view:'workspace',id:page.pageId,page,taskContext:task,role:'all',client:'desktop'};
  const current={pageId:'SAL-03',role:'all',client:'desktop',objectKey:'DEMO-SAL-03-002'};
  const changed=ai.aiContext({...params,workspaceObject:current});
  assert.equal(changed.objectKey,current.objectKey);assert.equal(changed.queryAsOf,null);assert.equal(changed.available,false);
  const same=ai.aiContext({...params,workspaceObject:{...current,objectKey:task.objectKey}});assert.equal(same.queryAsOf,task.queryAsOf);assert.notEqual(same.key,changed.key);
  for(const wrong of [{...current,role:'ROLE-20'},{...current,client:'mobile'},{...current,pageId:'FIN-03'}])assert.equal(ai.aiContext({...params,workspaceObject:wrong}).objectKey,task.objectKey);
  const field=ai.aiContext({...params,client:'mobile',workspaceObject:{...current,client:'mobile',objectKey:null}});assert.equal(field.objectKey,null);assert.equal(field.queryAsOf,null);
  const navigation=ai.aiContext({...params,view:'overview',page:undefined,workspaceObject:current});assert.equal(navigation.objectKey,null);
  assert.equal(ai.aiResult(changed,'事实查询','normal').state,'waiting_input');
 });
 const simulationReview=await server.ssrLoadModule('/src/ai-simulation-review.js');
 check('AI不把订单案例套所有领域，三本域准备入口按unitAV与端型选择',()=>{
  for(const page of data.pages){
   const simulation=simulationReview.aiSimulationReview({product:data,page,client:'desktop'});
   assert.equal(simulation.choices.length,['PLN-02','DOC-03','ADM-02'].includes(page.pageId)?1:0);
   assert.equal(simulation.kind==='independent_order_example',page.pageId==='SAL-03');
   const result=ai.aiResult({simulation},'模拟','normal');assert.equal(result.state,page.pageId==='SAL-03'?'completed':'waiting_input');
   assert.deepEqual(simulationReview.aiSimulationReview({product:data,page,client:'mobile'}).choices,[]);
  }
  const page=data.pages.find(p=>p.pageId==='ADM-02');
  const stripped={...data,actions:data.actions.filter(a=>a.code!=='rule.simulateDraft')};assert.equal(simulationReview.aiSimulationReview({product:stripped,page,client:'web'}).choices.length,0);
  assert.equal(ai.aiResult({simulation:{kind:'unprepared',choices:[]}},'模拟','denied').state,'failed');
 });
 check('排程冻结输入字段只按三个准确原件命名，seed保字符串且不波及客户批准摘要',()=>{
  for(const code of ['schedule.simulate','schedule.release','schedule.change']){
   const form=forms.actions.find(a=>a.code===code);
   for(const [path,label] of [['payload.inputSnapshotId','原冻结排程输入快照'],['payload.inputDigest','冻结输入内容摘要']]){
    const field=form.fields.find(f=>f.path===path);assert.equal(scopedLabels.fieldLabel(field),label);assert.ok(scopedLabels.fieldBusinessHint(field));
   }
  }
  const seed=forms.actions.find(a=>a.code==='schedule.simulate').fields.find(f=>f.path==='payload.seed');
  assert.equal(seed.type,'string');assert.equal(seed.constraints.maxLength,64);assert.ok(scopedLabels.fieldBusinessHint(seed).includes('不改成数字或默认0'));
  const other=forms.actions.find(a=>a.code==='customerAuthority.activate').fields.find(f=>f.path==='payload.acceptanceApproval.inputDigest');
  assert.equal(scopedLabels.fieldLabel(other),'inputDigest');
  assert.equal(scopedLabels.fieldLabel({path:'payload.inputDigest'}),'inputDigest');
 });
 check('链路193处动作引用与六端候选同一选择，内部不露按钮、多变体不默认第一项',()=>{
  let count=0;
  for(const scenes of Object.values(pathUI.domainPaths))for(const scene of scenes)for(const [,pageId,code,av] of scene.steps){
   if(!code)continue;count++;
   for(const client of ['desktop','web','mobile','touch','management','edge']){
    const selected=pathUI.domainPathAction(data,pageId,code,av,client);assert.ok(selected.action);assert.equal(selected.ambiguous,false);
    const row=terminalUI.terminalPresentationDirectory.rows.find(r=>r.unit===selected.action.unit);
    assert.equal(selected.canPrepare,row.av===selected.action.av&&row.pages.includes(pageId)&&row[client]===true);
   }
  }
  assert.equal(count,193);
  const page=data.pages.find(p=>p.pageId==='PLN-02'),a=data.actions.find(a=>a.code==='schedule.simulate');
  assert.equal(pathUI.domainPathAction(data,'PLN-02',a.code,null,'mobile').canPrepare,false);
  const duplicate={...a,unit:'DUPLICATE-UNIT',av:'DUPLICATE-AV'};
  const altered={...data,actions:[...data.actions,duplicate],pages:data.pages.map(p=>p===page?{...p,actualActions:[...p.actualActions,{unit:duplicate.unit,av:duplicate.av,exposedAsButton:true}]}:p)};
  assert.equal(pathUI.domainPathAction(altered,'PLN-02',a.code,null,'desktop').action,null);
  assert.equal(pathUI.domainPathAction(altered,'PLN-02',a.code,a.av,'desktop').action.unit,a.unit);
  const internal={...data,actions:data.actions.map(x=>x.unit===a.unit?{...x,caller:'composed_internal_stage'}:x)};assert.equal(pathUI.domainPathAction(internal,'PLN-02',a.code,a.av,'desktop').action,null);
 });
 const actionReviewUI=await server.ssrLoadModule('/src/ActionReviewRecords.jsx');
 check('逐动作索引区分所选局部专项与完整验收，不把未索引记成未读',()=>{
  const snapshot=JSON.parse(fs.readFileSync('public/data/review-progress.json','utf8'));
  assert.equal(snapshot.actionRecords.length,613);assert.equal(snapshot.actionRecordCounts.withScopedRecords,613);
  const engineering=snapshot.actionRecords.find(a=>a.code==='rule.engineeringSpec.createDraft');assert.equal(engineering.scopedReviews.find(r=>r.id==='labor').label,'客户权源与有效性配置');
  const archive=JSON.parse(fs.readFileSync('../核查/检查点精简前原字节元信息.json','utf8'));assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+archive.path)).digest('hex'),archive.sha256);assert.equal(fs.statSync('../../../'+archive.path).size,archive.bytes);
  const reviewCount=snapshot.actionRecords.reduce((n,row)=>n+row.scopedReviews.length,0);assert.equal(reviewCount,1525);
  for(const row of snapshot.actionRecords)for(const review of row.scopedReviews){
   assert.equal(review.fullActionValidated,false);assert.match(review.docId,/^MDOC-[0-9]+$/);
   assert.ok(fs.existsSync('../../../'+review.evidence));assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+review.evidence)).digest('hex'),review.evidenceSha256);
  }
  const filtered=actionReviewUI.filterActionReviewRecords(snapshot.actionRecords,{query:'SCHEDULE.SIMULATE',scope:'all'});assert.equal(filtered.length,1);assert.ok(filtered[0].scopedReviews.some(r=>r.type==='ai_handoff'));
  assert.equal(actionReviewUI.filterActionReviewRecords(snapshot.actionRecords,{scope:'not_indexed'}).length,0);
  for(const [type,count] of Object.entries(snapshot.actionRecordCounts.byType))assert.equal(actionReviewUI.filterActionReviewRecords(snapshot.actionRecords,{scope:'all',type}).length,count);
  const html=renderToStaticMarkup(React.createElement(actionReviewUI.ActionReviewRecords,{records:snapshot.actionRecords,counts:snapshot.actionRecordCounts,source:noop,coverageSource:snapshot.sources.find(s=>s.path.endsWith('细粒度覆盖台账.json'))}));
  assert.ok(html.includes('没有专项记录不等未读')&&html.includes('618入口仍沿原目录另计')&&html.includes('完整动作尚未据此验收'));
  const missing=renderToStaticMarkup(React.createElement(actionReviewUI.ActionReviewRecords,{}));assert.ok(missing.includes('不将缺少数据记成0或已完成'));
 });
 check('链路输入阅读不借原任务、默认对象或旧unknown，岗位准确对象仍可准备',()=>{
  const a=data.actions.find(a=>a.code==='schedule.simulate'),pageId='PLN-02';
  const old={prototypeOnly:true,unit:a.unit,av:a.av,scope:evidenceStore.reviewScope(),requestKey:'DEMO-CHAIN-OLD',step:'result',scenario:'unknown',values:{object:'DEMO-CHAIN-OLD-OBJECT'},source:a.source};
  evidenceStore.browserAttemptStore().save(old);
  const ref=pathUI.chainInputReference({...a,reviewObject:'DEMO-PREVIOUS',reviewRequestKey:old.requestKey,reviewScenario:{objectKey:'DEMO-PREVIOUS'},aiPreparation:{values:{object:'DEMO-AI'}}},pageId);
  assert.equal(ref.referenceOnly,true);assert.equal(ref.referencePageId,pageId);
  for(const k of ['reviewObject','reviewRequestKey','reviewScenario','aiPreparation'])assert.equal(ref[k],undefined);
  const form=forms.actions.find(f=>f.unit===a.unit);
  const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action:ref,form,onClose:noop,taskContext:{pageId,objectKey:'DEMO-TASK-OTHER'}}));
  assert.ok(html.includes('链路节点尚未选择业务对象')&&html.includes('到岗位选择评审对象'));
  assert.ok(!html.includes('已恢复本标签')&&!html.includes('DEMO-TASK-OTHER')&&!html.includes('DEMO-CHAIN-OLD-OBJECT')&&!html.includes('DEMO-001'));
  assert.ok(!html.includes('>预览与条件</button>')&&!html.includes('>模拟提交</button>'));
  assert.deepEqual(evidenceStore.browserAttemptStore().find({scope:old.scope,unit:a.unit,requestKey:old.requestKey}),old);
  const normal=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action:{...a,reviewObject:'DEMO-PLN-02-003'},form,onClose:noop}));
  assert.ok(normal.includes('DEMO-PLN-02-003')&&normal.includes('>预览与条件</button>')&&!normal.includes('链路节点尚未选择业务对象'));
 });
 const schedulePickerUI=await server.ssrLoadModule('/src/ScheduleInputPicker.jsx');
 check('排程原输入成对选择仅限三准确源，混配不认已选、不遮原字段约束与种子',()=>{
  const hits=forms.actions.filter(a=>schedulePickerUI.frozenScheduleInputFields(a.fields));assert.deepEqual(hits.map(a=>a.code).sort(),['schedule.change','schedule.release','schedule.simulate']);
  const samples=schedulePickerUI.frozenScheduleSamples,[A,B]=samples;
  for(const row of samples.filter(r=>r.available)){assert.match(row.id,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);assert.match(row.digest,/^[0-9a-f]{64}$/);}
  assert.equal(schedulePickerUI.selectedFrozenScheduleSample({'payload.inputSnapshotId':A.id,'payload.inputDigest':B.digest}),null);
  assert.equal(schedulePickerUI.selectedFrozenScheduleSample({'payload.inputSnapshotId':A.id,'payload.inputDigest':A.digest}).key,'A');
  for(const form of hits){
   const fields=schedulePickerUI.frozenScheduleInputFields(form.fields),before=JSON.stringify(form);
   assert.equal(schedulePickerUI.frozenScheduleInputFields(form.fields.map(f=>f.path==='payload.inputDigest'?{...f,source:{...f.source,path:'other/schema.json'}}:f)),null);
   const html=renderToStaticMarkup(React.createElement(scopedLabels.BusinessForm,{form,values:{'payload.seed':'001','payload.inputSnapshotId':A.id,'payload.inputDigest':A.digest},onChange:noop}));
   assert.ok(html.includes('固定输入样例甲')&&html.includes('payload.inputSnapshotId / payload.inputDigest'));
   assert.ok(html.includes(fields.simulation?'不暗换今天人员或来源':'另核当前人员窗口'));
   if(fields.simulation)assert.ok(html.includes('value="001"'));
   assert.equal(JSON.stringify(form),before);
  }
  const f=schedulePickerUI.frozenScheduleInputFields(hits[0].fields);
  const legacy=renderToStaticMarkup(React.createElement(schedulePickerUI.ScheduleInputPicker,{fields:f,values:{'payload.inputSnapshotId':'legacy-id','payload.inputDigest':'legacy-digest'},onChange:noop}));
  assert.ok(legacy.includes('已有试填引用，待核同一原件')&&legacy.includes('legacy-id')&&legacy.includes('legacy-digest'));
 });
 const timelineUI=await server.ssrLoadModule('/src/ScheduleCandidateTimeline.jsx');
 check('排程候选三资源一起移窗，不以固定图块谎称已读实际占用或正式预约',()=>{
  for(const candidate of ['A','B'])for(const hard of ['material','qualification','occupancy','none']){
   const review=timelineUI.candidateTimelineReview(candidate,hard);assert.equal(review.actualState,'not_read');assert.equal(review.formalBookingsCreated,false);
   assert.equal(review.rows.length,3);for(const row of review.rows){assert.equal(row.start,review.start);assert.equal(row.end,review.end);}
   const html=renderToStaticMarkup(React.createElement(timelineUI.ScheduleCandidateTimeline,{candidate,hard}));
   assert.ok(html.includes('现场实际状态未读取')&&!html.includes('已知实际占用'));
   assert.ok(html.includes('非正式预约')&&html.includes('不证明真实可用、可行或已采纳'));
  }
  assert.equal(timelineUI.candidateTimelineReview('unknown','none'),null);
  assert.equal(timelineUI.candidateTimelineReview('A','material').start,10);assert.equal(timelineUI.candidateTimelineReview('B','material').start,12);
  const unread=renderToStaticMarkup(React.createElement(timelineUI.ScheduleCandidateTimeline,{candidate:'unknown',hard:'none'}));assert.ok(unread.includes('不默认套用另一份'));
 });
 const outputSession=await server.ssrLoadModule('/src/output-review-state.js'),deliveryUI=await server.ssrLoadModule('/src/ReportDelivery.jsx');
 check('输出生成或设备unknown保原范围原键，拒清空/换意图，范围按报表岗位端面隔离',()=>{
  const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},store=outputSession.createOutputReviewStore(storage);
  for(const mode of ['generation','print']){
   const reportId=mode==='generation'?'RPT-001':'RPT-002',scope=evidenceStore.reviewScope('ROLE-24','desktop');
   const row={prototypeOnly:true,scope,reportId,outputClass:'formal',channel:mode==='print'?'print':'download',scenario:mode==='generation'?'unknown':'normal',flow:{step:3,job:mode==='generation'?'rendering':'ready',attempt:mode==='generation'?'unknown':'winning_attempt',delivery:mode==='print'?'unknown':'not_sent',lookup:0,access:'allowed',reviewKey:outputSession.newOutputReviewKey(reportId),originalPreview:{date:'2026-10-21',variant:'fixed',cells:[],complete:true}}};
   store.save(row);const restored=outputSession.createOutputReviewStore(storage).find({scope,reportId});assert.deepEqual(restored,row);assert.equal(outputSession.outputReviewPending(restored.flow),true);
   assert.throws(()=>store.clear({scope,reportId}));
   assert.throws(()=>store.save({...row,flow:{...row.flow,originalPreview:{...row.flow.originalPreview,date:'2026-10-22'}}}));
   assert.throws(()=>store.save({...row,channel:row.channel==='print'?'download':'print'}));
   assert.throws(()=>store.save({...row,flow:{...row.flow,reviewKey:outputSession.newOutputReviewKey(reportId)}}));
   store.save({...row,flow:{...row.flow,lookup:1,access:'revoked'}});assert.equal(store.find({scope,reportId}).flow.lookup,1);assert.equal(store.find({scope,reportId}).flow.delivery,row.flow.delivery);
   assert.equal(store.find({scope:evidenceStore.reviewScope('ROLE-24','web'),reportId}),null);assert.equal(store.find({scope:evidenceStore.reviewScope('ROLE-23','desktop'),reportId}),null);assert.equal(store.find({scope,reportId:'RPT-022'}),null);
  }
  const corrupt=outputSession.createOutputReviewStore({getItem:()=>'{bad',setItem:noop,removeItem:noop});assert.throws(()=>corrupt.find({scope:'s',reportId:'RPT-001'}));assert.throws(()=>corrupt.clear({scope:'s',reportId:'RPT-001'}));
 });
 check('报表预览改变或尚未生成仍显示原unknown且禁重置，另端不继承',()=>{
  const report=data.reports.find(r=>r.reportId==='RPT-022'),role='ROLE-24',client='web',scope=evidenceStore.reviewScope(role,client);
  const row={prototypeOnly:true,scope,reportId:report.reportId,outputClass:'formal',channel:'print',scenario:'normal',flow:{step:3,job:'ready',attempt:'winning_attempt',delivery:'unknown',lookup:2,access:'allowed',reviewKey:outputSession.newOutputReviewKey(report.reportId),originalPreview:{date:'2026-10-21',variant:report.grainVariants[0],complete:true,cells:[]}}};
  outputSession.browserOutputReviewStore().save(row);
  for(const snapshot of [null,{date:'2026-10-22',variant:'new',complete:false,cells:[]}]){
   const html=renderToStaticMarkup(React.createElement(deliveryUI.ReportDelivery,{...ctx,report,snapshot,role,client}));
   assert.ok(html.includes('2026-10-21')&&html.includes('设备结果未知')&&html.includes('原固定范围，不替换原尝试'));
   assert.ok(html.includes('<button disabled="">重置演示旅程</button>'));
   assert.ok(html.includes('原旅程属于早期演示呈现版本'));assert.ok(html.includes(row.flow.reviewKey)&&html.includes('查询原设备执行')&&!html.includes('>模拟任务入队</button>'));
  }
  const other=renderToStaticMarkup(React.createElement(deliveryUI.ReportDelivery,{...ctx,report,snapshot:null,role,client:'desktop'}));assert.equal(other,'');
 });
 const companionUI=await server.ssrLoadModule('/src/ReportCompanions.jsx');
 const companionData=JSON.parse(fs.readFileSync('public/data/report-companions.json','utf8'));
 check('22报告59附页按精确目录和数据分片选源，46逐列/12整段/1案例，未读不填0',()=>{
  assert.equal(companionData.reports.length,22);assert.deepEqual(companionData.counts.kinds,{cells:46,values:12,cases:1});
  assert.equal(companionData.businessRowsRead,false);const counts={cells:0,values:0,cases:0};
  for(const report of companionData.reports){
   const selected=data.reports.find(r=>r.reportId===report.reportId);assert.deepEqual(report.companions.map(s=>s.section),selected.companions);
   for(const section of report.companions){counts[section.kind]++;assert.ok(companionUI.companionLabels[section.section]);
    const raw=fs.readFileSync('../../../'+section.source.path),schema=JSON.parse(raw);assert.equal(createHash('sha256').update(raw).digest('hex'),section.source.sha256);assert.deepEqual(section.wireSchema,schema);
    assert.equal(schema.$id,section.uri);assert.equal(section.businessRowsRead,false);assert.equal(section.semanticReviewComplete,false);
    for(const column of section.columns){let node=schema;for(const token of column.source.pointer.split('/').slice(1))node=node[token.replace(/~1/g,'/').replace(/~0/g,'~')];assert.deepEqual(column.schema,node);assert.equal(column.source.sha256,section.source.sha256);}
   }
  }
  assert.deepEqual(counts,{cells:46,values:12,cases:1});
 });
 check('59附页可分别阅读结构且不伪造行/授权，独立案例不强套父行与数值',()=>{
  for(const r of companionData.reports)for(const section of r.companions){
   const report=data.reports.find(p=>p.reportId===r.reportId);
   const html=renderToStaticMarkup(React.createElement(companionUI.ReportCompanions,{report,source:noop,initialData:companionData,initialOpen:true,initialSection:section.section}));
   assert.ok(html.includes(companionUI.companionLabels[section.section]));assert.ok(html.includes('尚未读取附页业务行')&&html.includes('没有行不等于0行'));
   assert.ok(html.includes('准确结构与来源')&&html.includes('完整附页契约'));
   if(section.kind==='cases')assert.ok(html.includes('同运行、原案例及情景')&&html.includes('不能自行补一个未来主行身份'));
  }
  const s=companionData.reports.find(r=>r.reportId==='RPT-005').companions.find(s=>s.section==='shared_integrals');
  assert.equal(companionUI.filterCompanionColumns(s.columns,'DEMANDQUANTITYTIME').length,1);assert.equal(companionUI.filterCompanionColumns(s.columns,'不匹配').length,0);
 });
 const cuttingTrial=await server.ssrLoadModule('/src/cutting-case-review.js'),cuttingView=await server.ssrLoadModule('/src/CuttingCaseReview.jsx');
 check('切割固定引用只沿462固定依赖包到两原Schema，8输入4结果不改原引用',()=>{
  const refs=companionData.reports.flatMap(r=>r.companions.flatMap(s=>s.columns.filter(c=>c.resolvedReference)));
  assert.equal(refs.length,2);assert.equal(companionData.resolvedReferenceContentPositions,12);
  for(const c of refs){assert.equal(c.schema.$ref,c.resolvedReference.uri);const raw=fs.readFileSync('../../../'+c.resolvedReference.source.path);assert.equal(createHash('sha256').update(raw).digest('hex'),c.resolvedReference.source.sha256);assert.deepEqual(JSON.parse(raw),c.resolvedReference.schema);}
  assert.equal(Object.keys(refs.find(c=>c.name==='input').resolvedReference.schema.properties).length,8);assert.equal(Object.keys(refs.find(c=>c.name==='result').resolvedReference.schema.properties).length,4);
  const examples=companionData.designExamples.cutting;assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+examples.source.path)).digest('hex'),examples.source.sha256);assert.equal(examples.cases.length,3);
 });
 check('切割本地算例匹配三独立手工预期，定点精度/零件数/末锯/预算与不可行不混',()=>{
  const cases=companionData.designExamples.cutting.cases;
  for(const c of cases){const out=cuttingTrial.cuttingCaseTrial(cuttingTrial.cuttingReviewInput(c.input));assert.equal(out.kind,'calculated');assert.deepEqual(out.output,c.expected);assert.equal(out.conservation,true);assert.equal(out.formalEffect,false);}
  const base=cuttingTrial.cuttingReviewInput(cases[0].input);
  assert.equal(cuttingTrial.cuttingCaseTrial({...base,pieceLengthMm:''}).kind,'waiting_input');assert.equal(cuttingTrial.cuttingCaseTrial({...base,pieceLengthMm:'0'}).kind,'invalid_business_input');
  const infeasible=cuttingTrial.cuttingCaseTrial({...base,stockLengthMm:'10',headAllowanceMm:'11'});assert.equal(infeasible.kind,'infeasible');assert.equal(infeasible.output,undefined);
  for(const patch of [{stockLengthMm:'001'},{pieceLengthMm:'0.0000001'},{maximumPieceCount:'1000001'},{lastKerf:'false'}])assert.equal(cuttingTrial.cuttingCaseTrial({...base,...patch}).kind,'invalid_structure');
  const exact=cuttingTrial.cuttingCaseTrial({...base,stockLengthMm:'99999999999999.999999',pieceLengthMm:'0.000001',headAllowanceMm:'0',tailAllowanceMm:'0',kerfMm:'0',maximumPieceCount:'1000000'});
  assert.equal(exact.output.pieceCount,1000000);assert.equal(exact.output.remainingLengthMm,'99999999999998.999999');assert.equal(exact.conservation,true);
  assert.equal(cuttingTrial.sameCuttingCaseInput({...base,stockLengthMm:'1000.000000'},cases[0].input),true);assert.equal(cuttingTrial.sameCuttingCaseInput({...base,lastKerf:false},cases[0].input),false);
  for(let i=0;i<30;i++){
   const stock=i,head=i%3,tail=(i+1)%3,piece=1+i%4,kerf=i%4,max=i%11,lastKerf=i%2===0;
   const out=cuttingTrial.cuttingCaseTrial({stockLengthMm:String(stock),headAllowanceMm:String(head),tailAllowanceMm:String(tail),pieceLengthMm:String(piece),kerfMm:String(kerf),minimumReusableRemnantMm:'1',maximumPieceCount:String(max),lastKerf});
   if(head+tail>stock){assert.equal(out.kind,'infeasible');continue}
   let best=0;for(let n=0;n<=max;n++){const cuts=n===0?0:lastKerf?n:n-1;if(head+tail+n*piece+cuts*kerf<=stock)best=n;}
   assert.equal(out.output.pieceCount,best);assert.equal(out.conservation,true);
  }
 });
 check('切割案例图有原手工预期及八输入四结果来源，原件仍只作本地算术',()=>{
  const examples=companionData.designExamples.cutting,section=companionData.reports.find(r=>r.reportId==='RPT-004').companions.find(s=>s.section==='cutting_case');
  const inputReference=section.columns.find(c=>c.name==='input').resolvedReference,resultReference=section.columns.find(c=>c.name==='result').resolvedReference;
  for(const row of examples.cases){const html=renderToStaticMarkup(React.createElement(cuttingView.CuttingCaseReview,{examples:{...examples,cases:[row]},inputReference,resultReference,source:noop}));assert.ok(html.includes('没有实际签发')&&html.includes('八项原输入依据')&&html.includes('四项原结果依据'));assert.ok(html.includes(row.expected.remainingLengthMm+' mm'));assert.ok(!html.includes('本例不可行'));}
 });
 check('排程共享两秒数必须不适用，独占并集与模式明确，来源缺项不覆盖NA',()=>{
  const report=data.reports.find(r=>r.reportId==='RPT-005');
  for(const variant of report.grainVariants){
   const complete=reportUI.reportDemo(report,variant,'complete'),incomplete=reportUI.reportDemo(report,variant,'incomplete');
   assert.equal(complete.presentationRevision,reportUI.reportPreviewPresentationRevision);assert.equal(complete.complete,true);
   const cell=(d,k)=>d.cells.find(c=>c.key===k).value;
   for(const key of ['occupiedSeconds','availableSeconds']){
    if(variant.startsWith('shared_')){assert.ok(cell(complete,key).startsWith('不适用'));assert.ok(cell(incomplete,key).startsWith('不适用'));}
    else{assert.match(cell(complete,key),/^[0-9]+$/);assert.ok(cell(incomplete,key).startsWith('未知'));}
   }
   assert.equal(cell(complete,'mode'),reportUI.grainLabels[variant]);assert.equal(cell(complete,'loadRatio'),'50%');assert.ok(cell(incomplete,'loadRatio').startsWith('未知'));
  }
  const unknown=reportUI.reportDemo(report,'unknown','complete');assert.equal(unknown.complete,false);assert.ok(unknown.cells.find(c=>c.key==='loadRatio').value.startsWith('未知'));
 });
 check('维修能耗三粒度来源码与测量未知分开，估算混合不伪实测或停机',()=>{
  const report=data.reports.find(r=>r.reportId==='RPT-020'),cell=(d,k)=>d.cells.find(c=>c.key===k).value;
  for(const [variant,code] of Object.entries({downtime_event:'downtime',usage_interval:'usage_interval',allocation_line:'allocation'})){
   for(const scenario of ['complete','incomplete','estimated','mixed','unconfirmed']){
    const d=reportUI.reportDemo(report,variant,scenario);assert.equal(cell(d,'sourceKind'),code);
    if(variant==='downtime_event'){for(const k of ['consumptionQty','estimated','uom'])assert.ok(cell(d,k).startsWith('不适用'));}
    else{
     assert.ok(cell(d,'downtimeSeconds').startsWith('不适用'));assert.equal(cell(d,'uom'),'kWh');
     if(['incomplete','unconfirmed'].includes(scenario)){assert.ok(cell(d,'consumptionQty').startsWith('未知'));assert.ok(cell(d,'estimated').startsWith('未知'));assert.equal(d.complete,false);}
     else {assert.equal(cell(d,'consumptionQty'),'50');assert.ok(cell(d,'estimated').startsWith(scenario==='complete'?'否':'是'));assert.equal(d.complete,true);}
    }
   }
  }
  const invalid=reportUI.reportDemo(report,'other','complete');assert.equal(invalid.complete,false);assert.ok(cell(invalid,'consumptionQty').startsWith('未知'));
 });
 const energyExamples=await server.ssrLoadModule('/src/energy-source-review.js'),energyExampleUI=await server.ssrLoadModule('/src/EnergySourceReview.jsx');
 check('能源图解保固定源、互斥计量与原净量，缺证不推出标准量或可用零',()=>{
  for(const reference of Object.values(energyExamples.energyExampleSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+reference.path)).digest('hex'),reference.sha256);
  for(const scene of energyExamples.energyExampleScenes)for(const [variant] of scene.variants){const ex=energyExamples.energySourceExample(scene.id,variant);assert.equal(ex.formalEffect,false);assert.ok(ex.nodes.every(n=>energyExamples.energyExampleSources[n.source]));}
  assert.match(energyExamples.energySourceExample('segments','complete').formula,/20 \+ 30 = 50/);
  assert.equal(energyExamples.energySourceExample('segments','missing').known,false);assert.equal(energyExamples.energySourceExample('segments','missing').nodes[0].value,'100 → 未知 · 倍率2');
  assert.equal(energyExamples.energySourceExample('rollover','missing').nodes.at(-1).value,'未知');
  assert.equal(energyExamples.energySourceExample('boundary','parent').formula,'唯一来源 = 100');assert.equal(energyExamples.energySourceExample('boundary','children').formula,'来源分量 = 40 + 50 = 90');assert.equal(energyExamples.energySourceExample('boundary','components').formula,'来源分量 = 40 + 50 + 10 = 100');assert.equal(energyExamples.energySourceExample('boundary','missing').nodes.at(-1).value,'未知');
  for(const [variant,net,remaining] of [['original','60','40'],['reverse','50','50'],['release','55','45'],['money','60','40'],['reduced','60','不足 10']]){
   const ex=energyExamples.energySourceExample('budget',variant);assert.equal(ex.nodes[0].value,'分摊40 · 保留20');assert.equal(ex.nodes[1].value,net);assert.equal(ex.nodes[2].value,remaining);assert.equal(ex.known,variant!=='reduced');
  }
  assert.equal(energyExamples.energySourceExample('budget','unsupported').known,false);
 });
 check('能源四图节点可读原方案及准确附页，父子分量不用顺序箭头串联',()=>{
  for(const scene of energyExamples.energyExampleScenes)for(const [variant] of scene.variants){
   const html=renderToStaticMarkup(React.createElement(energyExampleUI.EnergySourceReview,{source:noop,onSelectSection:noop,initialOpen:true,initialScene:scene.id,initialVariant:variant}));
   assert.ok(html.includes('没有真实业务行')&&html.includes('阅读节点原方案')&&html.includes('本例数值、原量与正式边界'));
   if(scene.id==='boundary'){assert.ok(html.includes('energy-boundary-tree'));assert.ok(!html.includes('aria-hidden="true">→'));}
   if(scene.id==='budget'&&variant==='reduced')assert.ok(html.includes('不足 10')&&!html.includes('当前剩余</small><strong>0'));
  }
 });
 const payrollReport=await server.ssrLoadModule('/src/payroll-report-review.js'),payrollReportUI=await server.ssrLoadModule('/src/PayrollReportReview.jsx');
 check('工资报告按独立W原例归约责任、项目和原款，缺源/超付不裁零或重复差额',()=>{
  for(const reference of Object.values(payrollReport.payrollReportSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+reference.path)).digest('hex'),reference.sha256);
  const csv=fs.readFileSync('../../../'+payrollReport.payrollReportSources.cases.path,'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1),expected=Object.fromEntries(csv.map(line=>{const cells=line.split(',');return [cells[0],cells[3]]}));
  const summary=(e,label)=>e.summary.find(r=>r[0]===label)?.[1];
  for(const [variant,w] of [['replacement','W01'],['independent','W02'],['absorbed','W03'],['overpaid','W14']]){
   const e=payrollReport.payrollReportExample('liability',variant);assert.equal(summary(e,'有符号余责'),Number(expected[w]).toFixed(2));assert.equal(e.rows[0].amount,'80.00');assert.equal(summary(e,'同根净已清偿'),'70.00');
   const missingCase=payrollReport.payrollReportExample('liability',variant,true);assert.equal(summary(missingCase,'有符号余责'),null);assert.ok(!missingCase.note.includes('已付70保留'));
  }
  assert.equal(summary(payrollReport.payrollReportExample('liability','draft'),'当前正式责任'),'80.00');assert.equal(summary(payrollReport.payrollReportExample('liability','draft'),'有符号余责'),'10.00');
  const components=payrollReport.payrollReportExample('components','complete');assert.equal(summary(components,'净应付'),Number(expected.W15).toFixed(2));assert.equal(components.rows.find(r=>r.id==='subtract').amount,'10.00');assert.equal(components.rows.find(r=>r.id==='subtract').effect,Number(expected.W16).toFixed(2));assert.equal(components.rows.find(r=>r.id==='not_net').amount,'50.00');
  const payment=payrollReport.payrollReportExample('payments','complete');assert.equal(summary(payment,'同责任净清偿'),Number(expected.W06).toFixed(2));assert.equal(summary(payment,'旧流出款A净工资消费'),Number(expected.W09).toFixed(2));assert.equal(summary(payment,'旧款A未归属余额'),'10.00');
  assert.equal(summary(payrollReport.payrollReportExample('components','complete',true),'净应付'),null);assert.equal(summary(payrollReport.payrollReportExample('payments','complete',true),'旧款A未归属余额'),null);
  assert.equal(payrollReport.payrollReportExample('liability','unsupported').valid,false);
 });
 check('工资三核对视图与七情境保独立例/源责任，负余责及缺项文字可读',()=>{
  for(const spec of payrollReport.payrollReportViews)for(const [example] of spec.cases)for(const missing of [false,true]){
   const e=payrollReport.payrollReportExample(spec.id,example,missing);assert.equal(e.formalEffect,false);assert.ok(e.rows.every(r=>payrollReport.payrollReportSources[r.source]));
   const html=renderToStaticMarkup(React.createElement(payrollReportUI.PayrollReportReview,{source:noop,onSelectSection:noop,initialOpen:true,initialView:spec.id,initialExample:example,initialMissing:missing}));
   assert.ok(html.includes('不读取真实员工或银行明细')&&html.includes('阅读本项原方案')&&html.includes('结构'));
   if(spec.id==='liability'&&example==='overpaid'&&!missing)assert.ok(html.includes('-10.00 CNY')&&html.includes('payroll-overpaid'));
   if(missing){assert.ok(html.includes('未知 / 缺项'));assert.ok(!e.note.startsWith('原款消费 = 70'));}
  }
 });
 const aiUsageReport=await server.ssrLoadModule('/src/ai-usage-report-review.js'),aiUsageReportUI=await server.ssrLoadModule('/src/AIUsageReportReview.jsx');
 check('AI阅读用量按实际请求/当前观察归约，覆盖与贷项修订不重复计账',()=>{
  for(const reference of Object.values(aiUsageReport.aiUsageReportSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+reference.path)).digest('hex'),reference.sha256);
  for(const count of [1,3,5]){
   assert.deepEqual(aiUsageReport.aiUsageReportExample('requests','one',count).ledger,{requestCount:1,input:'1000',cached:'200',output:'300',citationCount:count});
   assert.equal(aiUsageReport.aiUsageReportExample('requests','retry',count).ledger.input,String(1000n+100n));assert.equal(aiUsageReport.aiUsageReportExample('requests','unknown',count).ledger.input,null);
  }
  for(const [variant,input] of [['cumulative','120'],['delta','100'],['corrected','110'],['gap',null]])assert.equal(aiUsageReport.aiUsageReportExample('projection',variant).ledger.currentInput,input);
  for(const [variant,estimate,invoice] of [['complete','1.7000','2.0000'],['no_price',null,'2.0000'],['no_usage',null,'2.0000'],['no_invoice','1.7000',null]]){
   const d=aiUsageReport.aiUsageReportExample('costs',variant);assert.equal(d.ledger.estimate,estimate);assert.equal(d.ledger.invoice,invoice);assert.equal(d.axes.estimate,estimate===null?'incomplete':'complete');assert.equal(d.axes.invoice,invoice===null?'incomplete':'complete');
  }
  for(const [variant,total] of [['account','10.00'],['request','2.00'],['credit_revision','1.30'],['negative','-1.00'],['reassigned','2.00']])assert.equal(aiUsageReport.aiUsageReportExample('invoice',variant).ledger.selected,total);
  assert.equal(aiUsageReport.aiUsageReportExample('requests','one',0).valid,false);assert.equal(aiUsageReport.aiUsageReportExample('invoice','missing').valid,false);
 });
 check('AI四视图16情境读原来源，三完备性/未知/负账单与源结构入口可读',()=>{
  let variants=0;
  for(const spec of aiUsageReport.aiUsageReportViews)for(const [variant] of spec.variants){
   variants++;const d=aiUsageReport.aiUsageReportExample(spec.id,variant);assert.equal(d.formalEffect,false);assert.ok(d.rows.every(r=>aiUsageReport.aiUsageReportSources[r.source]));
   const html=renderToStaticMarkup(React.createElement(aiUsageReportUI.AIUsageReportReview,{source:noop,onSelectSection:noop,initialOpen:true,initialView:spec.id,initialVariant:variant}));
   assert.ok(html.includes('不读取本会话计费')&&html.includes('阅读本项原方案')&&html.includes('结构'));
   if(spec.id==='costs')assert.ok(html.includes('三个独立完整性轴'));
   if(spec.id==='invoice'&&variant==='negative')assert.ok(html.includes('-1.00 USD')&&html.includes('ai-negative-invoice'));
   if((spec.id==='projection'&&variant==='gap')||(spec.id==='requests'&&variant==='unknown')||(spec.id==='costs'&&variant!=='complete'))assert.ok(html.includes('未知'));
  }
  assert.equal(variants,16);
 });
 const documentAccess=await server.ssrLoadModule('/src/document-access-report-review.js'),documentAccessUI=await server.ssrLoadModule('/src/DocumentAccessReportReview.jsx');
 check('文档路径取交并保到期严格边界，拒绝/撤回/缺证不被允许窗绕过',()=>{
  for(const ref of Object.values(documentAccess.documentAccessSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
  assert.equal(documentAccess.documentAccessExample('single',11).expiry,12);assert.equal(documentAccess.documentAccessExample('single',12).readable,false);
  for(const hour of [11,12])for(const id of ['alternatives','one_revoked']){const d=documentAccess.documentAccessExample(id,hour);assert.equal(d.readable,true);assert.equal(d.expiry,14);assert.equal(d.paths[0].end,12);assert.equal(d.paths[1].end,14);assert.equal(d.formalEffect,false);}
  for(const id of ['single','alternatives','one_revoked'])assert.equal(documentAccess.documentAccessExample(id,14).readable,false);
  for(const id of ['deny','missing','withdrawn','approval_only'])for(const hour of [11,12,14]){const d=documentAccess.documentAccessExample(id,hour);assert.equal(d.readable,false);assert.equal(d.expiryState,'not_evaluated');}
  for(const hour of [11,12,14]){const d=documentAccess.documentAccessExample('unbounded',hour);assert.equal(d.readable,true);assert.equal(d.expiryState,'proven_unbounded');assert.equal(d.expiry,null);}
  assert.equal(documentAccess.documentAccessExample('missing',11).state,'未知 / 需补证');assert.equal(documentAccess.documentAccessExample('other',11).valid,false);
 });
 check('文档八情境三时刻路径图保固定日期/非授权/时限与凭证区别及准确结构入口',()=>{
  for(const [id] of documentAccess.documentAccessCases)for(const hour of documentAccess.documentAccessHours){
   const html=renderToStaticMarkup(React.createElement(documentAccessUI.DocumentAccessReportReview,{source:noop,onSelectSection:noop,initialOpen:true,initialCase:id,initialHour:hour}));
   assert.ok(html.includes('固定阅读日2026-10-21')&&html.includes('查看文档读取路径结构')&&html.includes('查看批准步骤结构'));
   assert.ok(html.includes('不是当前决定凭证的最早失效时刻')&&html.includes('没有真实用户/权限图'));
   if(id==='unbounded')assert.ok(html.includes('不适用 / 已证明无有限上限'));
   if(id==='missing')assert.ok(html.includes('未知 / 需补证'));
  }
 });
 const fundsBill=await server.ssrLoadModule('/src/funds-bill-report-review.js'),fundsBillUI=await server.ssrLoadModule('/src/FundsBillReportReview.jsx');
 check('资金票据口径与叶合计分开，缺期初/缺子票/未知观察不补零',()=>{
  for(const ref of Object.values(fundsBill.fundsBillSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
  assert.equal(fundsBill.fundsBillExample('cash','book').ledger.selectedBalance,1150);assert.equal(fundsBill.fundsBillExample('cash','observed').ledger.selectedBalance,1120);assert.equal(fundsBill.fundsBillExample('cash','negative').ledger.selectedBalance,-50);assert.equal(fundsBill.fundsBillExample('cash','missing').ledger.selectedBalance,null);
  for(const variant of ['unsplit','draft','split'])assert.deepEqual(fundsBill.fundsBillExample('lineage',variant).ledger,{face:100,held:100});
  assert.deepEqual(fundsBill.fundsBillExample('lineage','external').ledger,{face:100,held:60});assert.deepEqual(fundsBill.fundsBillExample('lineage','incomplete').ledger,{face:null,held:null});assert.equal(fundsBill.fundsBillExample('lineage','unsplit').nodes.length,1);
  const zero=fundsBill.fundsBillExample('maturity','zero'),unknown=fundsBill.fundsBillExample('maturity','unknown'),admitted=fundsBill.fundsBillExample('maturity','admitted');assert.equal(zero.ledger.observed,0);assert.equal(unknown.ledger.observed,null);assert.equal(zero.ledger.admitted,false);assert.equal(zero.rows.find(r=>r.id==='remaining').value,'未产生 / 尚未当前准入');assert.equal(admitted.ledger.remaining,20);assert.equal(admitted.ledger.newBankInstruction,false);assert.ok(!admitted.rows[0].note.includes('尚未独立准入'));
  assert.equal(fundsBill.fundsBillExample('lineage','unsupported').valid,false);
 });
 check('资金三组13情境保同源分层、拟拆票与当前叶区别及准确结构入口',()=>{
  let count=0;for(const view of fundsBill.fundsBillViews)for(const [variant] of view.variants){count++;const d=fundsBill.fundsBillExample(view.id,variant);assert.equal(d.formalEffect,false);assert.ok(d.rows.every(r=>fundsBill.fundsBillSources[r.source]));
   const html=renderToStaticMarkup(React.createElement(fundsBillUI.FundsBillReportReview,{source:noop,onSelectSection:noop,initialOpen:true,initialView:view.id,initialVariant:variant}));assert.ok(html.includes('不读真实银行或票据')&&html.includes('阅读本项原方案')&&html.includes('结构'));
   if(view.id==='lineage'&&variant==='draft')assert.ok(html.includes('funds-bill-proposed')&&html.includes('拟 60 CNY'));
   if(view.id==='lineage'&&variant==='incomplete')assert.ok(html.includes('当前叶合计未知'));
   if(view.id==='cash'&&variant==='negative')assert.ok(html.includes('-50 CNY'));
  }assert.equal(count,13);
 });
 const qualityScope=await server.ssrLoadModule('/src/quality-scope-report-review.js'),qualityScopeUI=await server.ssrLoadModule('/src/QualityScopeReportReview.jsx');
 check('质量实物集合按许可/限制并集归约，未知交集不推待处置0，未放行根不漏实物',()=>{
  for(const ref of Object.values(qualityScope.qualityScopeSources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
  const overlap=qualityScope.qualityScopeExample('overlap');assert.equal(overlap.counts.physical,100);assert.equal(overlap.counts.ordinary,60);assert.equal(overlap.counts.scope,40);assert.equal(overlap.counts.overlap,20);assert.equal(overlap.counts.admissible,80);assert.equal(overlap.counts.pending,10);
  const restricted=qualityScope.qualityScopeExample('restriction_union');assert.equal(restricted.counts.restrictionSum,40);assert.equal(restricted.counts.held,30);assert.equal(restricted.counts.pending,0);assert.deepEqual(restricted.tiles[8].restrictionNames,['限制1','限制2']);
  const unknown=qualityScope.qualityScopeExample('unknown');assert.equal(unknown.counts.physical,100);assert.equal(unknown.counts.ordinary,60);assert.equal(unknown.counts.scope,40);assert.equal(unknown.counts.overlap,null);assert.equal(unknown.counts.pending,null);assert.ok(unknown.tiles.every(t=>t.ordinary===null&&t.scope===null&&t.held===null));assert.equal(qualityScope.qualityTileMatches(unknown.tiles[0],'ordinary'),false);
  const root=qualityScope.qualityScopeExample('unreleased');assert.equal(root.counts.physical,100);assert.equal(root.counts.pending,100);assert.equal(root.counts.ordinary,0);
  const changed=qualityScope.qualityScopeExample('new_hold');assert.equal(changed.counts.physical,100);assert.equal(changed.counts.ordinary,50);assert.equal(changed.counts.held,20);
  assert.equal(qualityScope.qualityScopeExample('unknown','other').valid,false);
 });
 check('质量六情境两实物根可读，十格只示意且不发放行/移库，未知身份不高亮许可',()=>{
  for(const [caseId] of qualityScope.qualityScopeCases)for(const kind of ['stock','custody']){
   const d=qualityScope.qualityScopeExample(caseId,kind);assert.equal(d.formalEffect,false);assert.equal(d.tiles.reduce((n,t)=>n+t.quantity,0),100);
   const html=renderToStaticMarkup(React.createElement(qualityScopeUI.QualityScopeReportReview,{source:noop,onSelectSection:noop,initialOpen:true,initialCase:caseId,initialKind:kind}));assert.ok(html.includes('每格仅为10 kg教学片段')&&html.includes('不是实物标签')&&html.includes('查看实物范围评价结构'));
   if(caseId==='unknown'){assert.ok(html.includes('质量集合')||html.includes('质量集合阅读情境'));assert.ok(html.includes('交集未证')&&html.includes('未知 / 需补证'));}
   if(caseId==='unreleased')assert.ok(html.includes('待处置100 kg'));
  }
 });
 check('首页六节点连线与自己的端点对应，不错继承十五节点索引',()=>{
  const d=flowDesign.overviewFlowDefinition;
  assert.deepEqual(d.pages,['SAL-01','ENG-02','PLN-02','SHOP-02','WH-04','FIN-03']);
  assert.equal(d.kinds.length,d.pages.length-1);
  assert.equal(d.kinds[3],'执行与库存 / 质量另核');assert.equal(d.kinds[4],'交付来源 / 结算后核销');
  assert.notDeepEqual(d.kinds,flowDesign.flowDefinitions[0].kinds.slice(0,5));
 });
 check('深入图206条交接保两侧准确节点和原说明，换场景越界不借上一段',()=>{
  let total=0;
  for(const [selected,scenes] of Object.entries(pathUI.domainPaths))for(let sceneIndex=0;sceneIndex<scenes.length;sceneIndex++){
   const scene=scenes[sceneIndex];
   assert.equal(pathUI.domainPathHandoff(scene,999).index,0);
   for(let edge=0;edge<scene.edges.length;edge++){
    total++;const handoff=pathUI.domainPathHandoff(scene,edge);assert.equal(handoff.from,scene.steps[edge]);assert.equal(handoff.to,scene.steps[edge+1]);assert.equal(handoff.meaning,scene.edges[edge]);
    const html=renderToStaticMarkup(React.createElement(pathUI.DomainPaths,{...ctx,selected,initialSceneIndex:sceneIndex,initialHandoffIndex:edge,client:'mobile'}));
    assert.ok(html.includes('当前交接阅读卡')&&html.includes('交出节点依据')&&html.includes('接手节点依据'));
    assert.ok(html.includes('不自动携带评审对象'));assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
   }
  }assert.equal(total,206);assert.equal(pathUI.domainPathHandoff(null),null);
 });
 const orderStory=await server.ssrLoadModule('/src/order-story-review.js'),orderStoryUI=await server.ssrLoadModule('/src/OrderJourneyReview.jsx');
 check('方案54原例贯通1000件与返工100不重复、两批归零但不关账',()=>{
  const raw=fs.readFileSync('../../../docs/system/新MES系统设计/全波次设计附件/U4设计算例预期结果.csv','utf8');assert.ok(raw.includes('900-600+100-400=0')&&raw.includes('首次产出不重复加100'));
  for(const ref of Object.values(orderStory.orderStorySources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
  const q=orderStory.orderStoryReview('normal',3).facts,a=orderStory.orderStoryReview('normal',4).facts,b=orderStory.orderStoryReview('normal',5).facts,c=orderStory.orderStoryReview('normal',6).facts;
  assert.equal(q.firstGoodTotal+q.isolated+q.scrapCumulative,1020);assert.equal(a.goodUnshipped,300);assert.equal(b.goodUnshipped,400);assert.equal(b.firstGoodTotal,1000);assert.equal(b.reworkHandled,100);assert.equal(b.reported,1020);assert.equal(c.goodUnshipped,0);assert.equal(c.shipped,1000);
  assert.equal(c.netReceivable,null);assert.equal(c.outstanding,null);
 });
 check('教学款登记不代核销：6000到账应收仍10000，次款4000到账应收仍4000',()=>{
  const settlement=orderStory.orderStoryReview('normal',7).facts,received=orderStory.orderStoryReview('normal',8).facts,allocated=orderStory.orderStoryReview('normal',9).facts,received2=orderStory.orderStoryReview('normal',10).facts,final=orderStory.orderStoryReview('normal',11).facts;
  assert.equal(settlement.outstanding,10000);assert.equal(received.registered,6000);assert.equal(received.outstanding,10000);assert.equal(received.allocated,0);assert.equal(received.unallocated,6000);
  assert.equal(allocated.outstanding,4000);assert.equal(allocated.unallocated,0);assert.equal(received2.registered,10000);assert.equal(received2.outstanding,4000);assert.equal(received2.unallocated,4000);
  assert.equal(final.outstanding,0);assert.equal(final.registered,10000);assert.equal(final.allocated,10000);assert.equal(final.unallocated,0);
 });
 check('首批未知保前已知、后续未推进不填正常结果，R2和拒删不改原教学事实',()=>{
  const u=orderStory.orderStoryReview('unknown',4);assert.equal(u.state,'unknown');assert.equal(u.facts.goodUnshipped,null);assert.equal(u.facts.shipped,null);assert.equal(u.facts.reported,1020);assert.equal(u.facts.firstGoodTotal,900);assert.equal(u.arithmetic[0].value,900);assert.equal(u.arithmetic[1].value,null);
  const future=orderStory.orderStoryReview('unknown',11);assert.equal(future.state,'not_started');assert.equal(future.index,4);assert.equal(future.facts.netReceivable,null);assert.equal(future.facts.registered,0);assert.equal(future.arithmetic[3].state,'not_started');assert.equal(future.arithmetic[3].value,null);
  for(let step=0;step<12;step++)for(const id of ['revision','delete_rejected','ai_off']){
   const d=orderStory.orderStoryReview(id,step),normal=orderStory.orderStoryReview('normal',step);assert.equal(d.facts.engineering,'R1');assert.equal(d.facts.goodUnshipped,normal.facts.goodUnshipped);assert.equal(d.facts.outstanding,normal.facts.outstanding);assert.equal(d.formalEffect,false);
  }
 });
 check('贯通样例十二截点五分支可读，岗位存在而不把故事身份注入工作区',()=>{
  for(const step of orderStory.orderStorySteps)for(const pageId of step.pages)assert.ok(data.pages.some(p=>p.pageId===pageId));
  for(const [initialCase] of orderStory.orderStoryCases)for(let initialStep=0;initialStep<12;initialStep++){
   const html=renderToStaticMarkup(React.createElement(orderStoryUI.OrderJourneyReview,{...ctx,initialCase,initialStep,initialOpen:true}));assert.ok(html.includes('同一教学订单')&&html.includes('只核不含税')&&html.includes('预写的方案说明'));assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
   if(initialCase==='unknown'&&initialStep>4)assert.ok(html.includes('本分支没有继续执行'));
  }
 });
 const returnStory=await server.ssrLoadModule('/src/return-story-review.js'),returnStoryUI=await server.ssrLoadModule('/src/ReturnJourneyReview.jsx');
 check('退货实际40与来源20/10/10、权利两轴分开；许可不实收',()=>{
  const a=returnStory.returnStoryReview('authorized');assert.equal(a.authorization,50);assert.equal(a.actual,0);assert.equal(a.authorizationRemaining,50);assert.equal(a.originalReturnStockCredit,0);
  const d=returnStory.returnStoryReview('partial_sources');assert.deepEqual(d.sources,{accepted:20,unreceived:10,pending:10});assert.equal(d.actual,40);assert.equal(d.authorizationUse,40);assert.equal(d.authorizationRemaining,10);assert.equal(d.qualityState,'pending');
  const full=returnStory.returnStoryReview('quantity_complete'),held=returnStory.returnStoryReview('rights_held');assert.equal(full.sources.pending,0);assert.equal(full.qualityState,'pending');assert.equal(held.qualityState,'resolved');assert.equal(held.currentOrdinaryRelease,'not_inferred');
 });
 check('处置30不二次收40、只认现行三去向与受限客户条件',()=>{
  const bundle=JSON.parse(fs.readFileSync('../../../'+returnStory.returnStorySources.input.path,'utf8'));const payload=bundle.$defs['business.AV458-c25bfb8b68cd0428abe5'].properties.payload;
  assert.deepEqual(returnStory.returnStoryPurposes.map(x=>x[0]),payload.properties.purpose.enum);assert.equal(payload.allOf[0].if.properties.purpose.const,'restricted_use');assert.ok(payload.allOf[0].then.required.includes('customerId'));assert.ok(payload.allOf[0].else.not.required.includes('customerId'));
  for(const [purpose] of returnStory.returnStoryPurposes){const decision=returnStory.returnStoryReview('decision',purpose),applied=returnStory.returnStoryReview('applied',purpose);assert.equal(decision.disposed,0);assert.equal(decision.undisposed,40);assert.equal(applied.actual,40);assert.equal(applied.disposed,30);assert.equal(applied.undisposed,10);assert.equal(applied.secondActualReturn,0);assert.equal(applied.originalReturnStockCredit,40);assert.equal(applied.baseline.originalFirstShipment,600);assert.equal(applied.contractReopened,false);assert.equal(applied.financialEffectAutomaticallyCreated,false);}
 });
 check('现场40观察不被登记unknown抹去，也不补正式库存或授权履行',()=>{
  const d=returnStory.returnStoryReview('unknown');assert.equal(d.observed,40);assert.equal(d.actual,null);assert.equal(d.originalReturnStockCredit,null);assert.equal(d.authorizationUse,null);assert.equal(d.authorizationRemaining,null);assert.deepEqual(d.sources,{accepted:null,unreceived:null,pending:null});assert.equal(d.disposed,0);assert.equal(d.secondActualReturn,0);
  const guard=fs.readFileSync('../../../docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/returnRoles353/十八项四退货命令原量来源与权利守卫.csv','utf8');assert.ok(guard.includes('缺ack记录不证明未签')&&guard.includes('quality complete也不自动判合格')&&guard.includes('unknown先key对账'));
 });
 check('退货八截点三去向24阅读组合，来源指纹准确且无新增执行按钮',()=>{
  for(const ref of Object.values(returnStory.returnStorySources))assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
  for(const [initialCase] of returnStory.returnStoryCases)for(const [initialPurpose] of returnStory.returnStoryPurposes){const html=renderToStaticMarkup(React.createElement(returnStoryUI.ReturnJourneyReview,{source:noop,initialOpen:true,initialCase,initialPurpose}));assert.ok(html.includes('本轮合成')&&html.includes('准确处置去向与条件'));assert.ok(html.includes('处置造成的第二次实退'));assert.ok(!html.includes('一键恢复'));if(initialCase==='applied'&&initialPurpose==='restricted_use')assert.ok(html.includes('客户A（教学名，非真实ID）'));if(initialCase==='unknown')assert.ok(html.includes('不把三类补0'));}
 });
 const returnFormPresentation=await server.ssrLoadModule('/src/return-disposition-presentation.js');
 check('退货处置当前三去向中文且客户仅受限必填，原Schema不改',()=>{
  const form=forms.actions.find(f=>f.code==='return.dispose'),before=JSON.stringify(form),purpose=form.fields.find(f=>f.path==='payload.purpose'),customer=form.fields.find(f=>f.path==='payload.customerId');
  assert.equal(returnFormPresentation.isReturnDispositionForm(form),true);assert.equal(customer.required,false);
  assert.deepEqual(purpose.constraints.enum,['rework','restricted_use','scrap']);for(const value of purpose.constraints.enum)assert.ok(returnFormPresentation.returnDispositionOption(purpose,value));
  const restricted=returnFormPresentation.returnDispositionRows(form,{'payload.purpose':'"restricted_use"'});assert.equal(restricted.find(f=>f.path==='payload.customerId').required,true);
  for(const value of ['"rework"','"scrap"',''])assert.ok(!returnFormPresentation.returnDispositionRows(form,{'payload.purpose':value}).some(f=>f.path==='payload.customerId'));
  assert.equal(JSON.stringify(form),before);assert.equal(businessFormUI.fieldLabel(form.fields.find(f=>f.path==='payload.salesReturn')),'原已实收退货单');
  const changed={...form,fields:form.fields.map(f=>f.path==='payload.purpose'?{...f,source:{...f.source,sha256:'new_source'}}:f)};assert.equal(returnFormPresentation.isReturnDispositionForm(changed),false);
 });
 check('切非受限去向只清本次客户试填，装载旧值只提醒且保其它0/false/原行',()=>{
  const form=forms.actions.find(f=>f.code==='return.dispose'),values={'payload.purpose':'"restricted_use"','payload.customerId':'DEMO-CUSTOMER','payload.quantity.value':'0','row0:payload.returnLines[].quantity.value':'0',keepFalse:false},before=JSON.stringify(values);
  const changes=returnFormPresentation.returnDispositionTrialChanges(form,values,'payload.purpose','"rework"');assert.equal(changes.length,2);assert.equal(JSON.stringify(values),before);
  const next={...values};for(const {key,value} of changes){if(value===undefined)delete next[key];else next[key]=value;}
  assert.equal(next['payload.quantity.value'],'0');assert.equal(next['row0:payload.returnLines[].quantity.value'],'0');assert.equal(next.keepFalse,false);assert.ok(!Object.hasOwn(next,'payload.customerId'));
  const legacy={...values,'payload.purpose':'"scrap"'};assert.equal(returnFormPresentation.returnDispositionStaleCustomer(legacy),true);assert.ok(Object.hasOwn(legacy,'payload.customerId'));
  assert.equal(returnFormPresentation.returnDispositionTrialChanges(forms.actions.find(f=>f.code==='order.createDraft'),values,'payload.purpose','"rework"').length,1);
 });
 check('实际表单读图无salesReturn/dispositionDecision裸组名，受限客户条件可见且无自动合格',()=>{
  const form=forms.actions.find(f=>f.code==='return.dispose');
  for(const value of ['"rework"','"restricted_use"','"scrap"','']){
   const html=renderToStaticMarkup(React.createElement(businessFormUI.BusinessForm,{form,values:{'payload.purpose':value},onChange:noop}));
   assert.ok(html.includes('原已实收退货单')&&html.includes('已批准质量处置决定')&&html.includes('本次受控去向'));
   assert.equal(html.includes('<span>受限使用获准客户</span>'),value==='"restricted_use"');assert.ok(html.includes('未核真实决定/库存或完整提交资格'));
  }
 });
 const rowBranchUI=await server.ssrLoadModule('/src/form-row-branches.js'),receiptPresentation=await server.ssrLoadModule('/src/return-receipt-presentation.js');
 check('对象分支必须绑定每一级数组，深层不借外层行号或猜第1行',()=>{
  assert.equal(rowBranchUI.rowBranchBinding('','payload.lines[].qualityResolution'),null);
  assert.equal(rowBranchUI.rowBranchBinding('row0:','payload.lines[].physicalSelection.units[].selection'),null);
  assert.deepEqual(rowBranchUI.rowBranchBinding('row0:row1:','payload.lines[].physicalSelection.units[].selection'),{prefix:'row0:row1:',row:2,ancestorRows:[1,2]});assert.equal(rowBranchUI.rowBranchLabel(rowBranchUI.rowBranchBinding('row0:row1:','payload.lines[].physicalSelection.units[].selection')),'第1行 / 子行2');
  for(const prefix of ['row01:','xrow0:','row9007199254740991:'])assert.equal(rowBranchUI.rowBranchBinding(prefix,'payload.lines[].qualityResolution'),null);
 });
 check('现行71动作149对象分支位置结构可定位，不冒业务语义或全浏览器通过',()=>{
  const positions=[];
  for(const form of forms.actions)for(const field of form.fields){
   if(field.type!=='union'||!field.path.includes('[]')||field.path.endsWith('[]'))continue;
   const depth=(field.path.match(/\[\]/g)||[]).length,prefix='row0:'.repeat(depth),binding=rowBranchUI.inlineRowBranches(field,form.branches,prefix);
   if(!binding)continue;positions.push({unit:form.unit,path:field.path});assert.equal(binding.ancestorRows.length,depth);assert.ok(binding.branches.every(b=>b.at===field.path&&b.kind==='oneOf'));
   assert.equal(rowBranchUI.inlineRowBranches(field,form.branches,''),null);
  }
  assert.equal(positions.length,149);assert.equal(new Set(positions.map(p=>p.unit)).size,71);
 });
 check('退货两原行对象分支分别呈现，准确模式中文且固定值仅写所选行',()=>{
  const form=forms.actions.find(f=>f.code==='return.receiveIsolated'),b=form.branches.find(b=>b.at==='payload.lines[].qualityResolution');
  const values={'row0:payload.lines[].qualityResolution.mode':'"pending"','row1:payload.lines[].quantity.value':'0'},before=JSON.stringify(values);
  const variant=b.variants[1],changes=branchState.branchTrialChanges(variant,values,'row1:');assert.ok(changes.some(c=>c.key==='row1:payload.lines[].qualityResolution.mode'&&c.after==='"resolve"'));assert.ok(changes.every(c=>c.key.startsWith('row1:')));assert.equal(JSON.stringify(values),before);
  const html=renderToStaticMarkup(React.createElement(businessFormUI.BusinessForm,{form,values,onChange:noop}));assert.ok(html.includes('data-row-branch-path="payload.lines[].qualityResolution"'));assert.ok(html.includes('data-review-row-prefix="row0:"')&&html.includes('data-review-row-prefix="row1:"'));assert.ok(html.includes('本行原质量权利归属')&&html.includes('原权利待核，仍隔离'));
  assert.equal(receiptPresentation.returnReceiptLabel({...form.fields.find(f=>f.path===b.at),source:{path:'other'}}),'');assert.equal(receiptPresentation.returnReceiptLabel(form.fields.find(f=>f.path==='payload.lines[].reasonCode')),'本行退货原因');
 });
 check('封闭对象换模式明确列旧原因/证据，采用前不改原值且只影响指定原行',()=>{
  const form=forms.actions.find(f=>f.code==='return.receiveIsolated'),b=form.branches.find(b=>b.at==='payload.lines[].qualityResolution'),v=b.variants[1];
  const values={'row0:payload.lines[].qualityResolution.mode':'"pending"','row0:payload.lines[].qualityResolution.reasonCode':'"source_evidence_missing"','row0:payload.lines[].qualityResolution.evidence.documentRevisionId':'DEMO-EVIDENCE','row0:payload.lines[].qualityResolution.evidence.contentDigest':'a'.repeat(64),'row1:payload.lines[].qualityResolution.mode':'"pending"','row0:payload.lines[].quantity.value':'0',keepFalse:false};
  const before=JSON.stringify(values),review=branchState.closedBranchTrialReview(b,v,values,'row0:');assert.equal(review.supported,true);assert.equal(review.changes.length,3);assert.ok(review.changes.every(c=>c.key.startsWith('row0:payload.lines[].qualityResolution.')));assert.equal(JSON.stringify(values),before);
  const changes=[...branchState.branchTrialChanges(v,values,'row0:'),...review.changes],after={...values};for(const c of changes){if(c.after===undefined)delete after[c.key];else after[c.key]=c.after;}
  assert.equal(after['row0:payload.lines[].qualityResolution.mode'],'"resolve"');assert.equal(after['row1:payload.lines[].qualityResolution.mode'],'"pending"');assert.equal(after['row0:payload.lines[].quantity.value'],'0');assert.equal(after.keepFalse,false);assert.equal(branchState.canUndoTrialChanges(changes,after),true);
  after.laterOther='new';for(const c of changes){if(c.before===undefined)delete after[c.key];else after[c.key]=c.before;}assert.equal(after['row0:payload.lines[].qualityResolution.evidence.documentRevisionId'],'DEMO-EVIDENCE');assert.equal(after.laterOther,'new');
 });
 check('移除旧标签分支含子行/标量数组，仅选中父行；未知字段和别行不猜删',()=>{
  const form=forms.actions.find(f=>f.code==='return.receiveIsolated'),b=form.branches.find(b=>b.at==='payload.lines[].physicalSelection'),v=b.variants[1];
  const values={'row1:row0:payload.lines[].physicalSelection.units[].tagCode':'TAG-A','row1:row1:payload.lines[].physicalSelection.units[].selection.from':'0','row0:row0:payload.lines[].physicalSelection.units[].tagCode':'OTHER','row1:payload.lines[].physicalSelection.eligibilityPolicyRevisionId':'POLICY','row1:payload.lines[].physicalSelection.futureUnknown':'keep'};
  const r=branchState.closedBranchTrialReview(b,v,values,'row1:');assert.equal(r.supported,true);assert.equal(r.changes.length,2);assert.ok(r.changes.every(c=>c.key.startsWith('row1:row')));assert.equal(values['row0:row0:payload.lines[].physicalSelection.units[].tagCode'],'OTHER');assert.ok(!r.changes.some(c=>c.key.endsWith('futureUnknown')));
  const back=branchState.closedBranchTrialReview(b,b.variants[0],{'row1:payload.lines[].physicalSelection.homogeneityEvidenceDocumentRevisionIds[0]':'PROOF'},'row1:');assert.equal(back.changes.length,1);
 });
 check('引用/模式属性/复杂组合不推断清除，撤销不得覆盖后来修改；906变体仅结构范围',()=>{
  const form=forms.actions.find(f=>f.code==='return.receiveIsolated'),b=form.branches.find(b=>b.at==='payload.lines[].qualityResolution'),v=b.variants[1],values={'row0:payload.lines[].qualityResolution.reasonCode':'old'};
  for(const schema of [{'$ref':'urn:unknown'},{...b.schema[1],patternProperties:{'^extra':{type:'string'}}},{...b.schema[1],allOf:[]}]){
   const changed={...b,schema:[b.schema[0],schema]};assert.equal(branchState.closedBranchTrialReview(changed,v,values,'row0:').supported,false);assert.deepEqual(branchState.closedBranchTrialReview(changed,v,values,'row0:').changes,[]);
  }
  assert.equal(branchState.closedBranchTrialReview(b,v,values,'').supported,false);
  const changes=[{key:'x',before:'old',after:undefined}];assert.equal(branchState.canUndoTrialChanges(changes,{}),true);assert.equal(branchState.canUndoTrialChanges(changes,{x:'new'}),false);
  const seen=new Set(),units=new Set();function walk(f,branches){for(const b of branches){if(b.kind==='oneOf'&&b.at.includes('[]'))for(const v of b.variants||[]){if(branchState.closedBranchTrialReview(b,v,{},'row0:'.repeat((b.at.match(/\[\]/g)||[]).length)).supported){const root=v.fields.find(x=>x.path===b.at);seen.add(f.unit+'|'+b.at+'|'+root.source?.pointer+'|'+v.index);units.add(f.unit);}}for(const v of b.variants||[])walk(f,v.branches||[]);}}
  for(const f of forms.actions)walk(f,f.branches);assert.equal(seen.size,906);assert.equal(units.size,92);
 });
 const arrayPresentation=await server.ssrLoadModule('/src/form-array-state.js'),arrayTreeUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('订单承诺变更对象分支不再附加整行普通文本输入；原分支和来源不变',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),before=JSON.stringify(form),path='payload.commitmentChanges';
  assert.equal(arrayPresentation.arrayItemPresentation(form.fields,path,form.branches).kind,'branch');
  const html=renderToStaticMarkup(React.createElement(arrayTreeUI.FieldTree,{rows:form.fields.filter(f=>f.path===path||f.path.startsWith(path+'[]')),parent:'payload',values:{},onChange:noop,branchCatalog:form.branches}));
  assert.ok(html.includes('阅读原契约分支'));assert.ok(html.includes('选择一个分支查看'));assert.ok(!html.includes('填写演示值；未知保持未知'));assert.equal(JSON.stringify(form),before);
 });
 check('真实简单数组保留成员类型约束与原键，空对象和未解析成员不冒文本输入',()=>{
  const path='payload.labels',parent={path,type:'array',constraints:{}},item={path:path+'[]',type:'string',constraints:{maxLength:20},source:{path:'fixture'}};
  const seen=arrayPresentation.arrayItemPresentation([parent,item],path);assert.equal(seen.kind,'scalar');assert.equal(seen.field,item);
  const html=renderToStaticMarkup(React.createElement(arrayTreeUI.FieldTree,{rows:[parent,item],parent:'payload',values:{[path+'[0]']:'原文本0'},onChange:noop}));assert.ok(html.includes('原文本0'));assert.ok(html.includes('填写演示值；未知保持未知'));
  const empty=renderToStaticMarkup(React.createElement(arrayTreeUI.FieldTree,{rows:[parent,{...item,type:'object'}],parent:'payload',values:{},onChange:noop}));assert.ok(empty.includes('本行是对象'));assert.ok(!empty.includes('<input'));
  const unresolved=renderToStaticMarkup(React.createElement(arrayTreeUI.FieldTree,{rows:[parent],parent:'payload',values:{},onChange:noop}));assert.ok(unresolved.includes('不以普通文本代填'));assert.ok(!unresolved.includes('<input'));
 });
 const orderChangePresentation=await server.ssrLoadModule('/src/order-change-presentation.js');
 check('订单变更仅准确原件应用中文标签与七种分支名称，不更改固定值或原约束',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),before=JSON.stringify(form),b=form.branches.find(b=>b.at==='payload.commitmentChanges[]'),line=form.branches.find(b=>b.at==='payload.lineChanges[]');
  assert.deepEqual(b.variants.map(v=>orderChangePresentation.orderChangeBranchTitle(b,v)),['新增交付承诺','修订原交付承诺','退休原交付承诺']);
  assert.deepEqual(line.variants.map(v=>orderChangePresentation.orderChangeBranchTitle(line,v)),['变更订单行数量','变更订单行交付日','变更工程修订','变更价格政策']);
  const field=b.variants[0].fields.find(f=>f.path.endsWith('.clientBatchKey'));assert.equal(arrayTreeUI.fieldLabel(field),'本次新增批次关联键');assert.equal(arrayTreeUI.fieldLabel({...field,path:'row1:'+field.path}),'第2行 / 本次新增批次关联键');
  assert.ok(arrayTreeUI.fieldBusinessHint(field).includes('不是已有承诺系列ID'));assert.ok(orderChangePresentation.orderChangeHint(b.variants[1].fields.find(f=>f.path.endsWith('.quantity'))).includes('绝对承诺量'));
  assert.equal(orderChangePresentation.orderChangeLabel({...field,source:{...field.source,sha256:'changed'}}),'');assert.equal(orderChangePresentation.orderChangeLabel({...field,source:{...field.source,pointer:'/$defs/other'}}),'');assert.equal(orderChangePresentation.orderChangeLabel({...field,source:{...field.source,path:'another.schema.json'}}),'');assert.equal(JSON.stringify(form),before);
 });
 check('订单变更整表SSR显示中文结构名称，真实原字段和不同行固定值保留',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),html=renderToStaticMarkup(React.createElement(arrayTreeUI.BusinessForm,{form,values:{'payload.requestedEffectiveAt':'2026-10-23T09:00:00+08:00'},onChange:noop}));
  assert.ok(html.includes('数量变更时必填；其它种类不填写'));assert.ok(html.includes('工程修订变更时必填；其它种类不填写'));
  for(const text of ['交付承诺变更明细','申请生效时刻','本次变更政策固定修订','原影响预览内容凭据'])assert.ok(html.includes(text));assert.ok(html.includes('2026-10-23T09:00:00+08:00'));
  const branch=form.branches.find(b=>b.at==='payload.commitmentChanges[]');for(const variant of branch.variants){const field=variant.fields.find(f=>f.path.endsWith('.kind'));assert.ok(orderChangePresentation.orderChangeOption(field,field.constraints.const));}
 });
 const orderFixedRef=await server.ssrLoadModule('/src/order-change-reference.js'),orderFixedRefUI=await server.ssrLoadModule('/src/OrderChangeReferencePicker.jsx');
 check('订单固定引用三项成组保存，原行隔离、缺项拒选、旧整项不自动覆盖',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),field=form.branches.find(b=>b.at==='payload.commitmentChanges[]').variants[1].fields.find(f=>f.path.endsWith('.previousCommitment'));
  const values={['row0:'+field.path]:'OLD-OPAQUE',['row1:'+field.path+'.id']:'OTHER','unrelated':false},before=JSON.stringify(values);assert.equal(orderFixedRef.orderChangeReferenceReview(field,values,'row0:').hasLegacy,true);assert.equal(JSON.stringify(values),before);
  assert.deepEqual(orderFixedRef.orderChangeReferenceChanges(field,'row0:','incomplete'),[]);assert.deepEqual(orderFixedRef.orderChangeReferenceChanges({...field,source:{...field.source,sha256:'changed'}},'row0:','A'),[]);
  for(const c of orderFixedRef.orderChangeReferenceChanges(field,'row0:','A')){if(c.value===undefined)delete values[c.key];else values[c.key]=c.value;}
  assert.equal(values['row0:'+field.path],undefined);assert.equal(values['row1:'+field.path+'.id'],'OTHER');assert.equal(values.unrelated,false);assert.equal(orderFixedRef.orderChangeReferenceReview(field,values,'row0:').selected.revision,'R03');
  for(const c of orderFixedRef.clearOrderChangeReference(field,'row0:'))delete values[c.key];assert.equal(values['row1:'+field.path+'.id'],'OTHER');assert.equal(orderFixedRef.orderChangeReferenceReview(field,values,'row0:').hasPartial,false);
 });
 check('固定稿摘要确对合成原正文，R04存在不改原R03，回看三项不冒真实关系',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),policy=form.fields.find(f=>f.path==='payload.changePolicyRevision');
  const previous=form.branches.find(b=>b.at==='payload.commitmentChanges[]').variants[1].fields.find(f=>f.path.endsWith('.previousCommitment'));
  for(const field of [policy,previous])for(const r of orderFixedRef.orderChangeReferenceCandidates(field).filter(r=>r.available)){assert.equal(createHash('sha256').update(JSON.stringify(r.content)).digest('hex'),r.contentDigest);assert.match(r.id,/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);assert.equal(r.content.prototypeOnly,true);}
  const values=Object.fromEntries(orderFixedRef.orderChangeReferenceChanges(policy,'','A').filter(c=>c.value!==undefined).map(c=>[c.key,c.value]));const before=JSON.stringify(values),html=renderToStaticMarkup(React.createElement(orderFixedRefUI.OrderChangeReferencePicker,{field:policy,label:'本次变更政策固定修订',values,onChange:noop}));assert.ok(html.includes('已选固定稿示例甲'));assert.ok(html.includes('内容结构修订标识'));assert.ok(html.includes('原内容摘要'));assert.ok(html.includes('尚未核实与本订单'));assert.equal(orderFixedRef.orderChangeReferenceReview(policy,values).selected.revision,'R03');assert.equal(JSON.stringify(values),before);
 });
 const summaryProjection=await server.ssrLoadModule('/src/review-input-summary.js'),summaryView=await server.ssrLoadModule('/src/ReviewInputSummary.jsx');
 check('预览按准确原表单解释业务名和原行，固定引用三项成组且原值不改',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),source={...form.rootSource,projection:form.selection,adoptedDifferences:[]},field=form.branches.find(b=>b.at==='payload.commitmentChanges[]').variants[1].fields.find(f=>f.path.endsWith('.previousCommitment'));
  const values=Object.fromEntries(orderFixedRef.orderChangeReferenceChanges(field,'row1:','A').filter(c=>c.value!==undefined).map(c=>[c.key,c.value]));values['row1:payload.commitmentChanges[].kind']='"revise"';values.object='DEMO';const before=JSON.stringify(values),rows=summaryProjection.reviewInputSummaryRows(form,values,source);
  assert.equal(rows.sourceMatched,true);assert.equal(rows.rows.length,2);assert.equal(rows.rows[0].kind,'fixed_reference');assert.equal(rows.rows[0].entries.length,3);assert.equal(rows.rows[0].rowLabel,'第2行');
  const html=renderToStaticMarkup(React.createElement(summaryView.ReviewInputSummary,{form,formSource:source,values}));assert.ok(html.includes('第2行 / 原承诺固定内容'));assert.ok(html.includes('固定稿示例甲'));assert.ok(html.includes('修订原交付承诺'));assert.ok(html.includes(values['row1:'+field.path+'.contentDigest']));assert.equal(JSON.stringify(values),before);
 });
 check('早期/变源表单不借当前定义解释原unknown，0 false NULL空白分别保留',()=>{
  const form=forms.actions.find(f=>f.code==='order.requestChange'),source={...form.rootSource,projection:form.selection,adoptedDifferences:[]},values={'row0:payload.commitmentChanges[].previousCommitment.id':'OLD-ID','original.zero':0,'original.false':false,'original.null':null,'original.empty':''},before=JSON.stringify(values);
  for(const provenance of [undefined,{...source,sha256:'changed'},{...source,pointer:'other'},{...source,projection:'other'},{...source,adoptedDifferences:[{path:'different'}]}]){const summary=summaryProjection.reviewInputSummaryRows(form,values,provenance);assert.equal(summary.sourceMatched,false);assert.ok(summary.rows.every(r=>r.kind==='field'&&!r.field));const html=renderToStaticMarkup(React.createElement(summaryView.ReviewInputSummary,{form,formSource:provenance,values}));for(const text of ['不借今天字段定义','>0<','否（false）','明确空值（NULL）','空白试填','OLD-ID'])assert.ok(html.includes(text));}
  assert.equal(JSON.stringify(values),before);assert.equal(summaryProjection.trialRowLabel('row1:row2:payload.lines[].tags[0]'),'第2行 / 子行3 / 成员1');
  assert.equal(forms.actions.filter(f=>f.rootSource.pointer==='').length,21);for(const f of forms.actions)assert.equal(summaryProjection.summarySourceMatches(f,{...f.rootSource,projection:f.selection,adoptedDifferences:(f.selectedDeltas||[]).map(d=>d.source),semanticDelta:f.semanticDelta?.source}),true);
 });
 const changeHandoff=await server.ssrLoadModule('/src/order-change-handoff-review.js');
 check('订单冻结/应用响应按原command核来源与两种效力，三映射保准确必填字段',()=>{
  const sources=JSON.parse(fs.readFileSync('src/order-change-result-sources.json','utf8'));
  for(const [kind,rec] of Object.entries(sources)){const bytes=fs.readFileSync('../../../'+rec.source.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),rec.source.sha256);let node=JSON.parse(bytes);for(const key of rec.source.pointer.slice(1).split('/').map(x=>x.replaceAll('~1','/').replaceAll('~0','~')))node=node[key];assert.deepEqual(rec.schema,node);assert.equal(node.properties.receipt.properties.commandCode.const,rec.code);assert.equal(node.properties.status.const,'completed');assert.equal(node.properties.receipt.properties.resultKind.const,kind==='request'?'requested':'posted');}
  const applied=changeHandoff.orderChangeHandoffReview('applied');for(const [key,rows] of Object.entries(applied.mappings)){const required=sources.apply.schema.properties.result.properties[key].items.required;assert.equal(rows.length,1);for(const row of rows)assert.deepEqual(Object.keys(row).sort(),[...required].sort());}
  assert.ok(!sources.apply.schema.properties.result.properties.revisedCommitments.items.properties.quantity);assert.ok(!sources.apply.schema.properties.result.properties.hasMore);
 });
 check('六变更截点保申请/批准/应用分责；部分映射与未知不补空或0，教学不串其它对象',()=>{
  for(const [key] of changeHandoff.orderChangeCutpoints){const r=changeHandoff.orderChangeHandoffReview(key);assert.equal(r.prototypeOnly,true);assert.equal(r.request.receiptKind,'requested');assert.equal(r.canAssumeAllMapped,key==='applied');if(key!=='applied'){assert.equal(r.actualAppliedQuantity,null);assert.equal(r.actualAppliedRemaining,null);}}
  const unknown=changeHandoff.orderChangeHandoffReview('unknown');assert.equal(unknown.application.receiptKind,null);assert.ok(Object.values(unknown.mappings).every(x=>x===null));
  const partial=changeHandoff.orderChangeHandoffReview('partial');assert.equal(partial.application.receiptKind,'posted');assert.equal(partial.mappings.newCommitmentSeries.length,1);assert.equal(partial.mappings.revisedCommitments,null);assert.equal(partial.mappings.retiredSeries,null);assert.equal(partial.mappingsComplete,false);
  const changed=changeHandoff.orderChangeHandoffReview('changed');assert.equal(changed.application.receiptKind,null);assert.equal(changed.mappingState,'not_produced');
  const applied=changeHandoff.orderChangeHandoffReview('applied');assert.equal(applied.actualAppliedQuantity,'90');assert.equal(applied.actualAppliedRemaining,'10');applied.mappings.newCommitmentSeries[0].quantity.value='999';assert.equal(changeHandoff.orderChangeHandoffReview('applied').mappings.newCommitmentSeries[0].quantity.value,'20.000000');
 });
 const resultGuides=JSON.parse(fs.readFileSync('public/data/result-guides.json','utf8')),resultDefinition=await server.ssrLoadModule('/src/result-definition-review.js'),resultDefinitionUI=await server.ssrLoadModule('/src/ResultDefinitionReader.jsx');
 check('613准确结果目录保unit/AV/采用源与原位置；按声明拆内层，不把适配包装当业务结果',()=>{
  assert.equal(resultGuides.actions.length,613);assert.equal(resultGuides.actions.filter(g=>g.status==='structure_only').length,612);assert.equal(resultGuides.actions.filter(g=>g.status==='pending_current_delta').length,1);assert.equal(resultGuides.manualSemanticReviewComplete,false);
  const cache=new Map();function read(p){if(!cache.has(p)){const b=fs.readFileSync('../../../'+p);cache.set(p,{sha:createHash('sha256').update(b).digest('hex'),data:JSON.parse(b)})}return cache.get(p)}function resolve(pin){const file=read(pin.path);assert.equal(file.sha,pin.sha256);let n=file.data;for(const key of pin.pointer?.slice(1).split('/').map(x=>x.replaceAll('~1','/').replaceAll('~0','~'))||[]){if(key!=='')n=n[key]}return n;}
  for(const g of resultGuides.actions){const a=data.actions.find(a=>a.unit===g.unit);assert.equal(a.av,g.av);assert.equal(resultDefinition.resultGuideForAction(resultGuides,a),g);resolve(g.actionSource);resolve(g.rootSource);assert.equal(g.manualSemanticReviewComplete,false);for(const f of resultDefinition.resultDefinitionRows(g)){resolve(f.declaredSource);const raw=resolve(f.source);for(const [key,value] of Object.entries(f.constraints))assert.deepEqual(raw[key],value);}
   const expected=a.detail.actualBusinessResult?.fields||a.detail.resultPrimaryShape?.fields;if(expected)assert.deepEqual(g.fields.map(f=>f.name).sort(),[...expected].sort());
  }
  const request=resultGuides.actions.find(g=>g.code==='order.requestChange');assert.ok(request.fields.some(f=>f.name==='approvalRequestId'));assert.ok(!request.fields.some(f=>f.name==='nativeResponse'));
 });
 check('结果目录是只读定义，旧unknown不借新来源解释，固定false和0保原值',()=>{
  const action=data.actions.find(a=>a.code==='document.publishRevision'),g=resultDefinition.resultGuideForAction(resultGuides,action),before=JSON.stringify(g);assert.equal(resultDefinition.resultGuideForAction(resultGuides,{...action,av:'wrong'}),null);assert.equal(resultDefinition.resultGuideForAction(resultGuides,{...action,source:{...action.source,sha256:'changed'}}),null);assert.equal(resultDefinition.resultGuideSourceMatches(g,undefined),false);assert.equal(resultDefinition.resultGuideSourceMatches(g,action.source),true);
  const fixed=g.businessSection.fields.filter(f=>Object.hasOwn(f.constraints,'const')&&f.constraints.const===false);assert.ok(fixed.length>0);const html=renderToStaticMarkup(React.createElement(resultDefinitionUI.ResultDefinitionContent,{guide:{...g,fields:fixed,businessSection:undefined},originalSource:{path:'old'},source:noop}));for(const text of ['原契约固定值','否（false）','非实际结果','不能代原尝试的结果证据'])assert.ok(html.includes(text));const returnField=resultGuides.actions.find(g=>g.code==='return.receiveIsolated').fields.find(f=>f.name==='salesReturnId');assert.equal(resultDefinition.resultFieldTitle(returnField),'实收退货单标识');assert.equal(resultDefinition.resultFieldTitle({...returnField,source:{...returnField.source,sha256:'changed'}}),'原结果字段 · salesReturnId');assert.equal(resultDefinition.resultDefinitionLiteral(0),'0');assert.equal(resultDefinition.resultDefinitionLiteral(null),'明确空值（NULL）');assert.equal(JSON.stringify(g),before);
 });
 check('输出创建按516明确采用350七项业务结果；排队定义不冒产物就绪，旧回执保留',()=>{
  const g=resultGuides.actions.find(g=>g.code==='output.createJob'),adoption=g.currentDeltaAdoption;assert.equal(g.selection,'explicit_current_delta_response');assert.equal(g.status,'structure_only');assert.equal(adoption.deltaCode,'D516-P2-01');
  const original=JSON.parse(fs.readFileSync('../../../'+adoption.actionSource.path));assert.deepEqual(original.entries[37].actualR,adoption.legacyResultSource);
  const authority=fs.readFileSync('../../../'+adoption.authority.path);assert.equal(createHash('sha256').update(authority).digest('hex'),adoption.authority.sha256);assert.ok(authority.toString().includes('准确B/R/event'));assert.deepEqual(g.businessSection.fields.map(f=>f.name),adoption.expectedFields);
  const state=g.businessSection.fields.find(f=>f.name==='jobState');assert.equal(state.constraints.const,'queued');assert.equal(g.businessSection.fields.some(f=>f.name==='artifactId'),false);const version=g.businessSection.fields.find(f=>f.name==='jobVersion');assert.equal(resultDefinition.resultFieldTitle(version),'输出任务的真实读取版本');assert.equal(resultDefinition.resultFieldTitle({...version,source:{...version.source,sha256:'changed'}}),'原结果字段 · jobVersion');
  const html=renderToStaticMarkup(React.createElement(resultDefinitionUI.ResultDefinitionContent,{guide:g,originalSource:{path:'historic'},source:noop}));for(const text of ['任务仅排队','非产物就绪或打印完成','非实际结果','不能代原尝试的结果证据','formal','diagnostic'])assert.ok(html.includes(text));
 });
 check('敞口现行C01响应保20结果字段及引用声明；完整零集合不变未知或跨组净额',()=>{
  const a=data.actions.find(a=>a.code==='exposure.publishSnapshot'),g=resultDefinition.resultGuideForAction(resultGuides,a);assert.equal(g.currentDeltaAdoption.deltaCode,'C01');assert.equal(g.status,'structure_only');assert.equal(g.fields.length,4);assert.equal(g.businessSection.fields.length,20);assert.deepEqual(g.businessSection.fields.map(f=>f.name),g.currentDeltaAdoption.expectedFields);
  for(const name of ['riskGroups','riskGroupChunks']){const f=g.businessSection.fields.find(f=>f.name===name);assert.equal(f.constraints.minItems,0);assert.equal(f.required,true)}
  const scope=g.businessSection.fields.find(f=>f.name==='scope');assert.notEqual(scope.source.path,scope.declaredSource.path);assert.equal(resultDefinition.resultFieldTitle(scope),'本次受权分析范围');assert.equal(resultDefinition.resultFieldTitle({...scope,declaredSource:{...scope.declaredSource,sha256:'changed'}}),'原结果字段 · scope');
  const basis=g.businessSection.fields.find(f=>f.name==='quantitySummaryBasis');assert.deepEqual(basis.constraints.enum,['gross_risk_tonnes','single_approved_group_signed_net']);assert.ok(resultDefinition.resultConstraintSummary(basis).includes('不同兼容组不能直接抵成零风险'));assert.ok(resultDefinition.resultConstraintSummary(g.businessSection.fields.find(f=>f.name==='riskGroups')).includes('是否完整仍需原结果证据'));assert.equal(g.businessSection.fields.find(f=>f.name==='rootCount').type,'string');assert.equal(g.businessSection.fields.some(f=>f.name==='hasUnmatchedSources'),false);
  const html=renderToStaticMarkup(React.createElement(resultDefinitionUI.ResultDefinitionContent,{guide:g,originalSource:{path:'old'},source:noop}));for(const text of ['分析时点与知识截点分别保留','不证明本次来源完整','不改变订单履约、库存、成交或资金','非实际结果'])assert.ok(html.includes(text));
 });
 check('措施正文补充不伪造Schema字段，成交C02不凭输入补充发明响应或资金效力',()=>{
  for(const code of ['qualityCase.submitMeasure','hedge.recordTrade']){const g=resultGuides.actions.find(g=>g.code===code),review=g.proseReview;assert.ok(review);for(const key of ['authority','deltaSource','selectionSource','inheritedSelectionSource','modelSource']){const pin=review[key];if(!pin)continue;assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+pin.path)).digest('hex'),pin.sha256)}assert.equal(g.manualSemanticReviewComplete,false);}
  const quality=resultGuides.actions.find(g=>g.code==='qualityCase.submitMeasure');assert.equal(quality.status,'pending_current_delta');assert.equal(quality.proseReview.cards.length,4);assert.deepEqual(resultDefinition.resultDefinitionRows(quality).map(f=>f.name),['measureId']);assert.equal(quality.proseReview.disposition,'prose_result_delta_not_materialized');
  const qhtml=renderToStaticMarkup(React.createElement(resultDefinitionUI.ResultDefinitionContent,{guide:quality,originalSource:quality.actionSource,source:noop}));for(const text of ['真实完成时点','正文新增结果要求','不编1','旧共享Schema尚未列该字段','完成、验证、关闭分别判断','与下方共享Schema字段目录分别阅读'])assert.ok(qhtml.includes(text));
  const trade=resultGuides.actions.find(g=>g.code==='hedge.recordTrade');assert.equal(trade.status,'structure_only');assert.equal(trade.proseReview.cards.length,3);assert.deepEqual(trade.businessSection.fields.map(f=>f.name),['tradeId']);assert.equal(trade.proseReview.disposition,'input_delta_existing_result_retained');assert.equal(trade.deltaCodes,undefined);const thtml=renderToStaticMarkup(React.createElement(resultDefinitionUI.ResultDefinitionContent,{guide:trade,originalSource:{path:'old'},source:noop}));for(const text of ['登记只形成待核准记录','不下单、不平仓','待核准是业务效力说明','不能代原尝试的结果证据'])assert.ok(thtml.includes(text));assert.equal(thtml.includes('value="draft"'),false);
 });
 const commodityTrade=await server.ssrLoadModule('/src/commodity-trade-presentation.js'),commodityOwnerUI=await server.ssrLoadModule('/src/CommodityOwnerPicker.jsx');
 check('商品成交归属按准确C02成组；实际NULL与文本、切换旧值及其它金额严格分开',()=>{
  const form=forms.actions.find(f=>f.code==='hedge.recordTrade'),rows=[...form.fields,...form.overlayFields],fields=commodityTrade.commodityOwnerFields(rows);assert.ok(fields);assert.equal(commodityTrade.commodityOwnerFields(rows,'row0:'),null);
  for(const change of [{sha256:'changed'},{pointer:'/other'},{path:'other'}])assert.equal(commodityTrade.commodityOwnerFields(rows.map(f=>f.path==='payload.ownerEmployeeId'?{...f,source:{...f.source,...change}}:f)),null);
  const values={'payload.ownerKind':'"entity"','payload.ownerEmployeeId':'DEMO-EMP-OLD','payload.feeAmount':'0','payload.tradePrice':'9223372036854775807','payload.contractRevisionId':'DEMO-CONTRACT'};const before=JSON.stringify(values),review=commodityTrade.commodityOwnerReview(fields,values);assert.equal(review.mode,'entity');assert.equal(review.explicitNull,false);assert.equal(JSON.stringify(values),before);const changes=commodityTrade.commodityOwnerNullChanges(fields);assert.deepEqual(changes,[{key:'payload.ownerEmployeeId',value:null}]);const next={...values,...Object.fromEntries(changes.map(c=>[c.key,c.value]))};assert.equal(commodityTrade.commodityOwnerReview(fields,next).explicitNull,true);assert.equal(next['payload.feeAmount'],'0');assert.equal(next['payload.tradePrice'],'9223372036854775807');assert.equal(next['payload.contractRevisionId'],'DEMO-CONTRACT');for(const raw of ['null','',undefined,0,false])assert.equal(commodityTrade.commodityOwnerReview(fields,{...next,'payload.ownerEmployeeId':raw}).explicitNull,false);
  const employee={...next,'payload.ownerKind':'"employee"'};assert.equal(commodityTrade.commodityOwnerReview(fields,employee).value,null);const html=renderToStaticMarkup(React.createElement(commodityOwnerUI.CommodityOwnerPicker,{fields,values:employee,onChange:noop}));for(const text of ['原企业分支的明确空值仍保留','多个登录账号','不查询员工','不静默清除'])assert.ok(html.includes(text));
  const formHtml=renderToStaticMarkup(React.createElement(businessFormUI.BusinessForm,{form,values,onChange:noop}));assert.equal((formHtml.match(/成交真实所有者条件/g)||[]).length,1);for(const text of ['买入成交','卖出成交','开仓成交','平仓成交','原冻结合约每手数量'])assert.ok(formHtml.includes(text));
  const source={...form.rootSource,projection:form.selection,adoptedDifferences:form.selectedDeltas.map(d=>d.source)},summary=summaryProjection.reviewInputSummaryRows(form,next,source);assert.equal(summary.sourceMatched,true);assert.ok(summary.rows.find(r=>r.key==='payload.ownerKind').field);assert.equal(summaryProjection.trialValueText(fields.employee,next['payload.ownerEmployeeId']),'明确空值（NULL）');const summaryHtml=renderToStaticMarkup(React.createElement(summaryView.ReviewInputSummary,{form,formSource:source,values:next}));assert.ok(summaryHtml.includes('class="review-trial-value">明确空值（NULL）'));assert.ok(summaryHtml.includes('class="review-trial-value">0</p>'));assert.equal(businessFormUI.pricingOptionLabel(fields.kind,'entity'),'企业所有者');assert.equal(businessFormUI.pricingOptionLabel({...fields.kind,source:{...fields.kind.source,sha256:'changed'}},'entity'),undefined);
 });
 const sourceJourney=await server.ssrLoadModule('/src/source-capture-journey.js'),sourceJourneyUI=await server.ssrLoadModule('/src/SourceCaptureJourneyReview.jsx');
 check('来源九场景分开capture与正式主消费，重复冲突不覆盖，unknown不补0或换键',()=>{
  assert.equal(sourceJourney.sourceCaptureScenes.length,9);const all=sourceJourney.sourceCaptureScenes.map(([id])=>sourceJourney.sourceCaptureJourney(id));assert.equal(new Set(all.map(d=>d.originKey)).size,1);assert.equal(new Set(all.map(d=>d.commandKey)).size,1);
  for(const d of all){assert.equal(d.formalCalls,0);assert.equal(d.newCommandSent,false);assert.equal(d.originalPreserved,true);assert.ok(d.inventory.includes('尚未'));assert.equal(d.consumptionCount,d.scene==='posted'?1:0);if(!['offline','unknown'].includes(d.scene))assert.equal(d.captureCount,1)}
  const unknown=sourceJourney.sourceCaptureJourney('unknown');assert.equal(unknown.captureCount,null);assert.equal(unknown.captureState,null);assert.equal(unknown.captureVersion,null);assert.equal(unknown.receivedAt,null);assert.equal(unknown.canQueryOriginal,true);assert.ok(unknown.notes.some(n=>n.includes('not_found')));
  const replay=sourceJourney.sourceCaptureJourney('replay'),conflict=sourceJourney.sourceCaptureJourney('conflict');assert.equal(replay.capture,conflict.capture);assert.equal(replay.captureVersion,'5');assert.equal(conflict.newCaptureCount,0);assert.ok(conflict.notes.some(n=>n.includes('ORIGIN_PAYLOAD_CONFLICT')));assert.equal(sourceJourney.sourceCaptureJourney('revoked').formalReport,'当前准入受阻');assert.notEqual(sourceJourney.sourceCaptureJourney('received').reportedAt,sourceJourney.sourceCaptureJourney('received').receivedAt);replay.notes.push('changed');assert.equal(sourceJourney.sourceCaptureJourney('replay').notes.includes('changed'),false);
 });
 check('来源交接图只读原依据和三对象，不新增后台捕获按钮或把设备队列当报工',()=>{
  const refs=JSON.parse(fs.readFileSync('src/source-capture-journey-sources.json','utf8'));function read(pin){const raw=fs.readFileSync('../../../'+pin.path);assert.equal(createHash('sha256').update(raw).digest('hex'),pin.sha256);if(!pin.path.endsWith('.json'))return raw.toString();let n=JSON.parse(raw);for(const k of (pin.pointer||'').split('/').slice(1))n=n[k.replaceAll('~1','/').replaceAll('~0','~')];return n}
  for(const key of ['authority','offline','contract','action','response'])read(refs[key]);assert.equal(refs.caller,'background_step');const response=read(refs.response);assert.deepEqual(response.required,['eventId','captureId','captureVersion','state']);assert.deepEqual(response.properties.state.enum,['received','admitted','needs_review','rejected']);
  const identity=read(refs.tables.identity),capture=read(refs.tables.capture),consumption=read(refs.tables.consumption);assert.ok(identity.unique.some(cols=>JSON.stringify(cols)===JSON.stringify(['tenant_id','device_id','origin_system','origin_event_key'])));for(const t of [capture,consumption])assert.ok(t.unique.some(cols=>JSON.stringify(cols)===JSON.stringify(['tenant_id','event_id'])));assert.ok(consumption.foreign_keys.some(f=>f.target==='source_event_capture'&&f.columns.join(',')==='tenant_id,event_id,capture_id'));
  const html=renderToStaticMarkup(React.createElement(sourceJourneyUI.SourceCaptureJourneyReview,{source:noop}));for(const text of ['背景捕获不变成人工执行按钮','独立收件核验','另行正式业务准入','原正式结果证据','正式离线白名单仍为空','另一条独立合成事件'])assert.ok(html.includes(text));assert.equal((html.match(/aria-pressed=/g)||[]).length,9);assert.equal(html.includes('模拟提交'),false);assert.equal(html.includes('执行捕获'),false);
 });
 const fkDetail=await server.ssrLoadModule('/src/foreign-key-detail.js'),fkDetailUI=await server.ssrLoadModule('/src/ForeignKeyColumnReader.jsx');
 check('7835外键逐列阅读按原索引与列序定位，不按相似名称匹配或丢复合时间键',()=>{
  const originalBytes=fs.readFileSync('../../../'+model.source.path);assert.equal(createHash('sha256').update(originalBytes).digest('hex'),model.source.sha256);const original=JSON.parse(originalBytes);for(const [ti,t] of model.tables.entries()){assert.equal(t.name,original.tables[ti].name);assert.deepEqual(t.foreign_keys,original.tables[ti].foreign_keys);assert.deepEqual(t.columns,original.tables[ti].columns)}let count=0,pairs=0,missing=0;for(const [ti,t] of model.tables.entries())for(const [fi,f] of t.foreign_keys.entries()){const link={...f,owner:t.name,modelTableIndex:ti,modelForeignKeyIndex:fi},d=fkDetail.foreignKeyColumnDetail(model,link);assert.ok(d);assert.equal(d.source.pointer,'/tables/'+ti+'/foreign_keys/'+fi);assert.equal(d.owner,t);assert.equal(d.fk,f);assert.equal(d.arityMatches,true);if(d.missingColumns)missing++;assert.deepEqual(d.pairs.map(p=>p.sourceName),f.columns);assert.deepEqual(d.pairs.map(p=>p.targetName),f.target_columns);for(const p of d.pairs){assert.equal(p.sourceColumn.name,p.sourceName);assert.equal(p.targetColumn.name,p.targetName)}count++;pairs+=d.pairs.length;}assert.equal(count,7835);assert.equal(missing,0);assert.ok(pairs>count);const t=model.tables.find(t=>t.name==='sales_order_line'),ti=model.tables.indexOf(t),fi=t.foreign_keys.findIndex(f=>f.target==='order_commercial_terms_revision'),f=t.foreign_keys[fi];assert.ok(fi>=0);const link={...f,owner:t.name,modelTableIndex:ti,modelForeignKeyIndex:fi};assert.equal(fkDetail.foreignKeyColumnDetail(model,{...link,owner:'wrong'}),null);assert.equal(fkDetail.foreignKeyColumnDetail(model,{...link,columns:['id']}),null);assert.equal(fkDetail.foreignKeyColumnDetail(model,{...link,modelForeignKeyIndex:99999}),null);
 });
 check('外键阅读缺字段不补造，规则未单列不默认，0/false默认原值保留',()=>{
  const t=model.tables.find(t=>t.name==='sales_order_line'),ti=model.tables.indexOf(t),fi=t.foreign_keys.findIndex(f=>f.target==='order_commercial_terms_revision'),f=t.foreign_keys[fi],link={...f,owner:t.name,modelTableIndex:ti,modelForeignKeyIndex:fi};const before=JSON.stringify(model.source);const html=renderToStaticMarkup(React.createElement(fkDetailUI.ForeignKeyColumnReader,{links:[link],model,source:noop}));for(const text of ['第1列配对','第2列配对','第3列配对','拥有外键的一方','被引用的一方','可延迟','声明初始延迟','外键引用不等于业务一对一'])assert.ok(html.includes(text));assert.equal(JSON.stringify(model.source),before);
  const mini={source:{path:'model',sha256:'demo'},tables:[{name:'a',title:'A',grain:'一条A',columns:[{name:'x',type:'integer',nullable:true,default_sql:0}],foreign_keys:[{columns:['x','missing'],target:'b',target_columns:['y']}]},{name:'b',title:'B',grain:'一条B',columns:[{name:'y',type:'integer',nullable:false,default_sql:false}],foreign_keys:[]}]},miniLink={...mini.tables[0].foreign_keys[0],owner:'a',modelTableIndex:0,modelForeignKeyIndex:0};const d=fkDetail.foreignKeyColumnDetail(mini,miniLink);assert.equal(d.arityMatches,false);assert.equal(d.missingColumns,true);assert.equal(d.pairs[1].targetColumn,null);assert.equal(d.pairs[1].sourceReference,null);assert.equal(fkDetail.columnDefaultText(mini.tables[0].columns[0]),'0');assert.equal(fkDetail.columnDefaultText(mini.tables[1].columns[0]),'false');assert.ok(fkDetail.foreignKeyPolicy(undefined).includes('不代填'));const missingHtml=renderToStaticMarkup(React.createElement(fkDetailUI.ForeignKeyColumnReader,{links:[miniLink],model:mini,source:noop}));assert.ok(missingHtml.includes('不能补造字段'));assert.ok(missingHtml.includes('原模型未单列此项，不代填策略'));
 });
 const directoryGuides=JSON.parse(fs.readFileSync('public/data/directory-guides.json','utf8')),directoryRules=await server.ssrLoadModule('/src/directory-responsibility.js'),directoryUI=await server.ssrLoadModule('/src/DirectoryResponsibilityReader.jsx');
 check('现行390登记映射与83实际引用各沿明确采用；六列目录不发明动态FK',()=>{
  assert.equal(directoryRules.directoryGuideMatches(directoryGuides,model),true);assert.equal(directoryGuides.entities.length,390);assert.equal(new Set(directoryGuides.entities.map(r=>r.kind)).size,390);assert.equal(directoryGuides.references.length,83);assert.deepEqual(directoryGuides.referenceCounts,{identity:56,kind:2,typed_value:25});assert.equal(directoryGuides.manualSemanticReviewComplete,false);
  const cache=new Map();function resolve(pin){if(!cache.has(pin.path)){const raw=fs.readFileSync('../../../'+pin.path);cache.set(pin.path,{hash:createHash('sha256').update(raw).digest('hex'),root:JSON.parse(raw)})}const file=cache.get(pin.path);assert.equal(file.hash,pin.sha256);let n=file.root;for(const k of (pin.pointer||'').split('/').slice(1))n=n[k.replaceAll('~1','/').replaceAll('~0','~')];return n}
  const adoption=resolve(directoryGuides.adoptionSource);assert.deepEqual(adoption.fullDefinition,directoryGuides.directorySource);assert.deepEqual(adoption.exactTypeRegistrationAnd27References,directoryGuides.matrixSource);const directory=resolve(directoryGuides.directorySource);assert.equal(directory.columns.length,6);assert.equal(directory.foreign_keys.length,1);assert.equal(directory.foreign_keys[0].target,'tenant');
  for(const r of directoryGuides.entities){const original=resolve(r.source),t=resolve(r.currentTableSource);assert.equal(original.notDatabaseDynamicForeignKey,true);assert.equal(original.subjectKind,r.kind);assert.equal(original.targetTable,r.table);assert.equal(t.name,r.table);assert.ok(t.columns.some(c=>c.name===r.targetObjectColumn));assert.equal(t.deletion_policy??null,r.currentDeletionPolicy);assert.equal(original.registrationPredicate,r.registrationPredicate)}for(const r of directoryGuides.references){const f=resolve(r.source);assert.equal(f.target,'business_subject');assert.deepEqual(f.columns,r.columns);assert.deepEqual(f.target_columns,r.targetColumns);assert.deepEqual(f,r.foreignKey)}
 });
 check('目录责任可检索分页，数据库三类保证不代实体存在/资格，原版本错配拒套',()=>{
  assert.equal(directoryRules.directoryGuideMatches({...directoryGuides,modelSource:{...directoryGuides.modelSource,sha256:'changed'}},model),false);assert.equal(directoryRules.directoryGuideMatches({...directoryGuides,entities:directoryGuides.entities.slice(1)},model),false);const all=directoryRules.directoryResponsibilityWindow(directoryGuides);assert.equal(all.rows.length,6);assert.equal(all.pages,65);const q=directoryRules.directoryResponsibilityWindow(directoryGuides,{query:'quality_case'});assert.ok(q.rows.some(r=>r.kind==='quality_case'));const refs=directoryRules.directoryResponsibilityWindow(directoryGuides,{mode:'references',strength:'typed_value'});assert.equal(refs.filtered.length,25);assert.equal(refs.pages,5);assert.equal(directoryRules.directoryResponsibilityWindow(directoryGuides,{query:'不存在VIS256'}).rows.length,0);assert.equal(directoryRules.directoryResponsibilityWindow(directoryGuides,{page:9999}).page,64);
  const html=renderToStaticMarkup(React.createElement(directoryUI.DirectoryResponsibilityContent,{data:directoryGuides,source:noop}));for(const text of ['390类登记映射 · 非390条动态FK','在原FK实际适用的非空分支内，保证同租户目录身份存在','目录到真实领域行仍不是动态数据库外键','目录版本不是业务当前CAS','不接受调用者自填表名或SQL','390类业务正文已全部读透'])assert.ok(html.includes(text));assert.equal((html.match(/data-directory-kind=/g)||[]).length,6);assert.equal(html.includes('执行登记'),false);
 });
 const constraints=await server.ssrLoadModule('/src/constraint-reader.js'),constraintUI=await server.ssrLoadModule('/src/ConstraintDefinitionReader.jsx');
 check('全部约束索引保原数组及指针，字段顺序逐列读取，提议与声明分开',()=>{
  const original=JSON.parse(fs.readFileSync('../../../'+model.source.path)),counts={};let total=0;
  for(const [ti,t] of model.tables.entries())for(const r of constraints.constraintRows(model,t)){
   total++;counts[r.kind]=(counts[r.kind]||0)+1;let node=original;for(const token of r.source.pointer.split('/').slice(1))node=node[token];assert.deepEqual(node,r.raw);assert.equal(r.source.sha256,model.source.sha256);
   for(const c of r.columns){assert.ok(c.column,t.name+'.'+c.name);assert.equal(c.column.name,c.name);let field=original;for(const token of c.source.pointer.split('/').slice(1))field=field[token];assert.deepEqual(field,c.column)}
  }
  assert.deepEqual(counts,{primary_key:911,unique:3183,check_constraints:2894,indexes:4326,nulls_not_distinct_uniques:23,partial_unique_indexes:91,exclusion_constraints:2,proposed_exclusion:3});assert.equal(total,11433);
  const table=model.tables[137],partial=constraints.constraintRows(model,table).find(r=>r.kind==='partial_unique_indexes');assert.equal(partial.predicate,'is_effective = true');assert.deepEqual(partial.columns.find(c=>c.name==='is_effective').roles,['适用谓词涉及列']);assert.deepEqual(partial.columns.find(c=>c.name==='inventory_txn_line_id').roles,['唯一组成列']);assert.equal(constraints.constraintRows(model,{...table}),null);
 });
 check('约束阅读分页检索保六项、空匹配不推无索引，原索引谓词及提议不吞',()=>{
  const table=model.tables.find(t=>t.name==='account_number_intake_session'),rows=constraints.constraintRows(model,table),index=rows.find(r=>r.kind==='indexes');assert.equal(index.predicate,"state IN ('open','received')");assert.equal(constraints.constraintWindow(rows,{query:'绝无匹配VIS258'}).filtered.length,0);const all=constraints.constraintWindow(rows);assert.ok(all.rows.length<=6);assert.equal(constraints.constraintWindow(rows,{page:999}).page,all.pages-1);assert.ok(constraints.constraintWindow(rows,{query:'state open',kind:'indexes'}).rows.some(r=>r.id===index.id));
  const t=model.tables.find(t=>t.name==='energy_usage_interval'),proposed=constraints.constraintRows(model,t).find(r=>r.kind==='proposed_exclusion');assert.ok(proposed);assert.equal(proposed.source.pointer,'/tables/814/proposed_exclusion');
  const html=renderToStaticMarkup(React.createElement(constraintUI.ConstraintDefinitionReader,{table:t,model,source:noop}));assert.ok(html.includes('约束与索引分层阅读'));assert.ok(html.includes('待核验的排斥设计'));assert.ok(html.includes('不表示扩展或约束已部署'));assert.ok(html.includes('技术定义与表达式'));assert.equal(html.includes('执行SQL'),false);
 });
 const measureDelta=await server.ssrLoadModule('/src/quality-measure-delta.js'),measureUI=await server.ssrLoadModule('/src/QualityMeasureSupplement.jsx');
 check('原措施补充准确来源绑定，计划实际NULL与文字零false严格区分且不改旧试填',()=>{
  const form=forms.actions.find(f=>f.code==='qualityCase.submitMeasure');assert.ok(measureDelta.qualityMeasureDeltaMatches(form));for(const changed of [{...form,code:'qualityCase.close'},{...form,rootSource:{...form.rootSource,sha256:'changed'}},{...form,semanticDelta:{...form.semanticDelta,source:{...form.semanticDelta.source,pointer:'/other'}}}])assert.equal(measureDelta.qualityMeasureDeltaMatches(changed),false);
  for(const time of [undefined,'','NULL','null',0,false,'2026-10-20T10:30:00+08:00']){const values={'payload.measureStatus':'"planned"','semantic.completedAt':time,'semantic.measureVersion':'9007199254740993'},before=JSON.stringify(values),review=measureDelta.qualityMeasureCompletionReview(form,values);assert.equal(review.explicitNull,false);assert.equal(review.versionShape,true);assert.ok(review.timeMessage.includes('尚未满足'));assert.equal(JSON.stringify(values),before)}
  const nullValues={'payload.measureStatus':'"planned"','semantic.completedAt':null};assert.equal(measureDelta.qualityMeasureCompletionReview(form,nullValues).explicitNull,true);assert.ok(measureDelta.qualityMeasureCompletionReview(form,{...nullValues,'payload.measureStatus':'"completed"'}).timeMessage.includes('不能用NULL'));for(const version of ['0','01','1.0','9223372036854775808',1,false])assert.equal(measureDelta.qualityMeasureCompletionReview(form,{'semantic.measureVersion':version}).versionShape,false);
 });
 check('原措施补充分两栏与责任折叠，不伪造原Schema字段或自动完成',()=>{
  const form=forms.actions.find(f=>f.code==='qualityCase.submitMeasure'),values={'semantic.existingMeasureMode':'existing','semantic.measureId':'DEMO-OLD-MEASURE','semantic.measureVersion':'9007199254740993','semantic.completedAt':null,'payload.measureStatus':'"planned"'},html=renderToStaticMarkup(React.createElement(measureUI.QualityMeasureSupplement,{form,values,onChange:noop}));for(const text of ['明确空值（NULL）','试填计划尚未完成：明确NULL','9007199254740993','尚未核真实原版本','原共享Schema尚未物化','完整措施','不自动清旧值'])assert.ok(html.includes(text),text);assert.equal(form.fields.some(f=>f.path==='payload.completedAt'),false);assert.equal(form.fields.some(f=>f.path==='payload.existingMeasure'),false);assert.equal(values['semantic.completedAt'],null);assert.equal(html.includes('一键完成'),false);assert.equal(measureDelta.qualityMeasureTrialPresentation(form,'semantic.completedAt',null).label,'真实完成时刻或明确空值');assert.equal(measureDelta.qualityMeasureTrialPresentation({...form,rootSource:{...form.rootSource,sha256:'wrong'}},'semantic.completedAt',null),null);assert.equal(measureDelta.qualityMeasureOption(form.fields.find(f=>f.path==='payload.measureStatus'),'planned'),'计划中（尚无实际完成）');
 });
 const caseGroupUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 const casePresentation=await server.ssrLoadModule('/src/quality-case-presentation.js');
 check('独立验证与关闭分组保全部原业务位置和约束，准确原件错配不套标签',()=>{
  let total=0;for(const code of ['qualityCase.verifyEffectiveness','qualityCase.close']){const form=forms.actions.find(f=>f.code===code),before=JSON.stringify(form),groups=casePresentation.qualityCaseInputGroups(form),rows=groups.flatMap(g=>g.rows),original=form.fields.filter(f=>f.path.startsWith('payload.'));assert.equal(groups.length,3);assert.equal(rows.length,original.length);assert.equal(new Set(rows.map(f=>f.path)).size,original.length);assert.deepEqual(rows.map(f=>f.path).sort(),original.map(f=>f.path).sort());for(const f of rows){assert.ok(original.includes(f));assert.ok(casePresentation.qualityCaseLabel(f),f.path);assert.equal(casePresentation.qualityCaseLabel({...f,source:{...f.source,sha256:'wrong'}}),'')}assert.equal(casePresentation.qualityCaseInputGroups({...form,unit:'wrong'}),null);assert.equal(casePresentation.qualityCaseInputGroups({...form,rootSource:{...form.rootSource,pointer:'/wrong'}}),null);assert.equal(casePresentation.qualityCaseInputGroups({...form,fields:[...form.fields,{path:'payload.unknown',source:form.rootSource}]}),null);assert.equal(JSON.stringify(form),before);total+=rows.length}assert.equal(total,20);
 });
 check('客诉验证三原结论中文、关闭完整集合和跨域职责分开，表单非授权结果',()=>{
  const verify=forms.actions.find(f=>f.code==='qualityCase.verifyEffectiveness'),close=forms.actions.find(f=>f.code==='qualityCase.close'),result=verify.fields.find(f=>f.path==='payload.result');assert.equal(casePresentation.qualityCaseOption(result,'inconclusive'),'无法定论（继续处理）');assert.equal(casePresentation.qualityCaseOption({...result,source:{...result.source,sha256:'wrong'}},'effective'),'');const values={'payload.result':'"inconclusive"','payload.measure.expectedVersion':'9007199254740993'},before=JSON.stringify(values);for(const form of [verify,close]){const html=renderToStaticMarkup(React.createElement(caseGroupUI.QualityCaseInputGroups,{form,values,onChange:noop}));assert.equal((html.match(/data-quality-group=/g)||[]).length,3);assert.ok(html.includes('客诉独立验证与关闭分组输入'));if(form===verify){assert.ok(html.includes('真实获权且独立'));assert.ok(html.includes('无法定论（继续处理）'));assert.ok(html.includes('9007199254740993'))}else{assert.ok(html.includes('不能漏掉未完成成员'));assert.ok(html.includes('退货、补发、折让、退款和清账分别办理'));assert.ok(html.includes('本次引用的必需措施集合'))}assert.equal(html.includes('已关闭成功'),false)}assert.equal(JSON.stringify(values),before);
 });
 const purchasePresentation=await server.ssrLoadModule('/src/purchase-quote-presentation.js'),purchaseGroupUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('既有采购行报价采用19位置分三组，原价档基数/未来范围和原约束不变',()=>{
  const form=forms.actions.find(f=>f.code==='purchase.adoptSupplierQuotation'),before=JSON.stringify(form),groups=purchasePresentation.purchaseQuoteGroups(form);assert.equal(groups.length,3);const rows=groups.flatMap(g=>g.rows);assert.equal(rows.length,19);assert.equal(new Set(rows.map(f=>f.path)).size,19);assert.deepEqual(rows.map(f=>f.path).sort(),form.fields.map(f=>f.path).sort());for(const f of rows){assert.ok(form.fields.includes(f));assert.ok(purchasePresentation.purchaseQuoteLabel(f),f.path);assert.equal(purchasePresentation.purchaseQuoteLabel({...f,source:{...f.source,sha256:'wrong'}}),'')}for(const bad of [{...form,unit:'wrong'},{...form,rootSource:{...form.rootSource,sha256:'wrong'}},{...form,fields:[...form.fields,{path:'newUnknown',source:form.fields[0].source}]}])assert.equal(purchasePresentation.purchaseQuoteGroups(bad),null);assert.equal(JSON.stringify(form),before);assert.ok(form.branches.some(b=>b.at==='pricingQuantity'&&b.kind==='not'));assert.equal(form.fields.find(f=>f.path==='pricingQuantity').type,'string');
 });
 check('报价采用三组只呈现当前许可和未来范围，NULL分支不把未知当无、教学例不写实际值',()=>{
  const form=forms.actions.find(f=>f.code==='purchase.adoptSupplierQuotation'),branch=form.branches.find(b=>b.at==='expectedCommercialRevisionId'),values={pricingQuantity:'100.000000','purchaseOrderLine.expectedVersion':'9007199254740993'},before=JSON.stringify(values);assert.equal(purchasePresentation.purchaseQuoteBranchTitle(branch,branch.variants[1]),'有据明确无原商业修订');const html=renderToStaticMarkup(React.createElement(purchaseGroupUI.PurchaseQuoteInputGroups,{form,values,onChange:noop}));assert.equal((html.match(/data-purchase-quote-group=/g)||[]).length,3);for(const text of ['独立教学例：基数100，已收80，未来20','旧80保原实收商业价','不是当前采购行事实','不再发布另一张采购单','当前有效报价批准决定','新价实际作用的未来范围'])assert.ok(html.includes(text),text);assert.ok(purchasePresentation.purchaseQuoteHint(form.fields.find(f=>f.path==='expectedCommercialRevisionId')).includes('不能把未读取当无'));assert.equal(JSON.stringify(values),before);assert.equal(html.includes('自动付款'),false);
 });
 const quoteJourney=await server.ssrLoadModule('/src/supplier-quote-journey.js'),quoteJourneyUI=await server.ssrLoadModule('/src/SupplierQuoteJourneyReview.jsx');
 check('报价九截点区分最新来价/最新决定/当前批准，未知不补0或旧观察',()=>{
  assert.equal(quoteJourney.supplierQuoteScenes.length,9);const by=Object.fromEntries(quoteJourney.supplierQuoteScenes.map(([id])=>[id,quoteJourney.supplierQuoteJourney(id)]));assert.equal(by.initial.version,'1');assert.equal(by.initial.state,'unreviewed');assert.equal(by.initial.head,null);for(const id of ['append','replay','conflict']){assert.equal(by[id].version,'7');assert.equal(by[id].head,'DEMO-D1');assert.equal(by[id].activeRevision,'DEMO-R1')};assert.equal(by.reject.head,'DEMO-D2');assert.equal(by.reject.activeApproval,'DEMO-D1');assert.equal(by.reject.activeRevision,'DEMO-R1');assert.equal(by.approve.activeRevision,'DEMO-R2');assert.equal(by.approve.activeApproval,by.approve.head);assert.equal(by.revoke.activeRevision,null);assert.equal(by.revoke.activeApproval,null);assert.equal(by.stale.newDecisionCount,0);for(const d of Object.values(by)){assert.equal(d.actualAdoptionEligible,null);assert.deepEqual([d.newAdoptions,d.newOrders,d.payments,d.inventory],[[],[],[],[]]);if(d.permissionRead&&d.state==='active')assert.ok(d.head&&d.activeRevision&&d.activeApproval)}assert.equal(by.unknown.permissionRead,false);assert.equal(by.unknown.latestCollectionRead,false);assert.equal(by.unknown.newDecisionCount,null);assert.equal(by.unknown.version,null);assert.equal(by.unknown.action,null);assert.equal(by.replay.originalEventKey,by.conflict.originalEventKey);
 });
 check('报价双轨图当前161四表定位、475段落保出处，九截点SSR不冒真实采用',()=>{
  const pins=JSON.parse(fs.readFileSync('src/supplier-quote-journey-sources.json'));assert.equal(pins.modelSource.sha256,model.source.sha256);const original=JSON.parse(fs.readFileSync('../../../'+pins.modelSource.path));assert.equal(pins.tables.length,4);for(const p of pins.tables){const i=Number(p.source.pointer.split('/').pop());assert.equal(original.tables[i].name,p.name);assert.deepEqual(original.tables[i].check_constraints,model.tables[i].check_constraints)}const bytes=fs.readFileSync('../../../'+pins.designSource.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),pins.designSource.sha256);assert.ok(bytes.toString().includes(pins.designExcerpt));for(const [id] of quoteJourney.supplierQuoteScenes){const html=renderToStaticMarkup(React.createElement(quoteJourneyUI.SupplierQuoteJourneyReview,{model,initialScene:id,source:noop}));assert.ok(html.includes('九个独立教学截点'));assert.ok(html.includes('真实采用资格未读取'));assert.ok(html.includes('切换截点不是按顺序执行报价命令'));if(id==='unknown'){assert.ok(html.includes('未读取（不是NULL）'));assert.ok(html.includes('未知，不补0'));assert.ok(html.includes('只读核对本例原请求键'))}assert.equal(html.includes('采用成功'),false)}const bad=renderToStaticMarkup(React.createElement(quoteJourneyUI.SupplierQuoteJourneyReview,{model:{...model,source:{...model.source,sha256:'wrong'}}}));assert.ok(bad.includes('当前模型来源未对应'));
 });
 const supplierQuotePresentation=await server.ssrLoadModule('/src/supplier-quote-presentation.js'),supplierQuoteGroupUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('登记追加94主位置及36分支位置中文保源，行内23属性三组不串行',()=>{
  let main=0,branch=0;for(const code of ['supplier.registerQuotation','supplier.appendQuotationRevision']){const form=forms.actions.find(f=>f.code===code),before=JSON.stringify(form),groups=supplierQuotePresentation.supplierQuoteFormGroups(form);assert.equal(groups.length,4);assert.deepEqual(groups.flatMap(g=>g.rows).map(f=>f.path).sort(),form.fields.map(f=>f.path).sort());assert.equal(new Set(groups.flatMap(g=>g.rows).map(f=>f.path)).size,47);for(const f of form.fields){assert.ok(supplierQuotePresentation.supplierQuoteLabel(f),f.path);assert.equal(supplierQuotePresentation.supplierQuoteLabel({...f,source:{...f.source,sha256:'changed'}}),'')}const rowGroups=supplierQuotePresentation.supplierQuoteRowGroups(form.fields,'body.scopes[]');assert.equal(rowGroups.length,3);assert.equal(rowGroups.flatMap(g=>g.rows).length,23);assert.equal(new Set(rowGroups.flatMap(g=>g.rows).map(f=>f.path)).size,23);assert.equal(supplierQuotePresentation.supplierQuoteRowGroups(rowGroups[0].rows,'body.scopes[]'),null);function walk(bs){for(const b of bs)for(const v of b.variants||[]){for(const f of v.fields){assert.ok(supplierQuotePresentation.supplierQuoteLabel(f),f.path);branch++}walk(v.branches)}}walk(form.branches);assert.equal(supplierQuotePresentation.supplierQuoteFormGroups({...form,unit:'wrong'}),null);assert.equal(supplierQuotePresentation.supplierQuoteFormGroups({...form,fields:[...form.fields,{path:'unknownRoot',source:form.fields[0].source}]}),null);assert.equal(JSON.stringify(form),before);main+=form.fields.length}assert.equal(main,94);assert.equal(branch,36);
 });
 check('来价上界/期限中文不把未知冒NULL，原零价/行键/旧值仅呈现不清理',()=>{
  const form=forms.actions.find(f=>f.code==='supplier.appendQuotationRevision'),field=path=>form.fields.find(f=>f.path===path),values={'row0:body.scopes[].unitPrice':'0.0000','row0:body.scopes[].maxQuantityKind':'"bounded"','row0:body.scopes[].maxQuantity':'100.000000','row1:body.scopes[].unitPrice':'24.0000','row1:body.scopes[].maxQuantityKind':'"unbounded"'},before=JSON.stringify(values);assert.equal(supplierQuotePresentation.supplierQuoteOption(field('body.scopes[].maxQuantityKind'),'unbounded'),'原件明示无上界（仍核政策）');assert.equal(supplierQuotePresentation.supplierQuoteOption(field('body.scopes[].taxBasis'),'inclusive'),'含税原价');assert.ok(supplierQuotePresentation.supplierQuoteHint(field('body.scopes[].validityEndKind')).includes('未知到期不能选无期'));const html=renderToStaticMarkup(React.createElement(supplierQuoteGroupUI.SupplierQuoteInputGroups,{form,values,onChange:noop}));assert.equal((html.match(/data-supplier-quote-group=/g)||[]).length,4);assert.equal((html.match(/data-quote-row-group=/g)||[]).length,6);assert.ok(html.includes('0.0000'));assert.ok(html.includes('24.0000'));assert.ok(html.includes('row0:'));assert.ok(html.includes('row1:'));assert.ok(html.includes('切换意图不自动清旧值'));assert.ok(html.includes('供应商普通原件'));assert.equal(JSON.stringify(values),before);const b=form.branches.find(b=>b.at==='body.scopes[].maxQuantity');assert.ok(supplierQuotePresentation.supplierQuoteBranchTitle(b,b.variants[1]).includes('无上界'));assert.equal(field('body.scopes[].unitPrice').type,'string');
 });
 const nullTrial=await server.ssrLoadModule('/src/form-null-trial.js'),nullTrialUI=await server.ssrLoadModule('/src/ExplicitNullTrialInput.jsx');
 check('原NULL控制只显式写实际null，旧字符串/空白/0/false与未设置不归一化',()=>{
  const states=[null,undefined,'null','NULL','',0,false,{},'DEMO-OLD-ID'];assert.equal(nullTrial.nullTrialState(null).kind,'explicit_null');assert.equal(nullTrial.nullTrialState('null').kind,'legacy_string');assert.equal(nullTrial.nullTrialState(undefined).kind,'unset');for(const old of states){const values={'row0:body.scopes[].maxQuantity':old,'row1:body.scopes[].unitPrice':'0.0000',version:'9007199254740993',flag:false},before={...values};let calls=0,payload='not_called';const node=nullTrialUI.ExplicitNullTrialInput({field:{path:'body.scopes[].maxQuantity',type:'null'},label:'本行上界',value:old,onChange:value=>{calls++;payload=value;values['row0:body.scopes[].maxQuantity']=value}});assert.equal(calls,0);assert.deepEqual(values,before);const button=React.Children.toArray(node.props.children).find(n=>React.isValidElement(n)&&n.type==='button');assert.ok(button);button.props.onClick();assert.equal(calls,1);assert.equal(payload,null);assert.equal(values['row0:body.scopes[].maxQuantity'],null);assert.equal(values['row1:body.scopes[].unitPrice'],'0.0000');assert.equal(values.version,'9007199254740993');assert.equal(values.flag,false);const saved=JSON.parse(JSON.stringify(values));assert.equal(saved['row0:body.scopes[].maxQuantity'],null)}assert.equal(summaryProjection.trialValueText(null,null),'明确空值（NULL）');assert.equal(summaryProjection.trialValueText(null,'null'),'原字符串/旧编码“null”（原值保留）');
 });
 check('564次NULL展开/562原位置逐一核原声明，55原文件保指纹，旧值SSR不自动转义',()=>{
  const files=new Map(),positions=new Set(),units=new Set();let count=0;for(const form of forms.actions){function walk(rows,branches){for(const f of rows){if(f.type!=='null')continue;count++;positions.add([form.unit,f.path,f.source.pointer].join('|'));units.add(form.unit);let raw=files.get(f.source.path);if(!raw){const bytes=fs.readFileSync('../../../'+f.source.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.source.sha256);raw=JSON.parse(bytes);files.set(f.source.path,raw)}let node=raw;for(const token of f.source.pointer.split('/').slice(1).map(s=>s.replaceAll('~1','/').replaceAll('~0','~')))node=node[token];assert.equal(node.type,'null');const html=renderToStaticMarkup(React.createElement(nullTrialUI.ExplicitNullTrialInput,{field:f,label:f.path,value:'null',onChange:noop}));assert.ok(html.includes('未自动改成明确空值'));assert.ok(html.includes('只有点击下方按钮才替换本字段'));assert.equal(html.includes('已试填明确空值'),false)}for(const b of branches)for(const v of b.variants||[])walk(v.fields,v.branches)}walk(form.fields,form.branches)}assert.equal(count,564);assert.equal(positions.size,562);assert.equal(units.size,191);assert.equal(files.size,55);
 });
 const supplierDecision=await server.ssrLoadModule('/src/supplier-decision-presentation.js'),supplierDecisionUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('报价复核撤回13原位置两组保真，目标不默认最新，错源/新字段不静默套组',()=>{
  let count=0;for(const code of ['supplier.reviewQuotation','supplier.revokeQuotation']){const form=forms.actions.find(f=>f.code===code),before=JSON.stringify(form),groups=supplierDecision.supplierDecisionGroups(form);assert.equal(groups.length,2);assert.deepEqual(groups.flatMap(g=>g.rows).map(f=>f.path).sort(),form.fields.map(f=>f.path).sort());for(const f of form.fields){assert.ok(supplierDecision.supplierDecisionLabel(f));assert.equal(supplierDecision.supplierDecisionLabel({...f,source:{...f.source,sha256:'bad'}}),'')}assert.equal(supplierDecision.supplierDecisionGroups({...form,unit:'bad'}),null);assert.equal(supplierDecision.supplierDecisionGroups({...form,fields:[...form.fields,{path:'unknown',source:form.fields[0].source}]}),null);assert.equal(JSON.stringify(form),before);count+=form.fields.length}assert.equal(count,13);
 });
 check('批准拒绝仅改变试填意图，撤回指真实当前，旧目标和版本原值不改',()=>{
  const review=forms.actions.find(f=>f.code==='supplier.reviewQuotation'),revoke=forms.actions.find(f=>f.code==='supplier.revokeQuotation'),values={revisionId:'DEMO-TARGET-R2','quote.id':'DEMO-QUOTE-A','quote.expectedVersion':'9007199254740993',reason:'DEMO原理由'},before=JSON.stringify(values);assert.equal(supplierDecision.supplierDecisionIntent(review,values).mode,'unset');for(const mode of ['approve','reject']){const d=supplierDecision.supplierDecisionIntent(review,{...values,decision:JSON.stringify(mode)});assert.equal(d.mode,mode);assert.equal(d.actualCurrent,null);assert.equal(d.actualDecision,null);assert.equal(d.target,'DEMO-TARGET-R2');assert.equal(d.proposalOnly,true)}assert.equal(JSON.stringify(values),before);assert.ok(supplierDecision.supplierDecisionOption(review.fields.find(f=>f.path==='decision'),'reject').includes('保原有效许可'));const d=supplierDecision.supplierDecisionIntent(revoke,{activeRevisionId:'DEMO-OLD-R1'});assert.ok(d.text.includes('先核原事实再重新准备'));for(const form of [review,revoke]){const html=renderToStaticMarkup(React.createElement(supplierDecisionUI.SupplierDecisionInputGroups,{form,values,onChange:noop}));assert.equal((html.match(/data-supplier-decision-group=/g)||[]).length,2);assert.ok(html.includes('实际当前许可、独立准入及真实决定未读取'));assert.equal(html.includes('已复核成功'),false)}
 });
 const quoteRef=await server.ssrLoadModule('/src/supplier-quote-reference.js'),quoteRefFormUI=await server.ssrLoadModule('/src/BusinessForm.jsx');
 check('四准确报价引用由模型/原B/真实字段共同绑定，显式成对试填仅改身份和版本',()=>{
  const codes=['supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation'];for(const code of codes){const form=forms.actions.find(f=>f.code===code),field=form.fields.find(f=>f.path==='quote'),fields=quoteRef.quoteReferenceFields(form,model.source,form.fields,field);assert.ok(fields,code);assert.equal(quoteRef.quoteReferenceFields({...form,unit:'wrong'},model.source,form.fields,field),null);assert.equal(quoteRef.quoteReferenceFields(form,{...model.source,sha256:'wrong'},form.fields,field),null);assert.equal(quoteRef.quoteReferenceFields(form,model.source,form.fields,field,'row0:'),null);for(const key of ['A','B','C']){const values={revisionId:'OLD-TARGET',activeRevisionId:'OLD-ACTIVE',expectedLatestRevisionNo:'9007199254740993','row0:body.scopes[].unitPrice':'0.0000',flag:false},before={...values},changes=quoteRef.quoteReferenceChanges(fields,key);assert.deepEqual(changes.map(c=>c.key),['quote.id','quote.expectedVersion']);for(const c of changes)values[c.key]=c.value;assert.deepEqual(Object.fromEntries(Object.entries(values).filter(([k])=>!k.startsWith('quote.'))),before);const d=quoteRef.quoteReferenceReview(fields,values);assert.equal(d.matched.key,key);assert.equal(d.actualCurrentQualified,null);assert.match(d.id,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);assert.equal(typeof d.version,'string');assert.equal(quoteRef.clearQuoteReference(fields).length,2)}assert.deepEqual(quoteRef.quoteReferenceChanges({...fields,id:{...fields.id,path:'another'}},'A'),[]);assert.deepEqual(quoteRef.quoteReferenceChanges(fields,'NOT_A_CARD'),[])}
 });
 check('旧部分引用不猜版本，不从许可版回填最新来价；四表单选择器与错模回退只读保真',()=>{
  const form=forms.actions.find(f=>f.code==='supplier.appendQuotationRevision'),fields=quoteRef.quoteReferenceFields(form,model.source,form.fields,form.fields.find(f=>f.path==='quote')),a=quoteRef.quoteReferenceExamples[0];for(const values of [{'quote.id':a.id},{'quote.id':a.id,'quote.expectedVersion':'8'},{'quote.id':a.id,'quote.expectedVersion':'9007199254740993'},{'quote.id':false,'quote.expectedVersion':0}]){const before=JSON.stringify(values),review=quoteRef.quoteReferenceReview(fields,values);assert.equal(review.matched,null);assert.equal(JSON.stringify(values),before)}for(const code of ['supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation']){const f=forms.actions.find(f=>f.code===code),values={revisionId:'OLD-R2',expectedLatestRevisionNo:'9007199254740993'},html=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form:f,values,onChange:noop,modelSource:model.source}));assert.equal((html.match(/data-supplier-quote-reference=/g)||[]).length,1);assert.ok(html.includes('不按一个身份猜版本')||html.includes('不自动带入本例目标'));assert.ok(html.includes('不授当前许可或执行权'));const bad=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form:f,values,onChange:noop,modelSource:{...model.source,sha256:'wrong'}}));assert.equal(bad.includes('data-supplier-quote-reference='),false)}assert.equal(quoteRef.quoteReferenceReview(fields,{'quote.id':a.id}).version,undefined);
 });
 const quoteTarget=await server.ssrLoadModule('/src/supplier-quote-target-reference.js');
 check('追加/审核/撤回目标准确绑定，合成关联按系列及许可成对读取，局部写入保原值',()=>{
  for(const code of ['supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation']){const form=forms.actions.find(f=>f.code===code),path=code.includes('append')?'expectedLatestRevisionId':code.includes('review')?'revisionId':'activeRevisionId',field=form.fields.find(f=>f.path===path),binding=quoteTarget.quoteTargetFields(form,model.source,form.fields,field);assert.ok(binding,code);assert.equal(quoteTarget.quoteTargetFields(form,{...model.source,sha256:'bad'},form.fields,field),null);assert.equal(quoteTarget.quoteTargetFields(form,model.source,form.fields,field,'row0:'),null);assert.equal(quoteTarget.quoteTargetFields(form,model.source,form.fields,{...field}),null);for(const card of quoteRef.quoteReferenceExamples){const values={'quote.id':card.id,'quote.expectedVersion':card.version,[path]:'OLD-TARGET',expectedLatestRevisionNo:'9007199254740993',decision:'reject',price:'0.0000',flag:false},before=JSON.stringify(values),review=quoteTarget.quoteTargetReview(binding,values);assert.equal(review.quote.key,card.key);assert.equal(review.actualCurrentQualified,null);assert.equal(review.matched,null);assert.equal(JSON.stringify(values),before);for(const row of review.rows){const changes=quoteTarget.quoteTargetChanges(binding,values,row.key);assert.equal(changes.length,row.selectable?binding.targets.length:0);const edited={...values};for(const c of changes)edited[c.key]=c.value;for(const [k,v] of Object.entries(values))if(!binding.targets.some(f=>f.path===k))assert.equal(edited[k],v);if(changes.length){assert.equal(quoteTarget.quoteTargetReview(binding,edited).matched.key,row.key);const other={...edited,'quote.id':'OTHER'};assert.equal(quoteTarget.quoteTargetReview(binding,other).matched,null);assert.deepEqual(quoteTarget.quoteTargetChanges(binding,other,row.key),[])}}assert.deepEqual(quoteTarget.clearQuoteTarget(binding).map(c=>c.key),binding.targets.map(f=>f.path))}assert.deepEqual(quoteTarget.quoteTargetChanges({...binding,targets:[{...field,path:'other'}]}, {},'A-R2'),[])}
 });
 check('三目标卡SSR保历史与不匹配，未配报价不猜目标，许可7与最新2分开且错模型回原字段',()=>{
  for(const code of ['supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation']){const form=forms.actions.find(f=>f.code===code),card=quoteRef.quoteReferenceExamples[0],values={'quote.id':card.id,'quote.expectedVersion':'7',expectedLatestRevisionId:'OLD',expectedLatestRevisionNo:'9007199254740993',revisionId:'OLD',activeRevisionId:'OLD'},before=JSON.stringify(values),html=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form,values,onChange:noop,modelSource:model.source}));assert.equal((html.match(/data-supplier-quote-target=/g)||[]).length,1);assert.ok(html.includes('原目标保留'));assert.ok(html.includes('许可读取版7'));assert.ok(html.includes('来价序号2'));assert.ok(html.includes('实际当前资格尚未读取'));if(code==='supplier.reviewQuotation')assert.ok(html.includes('本例保持历史，不演示重审'));const unmatched=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form,values:{},onChange:noop,modelSource:model.source}));assert.ok(unmatched.includes('仅有身份或错配版本不能推断'));const bad=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form,values,onChange:noop,modelSource:{...model.source,sha256:'bad'}}));assert.equal(bad.includes('data-supplier-quote-target='),false);assert.equal(JSON.stringify(values),before)}
 });
 const quoteScope=await server.ssrLoadModule('/src/purchase-quote-scope-reference.js');
 check('报价价档与批准准确两引用绑定，当前合成许可关联成对写入，换系列与原范围不互相覆盖',()=>{
  const form=forms.actions.find(f=>f.code==='purchase.adoptSupplierQuotation'),field=form.fields.find(f=>f.path==='quoteScopeId'),binding=quoteScope.quoteScopeFields(form,model.source,form.fields,field),a=quoteRef.quoteReferenceExamples[0];assert.ok(binding);const wrongQuantity={...form,fields:form.fields.map(f=>f.path==='pricingQuantity'?{...f,source:{...f.source,sha256:'bad'}}:f)};assert.equal(quoteScope.quoteScopeFields(wrongQuantity,model.source,wrongQuantity.fields,field),null);assert.equal(quoteScope.quoteScopeFields(form,{...model.source,sha256:'bad'},form.fields,field),null);assert.equal(quoteScope.quoteScopeFields(form,model.source,form.fields,field,'row0:'),null);assert.equal(quoteScope.quoteScopeFields(form,model.source,form.fields,{...field}),null);const values={'quote.id':a.id,'quote.expectedVersion':'7',quoteScopeId:'OLD-SCOPE',activeApprovalDecisionId:'OLD-APPROVAL',pricingQuantity:'100.000000','targetScope.documentRevisionId':'OLD-FUTURE','purchaseOrderLine.expectedVersion':'9007199254740993',unitPrice:'0.0000',flag:false},before=JSON.stringify(values),review=quoteScope.quoteScopeReview(binding,values);assert.equal(review.rows.length,3);assert.equal(review.actualAdoptionEligible,null);assert.equal(review.matched,null);for(const row of review.rows){const changes=quoteScope.quoteScopeChanges(binding,values,row.key);assert.equal(changes.length,row.eligibleExample?2:0);const edited={...values};for(const c of changes)edited[c.key]=c.value;for(const [key,value] of Object.entries(values))if(!['quoteScopeId','activeApprovalDecisionId'].includes(key))assert.equal(edited[key],value);if(row.eligibleExample){assert.equal(quoteScope.quoteScopeReview(binding,edited).matched.key,row.key);assert.equal(quoteScope.quoteScopeReview(binding,{...edited,activeApprovalDecisionId:'OTHER'}).matched,null)}}for(const card of quoteRef.quoteReferenceExamples.slice(1)){const changed={...values,'quote.id':card.id,'quote.expectedVersion':card.version};assert.equal(quoteScope.quoteScopeReview(binding,changed).rows.length,0);assert.deepEqual(quoteScope.quoteScopeChanges(binding,changed,'A-R1-S1'),[])}assert.equal(quoteScope.quoteScopeReview(binding,{'quote.id':a.id}).rows.length,0);assert.deepEqual(quoteScope.clearQuoteScope(binding).map(c=>c.key),['quoteScopeId','activeApprovalDecisionId']);assert.deepEqual(quoteScope.quoteScopeChanges({...binding,targets:[{...field,path:'other'}]},values,'A-R1-S1'),[]);assert.equal(JSON.stringify(values),before);
 });
 check('价档半开数量比较用十进制文本保边界，待审低价不冒获准且SSR不自动选档/写未来范围',()=>{
  const [first,second,pending]=quoteScope.quoteScopeExamples;for(const [v,a,b] of [['99.999999','inside','outside'],['100.000000','outside','inside'],['199.999999','outside','inside'],['200','outside','outside'],['99999999999999.999999','outside','outside']]){assert.equal(quoteScope.demoTierQuantity(first,v),a);assert.equal(quoteScope.demoTierQuantity(second,v),b)}for(const v of [null,0,false,'0','0.000000','-1','01','1e2','1.0000001'])assert.equal(quoteScope.demoTierQuantity(first,v),'invalid');assert.equal(quoteScope.demoTierQuantity(first,undefined),'unread');assert.equal(quoteScope.demoTierQuantity({...first},'100'),'unread');assert.equal(pending.approvalId,null);assert.equal(pending.eligibleExample,false);const scopeTable=model.tables[725];assert.equal(scopeTable.name,'supplier_quote_scope');for(const name of ['quote_id','revision_id','min_quantity','max_quantity','quantity_uom_id','tier_basis','valid_from','valid_until','unit_price','currency_code','price_uom_id','price_basis','tax_basis','tax_rate'])assert.ok(scopeTable.columns.some(c=>c.name===name));const form=forms.actions.find(f=>f.code==='purchase.adoptSupplierQuotation'),values={'quote.id':quoteRef.quoteReferenceExamples[0].id,'quote.expectedVersion':'7',pricingQuantity:'100.000000',quoteScopeId:'OLD','targetScope.documentRevisionId':'OLD-FUTURE'},before=JSON.stringify(values),html=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form,values,onChange:noop,modelSource:model.source}));assert.equal((html.match(/data-purchase-quote-scope=/g)||[]).length,1);assert.ok(html.includes('R2未获准'));assert.ok(html.includes('数值落在本例半开数量档'));assert.ok(html.includes('数值不在本例半开数量档'));assert.ok(html.includes('不改计价基数'));assert.ok(html.includes('尚未成对对应本例'));const unmatched=renderToStaticMarkup(React.createElement(quoteRefFormUI.BusinessForm,{form,values:{},onChange:noop,modelSource:model.source}));assert.ok(unmatched.includes('不能从部分引用猜候选'));assert.equal(JSON.stringify(values),before);
 });
 const purchaseResult=await server.ssrLoadModule('/src/purchase-result-presentation.js'),purchaseResultUI=await server.ssrLoadModule('/src/PurchaseResultBusinessReader.jsx');
 check('五采购报价响应42原位置按三责任组一一覆盖，准确身份/源/固定否守卫不接受相似响应',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>['supplier.registerQuotation','supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation'].includes(g.code));assert.equal(guides.length,5);let total=0;for(const g of guides){const before=JSON.stringify(g),plan=purchaseResult.purchaseResultPlan(g);assert.ok(plan,g.code);assert.equal(plan.groups.length,3);assert.equal(plan.actualResultRead,false);assert.deepEqual(plan.groups.flatMap(r=>r.fields).map(f=>f.name).sort(),g.fields.map(f=>f.name).sort());for(const f of g.fields){assert.ok(purchaseResult.purchaseResultLabel(f));assert.equal(resultDefinition.resultFieldTitle(f),purchaseResult.purchaseResultLabel(f))}assert.equal(purchaseResult.purchaseResultPlan({...g,unit:'bad'}),null);assert.equal(purchaseResult.purchaseResultPlan({...g,rootSource:{...g.rootSource,sha256:'bad'}}),null);assert.equal(purchaseResult.purchaseResultPlan({...g,fields:[...g.fields,{...g.fields[0],name:'NEW'}]}),null);const fixed=g.fields.find(f=>Object.hasOwn(f.constraints,'const'));assert.ok(fixed);assert.equal(purchaseResult.purchaseResultPlan({...g,fields:g.fields.map(f=>f===fixed?{...f,constraints:{const:true}}:f)}),null);assert.equal(JSON.stringify(g),before);total+=g.fields.length}assert.equal(total,42);
 });
 check('五结果图逐字段准确源回查，批准拒绝/历史价/写入清单与未知分责，SSR不生成任何结果值',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>['supplier.registerQuotation','supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation'].includes(g.code));let opened=0;for(const g of guides){const bytes=fs.readFileSync('../../../'+g.rootSource.path),raw=JSON.parse(bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),g.rootSource.sha256);const def=raw.$defs['result.'+g.av];assert.deepEqual(Object.keys(def.properties).sort(),g.fields.map(f=>f.name).sort());for(const f of g.fields){assert.ok(def.required.includes(f.name));assert.equal(f.source.pointer,g.rootSource.pointer+'/properties/'+f.name);if(Object.hasOwn(f.constraints,'const'))assert.equal(def.properties[f.name].const,false)}const calls=[],node=purchaseResultUI.PurchaseResultBusinessReader({guide:g,source:v=>calls.push(v)});function visit(n){if(!React.isValidElement(n))return;if(n.type==='button'){n.props.onClick();opened++}React.Children.forEach(n.props.children,visit)}visit(node);assert.equal(calls.length,g.fields.length);for(const c of calls){assert.equal(c.content.definitionOnly,true);assert.equal(c.reference,c.content.field.source);assert.equal(Object.hasOwn(c.content,'value'),false)}const html=renderToStaticMarkup(React.createElement(purchaseResultUI.PurchaseResultBusinessReader,{guide:g,source:noop}));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('not_found不授权换键重做'));assert.ok(html.includes('不表示每次必写每张表'));assert.equal(html.includes('已采用成功'),false);if(g.code==='supplier.reviewQuotation'){assert.ok(html.includes('本次决定不一定就是当前批准'));assert.ok(html.includes('拒绝新价保留原有效修订'))}if(g.code==='purchase.adoptSupplierQuotation')assert.ok(html.includes('已收分量保持原商业价'))}assert.equal(opened,42);
 });
 const stageResult=await server.ssrLoadModule('/src/procurement-stage-result-presentation.js');
 check('采购提交核准询价及两发布入口30顶层/17逐行结果准确守卫，两个同code AV不互换',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>stageResult.procurementStageResultPlan(g));assert.equal(guides.length,5);let main=0,nested=0;const releases=guides.filter(g=>g.code==='purchase.releaseOrder');assert.equal(releases.length,2);for(const g of guides){const before=JSON.stringify(g),plan=stageResult.procurementStageResultPlan(g);assert.equal(plan.actualResultRead,false);assert.deepEqual(plan.groups.flatMap(c=>c.fields).map(f=>f.name).sort(),g.fields.map(f=>f.name).sort());const raw=JSON.parse(fs.readFileSync('../../../'+g.rootSource.path)).$defs['result.'+g.av];assert.deepEqual(Object.keys(raw.properties).sort(),g.fields.map(f=>f.name).sort());main+=g.fields.length;for(const collection of plan.collections){const original=raw.properties[collection.name];assert.equal(collection.minItems,original.minItems);assert.equal(collection.maxItems,original.maxItems);assert.deepEqual(collection.children.map(c=>c.name).sort(),Object.keys(original.items.properties).sort());for(const child of collection.children){assert.deepEqual(child.definition,original.items.properties[child.name]);assert.equal(child.required,original.items.required.includes(child.name));assert.equal(child.source.pointer,g.rootSource.pointer+'/properties/'+collection.name+'/items/properties/'+child.name);assert.equal(child.source.sha256,g.rootSource.sha256);nested++}}assert.equal(stageResult.procurementStageResultPlan({...g,unit:'wrong'}),null);assert.equal(stageResult.procurementStageResultPlan({...g,rootSource:{...g.rootSource,sha256:'bad'}}),null);assert.equal(stageResult.procurementStageResultPlan({...g,fields:[...g.fields,{...g.fields[0],name:'UNKNOWN'}]}),null);assert.equal(JSON.stringify(g),before)}assert.equal(main,30);assert.equal(nested,17);assert.equal(stageResult.procurementStageResultPlan({...releases[0],av:releases[1].av}),null);
 });
 check('五采购阶段结果中文与逐行定义不造实际行，部分核准/未发消息/空采用分开，submitted不误标否',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>stageResult.procurementStageResultPlan(g));let references=0;for(const guide of guides){const node=purchaseResultUI.PurchaseResultBusinessReader({guide,source:v=>{references++;assert.equal(v.content.definitionOnly,true);assert.ok(v.reference.pointer.startsWith(guide.rootSource.pointer+'/properties/'))}});function walk(n){if(!React.isValidElement(n))return;if(n.type==='button')n.props.onClick();React.Children.forEach(n.props.children,walk)}walk(node);const html=renderToStaticMarkup(React.createElement(purchaseResultUI.PurchaseResultBusinessReader,{guide,source:noop}));assert.ok(html.includes('不是实际返回行'));assert.ok(html.includes('已加载片段不能冒完整结果'));assert.ok(html.includes('实际结果尚未读取'));if(guide.code==='purchase.submitRequestDraft'){assert.ok(html.includes('定义：submitted'));assert.equal(html.includes('申请结果状态 · 定义为否'),false)}if(guide.code==='purchase.approveQuantity')assert.ok(html.includes('不能凭本次有行结果宣布全申请完成'));if(guide.code==='purchase.issueInquiry')assert.ok(html.includes('重试不能重复发外部消息'));if(guide.code==='purchase.releaseOrder'){assert.ok(html.includes('非quotation来源有据为空'));assert.ok(html.includes('两岗位入口各保准确AV'))}}assert.equal(references,47);
 });
 const draftResult=await server.ssrLoadModule('/src/procurement-draft-result-presentation.js');
 check('八草稿与工序委外发布54原位置分组保准确身份，同code转换/工序不混用',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>draftResult.procurementDraftResultPlan(g));assert.equal(guides.length,9);let fields=0;for(const g of guides){const before=JSON.stringify(g),plan=draftResult.procurementDraftResultPlan(g),bytes=fs.readFileSync('../../../'+g.rootSource.path),raw=JSON.parse(bytes).$defs['result.'+g.av];assert.equal(createHash('sha256').update(bytes).digest('hex'),g.rootSource.sha256);assert.deepEqual(plan.groups.flatMap(s=>s.fields).map(f=>f.name).sort(),Object.keys(raw.properties).sort());assert.equal(plan.actualResultRead,false);for(const f of g.fields){assert.ok(draftResult.procurementDraftResultLabel(f));assert.equal(f.source.pointer,g.rootSource.pointer+'/properties/'+f.name);assert.ok(raw.required.includes(f.name));if(Object.hasOwn(f.constraints,'const'))assert.equal(raw.properties[f.name].const,false);fields++}assert.equal(draftResult.procurementDraftResultPlan({...g,unit:'wrong'}),null);assert.equal(draftResult.procurementDraftResultPlan({...g,rootSource:{...g.rootSource,sha256:'bad'}}),null);assert.equal(draftResult.procurementDraftResultPlan({...g,fields:[...g.fields,{...g.fields[0],name:'UNKNOWN'}]}),null);const other=guides.find(x=>x.code===g.code&&x.av!==g.av);if(other)assert.equal(draftResult.procurementDraftResultPlan({...g,av:other.av}),null);assert.equal(JSON.stringify(g),before)}assert.equal(fields,54);
 });
 check('八草稿不冒正式量/承诺，转换不造工序，委外发布无库存付款；54源按钮只读',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>draftResult.procurementDraftResultPlan(g));let calls=0;for(const guide of guides){const node=purchaseResultUI.PurchaseResultBusinessReader({guide,source:v=>{calls++;assert.equal(v.content.definitionOnly,true);assert.ok(v.reference.pointer.startsWith(guide.rootSource.pointer+'/properties/'))}});function walk(n){if(!React.isValidElement(n))return;if(n.type==='button')n.props.onClick();React.Children.forEach(n.props.children,walk)}walk(node);const html=renderToStaticMarkup(React.createElement(purchaseResultUI.PurchaseResultBusinessReader,{guide,source:noop}));assert.ok(html.includes('实际结果尚未读取'));if(guide.code==='subcontract.releaseOrder'){assert.ok(html.includes('不直接发料、实收、造生产报工或付款'));assert.ok(html.includes('是否产生付款效果 · 定义为否'))}else{assert.ok(html.includes('是否已建立正式业务对象 · 定义为否'));assert.ok(html.includes('摘要不是CAS读取版本'));assert.ok(html.includes('本响应只保存草稿'))}if(['AV458-c097ad9f656035d0c24b','AV458-0767402698c0ae1f8abe'].includes(guide.av))assert.ok(html.includes('独立材料转换草稿'))}assert.equal(calls,54);
 });
 const pricingResult=await server.ssrLoadModule('/src/subcontract-pricing-result-presentation.js');
 check('两委外计价23顶层/8价款原位置保CAND根及AV477身份，不能按AV猜根或借原19身份',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>pricingResult.subcontractPricingResultPlan(g));assert.equal(guides.length,2);let count=0,nested=0;for(const g of guides){const before=JSON.stringify(g),plan=pricingResult.subcontractPricingResultPlan(g),raw=JSON.parse(fs.readFileSync('../../../'+g.rootSource.path)).$defs[g.rootSource.pointer.split('/').at(-1)];assert.equal(plan.actualResultRead,false);assert.equal(plan.writeList,false);assert.deepEqual(plan.groups.flatMap(s=>s.fields).map(f=>f.name).sort(),Object.keys(raw.properties).sort());for(const f of g.fields){assert.ok(pricingResult.subcontractPricingResultLabel(f));assert.equal(f.source.pointer,g.rootSource.pointer+'/properties/'+f.name);assert.ok(raw.required.includes(f.name));if(Object.hasOwn(f.constraints,'const'))assert.equal(raw.properties[f.name].const,f.constraints.const);count++}for(const c of plan.collections)for(const f of c.children){let node=raw;for(const token of f.source.pointer.slice(g.rootSource.pointer.length+1).split('/'))node=node[token];assert.deepEqual(f.definition,node);nested++}assert.equal(pricingResult.subcontractPricingResultPlan({...g,rootSource:{...g.rootSource,pointer:'/$defs/result.'+g.av}}),null);assert.equal(pricingResult.subcontractPricingResultPlan({...g,unit:'UNIT515-WRONG'}),null);const fixed=g.fields.find(f=>Object.hasOwn(f.constraints,'const'));assert.equal(pricingResult.subcontractPricingResultPlan({...g,fields:g.fields.map(f=>f===fixed?{...f,constraints:{const:!fixed.constraints.const}}:f)}),null);assert.equal(JSON.stringify(g),before)}assert.equal(count,23);assert.equal(nested,8);
 });
 check('未来current与相邻绝对价差、重评登记与后续执行分开，31来源只读不凭空增加写入清单',()=>{
  const guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions.filter(g=>pricingResult.subcontractPricingResultPlan(g));let calls=0;for(const guide of guides){const node=purchaseResultUI.PurchaseResultBusinessReader({guide,source:v=>{calls++;assert.equal(v.content.definitionOnly,true);assert.ok(v.reference.pointer.startsWith(guide.rootSource.pointer+'/properties/'))}});function walk(n){if(!React.isValidElement(n))return;if(n.type==='button')n.props.onClick();React.Children.forEach(n.props.children,walk)}walk(node);const html=renderToStaticMarkup(React.createElement(purchaseResultUI.PurchaseResultBusinessReader,{guide,source:noop}));assert.ok(html.includes('实际结果尚未读取'));assert.equal(html.includes('committedBusinessObjects'),false);assert.ok(html.includes('不代表后续重评'));assert.ok(html.includes('not_found不授权重做'));if(guide.code==='subcontract.confirmReceiptPricing'){assert.ok(html.includes('不累计3000'));assert.ok(html.includes('是否登记影响重评待办 · 定义为是'));assert.ok(html.includes('不硬编码成本基数等于净额或总额'));assert.ok(html.includes('结果回执身份不代物理回收身份'))}else{assert.ok(html.includes('最新商业历史序号不等未来current'));assert.ok(html.includes('future_unfulfilled'));assert.ok(html.includes('不暗示支持任意部分并行价'))}}assert.equal(calls,31);
 });
 const resultFamilies=[['purchase-result-presentation','purchaseResultPlan',21],['quality-result-presentation','qualityResultPlan',5],['quality-release-result-presentation','qualityReleaseResultPlan',10],['warehouse-result-presentation','warehouseResultPlan',28],['finance-result-presentation','financeResultPlan',15],['finance-lifecycle-result-presentation','financeLifecycleResultPlan',25],['people-result-presentation','peopleResultPlan',21],['sales-order-result-presentation','salesOrderResultPlan',28],['planning-production-result-presentation','planningProductionResultPlan',26],['asset-energy-result-presentation','assetEnergyResultPlan',48],['engineering-result-presentation','engineeringResultPlan',47],['quality-remaining-result-presentation','qualityRemainingResultPlan',34],['mold-result-presentation','moldResultPlan',23],['content-output-result-presentation','contentOutputResultPlan',52],['platform-control-result-presentation','platformControlResultPlan',54],['management-result-presentation','managementResultPlan',20],['capture-event-result-presentation','captureEventResultPlan',1],['rule-governance-result-presentation','ruleGovernanceResultPlan',88],['supply-settlement-result-presentation','supplySettlementResultPlan',67]];
 const resultPlans=await Promise.all(resultFamilies.map(async([file,name,count])=>({file,plan:(await server.ssrLoadModule('/src/'+file+'.js'))[name],count})));
 check('十九组结果阅读范围逐准确入口互斥，同名跨岗位不串用，613项仅定义展示',()=>{
  const totals=new Map(resultPlans.map(r=>[r.file,0]));let matched=0;for(const g of resultGuides.actions){const hits=resultPlans.filter(r=>r.plan(g));assert.ok(hits.length<=1,g.unit+' '+g.code);for(const r of hits){assert.equal(r.plan(g).actualResultRead,false);totals.set(r.file,totals.get(r.file)+1);matched++}}for(const r of resultPlans)assert.equal(totals.get(r.file),r.count,r.file);assert.equal(matched,613);
 });
 check('十九组原结果来源或入口漂移均不借相似定义补真实结果，也不改原目录',()=>{
  for(const r of resultPlans)for(const g of resultGuides.actions.filter(r.plan)){const before=JSON.stringify(g);assert.equal(r.plan({...g,unit:g.unit+'-wrong'}),null);assert.equal(r.plan({...g,av:g.av+'-wrong'}),null);assert.equal(r.plan({...g,rootSource:{...g.rootSource,sha256:'wrong'}}),null);assert.equal(JSON.stringify(g),before)}
 });
 const captureResult=await server.ssrLoadModule('/src/capture-event-result-presentation.js'),captureResultUI=await server.ssrLoadModule('/src/CaptureEventResultBusinessReader.jsx'),importDirectory=await server.ssrLoadModule('/src/import-result-directory-context.js');
 check('后台来源四结果只读保真实文本版本，不冒正式消费或新增可办表单',()=>{
  const g=resultGuides.actions.find(g=>g.code==='source.captureEvent'),plan=captureResult.captureEventResultPlan(g),raw=JSON.parse(fs.readFileSync('../../../'+g.rootSource.path)).$defs['domain-response-'+g.av].properties.result;assert.equal(plan.exposedAsButton,false);assert.equal(plan.actualResultRead,false);assert.deepEqual(plan.fields.map(f=>f.name),Object.keys(raw.properties));assert.equal(raw.properties.captureVersion.type,'string');assert.deepEqual(raw.properties.state.enum,['received','admitted','needs_review','rejected']);const html=renderToStaticMarkup(React.createElement(captureResultUI.CaptureEventResultBusinessReader,{guide:g,source:noop}));assert.ok(html.includes('不新增人工执行按钮'));assert.ok(html.includes('不写正式来源消费记录'));assert.ok(html.includes('不换键重做'));assert.equal(html.includes('<input'),false);assert.equal(html.includes('模拟提交'),false);assert.equal(captureResult.captureEventResultPlan({...g,av:'WRONG'}),null);
 });
 check('导入未知当前删除候选与原响应历史必填分开，准确入口漂移不借差异覆盖',()=>{
  const g=resultGuides.actions.find(g=>g.code==='import.commitValidated'),before=JSON.stringify(g),delta=importDirectory.importResultDirectoryContext(g);assert.ok(delta);assert.equal(delta.definition.id,'D516-IMPORT-UNKNOWN');const b=fs.readFileSync('../../../'+delta.reference.path);assert.equal(createHash('sha256').update(b).digest('hex'),delta.reference.sha256);assert.deepEqual(JSON.parse(b).minimalDeltas[0],delta.definition);assert.ok(delta.definition.candidateJsonPatchRelativeToOriginalNode.some(p=>p.op==='remove'&&p.path==='/properties/reconciliationTaskId'));assert.equal(importDirectory.importResultDirectoryContext({...g,av:'WRONG'}),null);assert.equal(importDirectory.importResultDirectoryContext({...g,rootSource:{...g.rootSource,sha256:'WRONG'}}),null);const source=fs.readFileSync('src/ResultDefinitionReader.jsx','utf8');assert.ok(source.includes('当前候选差异尚未物化为新响应格式'));assert.ok(source.includes('原结构本层必填，当前差异另核'));assert.equal(JSON.stringify(g),before);
 });
 const pricingJourney=await server.ssrLoadModule('/src/subcontract-pricing-journey.js'),pricingJourneyUI=await server.ssrLoadModule('/src/SubcontractPricingJourneyReview.jsx'),pricingJourneyPins=JSON.parse(fs.readFileSync('src/subcontract-pricing-journey-sources.json'));
 check('委外六截点物量价款成本分责，1100到900差额负200，原已用1000不清零',()=>{
  assert.equal(pricingJourney.subcontractPricingScenes.length,6);for(const [scene] of pricingJourney.subcontractPricingScenes){const d=pricingJourney.subcontractPricingJourney(scene);assert.equal(d.orderQuantity,d.physicalReceived+d.futureQuantity);assert.equal(d.actualResultRead,false);assert.equal(d.realWrites,0);assert.equal(d.inventoryAdded,0);assert.equal(d.paymentsAdded,0)}assert.equal(pricingJourney.subcontractPricingJourney('missing').pricing,null);assert.equal(pricingJourney.subcontractPricingJourney('future').futureQuantity,20);assert.equal(pricingJourney.subcontractPricingJourney('future').pricing,1000);const lower=pricingJourney.subcontractPricingJourney('lower');assert.equal(lower.delta,-200);assert.equal(lower.used,1000);assert.equal(lower.remaining,-100);assert.equal(lower.blockNewCost,true);const replace=pricingJourney.subcontractPricingJourney('replace');assert.equal(replace.oldScopeA,600);assert.equal(replace.scopeA,500);assert.equal(replace.scopeB,400);assert.equal(replace.remaining,0);const unknown=pricingJourney.subcontractPricingJourney('unknown');assert.equal(unknown.pricing,null);assert.equal(unknown.lastKnownPricing,1000);assert.equal(unknown.remaining,null);assert.equal(pricingJourney.subcontractPricingJourney('other'),null);
 });
 check('委外三轨原161六表及四准确入口保源，错模不套图，来源回调只读',()=>{
  for(const ref of [...pricingJourneyPins.designSources,pricingJourneyPins.modelSource])assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);for(const pin of pricingJourneyPins.tables){const table=model.tables[Number(pin.source.pointer.split('/').pop())];assert.equal(table.name,pin.name);assert.equal(pin.source.sha256,model.source.sha256)}assert.equal(pricingJourneyPins.tables.length,6);assert.equal(pricingJourneyPins.actions.length,4);for(const pin of pricingJourneyPins.actions){const action=data.actions.find(a=>a.unit===pin.unit);assert.equal(action.av,pin.av);assert.equal(action.code,pin.code);assert.deepEqual(action.source,pin.source)}const html=renderToStaticMarkup(React.createElement(pricingJourneyUI.SubcontractPricingJourneyReview,{model,product:data,source:noop,onNavigate:noop}));assert.ok(html.includes('三种“当前”分开'));assert.ok(html.includes('未知／未读'));assert.ok(html.includes('通知不代完成'));assert.ok(html.includes('不画推断外键'));assert.ok(html.includes('不能由本例推相等'));assert.ok(html.includes('本回收当前成本基数'));const bad=renderToStaticMarkup(React.createElement(pricingJourneyUI.SubcontractPricingJourneyReview,{model:{...model,source:{...model.source,sha256:'wrong'}},product:data}));assert.equal(bad.includes('pricing-three-tracks'),false);const wrong=renderToStaticMarkup(React.createElement(pricingJourneyUI.SubcontractPricingJourneyReview,{model,product:{...data,actions:data.actions.filter(a=>a.unit!==pricingJourneyPins.actions[0].unit)}}));assert.equal(wrong.includes('pricing-three-tracks'),false);
 });
 const internalResultUI=await server.ssrLoadModule('/src/InternalResultResponsibility.jsx');
 check('后台自动与六纠正变体只读结果折叠，不创建可办表单或请求键',()=>{
  const page=data.pages.find(p=>p.pageId==='SHOP-02'),actions=page.actualActions.map(x=>data.actions.find(a=>a.unit===x.unit)),human=shopUI.shopVisibleActions(page.pageId,actions.filter(a=>(a.caller==='interactive_main'||a.caller==='interactive_subtask')&&page.actualActions.find(x=>x.unit===a.unit)?.exposedAsButton===true)),internal=actions.filter(a=>!human.includes(a));assert.equal(human.length,5);assert.equal(internal.length,7);assert.equal(internal.filter(a=>a.code==='production.submitAutomatedReport').length,1);for(const action of internal){const before=JSON.stringify(action),html=renderToStaticMarkup(React.createElement(internalResultUI.InternalResultResponsibility,{action,source:noop}));assert.ok(html.includes(action.unit));assert.ok(html.includes(action.av));assert.ok(html.includes('只读结果职责'));assert.equal(html.includes('<input'),false);assert.equal(html.includes('预览与条件'),false);assert.equal(html.includes('模拟提交'),false);assert.equal(html.includes('DEMO-'),false);assert.equal(JSON.stringify(action),before)}
 });
 check('计划现场26结果含20可办及6内部职责，后台定义保独立身份且不冒浏览器可办任务',()=>{
  const module=resultPlans.find(r=>r.file==='planning-production-result-presentation'),selected=resultGuides.actions.filter(module.plan);let manual=0,internal=0;for(const g of selected){const e=data.entries.find(e=>e.unitKey===g.unit),page=data.pages.find(p=>p.pageId===e.pageId),action=data.actions.find(a=>a.unit===g.unit),visible=shopUI.shopVisibleActions(page.pageId,page.actualActions.map(x=>data.actions.find(a=>a.unit===x.unit)).filter(a=>(a.caller==='interactive_main'||a.caller==='interactive_subtask')&&page.actualActions.find(x=>x.unit===a.unit)?.exposedAsButton===true));if(visible.includes(action))manual++;else internal++}assert.equal(manual,20);assert.equal(internal,6);
 });
 const extractionReview=await server.ssrLoadModule('/src/ai-extraction-review.js'),extractionReviewUI=await server.ssrLoadModule('/src/AIExtractionReview.jsx'),extractionPins=JSON.parse(fs.readFileSync('src/ai-extraction-review-sources.json'));
 check('AI合成提取保原位置及精确量纲，不用勾选覆盖1200m差异或缺项',()=>{
  for(const [value,unit,matches] of [['1200','mm',true],['1200.000000','mm',true],['1.2','m',true],['1.200','m',true],['1200','m',false],['1.2','mm',false],['','mm',false],['0','mm',false],['1e3','mm',false],[' 1200','mm',false],['1200','cm',false]])assert.equal(extractionReview.extractionLengthReview(value,unit).matches,matches,value+unit);const html=renderToStaticMarkup(React.createElement(extractionReviewUI.AIExtractionReview,{loaded:true,dimension:'1200',unit:'m',checked:false,canConfirm:false,onLoad:noop,onDimension:noop,onUnit:noop,onChecked:noop,source:noop}));assert.ok(html.includes('1200 mm'));assert.ok(html.includes('不等值'));assert.ok(html.includes('材质、牌号与公差'));assert.ok(html.includes('disabled'));assert.ok(html.includes('输入确认不是领域批准'));for(const ref of extractionPins.sources)assert.equal(createHash('sha256').update(fs.readFileSync('../../../'+ref.path)).digest('hex'),ref.sha256);
 });
 check('AI交接绑定本次上下文和候选，撤权取消改值需重核；只读准确草稿不带正式字段或默认对象',()=>{
  const context={key:'DEMO-AI-CONTEXT'},run={mode:'文件提取',contextKey:context.key,prompt:'核对本例',extraction:{dimension:'1.2',unit:'m'},scenario:'normal',result:{state:'waiting_input',kind:'extraction_review'}},args={run,context,dimension:'1.2',unit:'m',checked:true,scenario:'normal',mode:'文件提取',prompt:'核对本例'},good=extractionReview.extractionHandoffReview(args);assert.equal(good.canHandoff,true);for(const update of [{checked:false},{checked:'true'},{mode:'草稿'},{prompt:'另一个目标'},{dimension:'1200'},{unit:'mm'},{context:{key:'OTHER'}},{context:{}},{scenario:'denied'},{scenario:'revoked'},{scenario:'stale'},{run:{...run,scenario:'denied'}},{run:{...run,result:{state:'cancelled',kind:'extraction_review'}}},{run:{...run,result:{state:'completed',kind:'draft'}}}])assert.equal(extractionReview.extractionHandoffReview({...args,...update}).canHandoff,false);const before=JSON.stringify(data),action=extractionReview.extractionDraftHandoff(data,good,{dimension:'1.2',unit:'m',contextKey:context.key});assert.equal(action.unit,extractionPins.target.unit);assert.equal(action.av,extractionPins.target.av);assert.equal(action.referenceOnly,true);assert.equal(action.aiPreparation.fromExtraction,true);assert.equal(action.aiPreparation.values,undefined);assert.equal(action.reviewObject,undefined);assert.ok(action.aiPreparation.note.includes('材质/公差/适用/批准版待核'));const html=renderToStaticMarkup(React.createElement(ui.ActionDialog,{...ctx,action,form:forms.actions.find(f=>f.unit===action.unit),onClose:noop}));assert.ok(html.includes('本次提取核对说明（不是业务字段）'));assert.ok(html.includes('1.2 m'));assert.ok(html.includes('提取核对尚未选择业务对象'));assert.equal(html.includes('预览与条件'),false);assert.equal(html.includes('模拟提交'),false);assert.equal(JSON.stringify(data),before);const bad={...data,actions:data.actions.map(a=>a.unit===extractionPins.target.unit?{...a,source:{...a.source,sha256:'wrong'}}:a)};assert.equal(extractionReview.extractionDraftTarget(bad),null);assert.equal(extractionReview.extractionDraftHandoff(data,{canHandoff:false},{dimension:'1.2',unit:'m',contextKey:context.key}),null);
 });
 const inputPaths=['public/data/product.json','public/data/model.json','public/data/forms.json','public/data/report-companions.json','public/data/result-guides.json','public/data/directory-guides.json',...fs.readdirSync('src').filter(p=>/\.(jsx|js|css|json)$/.test(p)).map(p=>'src/'+p)];
 const result={knownModelIssues:JSON.parse(fs.readFileSync('../进度.json','utf8')).knownModelIssues,generatedAt:new Date().toISOString(),inputFingerprints:inputPaths.map(path=>({path,sha256:createHash('sha256').update(fs.readFileSync(path)).digest('hex')})),revision:'VIS-0001',passed:true,scope:'结构来源和离线组件渲染，不是浏览器实际点击、全语义或MES验收',browserInteractionsExecuted:false,cases:checks};fs.writeFileSync('../核查/结构与离线渲染.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,cases:checks.length}));
}finally{await server.close()}

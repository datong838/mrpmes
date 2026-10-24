import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const pins=read('src/receipt-actual-source-input-sources.json');let checks=0;
const check=(v,m)=>{assert.ok(v,m);checks++};
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});
try{
 const m=await server.ssrLoadModule('/src/receipt-actual-source-input.js');
 const {ReceiptActualSourceInputReview}=await server.ssrLoadModule('/src/ReceiptActualSourceInputReview.jsx');
 const form=read('public/data/forms.json').actions.find(f=>f.unit===pins.form.unit),args={form,modelSource:pins.modelSource};
 const plan=values=>m.receiptActualSourceInputPlan({...args,values});
 check(plan({}).rows.length===0,'no invented row');
 const values={object:'OLD-UNKNOWN-OBJECT','payload.receipt.id':'HEADER','payload.lines[].clientLineKey':'ROOT_NOT_A_ROW','row0:payload.lines[].receiptLine.id':'ROW-A','row0:payload.lines[].clientLineKey':'SAME','row0:payload.lines[].confirmedQuantity.value':'0.000','row0:payload.lines[].priceInheritance.kind':'"pending_price"','row0:payload.lines[].priceInheritance.approvalRef':'OLD-APPROVAL','row2:payload.lines[].receiptLine.id':'ROW-C','row2:payload.lines[].clientLineKey':'SAME','row2:payload.lines[].confirmedQuantity.value':null,'row2:payload.lines[].parentPricingScope.kind':'"physical_root_from_posted_receipt"','row2:payload.lines[].parentPricingScope.scope.id':'OLD-PARENT','row02:payload.lines[].clientLineKey':'MALFORMED','requestKey':'ORIGINAL-UNKNOWN-KEY'};
 const snapshot=JSON.stringify(values);const p=plan(values);
 check(p.rows.map(r=>r.index).join(',')==='0,2','flat prefix keeps sparse rows, excludes root and malformed');
 check(p.rows[0].raw['row0:payload.lines[].receiptLine.id']==='ROW-A','rowA own value');
 check(p.outside.length===1&&p.outside[0].indexText==='02','noncanonical leading zero surfaced outside');
 const boundaries={'row499:payload.lines[].clientLineKey':'LAST','row500:payload.lines[].clientLineKey':'OVER','row9007199254740992:payload.lines[].clientLineKey':'UNSAFE','row001:payload.lines[].clientLineKey':'LEADING','row-1:payload.lines[].clientLineKey':'NEGATIVE','row2:payload.lines[].receiptLine.id':'SPARSE','payload.lines[].clientLineKey':'ROOT'};
 const boundarySnapshot=JSON.stringify(boundaries),bp=plan(boundaries);
 check(bp.maximum===500&&bp.rows.map(r=>r.index).join(',')==='2,499','only original500 bound and sparse safe rows');
 check(bp.outside.length===4,'500 unsafe leadingzero and negative each surfaced');
 check(bp.outside.some(x=>x.indexText==='500'&&x.value==='OVER'),'row500 preserved outside');
 check(bp.outside.some(x=>x.indexText==='9007199254740992'&&x.reason.includes('安全整数')),'unsafe index surfaced');
 check(bp.rows.find(r=>r.index===499).raw['row499:payload.lines[].clientLineKey']==='LAST','boundary499 preserved');
 check(!bp.rows.some(r=>Object.keys(r.raw).includes('payload.lines[].clientLineKey')),'root scalar never becomes row');
 check(JSON.stringify(boundaries)===boundarySnapshot,'all outside keys and values untouched');
 const outsideHtml=renderToStaticMarkup(React.createElement(ReceiptActualSourceInputReview,{...args,values:boundaries}));
 check(outsideHtml.includes('data-receipt-actual-outside')&&outsideHtml.includes('row500:payload.lines[]')&&!outsideHtml.includes('data-receipt-actual-row="500"'),'SSR visible outside warning, no invalid row card');

 check(!Object.keys(p.rows[0].raw).some(k=>k.startsWith('row2:')),'no cross row inputs');
 check(p.rows.every(r=>r.checks.some(x=>x.includes('重复'))),'duplicate key no dedup rows');
 check(p.rows[0].checks.some(x=>x.includes('零不代待核')),'zero positive requirement');
 check(p.rows[0].checks.some(x=>x.includes('继承试填残留')),'pending old refs');
 check(p.rows[1].checks.some(x=>x.includes('明确空值')),'NULL not zero');
 check(p.rows[1].checks.some(x=>x.includes('已有父范围试填')),'root old parent');
 check(JSON.stringify(values)===snapshot,'no key/value mutation');
 check(!p.actualSourceRead&&!p.businessValidated&&!p.valuesChanged,'no source approval fabricated');
 const bool=plan({'row0:payload.lines[].clientLineKey':false,'row0:payload.lines[].confirmedQuantity.value':0});check(bool.rows[0].raw['row0:payload.lines[].clientLineKey']===false&&bool.rows[0].raw['row0:payload.lines[].confirmedQuantity.value']===0,'false numericzero retained');
 const inheritance=plan({'row1:payload.lines[].priceInheritance.kind':'"approved_parent_price_copy"'});check(inheritance.rows[0].checks.filter(x=>x.includes('受准继承尚缺')).length===6,'all six inheritance leaves');
 for(const k of ['unit','av','code','selection']){const bad=structuredClone(form);bad[k]+='wrong';check(m.receiptActualSourceInputPlan({...args,form:bad})===null,'reject '+k)}
 for(const k of ['rootSource','fields','branches']){const bad=structuredClone(form);if(k==='rootSource')bad.rootSource.sha256='wrong';else if(k==='fields')bad.fields[0].constraints.extra=true;else bad.branches[0].schema[0].required.push('ADDED');check(m.receiptActualSourceInputPlan({...args,form:bad})===null,'reject whole '+k)}
 for(const k of ['selectedDeltas','overlayFields','semanticDelta']){const bad={...form,[k]:{extra:true}};check(m.receiptActualSourceInputPlan({...args,form:bad})===null,'reject overlay '+k)}
 check(m.receiptActualSourceInputPlan({...args,modelSource:{...pins.modelSource,sha256:'wrong'}})===null,'reject model');
 let callback;check(m.receiptActualInputSource(pins.positions[0],v=>callback=v)&&callback.reference.pointer===pins.positions[0].source.pointer&&callback.content.definitionOnly,'source callback');
 check(m.receiptActualInputSource({...pins.positions[0],source:{...pins.positions[0].source,pointer:'/wrong'}},()=>{})===false,'forged source');
 for(const f of pins.positions){let c;check(m.receiptActualInputSource(f,x=>c=x)&&c.reference.sha256===f.source.sha256,'every pinned source')}
 const html=renderToStaticMarkup(React.createElement(ReceiptActualSourceInputReview,{...args,values,source:()=>{}}));
 check(html.includes('第 1 行')&&html.includes('第 3 行'),'SSR sparse headings');check(!html.includes('<input')&&!html.includes('<select')&&!html.includes('<textarea'),'no editor');
 check(html.includes('原业务来源未读取')&&html.includes('不生成新请求键'),'unknown boundary');
 const empty=renderToStaticMarkup(React.createElement(ReceiptActualSourceInputReview,{...args,values:{}}));check(empty.includes('尚无当前明细试填'),'empty state');
 const evidence={status:'FINITE_CURRENT_VALUE_GUARD_AND_SSR_NOT_BROWSER_OR_RUNTIME',finiteChecks:checks,units:1,sourcePositions:pins.positions.length,scenarios:['empty','sparse multirow','duplicate key','zero/NULL','pending old inheritance','root old parent','missing six inheritance references','original max499/500 boundary','unsafe/noncanonical indices retained outside'],sourceHash:sha('src/receipt-actual-source-input-sources.json'),readOnly:true,browserExecuted:false,buildExecuted:false,storageTouched:false,unknownKeysTouched:false,configFile:false,hmr:false,noDiscovery:true};
 fs.writeFileSync('../核查/实收确认输入关联有限验证.json',JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence,null,2));
}finally{await server.close()}

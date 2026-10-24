import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {createServer} from 'vite';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pins=read('src/receipt-commercial-scope-input-sources.json');let count=0;const check=(v,m)=>{assert.ok(v,m);count++};
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}});
try{
 const mod=await server.ssrLoadModule('/src/receipt-commercial-scope-input.js');const {ReceiptCommercialScopeInputReview,receiptCommercialRawValue}=await server.ssrLoadModule('/src/ReceiptCommercialScopeInputReview.jsx');
 const form=read('public/data/forms.json').actions.find(f=>f.unit===pins.form.unit),args={form,modelSource:pins.modelSource},plan=values=>mod.receiptCommercialScopePlan({...args,values});
 const key=(row,path)=>'row'+row+':payload.lines[].'+path;
 const triple=(row,path)=>Object.fromEntries(['id','contentSchemaRevisionId','contentDigest'].map((p,i)=>[key(row,path+'.'+p),'UNREAD-'+i]));
 const existing={...triple(0,'pricingScope.scope'),[key(0,'pricingScope.kind')]:'"existing_scope"'};
 check(plan({}).rows.length===0,'no invented row');check(plan(existing).rows[0].checks.some(x=>x.includes('尚未明确选择')),'missing previous is not first price');
 const first={...existing,[key(0,'pricingScope.previousScopeRevision')]:null};check(!plan(first).rows[0].checks.some(x=>x.includes('前版尚未')),'explicit NULL read without auto value');
 const previous={...existing,...triple(0,'pricingScope.previousScopeRevision')};check(!plan(previous).rows[0].checks.some(x=>x.includes('前版尚缺')),'complete raw previous reference still unread');
 const oldPrevious={...first,...triple(0,'pricingScope.previousScopeRevision')};check(plan(oldPrevious).rows[0].checks.some(x=>x.includes('旧引用子字段')),'NULL plus old children retained warning');
 const fresh={[key(1,'pricingScope.kind')]:'"new_part"',[key(1,'pricingScope.parent.kind')]:'"physical_root_from_posted_receipt"',[key(1,'pricingScope.clientScopeKey')]:'SCOPE-ONE',[key(1,'pricingScope.bucket')]:'"unconfirmed"',[key(1,'pricingScope.confirmation')]:'null',[key(1,'pricingScope.sourceBindingId')]:'UNREAD-REAL-BINDING',[key(1,'pricingScope.scopeQuantity.value')]:'10',[key(1,'pricingScope.scopeQuantity.uomId')]:'UOM-A',[key(1,'pricedQuantity.value')]:'13',[key(1,'pricedQuantity.uomId')]:'UOM-B',[key(1,'priceUom.id')]:'UOM-C'};
 const snapshot=JSON.stringify(fresh),np=plan(fresh);check(!np.rows[0].checks.some(x=>x.includes('绑定')||x.includes('等量')||x.includes('同单位')),'unconfirmed UUID allowed no guessed quantity/UOM equality');check(JSON.stringify(fresh)===snapshot,'all originals untouched');
 const nullBinding={...fresh,[key(1,'pricingScope.sourceBindingId')]:null};check(!plan(nullBinding).rows[0].checks.some(x=>x.includes('来源绑定')),'unconfirmed explicit bindingNULL permitted');
 const missingConfirm={...fresh};delete missingConfirm[key(1,'pricingScope.confirmation')];check(plan(missingConfirm).rows[0].checks.some(x=>x.includes('缺项不代空值')),'unconfirmed absent not NULL');
 const confirmed={...fresh,[key(1,'pricingScope.bucket')]:'"confirmed"',[key(1,'pricingScope.sourceBindingId')]:'null'};check(plan(confirmed).rows[0].checks.some(x=>x.includes('非空真实来源绑定')),'confirmed binding cannot NULL');check(plan(confirmed).rows[0].checks.some(x=>x.includes('不能以明确空值')),'confirmed confirmation cannot NULL');
 const confirmedRefs={...confirmed,...triple(1,'pricingScope.confirmation'),[key(1,'pricingScope.sourceBindingId')]:'BINDING'};delete confirmedRefs[key(1,'pricingScope.confirmation')];check(!plan(confirmedRefs).rows[0].checks.some(x=>x.includes('尚缺')&&x.includes('确认份额')),'all three confirmation leaves read');
 const oldParent={...fresh,...triple(1,'pricingScope.parent.scope')};check(plan(oldParent).rows[0].checks.some(x=>x.includes('仍留已有父范围')),'root parent old existing refs retained');
 const boundary={[key(499,'clientLineKey')]:'DUP',[key(500,'clientLineKey')]:'OVER',[key('001','clientLineKey')]:'LEAD',[key('9007199254740992','clientLineKey')]:'UNSAFE',[key(2,'clientLineKey')]:'DUP','payload.lines[].clientLineKey':'ROOT',[key(2,'pricedQuantity.value')]:0,[key(2,'pricingScope.confirmation')]:false};const bs=JSON.stringify(boundary),bp=plan(boundary);
 check(bp.rows.map(r=>r.index).join(',')==='2,499'&&bp.outside.length===3,'original500 bound, unsafe/noncanonical outside');check(bp.rows.every(r=>r.checks.some(x=>x.includes('重复'))),'duplicate original rows retained');check(bp.rows[0].raw[key(2,'pricedQuantity.value')]===0&&bp.rows[0].raw[key(2,'pricingScope.confirmation')]===false,'false/0 not missing or cleared');check(JSON.stringify(boundary)===bs,'outside and root values untouched');
 for(const k of ['unit','av','code','selection']){check(mod.receiptCommercialScopePlan({...args,form:{...form,[k]:'WRONG'}})===null,'wrong '+k)}
 for(const k of ['rootSource','fields','branches']){const bad=structuredClone(form);if(k==='rootSource')bad.rootSource.sha256='WRONG';else if(k==='fields')bad.fields[0].constraints.enum=['EXTRA'];else bad.branches[0].schema[1].allOf=[];check(mod.receiptCommercialScopePlan({...args,form:bad})===null,'deep '+k)}
 for(const k of ['selectedDeltas','overlayFields','semanticDelta'])check(mod.receiptCommercialScopePlan({...args,form:{...form,[k]:{extra:true}}})===null,'overlay '+k);
 check(mod.receiptCommercialScopePlan({...args,modelSource:{...pins.modelSource,sha256:'WRONG'}})===null,'model');
 check(pins.targetScopePositions===39&&pins.positions.length===49,'39 target plus10 context');
 for(const field of pins.positions){let cb;check(mod.receiptCommercialScopeSource(field,x=>cb=x)&&cb.reference.pointer===field.source.pointer&&cb.content.definitionOnly,'exact source callback')}
 check(!mod.receiptCommercialScopeSource({...pins.positions[0],constraints:{extra:true}},()=>{}),'forged field source constraints');
 const many=Object.fromEntries(Array.from({length:11},(_,i)=>[key(i,'clientLineKey'),'LINE-'+i]));const html=renderToStaticMarkup(React.createElement(ReceiptCommercialScopeInputReview,{...args,values:many,source:()=>{}}));check((html.match(/data-commercial-scope-row=/g)||[]).length===10,'SSR renders first ten actualrows');check(html.includes('后10行')&&plan(many).rows.length===11,'pagination retains unshown row');
 check(!html.includes('<input')&&!html.includes('<select')&&!html.includes('<textarea'),'pure reading no value editor');
 const outsideHtml=renderToStaticMarkup(React.createElement(ReceiptCommercialScopeInputReview,{...args,values:boundary}));check(outsideHtml.includes('data-commercial-scope-outside')&&!outsideHtml.includes('data-commercial-scope-row="500"'),'outside shown no false effective row');check(outsideHtml.includes('未读取')&&outsideHtml.includes('原请求键'),'unknown retained');
 const source=fs.readFileSync('src/ReceiptCommercialScopeInputReview.jsx','utf8');check(source.includes('export function ReceiptCommercialScopeNode')&&!source.includes('function Node('),'module-level stable node identity');

 const roots={payload:null,'payload.lines':[],[key(0,'').slice(0,-1)]:null,[key(0,'pricingScope')]:null,[key(0,'pricingScope.kind')]:'"existing_scope"',[key(0,'pricingScope.scope')]:{id:'RAW-OBJECT'},[key(0,'pricedQuantity')]:[null]};
 const rootsBefore=JSON.stringify(roots),rp=plan(roots);
 check(rp.rootContainers.length===2&&rp.rootContainers[0].value===null&&Array.isArray(rp.rootContainers[1].value),'payload NULL and array root values retained');
 check(rp.rows.length===1&&rp.rows[0].containers.length===2&&rp.rows[0].containers.every(x=>x.value===null),'rowNULL and scopeNULL both represented');
 check(rp.rows[0].raw['row0:payload.lines[]']===null,'exact rowroot not lost by trailing dot filter');
 check(rp.rows[0].checks.some(x=>x.includes('容器')),'container conflict warning');
 check(plan({'row4:payload.lines[]':null}).rows[0].index===4,'rowNULL alone not silently lost');
 check(plan({[key(1,'pricingScope')]:{kind:'existing_scope'}}).rows[0].routeTitle.includes('待明确'),'object container not decoded as flatbranch declaration');
 check(receiptCommercialRawValue({id:'RAW-OBJECT'})==='{"id":"RAW-OBJECT"}','object raw JSON preserved');
 check(receiptCommercialRawValue([])==='[]'&&receiptCommercialRawValue([null])==='[null]','empty and NULL member arrays visible');
 check(receiptCommercialRawValue(null)!==receiptCommercialRawValue(''),'NULL differs from emptytext');
 check(receiptCommercialRawValue(false)==='false'&&receiptCommercialRawValue(0)==='0','false numeric0 visible');
 for(const field of pins.form.fields.filter(x=>['payload','payload.lines','payload.lines[]'].includes(x.path))){let cb;check(mod.receiptCommercialScopeSource(field,x=>cb=x)&&cb.reference.pointer===field.source.pointer,'derived exact original container source')}
 const rootHtml=renderToStaticMarkup(React.createElement(ReceiptCommercialScopeInputReview,{...args,values:roots}));
 check(rootHtml.includes('data-commercial-scope-containers')&&rootHtml.includes('row0:payload.lines[]')&&rootHtml.includes('[null]')&&!rootHtml.includes('[object Object]'),'SSR every container and structured raw values');
 check(JSON.stringify(roots)===rootsBefore,'root and child coexistence leaves all values untouched');
 const evidence={status:'FINITE_SOURCE_GUARD_CURRENT_INPUT_AND_SSR_NOT_BROWSER_OR_RUNTIME',finiteChecks:count,targetScopePositions:39,contextPositions:10,units:1,readOnly:true,fixtureCategories:['existing missing previous','existing NULL/real previous','NULL oldchildren','new unconfirmed UUID/NULL binding','confirmed required actualref','root oldparent','false0','duplicate sparse rows','499/500/noncanonical/unsafe','ten-row paging','payload/line/scope container coexistence','object/array raw JSON fidelity'],actualBusinessSourceRead:false,valuesChanged:false,storageTouched:false,unknownKeysTouched:false,browserExecuted:false,buildExecuted:false,configFile:false,hmr:false,noDiscovery:true,derivedContainerSourcePositions:3,codeSha256:Object.fromEntries(['src/receipt-commercial-scope-input.js','src/ReceiptCommercialScopeInputReview.jsx'].map(p=>[p,sha(p)])),sourceSha256:sha('src/receipt-commercial-scope-input-sources.json')};fs.writeFileSync('../核查/商业确认范围输入关联有限验证.json',JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence,null,2));
}finally{await server.close()}

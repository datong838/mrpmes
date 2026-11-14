import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='/Users/ddt/work/projects/aiagent/mrpmes',base=root+'/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/';
const {inspectPurchaseBusiness}=await import(base+'corePurchaseBody.js');
const {inspectPurchaseQuantitySources}=await import(base+'corePurchaseQuantityChecks.js');
const {coreCopy,coreCanonical}=await import(base+'corePurchaseCodec.js');
const {corePurchaseSourceRowDigest}=await import(base+'corePurchaseSourceRows.js');
const bodyOut=new URL('./',import.meta.url),quantityOut=new URL('../量值部分独立复核/',import.meta.url);
const bodyResults=[],quantityResults=[],differential=[];
function test(bucket,name,run){try{bucket.push({name,passed:true,detail:run()});}catch(e){bucket.push({name,passed:false,error:e.message});}}
const id=n=>`aeedccbb-abcd-4cde-8abc-${n.toString(16).padStart(12,'0')}`;
const ref=n=>({id:id(n),expectedVersion:'17'}),t='2026-10-26T14:45:12.345678+08:00';
function fixture(){
 const pair=(key,n,quantity)=>({clientLineKey:key,item:ref(2),purpose:'production',quantity:{value:quantity,uomId:id(4)},neededOn:'2026-10-31',productionOrder:ref(n),currencyCode:'CNY',requestedPriceUomId:null});
 const B={businessDate:'2026-10-27',reason:'负责人外独立case',payload:{site:ref(20),requestedOn:'2026-10-27',draftPolicyRevisionId:id(21),lines:[{...pair('L-10',30,'0.000001'),requestedSupplier:ref(22),requestedUnitPrice:'0.000001',requestedPriceUomId:id(4)},pair('L-2',31,'99999999999999.999999'),{clientLineKey:'自然序末行',item:ref(3),purpose:'office',quantity:{value:'3.000000',uomId:id(5)},neededOn:'2026-10-31',currencyCode:'CNY',requestedPriceUomId:null}]}};
 const common={tenant_id:id(1),created_at:t,updated_at:t,row_version:'17'};
 const rows={item:[{...common,id:id(2),code:'RAW-A',name:'独立原料',item_kind:'raw',category_code:null,primary_uom_id:id(4),tracking_mode:'lot',status:'active'},{...common,id:id(3),code:'OFFICE-A',name:'独立办公物料',item_kind:'spare',category_code:null,primary_uom_id:id(5),tracking_mode:'none',status:'active'}],uom:[{...common,id:id(4),code:'kg',name:'独立千克',dimension:'mass',scale_digits:6},{...common,id:id(5),code:'ea',name:'独立件',dimension:'count',scale_digits:0}],item_uom_conversion:[]};
 return {B,rows};
}
function source(f){const pointer={item:'/tables/15',uom:'/tables/12',item_uom_conversion:'/tables/16'};return {tenantId:id(1),rows:Object.entries(f.rows).flatMap(([table,rows])=>rows.map(row=>({table,modelPointer:pointer[table],canonicalRowBytes:coreCanonical(row),rowDigest:corePurchaseSourceRowDigest(table,row)})))};}
function inspect(action,b){const before=coreCanonical(b);let result;try{result=inspectPurchaseBusiness(action,b);}catch(e){throw Error('unexpected API crash: '+e.message);}assert.equal(coreCanonical(b),before);assert.equal(result.rawReferencesComplete,false);assert.equal(result.reportAuthorized,false);return result;}
function bodyCase(name,edit,expected=false){test(bodyResults,name,()=>{const b=fixture().B;edit(b);const result=inspect('create',b);differential.push({name,action:'create',input:b,actual:result.originalBusinessShapePassed});assert.equal(result.originalBusinessShapePassed,expected,JSON.stringify({input:b,result}));return {shapePassed:result.originalBusinessShapePassed};});}
test(bodyResults,'独立三行自然序及全部12引用义务恰一保留',()=>{
 const b=fixture().B,r=inspect('create',b);assert.equal(r.originalBusinessShapePassed,true,JSON.stringify(r));assert.deepEqual(r.candidateDraftProjection.T,b.payload);assert.deepEqual(r.candidateDraftProjection.lines.map(x=>x.clientLineKey),['L-10','L-2','自然序末行']);
 const expected=[['/site','site',id(20),'17',null],['/draftPolicyRevisionId','draftPolicyRevision',id(21),null,null]];
 b.payload.lines.forEach((l,i)=>{const p='/lines/'+i;expected.push([p+'/item','item',l.item.id,'17',l.clientLineKey],[p+'/quantity/uomId','quantityUom',l.quantity.uomId,null,l.clientLineKey]);if(l.productionOrder)expected.push([p+'/productionOrder','productionOrder',l.productionOrder.id,'17',l.clientLineKey]);if(l.requestedSupplier)expected.push([p+'/requestedSupplier','requestedSupplier',l.requestedSupplier.id,'17',l.clientLineKey]);if(l.requestedPriceUomId!==null)expected.push([p+'/requestedPriceUomId','requestedPriceUom',l.requestedPriceUomId,null,l.clientLineKey]);});
 assert.equal(expected.length,12);assert.deepEqual(r.referenceObligations.map(x=>[x.path,x.role,x.objectId,x.expectedVersion,x.lineKey]),expected);assert(r.referenceObligations.every(x=>x.resolvedSubjectId===null&&x.registeredKindAndModeVerified===false));assert.equal(r.candidateDraftProjection.adopted,false);assert.equal(r.candidateDraftProjection.revisionContentDigest,null);return {references:r.referenceObligations};
});
test(bodyResults,'revise只剔draft/contentDigest且不把业务日期头混入T',()=>{const f=fixture(),expected=coreCopy(f.B.payload);f.B.payload.draft=ref(40);f.B.payload.contentDigest='ab'.repeat(32);const r=inspect('revise',f.B);assert.equal(r.originalBusinessShapePassed,true);assert.deepEqual(r.candidateDraftProjection.T,expected);assert.equal(r.candidateDraftProjection.businessDate,f.B.businessDate);assert(!Object.hasOwn(r.candidateDraftProjection.T,'businessDate'));assert.equal(r.referenceObligations.some(x=>x.role==='draft'),false);differential.push({name:'independent revise',action:'revise',input:f.B,actual:true});});
test(bodyResults,'submit不投T或references，原封闭3控制键',()=>{const b={businessDate:'2026-10-27',reason:'独立提交',payload:{draft:ref(40),contentDigest:'ab'.repeat(32),validationReportId:id(41)}};const r=inspect('submit',b);assert.equal(r.originalBusinessShapePassed,true);assert.equal(r.candidateDraftProjection,null);assert.deepEqual(r.referenceObligations,[]);differential.push({name:'submit positive',action:'submit',input:b,actual:true});});
bodyCase('create拒draft控制串入T',b=>b.payload.draft=ref(40));
bodyCase('create拒contentDigest控制串入T',b=>b.payload.contentDigest='ab'.repeat(32));
bodyCase('create拒approval报告控制串入T',b=>b.payload.validationReportId=id(41));
bodyCase('生产用途缺工单引用拒',b=>delete b.payload.lines[0].productionOrder);
bodyCase('普通用途多工单引用拒',b=>b.payload.lines[2].productionOrder=ref(30));
bodyCase('requestedSupplier明确NULL拒',b=>b.payload.lines[0].requestedSupplier=null);
bodyCase('productionOrder明确NULL拒',b=>b.payload.lines[0].productionOrder=null);
bodyCase('参考价存在而计价单位NULL拒',b=>b.payload.lines[0].requestedPriceUomId=null);
bodyCase('缺必需requestedPriceUomId不补NULL',b=>delete b.payload.lines[2].requestedPriceUomId);
bodyCase('site ref多键拒',b=>b.payload.site.observedVersion='17');
bodyCase('数量负号拒',b=>b.payload.lines[0].quantity.value='-0.000001');
bodyCase('数量第七位拒',b=>b.payload.lines[0].quantity.value='0.0000001');
bodyCase('数量14整数位边界保真',b=>b.payload.lines[0].quantity.value='99999999999999.999999',true);
bodyCase('版本上界允许',b=>b.payload.site.expectedVersion='9223372036854775807',true);
bodyCase('版本上界加一拒',b=>b.payload.site.expectedVersion='9223372036854775808');
bodyCase('版本末尾CRLF拒',b=>b.payload.site.expectedVersion='17\r\n');
bodyCase('数量末尾LF拒',b=>b.payload.lines[0].quantity.value='2\n');
bodyCase('大写UUID原B允许且义务保原',b=>b.payload.site.id=b.payload.site.id.toUpperCase(),true);
bodyCase('最小数组拒空',b=>b.payload.lines=[]);
bodyCase('line item错误array拒不崩溃',b=>b.payload.lines[0].item=[]);
bodyCase('未知line类型字段拒',b=>b.payload.lines[0].row_version='17');
test(bodyResults,'原B 129码点与重复键只列表示问题不伪Shape失败',()=>{const b=fixture().B;b.payload.lines[0].clientLineKey='😀'.repeat(129);b.payload.lines[1].clientLineKey=b.payload.lines[0].clientLineKey;const r=inspect('create',b);assert.equal(r.originalBusinessShapePassed,true);assert(r.candidateDraftProjection.representationIssues.some(x=>x.code==='line_key_not_representable_in_161'));assert(r.candidateDraftProjection.representationIssues.some(x=>x.code==='duplicate_stable_line_key'));});
test(bodyResults,'所有非object畸形请求拒绝且不崩溃',()=>{for(const x of [null,false,1,'x',[],{},[{}]]){const r=inspect('create',x);assert.equal(r.originalBusinessShapePassed,false,JSON.stringify({x,r}));}let reads=0;const b=fixture().B;Object.defineProperty(b,'hidden',{get(){reads++;return 1;},enumerable:true});assert.equal(inspectPurchaseBusiness('create',b).originalBusinessShapePassed,false);assert.equal(reads,0);});
function qCase(name,edit,assertion){test(quantityResults,name,()=>{const f=fixture();edit(f);const s=source(f),before=coreCanonical({f,s});let r;try{r=inspectPurchaseQuantitySources('create',f.B,s);}catch(e){throw Error('unexpected quantity crash: '+e.message);}assert.equal(coreCanonical({f,s}),before);assert.equal(r.outcome,'incomplete');assert.equal(r.sourcePredicatesComplete,false);assert.equal(r.authorSourcesComplete,false);assert.equal(r.reportAuthorized,false);assert(r.missingReasons.includes('currency_enablement_and_current_policy_source_not_bound'));assertion(r);return {issues:r.issues,missingReasons:r.missingReasons};});}
qCase('独立三行极值正控仍只incomplete',()=>{},r=>assert.deepEqual(r.issues,[]));
qCase('零量blocking保留',f=>f.B.payload.lines[0].quantity.value='0',r=>assert(r.issues.some(x=>x.reasonCode==='quantity_must_be_positive'&&x.sourceLineKey==='L-10')));
qCase('六位精度不被float同化',f=>f.B.payload.lines[2].quantity.value='3.000001',r=>assert(r.issues.some(x=>x.reasonCode==='quantity_exceeds_uom_scale')));
qCase('物料源当前版17到18不能冒同版',f=>f.rows.item[0].row_version='18',r=>assert(r.missingReasons.includes('item_reference_version_changed')));
qCase('物料inactive原行保blocking',f=>f.rows.item[0].status='inactive',r=>assert(r.issues.some(x=>x.reasonCode==='item_not_active')));
qCase('UUID大小写同一源可匹配',f=>f.rows.item[0].id=f.rows.item[0].id.toUpperCase(),r=>assert.deepEqual(r.issues,[]));
qCase('同UUID大小写重复源不能静默采纳',f=>f.rows.item.push({...f.rows.item[0],id:f.rows.item[0].id.toUpperCase()}),r=>assert(r.missingReasons.includes('duplicate_source_identity')));
qCase('相同ID跨租户不冒正确cohort',f=>f.rows.item[0].tenant_id=id(98),r=>assert(r.missingReasons.includes('source_row_tenant_mismatch')));
qCase('缺raw列不拿观察字段填',f=>{delete f.rows.item[0].primary_uom_id;f.rows.item[0].observedPrimaryUomId=id(4);},r=>assert(r.missingReasons.includes('raw_item_uom_source_decode_or_table_failed')));
qCase('scale负数仅未证不做指数崩溃',f=>f.rows.uom[0].scale_digits=-1,r=>assert(r.missingReasons.includes('uom_scale_semantics_outside_local_exact_profile')));
qCase('scale大于6仅未证不丢精度',f=>f.rows.uom[0].scale_digits=7,r=>assert(r.missingReasons.includes('uom_scale_semantics_outside_local_exact_profile')));
qCase('非主单位已捕原factor仍需完整政策',f=>{f.B.payload.lines[0].quantity.uomId=id(5);f.rows.item_uom_conversion.push({id:id(60),tenant_id:id(1),created_at:t,updated_at:t,row_version:'17',item_id:id(2),from_uom_id:id(5),to_uom_id:id(4),factor:'99999999999999.999999',valid_from:'2026-01-01',valid_to:null,basis:'fixed'});},r=>assert(r.missingReasons.includes('nonprimary_quantity_conversion_policy_and_complete_predicate_required')));
qCase('参考价计价单位不同仍未证',f=>f.B.payload.lines[0].requestedPriceUomId=id(5),r=>assert(r.missingReasons.includes('reference_price_quantity_unit_basis_not_bound')));
qCase('参考价0不冒独立basis',f=>f.B.payload.lines[0].requestedUnitPrice='0.000000',r=>assert(r.missingReasons.includes('zero_reference_price_independent_basis_not_bound')));
test(quantityResults,'多source raw非法表不假已解码',()=>{const f=fixture(),s=source(f);s.rows.push({table:'unknown',modelPointer:'/tables/0',canonicalRowBytes:'{}',rowDigest:'ab'.repeat(32)});const r=inspectPurchaseQuantitySources('create',f.B,s);assert.equal(r.outcome,'incomplete');assert(r.missingReasons.includes('raw_item_uom_source_decode_or_table_failed'));assert.equal(r.reportAuthorized,false);});
qCase('raw版Number不冒精确字符串',f=>f.rows.item[0].row_version=17,r=>assert(r.missingReasons.includes('raw_item_uom_source_decode_or_table_failed')));
qCase('缺主单位实际raw不补邻单位',f=>f.rows.item[0].primary_uom_id=id(99),r=>assert(r.missingReasons.includes('item_primary_uom_not_captured')));
test(quantityResults,'损坏digest/bytes/观察包与NULL行只incomplete不崩溃',()=>{for(const edit of [s=>s.rows[0].rowDigest='ab'.repeat(32),s=>s.rows[0].canonicalRowBytes='{}',s=>s.rows[0]={table:'item',observedVersion:'17'},s=>s.rows.push(null),s=>s.rows[0].modelPointer='/tables/12']){const f=fixture(),s=source(f);edit(s);const r=inspectPurchaseQuantitySources('create',f.B,s);assert.equal(r.outcome,'incomplete');assert(r.missingReasons.includes('raw_item_uom_source_decode_or_table_failed'));assert.equal(r.reportAuthorized,false);}});
test(quantityResults,'无source/原Bfloat/非编制action均不崩溃不授权',()=>{const f=fixture();for(const s of [null,{},false,'source',[],{tenantId:id(1),rows:[]}]){const r=inspectPurchaseQuantitySources('create',f.B,s);assert.equal(r.outcome,'incomplete');assert.equal(r.reportAuthorized,false);}f.B.payload.lines[0].quantity.value=0.000001;assert(inspectPurchaseQuantitySources('create',f.B,source(f)).issues.some(x=>x.reasonCode==='valid_author_business_body_required'));});
function pins(names){return names.map(name=>({name,sha256:createHash('sha256').update(readFileSync(base+name)).digest('hex')}));}
const bodyNames=['corePurchaseBody.js','buildCorePurchaseBodyCatalog.py','corePurchaseBodyCatalog.json','verify-core-purchase-body.mjs'];
const quantityNames=['corePurchaseQuantityChecks.js','verify-core-purchase-quantity.mjs','corePurchaseSourceRows.js','corePurchaseBody.js'];
writeFileSync(new URL('独立正文原核.json',bodyOut),JSON.stringify({scope:'独立新fixture/畸形反例，不代全validator或T采用',pins:pins(bodyNames),results:bodyResults,reds:bodyResults.filter(x=>!x.passed).length},null,2)+'\n');
writeFileSync(new URL('独立量值原核.json',quantityOut),JSON.stringify({scope:'独立实际raw行有限反例，全部outcome仍incomplete，不代collector',pins:pins(quantityNames),results:quantityResults,reds:quantityResults.filter(x=>!x.passed).length},null,2)+'\n');
writeFileSync(new URL('待标准B差分样例.json',bodyOut),JSON.stringify(differential,null,2)+'\n');
console.log(JSON.stringify({bodyCount:bodyResults.length,bodyReds:bodyResults.filter(x=>!x.passed).map(x=>({name:x.name,error:x.error})),quantityCount:quantityResults.length,quantityReds:quantityResults.filter(x=>!x.passed).map(x=>({name:x.name,error:x.error}))},null,2));

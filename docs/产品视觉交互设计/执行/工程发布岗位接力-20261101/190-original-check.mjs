import fs from'node:fs';import path from'node:path';import z from'node:zlib';import assert from'node:assert/strict';
import{decodeEngineeringSourceArchive as decode}from'../../交互原型/src/domains/engineeringBundle/localEngineeringSourceArchive.js';
import{projectEngineeringPublishedBasis as project}from'../../交互原型/src/domains/engineeringBundle/engineeringPublishedBasisProjection.js';
import{issueLocalEngineeringPublishedBasisRead as issue,readLocalEngineeringPublishedBasis as read,confirmLocalEngineeringPublishedBasis as confirm,setLocalEngineeringPublishedBasisReadAccess as access}from'../../交互原型/src/domains/engineeringBundle/localEngineeringBundleLifecycle.js';
const prior=path.resolve('docs/产品视觉交互设计/执行/工程发布岗位接力-20261101'),out=path.resolve('docs/产品视觉交互设计/执行/工程发布岗位接力-20261101/190-原件独立反例.json'),original=i=>JSON.parse(z.gunzipSync(fs.readFileSync(path.join(prior,`190-original-${String(i).padStart(2,'0')}.json.gz`))));
const bundle=original(1),record=original(6),decoded=decode(bundle.sourceArchive);assert.equal(decoded.ok,true);const source=decoded.value.source,checks=[];
function check(name,fn){fn();checks.push({name,passed:true});}
function rejected(name,change,purpose='planning_basis'){check(name,()=>{let r=structuredClone(record);change(r);assert.throws(()=>project(r,bundle,source,purpose));});}
let planning,quality;check('实际190发布原件可投影规格路线BOM，质量内容不跨目的泄出',()=>{planning=project(record,bundle,source,'planning_basis');assert.deepEqual(Object.keys(planning.content),['spec','route','bom']);assert.equal(planning.scope.conversionId,record.conversion.id);assert.equal(planning.nativeReadGrant,false);});
check('质量岗位目的保规格路线及完整检验标准，不带BOM',()=>{quality=project(record,bundle,source,'quality_standard');assert.deepEqual(Object.keys(quality.content),['spec','route','quality']);assert.equal(quality.content.quality.content.members[0].items[0].sources[0].lower_limit,'9.000000');assert.equal(quality.content.quality.content.members[0].items[0].sources[0].sample_size,1);});
check('exact characteristic name and purpose-specific labels',()=>{const item=quality.content.quality.content.members[0].items[0].item;assert.equal(quality.presentationNames.characteristics[item.characteristic_revision_id],'受控厚度');assert.deepEqual(quality.presentationNames.materials,{});assert.deepEqual(planning.presentationNames.characteristics,{});});
rejected('同ID根的长度字段被换不得通过',r=>{r.projection.roots.spec.length_mm='999.000000';});
rejected('发布参数值被换不得通过',r=>{r.projection.parameters[0].number_value='999.000000';});
rejected('发布BOM固定量被换不得通过',r=>{r.projection.bomPackets[0].line.fixed_qty='999.000000';});
rejected('质量判定界限被换不得通过',r=>{r.projection.quality.content.members[0].items[0].sources[0].lower_limit='8.000000';},'quality_standard');
rejected('完整来源映射缺一项不得通过',r=>{r.projection.mappings.pop();});
check('不支持的消费目的不静默扩大范围',()=>assert.throws(()=>project(record,bundle,source,'release_production')));
check('归档JSON不能作为实际publisher拥有者发读权',()=>assert.equal(issue(record,'planning_basis').ok,false));
check('伪造同形reader不能读取',()=>assert.equal(read({kind:'local_engineering_published_basis_reader'}).ok,false));
check('伪造reader不能确认已核对',()=>assert.equal(confirm({kind:'local_engineering_published_basis_reader'},'old','reason').ok,false));
check('JSON不能恢复或扩展读权',()=>assert.equal(access({kind:'local_engineering_published_basis_reader'},true).ok,false));
fs.writeFileSync(out,JSON.stringify({checks,allPassed:true,planningScope:planning.scope,qualityScope:quality.scope,liveRecipientHappyPathVerified:false,archiveOwnerRestored:false,scope:'实际190归档只作纯数据反例；没有恢复拥有者，未验证活接收岗发权/读取/确认正向链'},null,2));console.log('passed',checks.length);

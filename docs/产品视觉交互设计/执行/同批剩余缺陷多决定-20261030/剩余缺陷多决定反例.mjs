import assert from 'node:assert/strict';
import fs from 'node:fs';
import {stepSameDisposition as step,chooseDispositionScene as scene} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/quality/sameResultDispositionModel.js';
import {followupProgressLabel,unassignedDispositionQuantity as remaining} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/quality/followupDispositionModel.js';
const base='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/';
const original=JSON.parse(fs.readFileSync(base+'同决定剩余分量复核-20261030/07-实际十四阶段原记录.json'));
const task=JSON.parse(fs.readFileSync(base+'标准到批次检验准备-20261030/05-实际六步办理原记录.json')).task;
const result=JSON.parse(fs.readFileSync(base+'同批原值结果审核-20261030/05-实际九步结果原记录.json')).publication;
let f={followupType:'rework',followupQuantity:'10',followupIsolated:'60',followupUnassigned:'10',followupOperation:'SYN-RW-030',followupEvidence:'独立合成复核：仍在原隔离架60支，原30支缺陷中20支已有让步，本次另核10支返工范围与当前工序材料。',followupConditions:'仅本次10支交指定返工工序；完成后重新检验，不准普通生产耗用。',followupReason:'对本批未分配的10支缺陷提出返工意见。',followupConfirmed:true};
let n=0,checks=[];const now=Date.parse('2026-10-30T14:00:00+08:00');
const call=(s,a,role='compiler',extra={})=>step(s,a,{source:{task,result},fields:f,role,endpoint:'desktop',key:'follow-'+(++n),expectedVersion:s.version,note:'独立审核剩余缺陷、数量及指定返工工序，本次仅批准处置责任。',decision:'approve',...extra},now);
const good=(s,a,role,extra)=>{const r=call(s,a,role,extra);assert(r.ok,r.message);return r.state;};
const bad=(name,s,a,role,extra)=>{assert.equal(call(s,a,role,extra).ok,false,name);checks.push(name);};
assert.equal(remaining(original),10n);checks.push('原缺陷30减让步20剩10，未按隔离60推定未处置量');
for(const [label,patch] of [['不能超剩余',{followupQuantity:'11'}],['不能填零',{followupQuantity:'0'}],['整支不舍入',{followupQuantity:'0.5'}],['隔离不可改账',{followupIsolated:'80'}],['剩余不可恢复30',{followupUnassigned:'30'}],['无证据拒绝',{followupEvidence:''}],['无条件拒绝',{followupConditions:''}],['无原因拒绝',{followupReason:''}],['缺当前声明拒绝',{followupConfirmed:false}],['未选处置拒绝',{followupType:''}],['不能借让步新批',{followupType:'concession'}],['返工任务必填',{followupOperation:''}],['报废不夹工序',{followupType:'scrap'}]])bad(label,original,'followup_save','compiler',{fields:{...f,...patch}});
bad('非编制岗拒绝',original,'followup_save','releaser');bad('移动不编制',original,'followup_save','compiler',{endpoint:'mobile'});bad('未登记不符合拒绝',{...original,registered:null},'followup_save');
let s=good(original,'followup_save');assert.equal(remaining(s),10n);assert.deepEqual(s.releases,original.releases);checks.push('保存不占用批准量、不移库');
bad('无核对不送审',s,'followup_submit');s=good(s,'followup_validate');s=good(s,'followup_submit');bad('待审不能覆盖',s,'followup_save');bad('待审不能复核覆盖',s,'followup_validate');bad('编制不能批准',s,'followup_review','compiler');bad('同人不同角色不能批准',{...s,actors:{...s.actors,reviewer:s.actors.compiler}},'followup_review','reviewer');bad('审核意见必填',s,'followup_review','reviewer',{note:''});
const changed=scene(scene(s,'changed'),'ready');bad('变化不能批准',changed,'followup_review','reviewer');let returned=good(changed,'followup_review','reviewer',{decision:'return'});assert.equal(returned.followupApproval.state,'returned');returned=good(returned,'followup_save');checks.push('变化可退回再保存当前完整稿，无待审死锁');
let returned2=good(s,'followup_review','reviewer',{decision:'return'});bad('退回后不能跳过核对',returned2,'followup_submit');
s=good(s,'followup_review','reviewer',{endpoint:'web',delivery:'unknown'});assert.equal(remaining(s),0n);assert.equal(s.followupDecisions.length,1);assert.equal(s.followupDecisions[0].physicalExecutionCreated,false);assert.equal(s.followupDecisions[0].stockStateChanged,false);assert.equal(s.followupDecisions[0].qualityReleased,false);assert.deepEqual(s.approval,original.approval);assert.deepEqual(s.disposition,original.disposition);assert.deepEqual(s.releases,original.releases);checks.push('批准占剩余10，原决定/两笔放行不变且无实物或库存执行');
bad('unknown不能重复批准',s,'followup_review','reviewer');const id=s.followupDecisions[0].id;s=good(s,'recover','reviewer');assert.equal(s.followupDecisions[0].id,id);checks.push('按原次查询保同决定');bad('全分配不能重复编制',s,'followup_save');
for(const type of ['scrap','return_supplier']){
 let x=good(original,'followup_save','compiler',{fields:{...f,followupType:type,followupOperation:'',followupQuantity:'4'}});x=good(x,'followup_validate');x=good(x,'followup_submit');x=good(x,'followup_review','reviewer');assert.equal(remaining(x),6n);assert.equal(x.followupDecisions[0].operation,null);assert.deepEqual(x.releases,original.releases);checks.push(type+'独立目的、不携工序、不执行出库');
 const first=structuredClone(x.followupDecisions[0]);x=good(x,'followup_save','compiler',{fields:{...f,followupQuantity:'6',followupUnassigned:'6'}});x=good(x,'followup_validate');x=good(x,'followup_submit');x=good(x,'followup_review','reviewer');assert.equal(remaining(x),0n);assert.deepEqual(x.followupDecisions[0],first);assert.equal(x.followupDecisions.length,2);checks.push(type+'后再批6支，多决定总量守恒且前决定不改');
}
bad('读取撤回不能新办',scene(original,'read_denied'),'followup_save');bad('失去办理权不能新办',scene(original,'denied'),'followup_save');
let labelState=good(original,'followup_save');assert.equal(followupProgressLabel(labelState),'剩余处置意见已保存，待核对');labelState=good(labelState,'followup_validate');assert.equal(followupProgressLabel(labelState),'剩余处置已核，待送审');labelState=good(labelState,'followup_submit');assert.equal(followupProgressLabel(labelState),'剩余处置待独立审核');assert.equal(followupProgressLabel(scene(labelState,'changed')),'剩余处置来源已变化，待补正');assert.equal(followupProgressLabel(s),'缺陷已分配处置决定，实际执行分别待办');checks.push('编制/核对/待审/来源变化/已批待执行各投影准确，不沿用原让步额度用尽');
console.log(JSON.stringify({passed:checks.length,checks},null,2));

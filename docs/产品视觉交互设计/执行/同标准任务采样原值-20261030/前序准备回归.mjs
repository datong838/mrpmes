import assert from 'node:assert/strict';
import {createStandardPreparation as create,choosePreparationScene as scene,stepStandardPreparation as step,readPublishedStandard as read} from '../../交互原型/src/domains/inspection/publishedStandardInspectionModel.js';
const fields={batch:'VIS-LOT-001',product:'合成型材·表面厚度检验',quantity:'80',quantityUnit:'支',inspector:'演示检验员甲',scheduledAt:'2026-10-30T16:00',reason:'按新固定厚度标准准备本批过程检验'};
const current={publicationId:'pub1',publicationDigest:'digest1',sourceFingerprint:'f1',sourceEpoch:0,methodStatus:'active',standard:{sampleSize:5}};
let n=0,checks=[];
function ok(name,fn){fn();checks.push(name);}
function go(s,a,role,extra={}){const r=step(s,a,{fields,current,role,expectedVersion:s.version,key:'key'+(++n),...extra});assert.equal(r.ok,true,r.message);return r.state;}
function reject(s,a,role,extra={}){const r=step(s,a,{fields,current,role,expectedVersion:s.version,key:'key'+(++n),...extra});assert.equal(r.ok,false);return r;}
let s=create();
ok('拒绝空批次',()=>reject(s,'save','compiler',{fields:{...fields,batch:''}}));
s=go(s,'save','compiler');
ok('无校验不批准',()=>reject(s,'approve','reviewer'));
ok('暂停方法不准核准备',()=>reject(s,'validate','compiler',{current:{...current,methodStatus:'suspended'}}));
ok('同岗不代审核',()=>reject(s,'approve','compiler'));
ok('移动端不能编制',()=>reject(s,'save','compiler',{endpoint:'mobile'}));
s=go(s,'validate','compiler');
ok('同员工不独立批准',()=>reject({...s,actors:{...s.actors,reviewer:s.actors.compiler}},'approve','reviewer'));
s=go(s,'approve','reviewer',{endpoint:'mobile'});
ok('发布标准换版拒开',()=>reject(s,'open','executor',{current:{...current,publicationDigest:'changed'}}));
ok('条件撤回恢复须重新校验',()=>reject(scene(scene(s,'qualification'),'ready'),'open','executor'));
ok('上游方法控制变化恢复后旧批准拒开',()=>reject(s,'open','executor',{current:{...current,sourceEpoch:2}}));
ok('无写权限不准开',()=>reject(scene(s,'denied'),'open','executor'));
s=go(s,'open','executor',{endpoint:'web',delivery:'unknown'});
ok('unknown不准重开',()=>reject(s,'open','executor'));
ok('撤读不准查原结果',()=>reject(scene(s,'read_denied'),'recover','executor'));
s=go(s,'recover','executor');
ok('查原不重建任务',()=>{assert.equal(s.records.length,4);assert.equal(s.task.batch.quantity,'80');assert.equal(s.task.requiredSampleCount,5);assert.deepEqual(s.task.samples,[]);assert.deepEqual(s.task.measurements,[]);assert.equal(s.task.qualityReleased,false);});
ok('开立后不能覆盖准备',()=>reject(s,'save','compiler'));
const offer={profile:'quality.standard-inspection.offer.1',simulation:true,caseId:'c',publicationId:'p'};
const p={case:{id:'c',stage:'published',scene:'ready',simulation:true,runtimeRegistered:false,sourceFingerprint:'f',methodId:'m',methodStatus:'active',publication:{planSetRevisionId:'p',simulation:true,methodRevisionId:'m',body:{samplingMethods:{selectionPolicyCode:'default_only',methods:[{methodRevisionId:'m'}]}}}}};
ok('待核发布不得接收',()=>assert.throws(()=>read(offer,{case:{...p.case,pending:{key:'old'}}},{fingerprint:'f'})));
ok('不能用旧版本交接',()=>assert.throws(()=>read({...offer,publicationId:'other'},p,{fingerprint:'f'})));
ok('当前原方法变化拒接',()=>assert.throws(()=>read(offer,p,{fingerprint:'other'})));
ok('单条默认方法精确接收',()=>assert.equal(read(offer,p,{fingerprint:'f'}).methodId,'m'));
console.log(JSON.stringify({passed:checks.length,checks},null,2));

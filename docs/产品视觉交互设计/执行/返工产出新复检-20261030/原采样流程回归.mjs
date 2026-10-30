import assert from 'node:assert/strict';
import {createStandardSampling as create,stepStandardSampling as step} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/inspection/standardTaskSamplingModel.js';
const now=Date.parse('2026-10-30T14:00:00+08:00'),task={id:'task',simulation:true,runtimeRegistered:false,status:'awaiting_sampling',fixedStandard:{publicationId:'pub'},requiredSampleCount:5},current={publicationId:'pub',methodId:'m',methodStatus:'active',sourceEpoch:0,unitLabel:'微米',standard:{lowerLimit:'0.90',upperLimit:'1.10'},method:{destructive:false,sharingAllowed:false,instruments:[{instrumentId:'i'}]}};
let f={codes:'A\nB\nC\nD\nE',sampler:'采样甲',collectedAt:'2026-10-30T13:00',custodian:'保管乙',location:'实验室留样架一',policy:'合成已准：非破坏、一次测量、留样24小时',retentionUntil:'2026-10-31T13:00',collectionConfirmed:true,instrumentId:'i',operator:'测量丙',preparationConfirmed:true,startedAt:'2026-10-30T13:10',startConfirmed:true,finishedAt:'2026-10-30T13:15',outcomeConfirmed:true,rawConfirmed:true};let n=0,names=[];
const call=(s,a,role,extra={})=>step(s,a,{task,current,fields:f,role,key:'k'+(++n),expectedVersion:s.version,...extra},now);
function pass(s,a,role,e={}){const r=call(s,a,role,e);assert.equal(r.ok,true,r.message);return r.state;}
function bad(name,s,a,role,e={}){const r=call(s,a,role,e);assert.equal(r.ok,false,name);names.push(name);}
let s=create(task);
bad('不从批次量补样件',s,'collect','sampler',{fields:{...f,codes:'A\nB'}});
bad('集合内重复样件拒绝',s,'collect','sampler',{fields:{...f,codes:'A\nA\nC\nD\nE'}});
bad('缺实际凭据拒采样',s,'collect','sampler',{fields:{...f,collectionConfirmed:false}});
bad('未来采样时刻拒绝',s,'collect','sampler',{fields:{...f,collectedAt:'2026-10-31T13:00'}});
bad('方法暂停不新增采样',s,'collect','sampler',{current:{...current,methodStatus:'suspended'}});
s=pass(s,'collect','sampler',{endpoint:'mobile'});assert.equal(s.collection.pieces.length,5);
bad('同组不可重复登记',s,'collect','sampler');bad('校准不符不准备',{...s,scene:'calibration'},'reserve','operator');bad('非许可器具拒绝',s,'reserve','operator',{fields:{...f,instrumentId:'other'}});
s=pass(s,'reserve','operator',{endpoint:'touch'});assert.equal(s.attempt.startedAt,null);assert(s.collection.pieces.every(x=>x.custodyStatus==='in_storage'));names.push('准备不启动或假取样');
bad('准备变化不得启动',{...s,epoch:2},'start','operator');bad('未知结果不重启动',{...s,pending:{key:'pending'}},'start','operator');
s=pass({...s,epoch:2},'reserve','operator');s=pass(s,'start','operator',{endpoint:'touch',delivery:'unknown'});bad('撤读不查原结果',{...s,scene:'read_denied'},'recover','operator');const attemptId=s.attempt.id;s=pass(s,'recover','operator');assert.equal(s.attempt.id,attemptId);names.push('原结果恢复不建新尝试');
f={...f,effects:s.collection.pieces.map(p=>({pieceId:p.id,effect:'none'})),values:s.collection.pieces.map((p,i)=>({pieceId:p.id,value:i===4?'1.20':'1.00'}))};
bad('结束不能早于开始',s,'outcome','operator',{fields:{...f,finishedAt:'2026-10-30T13:00'}});bad('物理效果不能缺件',s,'outcome','operator',{fields:{...f,effects:f.effects.slice(1)}});
const unknown=pass(s,'outcome','operator',{fields:{...f,effects:f.effects.map((e,i)=>({...e,effect:i===0?'unknown':'none'}))}});bad('实物未知不补原值',unknown,'raw','recorder');
const pastOutcome=pass({...s,scene:'method'},'outcome','operator',{current:{...current,methodStatus:'suspended'}});assert.equal(pastOutcome.stage,'outcome');names.push('停用不阻受控记录已发生效果');
s=pass(s,'outcome','operator');assert(s.collection.pieces.every(x=>x.physicalStatus==='available'&&x.custodyStatus==='in_operation'));names.push('无损坏仍未自动归还');
bad('空原值不补合格值',s,'raw','recorder',{fields:{...f,values:f.values.map((x,i)=>({...x,value:i===0?'':x.value}))}});bad('逐件原值不能错对应',s,'raw','recorder',{fields:{...f,values:[...f.values].reverse()}});bad('非责任岗不登记',s,'raw','operator');
const pastRaw=pass({...s,scene:'method'},'raw','recorder',{current:{...current,methodStatus:'suspended'}});assert.equal(pastRaw.raw.rows.length,5);names.push('停用不抹原尝试过去原值');
s=pass(s,'raw','recorder');assert.equal(s.raw.rows[4].value,'1.20');assert.equal(s.raw.provisionalOutcome,'outside_range');assert.equal(s.raw.formalResultPublished,false);assert.equal(s.raw.qualityReleased,false);names.push('超范围原值保真不自动放行');
bad('不重复执行同次测量',s,'start','operator');bad('不覆盖已受理原值',s,'raw','recorder');
console.log(JSON.stringify({passed:names.length,checks:names},null,2));

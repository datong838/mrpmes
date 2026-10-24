import pins from './ai-simulation-teaching-bridge-sources.json';
import {scheduleReleaseTaskMatches} from './schedule-release-task-review';
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const stable=v=>JSON.stringify(v,(_,x)=>record(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const eq=(a,b)=>stable(a)===stable(b);
export function aiSimulationTeachingTarget(product,model){
 if(!record(product)||!record(model)||!['actions','entries','pages'].every(k=>Array.isArray(product[k])&&product[k].every(record))||!eq(product.model,pins.modelSource)||!eq(product.source,pins.productSources))return false;
 const a=product.actions.filter(a=>a.unit===pins.simulationAction.unit),e=product.entries.filter(e=>e.unitKey===pins.simulationAction.unit),p=product.pages.filter(p=>p.pageId==='PLN-02');
 if(a.length!==1||e.length!==1||p.length!==1||!Array.isArray(p[0].actualActions)||!p[0].actualActions.every(record))return false;
 const surfaces=p[0].actualActions.filter(a=>a.unit===pins.simulationAction.unit);
 return eq(a[0],pins.simulationAction)&&eq(e[0],pins.simulationEntry)&&surfaces.length===1&&eq(surfaces[0],pins.surface)&&surfaces[0].exposedAsButton===true&&eq(p[0].pageSource,pins.pageSource)&&Array.isArray(model.tables)&&model.tables.every(record)&&scheduleReleaseTaskMatches(product,model);
}
export function aiSimulationTeachingGate({product,model,context,run,mode,scenario,prompt}={}){
 if(mode!=='模拟'||context?.kind!=='workspace'||context.id!=='PLN-02'||!['desktop','web'].includes(context.client))return {visible:false,allowed:false};
 if(!aiSimulationTeachingTarget(product,model))return {visible:true,allowed:false,reason:'原仿真准备或既有采纳教案的准确模型、身份与来源尚未对应。'};
 if(scenario!=='normal'||run?.scenario!=='normal'||context.knowledge?.redacted===true||context.knowledge?.input?.scenario==='conflict')return {visible:true,allowed:false,reason:'当前来源或用途受限、已变化或尚待核；不沿旧上下文打开教学。'};
 if(run?.mode!=='模拟'||run?.result?.state!=='waiting_input'||run?.result?.kind!=='simulation_preparation')return {visible:true,allowed:false,reason:'当前只承接“模拟准备待输入”。未知、失败、取消或其它完成类别均不冒本对象已求解。'};
 if(typeof prompt!=='string'||!prompt.trim()||run.prompt!==prompt||!record(context)||!eq(run.context,context)||run.contextKey!==context.key||!eq(context.reference,pins.pageSource)||context.simulation?.kind!=='exact_preparation'||!Array.isArray(context.simulation.choices)||!context.simulation.choices.every(record)||!context.simulation.choices.some(c=>c.unit===pins.simulationAction.unit&&c.av===pins.simulationAction.av&&c.code===pins.simulationAction.code))return {visible:true,allowed:false,reason:'对象、原问题、准确准备动作或运行快照已变，先在当前上下文重新准备。'};
 const expected=JSON.stringify([context.role,context.client,context.kind,context.id,context.objectKey,context.queryAsOf,context.snapshot?.variant,context.snapshot?.scenario,context.snapshot?.cells,context.taskIdentity,context.knowledge?.contextPartition]);
 if(typeof context.key!=='string'||context.key!==expected)return {visible:true,allowed:false,reason:'原上下文身份不完整，不借另一对象或任务的教案状态。'};
 return {visible:true,allowed:true,scopeKey:stable([context.key,run.mode,run.prompt,run.scenario,run.sequence,run.stateRevision,run.result]),reason:'只打开既有的固定候选采纳教案；不运行仿真或正式采纳。'};
}
export function aiSimulationTeachingSource(){return {title:'原准确排程仿真准备输入',reference:pins.businessSource,content:{definitionOnly:true,schema:pins.businessSchema,unit:pins.simulationAction.unit,av:pins.simulationAction.av,code:pins.simulationAction.code,selection:pins.formSelection,teachingOnly:true,simulationExecuted:false}};}
export {pins as aiSimulationTeachingPins};

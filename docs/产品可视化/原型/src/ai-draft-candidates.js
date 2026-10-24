import pins from './ai-draft-candidates-sources.json';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const stable=x=>JSON.stringify(x,(_,v)=>record(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const same=(a,b)=>stable(a)===stable(b);
export const aiDraftCandidateFields=[{key:'payload.lengthMm',label:'设计长度候选',unit:'mm',positive:true},{key:'payload.lengthToleranceMm',label:'长度公差绝对值候选',unit:'mm',positive:false}];
export function aiDraftCandidateTarget(product){
 if(!record(product)||!same(product.model,pins.modelSource)||!same(product.source?.product,pins.productSource)||!same(product.source?.actions,pins.selectionSource)||!['actions','entries','pages'].every(k=>Array.isArray(product[k])&&product[k].every(record)))return null;
 const a=product.actions.filter(a=>a.unit===pins.action.unit),e=product.entries.filter(e=>e.unitKey===pins.action.unit),pg=product.pages.filter(p=>p.pageId==='ENG-01');
 if(a.length!==1||e.length!==1||pg.length!==1||!Array.isArray(pg[0].actualActions)||!pg[0].actualActions.every(record))return null;
 const surface=pg[0].actualActions.filter(x=>x.unit===pins.action.unit);
 return same(a[0],pins.action)&&same(e[0],pins.entry)&&surface.length===1&&same(surface[0],pins.surface)&&same(pg[0].pageSource,pins.pageSource)&&surface[0].exposedAsButton===true&&a[0].caller==='interactive_main'?a[0]:null;
}
export function aiDraftCandidateGate({product,context,run,mode,scenario,prompt}={}){
 const target=aiDraftCandidateTarget(product);
 if(!target||context?.kind!=='workspace'||context.id!=='ENG-01'||!['desktop','web'].includes(context.client)||mode!=='草稿')return {visible:false,allowed:false,reason:'本组件只用于工程规格草稿的准确局部候选。'};
 const result=run?.result,state=result?.state;
 if(['denied','revoked'].includes(scenario)||context.knowledge?.redacted===true)return {visible:true,allowed:false,redacted:true,reason:'当前用途或来源受限，不回放候选、差异或旧确认。'};
 if(scenario!=='normal'||run?.scenario!=='normal'||run?.mode!=='草稿'||state!=='completed'||result?.kind!=='draft')return {visible:true,allowed:false,reason:'原任务尚未形成可用草稿建议，或结果未知、失败、已取消、来源变化；不据此交接候选。'};
 if(typeof context.key!=='string'||!context.key||typeof prompt!=='string'||!prompt.trim()||run.prompt!==prompt||run.contextKey!==context.key||!same(run.context,context)||!same(context.reference,pins.pageSource)||context.knowledge?.input?.scenario==='conflict')return {visible:true,allowed:false,reason:'当前对象、任务、问题或来源与本次草稿建议不一致。保原任务，在当前上下文重新核对。'};
 const expected=JSON.stringify([context.role,context.client,context.kind,context.id,context.objectKey,context.queryAsOf,context.snapshot?.variant,context.snapshot?.scenario,context.snapshot?.cells,context.taskIdentity,context.knowledge?.contextPartition]);
 if(context.key!==expected)return {visible:true,allowed:false,reason:'上下文快照身份不完整，不套用相近对象的候选。'};
 return {visible:true,allowed:true,scopeKey:stable([context.key,run.mode,run.prompt,run.scenario,run.sequence,run.stateRevision]),reason:'只编制本地设计候选；没有实测、模型推断或正式业务载荷。',missing:pins.missing};
}
const empty=()=>Object.fromEntries(aiDraftCandidateFields.map(f=>[f.key,'']));
export function aiDraftCandidateInitial(scopeKey){return {scopeKey,stage:'seed',values:empty(),original:null,confirmed:null,handedOff:false};}
export function aiDraftCandidateValues(values){
 if(!record(values)||Object.keys(values).some(k=>!aiDraftCandidateFields.some(f=>f.key===k)))return {valid:false,issues:['局部候选包含未支持字段。']};
 const issues=[];let supplied=0;
 for(const f of aiDraftCandidateFields){const raw=values[f.key];if(typeof raw!=='string'){issues.push(f.label+'须保原文本');continue;}if(raw==='')continue;supplied++;
  const field=pins.fields.find(x=>x.path===f.key);if(!new RegExp(field.constraints.pattern).test(raw)||/\n|\r/.test(raw)){issues.push(f.label+'须为原契约范围内的十进制文本');continue;}
  if(f.positive&&!/[1-9]/.test(raw))issues.push('设计长度应严格大于零，不能用零代未知。');
 }
 if(!supplied)issues.push('先输入至少一项有据的人工设计候选；留空不补零或NULL。');
 return {valid:issues.length===0,issues,supplied};
}
export function aiDraftCandidateChange(state,event,gate){
 if(!record(state)||!record(event)||gate?.allowed!==true||state.scopeKey!==gate.scopeKey)return state;
 if(event.type==='edit'&&aiDraftCandidateFields.some(f=>f.key===event.field)&&typeof event.value==='string'&&event.value.length<=64)return {...state,values:{...state.values,[event.field]:event.value},confirmed:null,handedOff:false};
 if(event.type==='capture'&&state.stage==='seed'&&aiDraftCandidateValues(state.values).valid)return {...state,stage:'review',original:{...state.values},confirmed:null,handedOff:false};
 if(event.type==='confirm'&&state.stage==='review'&&state.original&&aiDraftCandidateValues(state.values).valid)return {...state,confirmed:stable([state.scopeKey,state.original,state.values]),handedOff:false};
 if(event.type==='unconfirm')return {...state,confirmed:null,handedOff:false};
 if(event.type==='handedOff'&&state.confirmed===stable([state.scopeKey,state.original,state.values]))return {...state,handedOff:true};
 return state;
}
export function aiDraftCandidateHandoff(args,state){
 const gate=aiDraftCandidateGate(args);if(!gate.allowed||state?.scopeKey!==gate.scopeKey||state.stage!=='review'||!state.original||!aiDraftCandidateValues(state.values).valid||state.confirmed!==stable([state.scopeKey,state.original,state.values]))return null;
 const fields=aiDraftCandidateFields.map(f=>({path:f.key,label:f.label,unit:f.unit,raw:state.values[f.key],originalRaw:state.original[f.key],state:state.values[f.key]===''?'尚待人工':'人工设计候选',source:pins.fields.find(x=>x.path===f.key).source}));
 return {...aiDraftCandidateTarget(args.product),referenceOnly:true,aiPreparation:{fromDraftCandidate:true,contextKey:args.context.key,note:'人工编制的本地局部设计候选，未请求模型、未经测量或领域校验。'+fields.map(f=>f.label+'：'+(f.raw===''?'待核':f.raw+' '+f.unit)).join('；')+'。仅转交核对说明，不自动填写正式字段；另选真实对象、版本、图纸、参数及政策。',confirmedCandidate:{kind:'local_manual_partial_candidate',contextKey:args.context.key,fields,formalPayload:false,measurementClaimed:false,modelCalled:false,approvalGranted:false},formalFields:{},missing:pins.missing}};
}
export function aiDraftCandidateSource(key){const f=pins.fields.find(f=>f.path===key),reference=f?.source||(key==='business'?pins.businessSource:pins.prose.find(p=>p.path===key)),schema=f?pins.sourceNodes.fields[f.path]:key==='business'?pins.sourceNodes.business:undefined;return reference?{title:f?f.description:'AI草稿候选与人工接续依据',reference,content:{definitionOnly:true,...(schema?{schema}:{}),unit:pins.action.unit,av:pins.action.av,code:pins.action.code,selection:pins.formSelection,notMeasured:true,notFormalPayload:true}}:null;}
export {pins as aiDraftCandidatePins};

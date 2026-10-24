import pins from './payroll-calculation-task-review-sources.json';
import teaching from './payroll-calculation-task-review-teaching-data.json';
export const payrollCalculationCases=teaching.cases;
export const payrollCalculationRoles=teaching.roles;
export const payrollCalculationSources=pins;
const stable=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const eq=(a,b)=>stable(a)===stable(b);
export function payrollCalculationTaskMatches({product,model,page,client}={}){
 if(!['desktop','web'].includes(client)||!Array.isArray(product?.actions)||!Array.isArray(product?.pages)||!Array.isArray(page?.actualActions))return false;
 const action=product.actions.find(x=>x?.unit===pins.action.unit),currentPage=product.pages.find(x=>x?.pageId==='HR-02');
 if(!Array.isArray(currentPage?.actualActions))return false;
 const surface=currentPage.actualActions.find(x=>x?.unit===pins.action.unit);
 return Boolean(eq(model?.source,pins.modelSource)&&eq(product?.model,pins.modelSource)&&eq(teaching,pins.teaching)&&eq(action,pins.action)&&eq(page,pins.page)&&eq(currentPage,pins.page)&&eq(surface,pins.surface)&&surface?.exposedAsButton===true&&surface.caller==='interactive_main');
}
export function payrollCalculationInitial(caseId='normal'){
 const pack=teaching.cases.find(x=>x.id===caseId)||teaching.cases[0];
 return {caseId:pack.id,confirmed:false,selections:Object.fromEntries(teaching.roles.map(x=>[x.id,''])),businessDate:'',reason:'',direction:'',sourceState:'original',frozen:null,outcome:null,queryCount:0};
}
const validDate=value=>{const m=String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=Number(m[1]),month=Number(m[2]),day=Number(m[3]);return y>=1&&month>=1&&month<=12&&day>=1&&day<=[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][month-1]};
function frame(state){return {caseId:state.caseId,selections:{...state.selections},businessDate:state.businessDate,reason:state.reason,direction:state.direction,sourceState:state.sourceState};}
export function payrollCalculationReview(state){
 const pack=teaching.cases.find(x=>x.id===state?.caseId);if(!pack||!state.selections)return null;
 const missing=[],blockers=[],roleStates=teaching.roles.map(role=>{const choice=state.selections[role.id],expected=role.id==='source'&&state.sourceState==='updated'?'updated':'given',valid=choice===expected;
  if(!choice)missing.push(role.title+'尚未选择');else if(!valid)blockers.push(role.title+'与本次给定依据不相符');
  return {...role,choice,valid,expected};});
 if(!state.confirmed)missing.push('尚未确认本固定教案');if(!validDate(state.businessDate))missing.push('请填写有效业务日期');if(!state.reason.trim())missing.push('请填写本次核对原因');if(!state.direction)missing.push('请明确本例扣项的净额方向');else if(state.direction!=='subtract_positive')blockers.push('本例非负扣项应存正10再扣10，不能双重反号');
 if(!pack.complete)blockers.push('员工乙必要来源尚未取得，不补0或删人');
 if(pack.allocatedA+pack.allocatedB!==pack.actualMinutes)blockers.push('分配分钟超过教案原实际劳动，不能修改原量凑齐');
 if(pack.requiresSourceChange&&state.sourceState!=='updated')blockers.push('此教案还须观察来源变化，再核更新后的依据');
 const currentMatches=Boolean(state.frozen&&eq(state.frozen,frame(state))),stale=Boolean(state.frozen&&!currentMatches);
 return {pack,roleStates,missing,blockers,readyToFreeze:missing.length===0,currentMatches,stale,readyToConclude:missing.length===0&&currentMatches,actualSourceRead:false,businessValidated:false};
}
export function payrollCalculationReduce(state,event){
 if(!state||!event)return state;if(state.outcome==='unknown')return event.type==='query'?{...state,queryCount:state.queryCount+1}:state;
 const r=payrollCalculationReview(state);if(!r)return state;
 if(event.type==='case'&&teaching.cases.some(x=>x.id===event.id))return payrollCalculationInitial(event.id);
 if(event.type==='confirm')return {...state,confirmed:true};
 if(event.type==='select'&&teaching.roles.some(x=>x.id===event.role)&&['','given','mismatch',...(event.role==='source'?['updated']:[])].includes(event.value))return {...state,selections:{...state.selections,[event.role]:event.value},outcome:null};
 if(event.type==='input'&&['businessDate','reason'].includes(event.field)&&typeof event.value==='string'&&(event.field!=='reason'||event.value.length<=2000))return {...state,[event.field]:event.value,outcome:null};
 if(event.type==='direction'&&['','subtract_positive','double_negative'].includes(event.value))return {...state,direction:event.value,outcome:null};
 if(event.type==='changeSource'&&r.pack.requiresSourceChange&&state.sourceState==='original')return {...state,sourceState:'updated',outcome:null};
 if(event.type==='freeze'&&r.readyToFreeze)return {...state,frozen:frame(state),outcome:null};
 if(event.type==='conclude'&&r.readyToConclude)return {...state,outcome:r.blockers.length?'blocked':r.pack.outcome};
 return state;
}
export function payrollCalculationSource(key,source){const ref=pins.refs.find(x=>x.key===key);if(!ref||typeof source!=='function')return false;source({title:'工资草算 · '+ref.title,reference:ref.reference,content:{definitionOnly:true,...(Object.hasOwn(ref,'schema')?{schema:ref.schema}:{}),unit:pins.action.unit,av:pins.action.av,code:pins.action.code,lessonOnly:true,actualSourceRead:false,noRuntimePermissionIssued:true}});return true;}

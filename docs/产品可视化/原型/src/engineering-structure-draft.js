import pins from './engineering-structure-draft-sources.json';
import data from './engineering-structure-draft-teaching-data.json';
export const engineeringStructureCases=data.cases,engineeringStructureOperations=data.operations,engineeringStructureMaterials=data.materials,engineeringStructureTeaching=data,engineeringStructureSources=pins;
const clone=x=>JSON.parse(JSON.stringify(x));
const stable=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const eq=(a,b)=>stable(a)===stable(b);
export function engineeringStructureMatches({product,model,page,client}={}){
 if(!['desktop','web'].includes(client)||!Array.isArray(product?.actions)||!Array.isArray(product?.pages)||!Array.isArray(page?.actualActions))return false;
 const actualPage=product.pages.find(x=>x?.pageId==='ENG-02');if(!Array.isArray(actualPage?.actualActions))return false;
 return eq(model?.source,pins.modelSource)&&eq(product?.model,pins.modelSource)&&eq(page,pins.page)&&eq(actualPage,pins.page)&&eq(data,pins.teaching)&&pins.entries.every(e=>eq(product.actions.find(a=>a?.unit===e.action.unit),e.action)&&eq(actualPage.actualActions.find(a=>a?.unit===e.action.unit),e.surface)&&e.surface.exposedAsButton===true&&e.surface.caller==='interactive_main');
}
function initialRows(pack){const steps=clone(data.operations.slice(0,3)).map(x=>({...x,profileChoice:'given'}));if(pack.cycle)steps[0].predecessorKeys=['PACK'];return {steps,lines:clone(data.materials.slice(0,2))};}
export function engineeringStructureInitial(caseId='normal'){
 const pack=data.cases.find(x=>x.id===caseId)||data.cases[0],rows=initialRows(pack);
 return {caseId:pack.id,confirmed:false,view:'route',kind:'route',mode:'create',specKind:'',businessDate:'',reason:'',originalRead:false,basisQuantity:'1',sourceState:'original',sourceChoice:'original',...rows,pendingRemoval:null,checked:null,outcome:null,queryCount:0};
}
const validDate=v=>{const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return false;const y=Number(m[1]),mo=Number(m[2]),d=Number(m[3]);return y>=1&&mo>=1&&mo<=12&&d>=1&&d<=[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][mo-1]};
const decimal=v=>typeof v==='string'&&/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(v);
const ratio=v=>typeof v==='string'&&/^(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,6})?$/.test(v);
const betweenZeroAndOne=v=>{if(!ratio(v))return false;const [a,b='']=v.split('.');return BigInt(a+b)<=10n**BigInt(b.length)};
function currentFrame(s){return {caseId:s.caseId,kind:s.kind,mode:s.mode,specKind:s.specKind,businessDate:s.businessDate,reason:s.reason,originalRead:s.originalRead,basisQuantity:s.basisQuantity,sourceState:s.sourceState,sourceChoice:s.sourceChoice,steps:clone(s.steps),lines:clone(s.lines)};}
function differences(oldRows,newRows,type){const old=new Map(oldRows.map(x=>[x.id,x])),now=new Map(newRows.map(x=>[x.id,x])),out=[];for(const x of newRows){const before=old.get(x.id);if(!before)out.push({type,id:x.id,label:x.name,change:'新增',fields:[]});else if(!eq(before,x))out.push({type,id:x.id,label:x.name,change:'修改',fields:[...new Set([...Object.keys(before),...Object.keys(x)])].filter(k=>!eq(before[k],x[k]))});}for(const x of oldRows)if(!now.has(x.id))out.push({type,id:x.id,label:x.name,change:'移除',fields:[]});return out;}
export function engineeringStructureReview(s){
 const pack=data.cases.find(x=>x.id===s?.caseId);if(!pack||!Array.isArray(s.steps)||!Array.isArray(s.lines))return null;
 const issues=[],add=(scope,severity,code,text)=>issues.push({scope,severity,code,text});
 if(!s.confirmed)add('shared','incomplete','pack','尚未明确采用本固定教案');if(!validDate(s.businessDate))add('shared','incomplete','date','本次业务日尚未有效填写');if(!s.reason.trim())add('shared','incomplete','reason','本次编制原因尚未填写');
 if(s.mode==='revise'&&!s.originalRead)add('shared','incomplete','original','修改草稿须先阅读原草稿、观察版与完整正文摘要职责');
 if(!['specDraft','specRevision'].includes(s.specKind))add('route','incomplete','spec','规格草稿与固定正式修订须明确选一种来源');
 if(s.sourceChoice!==s.sourceState)add('shared','incomplete','source_changed','来源已变化，旧选择保留，须明确采用更新后教学来源');
 if(pack.requiresSourceChange&&s.sourceState!=='updated')add('shared','incomplete','observe_change','此教案还需观察来源变化再核');
 if(s.steps.length<1||s.steps.length>500)add('route','blocked','step_budget','路线原数组要求1至500行；本教案只开放给定目录');
 const byKey=new Map();for(const row of s.steps){const list=byKey.get(row.clientLineKey)||[];list.push(row);byKey.set(row.clientLineKey,list)}
 const edges=[];
 for(const row of s.steps){
  if(typeof row.clientLineKey!=='string'||row.clientLineKey.length<1||row.clientLineKey.length>128)add('route','blocked','key','工序稳定键未符合原长度');
  if((byKey.get(row.clientLineKey)?.length||0)>1)add('route','blocked','duplicate','工序稳定键重复，不连到第一行');
  if(!Array.isArray(row.predecessorKeys)||row.predecessorKeys.length>500){add('route','blocked','predecessor_shape','前序集合须保原数组及上限');continue;}
  for(const key of row.predecessorKeys){const found=byKey.get(key)||[],state=found.length===0?'dangling':found.length>1?'ambiguous':found[0].id===row.id?'self':'matched';edges.push({from:key,to:row.clientLineKey,toId:row.id,state});if(state!=='matched')add('route','blocked','predecessor_'+state,`${row.name}的前序${key}未能形成唯一有效关联`);}
  if(!decimal(row.standardMinutes)||!ratio(row.yieldRatio)||typeof row.allowSubcontract!=='boolean')add('route','blocked','step_value',row.name+'的分钟、良率或委外标记未符合原类型');
  if(row.profileChoice!=='given'||(!pack.profileAvailable&&row.id==='heat'))add('route','incomplete','profile',row.name+'的固定参数配置原件未齐');
  const par=row.parameter;if(!par||!par.definitionRole)add('route','incomplete','definition',row.name+'的参数定义/修订职责未齐');else if(par.valueKind==='numeric'){if(typeof par.numberValue!=='string'||! /^-?(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(par.numberValue)||!par.uomRole)add('route','blocked','parameter_numeric',row.name+'的数值参数与单位未齐');if(Object.hasOwn(par,'textValue')||Object.hasOwn(par,'booleanValue'))add('route','blocked','parameter_exclusive',row.name+'保留了不相容参数值');}else if(par.valueKind==='text'){if(typeof par.textValue!=='string'||!par.textValue||par.textValue.length>2000)add('route','blocked','parameter_text',row.name+'的文本参数未齐');if(Object.hasOwn(par,'numberValue')||Object.hasOwn(par,'booleanValue')||Object.hasOwn(par,'uomRole'))add('route','blocked','parameter_exclusive',row.name+'保留了不相容参数值');}else if(par.valueKind==='boolean'){if(typeof par.booleanValue!=='boolean')add('route','blocked','parameter_boolean',row.name+'的布尔值未明确');if(Object.hasOwn(par,'numberValue')||Object.hasOwn(par,'textValue')||Object.hasOwn(par,'uomRole'))add('route','blocked','parameter_exclusive',row.name+'保留了不相容参数值');}else add('route','blocked','parameter_type',row.name+'的参数类型未受控');
 }
 // This traversal proves only a cycle in the complete finite teaching graph, never a global checker result.
 const adjacency=new Map(s.steps.map(x=>[x.id,[]]));for(const edge of edges.filter(e=>e.state==='matched'))adjacency.get(byKey.get(edge.from)[0].id)?.push(edge.toId);const visiting=new Set(),done=new Set();let cyclic=false;function visit(id){if(visiting.has(id)){cyclic=true;return}if(done.has(id))return;visiting.add(id);for(const next of adjacency.get(id)||[])visit(next);visiting.delete(id);done.add(id)}for(const row of s.steps)visit(row.id);if(cyclic)add('route','blocked','cycle','本完整有限教案存在有向环，不能按列表位置掩盖');
 if(!pack.completeGraph)add('route','incomplete','graph_incomplete','原来源闭包未齐；本页可见节点不能证明全图无环');
 if(s.lines.length<1||s.lines.length>500)add('bom','blocked','line_budget','BOM原数组要求1至500行；本教案不截断原业务层数');
 if(!decimal(s.basisQuantity))add('bom','blocked','basis_format','本BOM基准量未符合原十进制格式');else if(/^0(?:\.0+)?$/.test(s.basisQuantity))add('bom','incomplete','basis_policy','原shape可记录零，但本教案未给零基准的受准用量解释，不能作除量基准');
 const lineKeys=new Map();for(const row of s.lines)lineKeys.set(row.clientLineKey,(lineKeys.get(row.clientLineKey)||0)+1);
 for(const row of s.lines){
  if((lineKeys.get(row.clientLineKey)||0)>1)add('bom','blocked','line_duplicate','BOM稳定键重复，保全部行');
  if((byKey.get(row.routeStepKey)?.length||0)!==1)add('bom','blocked','route_binding',row.name+'未唯一绑定本教案路线工序');
  if(!betweenZeroAndOne(row.scrapRatio))add('bom','blocked','scrap_policy',row.name+'的损耗率未满足原描述0至1；这是政策语义核对，不新增Schema关键字');
  if(row.quantityKind==='fixed'){if(!decimal(row.fixedQuantity))add('bom','blocked','fixed_quantity',row.name+'的固定量未符合原格式');if(row.formulaChoice||row.formulaOutputBasis)add('bom','blocked','quantity_residual',row.name+'仍保留公式分支旧值，须显式处理');}
  else if(row.quantityKind==='formula'){const program=data.formula.candidates.find(x=>x.id===row.formulaChoice);if(!program||!['per_basis','per_execution'].includes(row.formulaOutputBasis))add('bom','incomplete','formula_source',row.name+'的固定程序/两摘要/原修订/输出基准职责未齐');if(program&&row.formulaOutputBasis&&program.outputBasis!==row.formulaOutputBasis)add('bom','blocked','formula_basis_mismatch',row.name+'的输出基准与所选给定程序原件不符，不得任选有利基准');if(Object.hasOwn(row,'fixedQuantity'))add('bom','blocked','quantity_residual',row.name+'仍有固定量位置，不能和公式分支并存');}else add('bom','blocked','quantity_kind',row.name+'须选固定量或受准公式');
  if(row.componentKind==='terminal_input'){if(row.terminalChoice!=='given')add('bom','incomplete','terminal_policy',row.name+'的终端投入政策未齐');if(row.childChoice)add('bom','blocked','component_residual',row.name+'仍保留固定子引用旧值');}
  else if(row.componentKind==='fixed_child_bom'){if(row.childChoice!=='given'||!pack.childAvailable)add('bom','incomplete','child_source',row.name+'的固定子原件/基准/材料匹配与政策仍未齐');if((row.materialRole!==data.childDocument.outputMaterialRole||row.uomRole!==data.childDocument.outputUomRole)&&row.childChoice==='given')add('bom','blocked','child_output',row.name+'与给定子原件的输出材料/单位不匹配，不能拿本行值替代子输出');if(row.terminalChoice)add('bom','blocked','component_residual',row.name+'仍保留终端投入政策旧值');}else add('bom','blocked','component_kind',row.name+'的展开方式未明确');
 }
 const relevant=issues.filter(x=>x.scope!=='bom'||s.kind==='bom'),status=relevant.some(x=>x.severity==='blocked')?'blocked':relevant.length?'incomplete':'ready',currentMatches=Boolean(s.checked&&eq(s.checked.frame,currentFrame(s))),baseline=initialRows(pack),diff=[...differences(baseline.steps,s.steps,'route'),...differences(baseline.lines,s.lines,'bom')];
 const removal=s.steps.find(x=>x.id===s.pendingRemoval),removalImpact=removal?{step:removal,successors:s.steps.filter(x=>x.predecessorKeys.includes(removal.clientLineKey)),bomLines:s.lines.filter(x=>x.routeStepKey===removal.clientLineKey)}:null;
 return {pack,issues,relevant,status,edges,diff,removalImpact,currentMatches,stale:Boolean(s.checked&&!currentMatches),canConclude:currentMatches&&!s.pendingRemoval,actualSourceRead:false,businessValidated:false};
}
export function engineeringStructureReduce(s,e){
 if(!s||!e)return s;if(s.outcome==='unknown')return e.type==='query'?{...s,queryCount:s.queryCount+1}:s;const r=engineeringStructureReview(s);if(!r)return s;
 const edit=patch=>({...s,...patch,outcome:null});
 if(e.type==='case'&&data.cases.some(x=>x.id===e.id))return engineeringStructureInitial(e.id);
 if(e.type==='confirm')return {...s,confirmed:true};
 if(e.type==='view'&&['route','bom','diff'].includes(e.value))return {...s,view:e.value,...(e.value==='diff'?{}:{kind:e.value}),outcome:null};
 if(e.type==='mode'&&['create','revise'].includes(e.value))return edit({mode:e.value});
 if(e.type==='input'&&['businessDate','reason','basisQuantity','specKind'].includes(e.field)&&typeof e.value==='string'&&(e.field!=='reason'||e.value.length<=2000)&&(e.field!=='specKind'||['','specDraft','specRevision'].includes(e.value)))return edit({[e.field]:e.value});
 if(e.type==='originalRead'&&typeof e.value==='boolean')return edit({originalRead:e.value});
 if(e.type==='sourceChange'&&r.pack.requiresSourceChange&&s.sourceState==='original')return edit({sourceState:'updated'});
 if(e.type==='sourceChoice'&&['original','updated'].includes(e.value))return edit({sourceChoice:e.value});
 if(e.type==='addStep'){const row=data.operations.find(x=>x.id===e.id);return row&&!s.steps.some(x=>x.id===e.id)?edit({steps:[...s.steps,{...clone(row),profileChoice:'given'}]}):s;}
 if(e.type==='removeStep'&&s.steps.some(x=>x.id===e.id))return {...s,pendingRemoval:e.id};
 if(e.type==='cancelRemove')return {...s,pendingRemoval:null};
 if(e.type==='confirmRemove'&&r.removalImpact)return edit({steps:s.steps.filter(x=>x.id!==s.pendingRemoval),pendingRemoval:null});
 if(e.type==='step'&&s.steps.some(x=>x.id===e.id)&&(['standardMinutes','yieldRatio'].includes(e.field)&&typeof e.value==='string'||e.field==='profileChoice'&&['given','missing'].includes(e.value)||e.field==='allowSubcontract'&&typeof e.value==='boolean'))return edit({steps:s.steps.map(x=>x.id===e.id?{...x,[e.field]:e.value}:x)});
 if(e.type==='parameter'&&s.steps.some(x=>x.id===e.id)){const row=s.steps.find(x=>x.id===e.id),field={numeric:'numberValue',text:'textValue',boolean:'booleanValue'}[row.parameter.valueKind];if(e.field!==field||typeof e.value!==(field==='booleanValue'?'boolean':'string'))return s;return edit({steps:s.steps.map(x=>x.id===e.id?{...x,parameter:{...x.parameter,[field]:e.value}}:x)});}
 if(e.type==='predecessor'&&s.steps.some(x=>x.id===e.id)&&s.steps.some(x=>x.clientLineKey===e.key)&&typeof e.selected==='boolean')return edit({steps:s.steps.map(x=>x.id===e.id?{...x,predecessorKeys:e.selected?(x.predecessorKeys.includes(e.key)?x.predecessorKeys:[...x.predecessorKeys,e.key]):x.predecessorKeys.filter(k=>k!==e.key)}:x)});
 if(e.type==='clearDangling'&&s.steps.some(x=>x.id===e.id)&&typeof e.key==='string'&&!s.steps.some(x=>x.clientLineKey===e.key))return edit({steps:s.steps.map(x=>x.id===e.id?{...x,predecessorKeys:x.predecessorKeys.filter(k=>k!==e.key)}:x)});
 if(e.type==='addLine'){const row=data.materials.find(x=>x.id===e.id);return row&&!s.lines.some(x=>x.id===e.id)?edit({lines:[...s.lines,clone(row)]}):s;}
 if(e.type==='removeLine'&&s.lines.some(x=>x.id===e.id))return edit({lines:s.lines.filter(x=>x.id!==e.id)});
 if(e.type==='line'&&s.lines.some(x=>x.id===e.id)){const enums={quantityKind:['fixed','formula'],componentKind:['terminal_input','fixed_child_bom'],formulaOutputBasis:['','per_basis','per_execution'],formulaChoice:['','missing',...data.formula.candidates.map(x=>x.id)],terminalChoice:['','given','missing'],childChoice:['','given','missing']};if(typeof e.value!=='string'||!(e.field==='routeStepKey'&&(!e.value||s.steps.some(x=>x.clientLineKey===e.value))||['fixedQuantity','scrapRatio'].includes(e.field)||enums[e.field]?.includes(e.value)))return s;return edit({lines:s.lines.map(x=>x.id===e.id?{...x,[e.field]:e.value}:x)});}
 if(e.type==='clearInactive'&&s.lines.some(x=>x.id===e.id)&&['quantity','component'].includes(e.group))return edit({lines:s.lines.map(x=>{if(x.id!==e.id)return x;const row={...x};for(const field of e.group==='quantity'?(x.quantityKind==='formula'?['fixedQuantity']:['formulaChoice','formulaOutputBasis']):(x.componentKind==='fixed_child_bom'?['terminalChoice']:['childChoice']))delete row[field];return row;})});
 if(e.type==='check')return {...s,checked:{frame:currentFrame(s),status:r.status,issues:clone(r.relevant)},outcome:null};
 if(e.type==='conclude'&&r.canConclude)return {...s,outcome:r.status!=='ready'?r.status:r.pack.outcome==='unknown'?'unknown':'draft_sample'};
 return s;
}
export function engineeringStructureSource(key,source){const ref=pins.refs.find(x=>x.key===key);if(!ref||typeof source!=='function')return false;const entry=pins.entries.find(x=>key.startsWith(x.id+'-'));source({title:'工程结构编制 · '+ref.title,reference:ref.reference,content:{definitionOnly:true,...(entry?{unit:entry.action.unit,av:entry.action.av,code:entry.action.code}:{}),...(Object.hasOwn(ref,'schema')?{schema:ref.schema}:{}),lessonOnly:true,actualSourceRead:false,noRuntimePermissionIssued:true}});return true;}

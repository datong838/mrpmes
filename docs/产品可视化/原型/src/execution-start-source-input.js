import pins from './execution-start-source-input-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const own=(v,k)=>Object.hasOwn(v,k),clone=x=>JSON.parse(JSON.stringify(x));
export function executionStartInputMatches(form,modelSource){return stable(form)===stable(pins.guard.form)&&stable(modelSource)===stable(pins.guard.modelSource);}
const labels={missing:'尚未试填',empty:'空白试填',null:'明确空值，原结构不接受',shape:'试填类型待核',declared:'已有试填，真实来源待核',invalid:'试填格式待核'};
function cell(values,key,path){const schema=pins.fields[path].schema;let status='missing',raw=null;if(own(values,key)){const v=values[key];if(v===undefined)status='missing';else if(v===null)status='null';else if(typeof v!=='string')status='shape';else if(v==='')status='empty';else{raw=v;status='declared';if(schema.format==='uuid'&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v))status='invalid';if(schema.pattern&&!new RegExp(schema.pattern).test(v))status='invalid';if(schema.enum&&!schema.enum.includes(v))status='invalid';}}
 return {key,path,status,label:labels[status],raw,source:clone(pins.fields[path].source)};}
function container(values,key){if(!own(values,key)||values[key]===undefined)return {status:'unrecorded',blocked:false,emptyDeclared:false};const v=values[key];if(Array.isArray(v)&&v.length===0)return {status:'empty_array_declaration',blocked:false,emptyDeclared:true};return {status:v===null?'null':typeof v==='string'&&v===''?'empty':'unread_container',blocked:true,emptyDeclared:false};}
// UUID identity comparisons are case-insensitive only after the exact field format check. Raw trial text is never changed.
const uuidComparisonKey=cell=>cell.status==='declared'?cell.raw.toLowerCase():null;
const indexSort=(a,b)=>a.index.length-b.index.length||a.index.localeCompare(b.index);
const rootIssue=(values,key)=>own(values,key)&&values[key]!==undefined;
export function executionStartSourceReview({form,modelSource,values={}}){
 if(!executionStartInputMatches(form,modelSource))return null;
 const v=values&&typeof values==='object'&&!Array.isArray(values)?values:{},rootBlocked=values===null||Array.isArray(values)||typeof values!=='object'||rootIssue(v,'payload');
 const assignmentBlocked=rootBlocked||rootIssue(v,'payload.assignmentRef'),assignment={id:cell(v,'payload.assignmentRef.id','payload.assignmentRef.id'),version:cell(v,'payload.assignmentRef.expectedVersion','payload.assignmentRef.expectedVersion'),blocked:assignmentBlocked};
 const planContainer=container(v,'payload.initialAssignmentResourceIds'),stateContainer=container(v,'payload.actualStates'),planRows=[],rowMap=new Map();
 for(const key of Object.keys(v)){
  const p=key.match(/^payload\.initialAssignmentResourceIds\[(0|[1-9][0-9]*)\]$/);if(p)planRows.push({index:p[1],cell:cell(v,key,'payload.initialAssignmentResourceIds[]')});
  const r=key.match(/^row(0|[1-9][0-9]*):payload\.actualStates\[\]\.(resourceId|actualStateRef|actualStateRef\.id|actualStateRef\.expectedVersion)$/);if(r&&!rowMap.has(r[1]))rowMap.set(r[1],{index:r[1]});
 }
 planRows.sort(indexSort);const planBlocked=rootBlocked||planContainer.blocked||(planContainer.emptyDeclared&&planRows.length>0);
 const countByPlan=new Map();for(const row of planRows)if(row.cell.status==='declared')countByPlan.set(uuidComparisonKey(row.cell),(countByPlan.get(uuidComparisonKey(row.cell))||0)+1);
 for(const row of planRows){row.duplicate=row.cell.status==='declared'&&countByPlan.get(uuidComparisonKey(row.cell))>1;row.outsideLimit=BigInt(row.index)>=500n;row.blocked=planBlocked;}
 const stateBlocked=rootBlocked||stateContainer.blocked||(stateContainer.emptyDeclared&&rowMap.size>0),stateRows=[...rowMap.values()].sort(indexSort).map(row=>{const prefix='row'+row.index+':payload.actualStates[]',refBlocked=rootIssue(v,prefix)||rootIssue(v,prefix+'.actualStateRef');return {...row,resource:cell(v,prefix+'.resourceId','payload.actualStates[].resourceId'),state:cell(v,prefix+'.actualStateRef.id','payload.actualStates[].actualStateRef.id'),version:cell(v,prefix+'.actualStateRef.expectedVersion','payload.actualStates[].actualStateRef.expectedVersion'),blocked:stateBlocked||refBlocked,refBlocked,outsideLimit:BigInt(row.index)>=500n};});
 const groups=[];const byResource=new Map();for(const row of stateRows){if(row.blocked||row.outsideLimit||row.resource.status!=='declared')continue;let g=byResource.get(uuidComparisonKey(row.resource));if(!g){g={id:'resource-'+groups.length,rows:[],stateCount:0,conflictingDeclarations:false};byResource.set(uuidComparisonKey(row.resource),g);groups.push(g);}g.rows.push(row);}
 for(const g of groups){const states=new Set(g.rows.filter(r=>r.state.status==='declared'&&r.version.status==='declared').map(r=>stable([uuidComparisonKey(r.state),r.version.raw])));g.stateCount=states.size;g.conflictingDeclarations=states.size>1;g.allRefPositionsDeclared=g.rows.every(r=>r.state.status==='declared'&&r.version.status==='declared');}
 const contextPaths=['payload.initialPhaseKind','payload.actualEmployeeId','payload.startedAt','payload.policyRevisionId','payload.evidenceRevisionId','payload.previousExecutionId'];
 return {kind:'execution_start_current_trial_source_reading',unit:form.unit,av:form.av,code:form.code,pageId:'SHOP-01',rootBlocked,assignment,plan:{container:planContainer,blocked:planBlocked,rows:planRows,recordedRows:planRows.length,distinctDeclaredIds:countByPlan.size,sparseIndices:planRows.some((r,i)=>r.index!==String(i))},actual:{container:stateContainer,blocked:stateBlocked,rows:stateRows,groups,recordedRows:stateRows.length,unGroupedRows:stateRows.filter(r=>r.blocked||r.outsideLimit||r.resource.status!=='declared').length,sparseIndices:stateRows.some((r,i)=>r.index!==String(i))},context:contextPaths.map(p=>cell(v,p,p)),mappingRead:false,actualCompleteness:null,actualAvailability:null,actualCASValid:null,actualEmployee:null,actualStartedAt:null,actualApproval:null,actualResult:null,canStart:false,formalValuesChanged:false,networkRequests:0,generatedRequestKey:null,prototypeOnly:true};
}
export const executionStartSourceNodes=[
 {id:'assignment',title:'本次派工引用',text:'先核同一真实派工及当前版本；试填标识和版本不是实际派工资格。',paths:['payload.assignmentRef','payload.assignmentRef.id','payload.assignmentRef.expectedVersion']},
 {id:'plan',title:'声明的首阶段计划资源片',text:'保每条原行；原派工、首次阶段和真实完整集合均待核。不凭数量齐或已加载片段宣布完整。',paths:['payload.initialAssignmentResourceIds','payload.initialAssignmentResourceIds[]','payload.initialPhaseKind']},
 {id:'mapping',title:'计划片与物理资源的原件映射',text:'本表单没有这份映射。必须从原派工及全部计划桥读取，不能按行号、数量或相同尾号连接两层。',paths:['payload.initialAssignmentResourceIds','payload.actualStates']},
 {id:'resources',title:'按所填物理资源归并',text:'只对格式合格且UUID身份相同的试填资源标识分组，原大小写文本与全部状态原行保留；组数不等计划片数，也不证明真实占用已成立。',paths:['payload.actualStates[].resourceId','payload.actualStates[]']},
 {id:'states',title:'每组声明的实际状态与版本',text:'同组多份状态或版本仅是冲突线索；格式齐全仍要读取当前真实状态。未知不当空闲，不补默认版本。',paths:['payload.actualStates[].actualStateRef','payload.actualStates[].actualStateRef.id','payload.actualStates[].actualStateRef.expectedVersion']},
 {id:'context',title:'人员、发生时刻与准入依据',text:'实际人员、真实开工时刻、政策及证据分别核。扫码、当前登录或浏览器时间不自动成为事实；原执行只在真实前驱存在时引用。',paths:['payload.actualEmployeeId','payload.startedAt','payload.policyRevisionId','payload.evidenceRevisionId','payload.previousExecutionId']}
];
export function executionStartNodeReferences(id){const n=executionStartSourceNodes.find(x=>x.id===id);return n?n.paths.map(path=>({path,source:clone(pins.fields[path].source)})):[];}
export function executionStartDefinitionRequest(title,reference,node){return {title,reference:clone(reference),content:{definitionOnly:true,unit:pins.guard.form.unit,av:pins.guard.form.av,node,actualReferencesRead:false,actualCompleteness:null,canStart:false}};}

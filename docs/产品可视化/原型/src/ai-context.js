import {knowledgeEvidenceContext,knowledgeEvidenceContextMatches} from './ai-knowledge-evidence';
import {aiSimulationReview} from './ai-simulation-review';
// 评审上下文只描述当前可见合成材料，运行授权仍由未来服务端计算。
export function aiContext({product,view,id,page,taskContext,reportSnapshot,workspaceObject,knowledgeContext,role,client}){
 const report=view==='reports'?product.reports.find(r=>r.reportId===id):null;
 const task=view==='workspace'&&taskContext?.pageId===page?.pageId?taskContext:null;
 const selection=view==='workspace'&&workspaceObject?.pageId===page?.pageId&&workspaceObject?.role===role&&workspaceObject?.client===client?workspaceObject:null;
 const selectedObject=selection?selection.objectKey:task?.objectKey||null;
 const matchingTask=selectedObject&&task?.objectKey===selectedObject?task:null;
 const remembered=knowledgeContext?.role===role&&knowledgeContext?.client===client&&knowledgeEvidenceContextMatches(product,knowledgeContext.context)?knowledgeContext.context:null;
 const knowledge=view==='knowledge'&&id?(remembered?.input.libraryId===id?remembered:knowledgeEvidenceContext({product,libraryId:id})):view==='workspace'?remembered:null;
 const reference=report?.pin||page?.pageSource||knowledge?.evidence[0]?.source;
 const value={kind:report?'report':view==='workspace'&&page?'workspace':knowledge?'knowledge':'navigation',id:report?.reportId||page?.pageId||(knowledge?id:view),title:report?.name||page?.name||(knowledge?.redacted?'当前知识内容受限':knowledge?.librarySummary?.name)||'产品评审导航',role,client,reference,objectKey:report?null:selectedObject,objectSelection:selection?'当前评审选择':task?'原任务对象':'尚未选择',queryAsOf:matchingTask?.queryAsOf||null};
 value.knowledge=knowledge;
 value.taskIdentity=matchingTask?JSON.stringify(matchingTask):null;
 value.simulation=aiSimulationReview({product,page:view==='workspace'?page:null,client});
 if(report){const snapshot=reportSnapshot?.reportId===report.reportId?reportSnapshot:null;Object.assign(value,{snapshot,queryAsOf:snapshot?.date||null,complete:snapshot?.complete===true,available:!!snapshot})}
 else Object.assign(value,{complete:false,available:false});
 return {...value,key:JSON.stringify([role,client,value.kind,value.id,value.objectKey,value.queryAsOf,value.snapshot?.variant,value.snapshot?.scenario,value.snapshot?.cells,value.taskIdentity,value.knowledge?.contextPartition])};
}
export function aiResult(context,mode,scenario){
 if(scenario==='unavailable')return {state:'failed',kind:'none',message:'模型服务不可用。保留任务输入，普通业务工作区可继续使用。'};
 if(scenario==='denied')return {state:'failed',kind:'none',message:'模拟当前用途未获授权。没有返回对象标题、数量或内容；切换评审岗位不能代替授权。'};
 if(scenario==='revoked')return {state:'waiting_input',kind:'none',message:'模拟来源撤权或失效：旧引用与回答已遮蔽，需重新取得有效来源。'};
 if(scenario==='stale')return {state:'waiting_input',kind:'none',message:'模拟对象或政策依赖变化：原草稿需重新评估，原批准不能复用。'};
 if(mode==='知识引用'&&context.knowledge&&(!context.knowledge.available||context.knowledge.redacted||context.knowledge.input.scenario==='conflict'))return {state:'waiting_input',kind:'none',message:context.knowledge.message};
 if(mode==='事实查询'&&(!context.available||!context.complete))return {state:'waiting_input',kind:'none',message:context.available?'本次预览必要来源不完整，结论保持未知。请补齐来源后重新生成预览。':'尚无本页已生成的事实预览。请先在报表生成演示预览；方案描述不能代替对象事实。'};
 if(mode==='模拟'&&context.simulation?.kind!=='independent_order_example')return {state:'waiting_input',kind:context.simulation?.choices.length?'simulation_preparation':'none',message:context.simulation?.choices.length?'先准备本领域固定输入与独立预期；本面板没有执行求解或生成模拟报告。':'尚无本上下文已准备的独立模拟输入；请到相应责任工作区准备，不套用其它领域案例。'};
 return {state:mode==='文件提取'?'waiting_input':'completed',kind:({'事实查询':'query_answer','知识引用':'knowledge_answer','解释':'explanation','模拟':'simulation','草稿':'draft','文件提取':'extraction_review'})[mode],message:mode==='模拟'?'仅比较固定合成输入，不建立资源、库存或资金占用。':mode==='草稿'?'已准备草稿检查清单。尚未提交领域动作或取得独立批准。':mode==='文件提取'?'待核对提取位置、单位及不确定值；确认后才可带入工程草稿。':'已完成本次演示阅读；以下依据与当前上下文一并核对。'};
}

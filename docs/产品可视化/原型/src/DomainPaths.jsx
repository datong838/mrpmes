import {workspaceHelp} from './drilldown-help';
import {terminalTaskActions} from './terminal-actions';
import {navigate} from './router';
import React,{useState,useRef,useEffect} from 'react';
import {paths} from './domain-path-data';
export function domainPathAction(product,pageId,code,av,client='desktop'){
 const page=product.pages.find(p=>p.pageId===pageId);
 const matches=code?product.actions.filter(a=>a.code===code&&(!av||a.av===av)&&['interactive_main','interactive_subtask'].includes(a.caller)&&page?.actualActions.some(x=>x.unit===a.unit&&x.av===a.av&&x.exposedAsButton===true)):[];
 const action=matches.length===1?matches[0]:null;
 return {action,ambiguous:matches.length>1,canPrepare:!!action&&terminalTaskActions(pageId,[action],client).length===1};
}
export function chainInputReference(action,pageId){
 return {...action,referenceOnly:true,referencePageId:pageId,reviewObject:undefined,reviewScenario:undefined,reviewRequestKey:undefined,aiPreparation:undefined};
}
export function domainPathHandoff(scene,selectedIndex=0){
 if(!scene||scene.steps.length<2)return null;
 const index=Number.isInteger(selectedIndex)&&selectedIndex>=0&&selectedIndex<scene.edges.length?selectedIndex:0;
 return {index,from:scene.steps[index],to:scene.steps[index+1],meaning:scene.edges[index]};
}
function pathNodeEvidence(step,product,client){
 const [title,pageId,code,av]=step,page=product.pages.find(p=>p.pageId===pageId);
 const {action}=domainPathAction(product,pageId,code,av,client);
 return {title,reference:action?(action.detail.domainSemanticReference||action.detail.semanticPin||action.source):(page.pageSource||page.pin),content:action?action.detail:{工作区:pageId,职责:page.duty,根:page.roots,边界:'阅读节点，不是同一业务对象或正式执行。'}};
}
export function DomainPaths({selected,product,openAction,source,client,initialSceneIndex=0,initialHandoffIndex=0}){
 const [index,setIndex]=useState(initialSceneIndex),[handoffIndex,setHandoffIndex]=useState(initialHandoffIndex),scenes=paths[selected],pathViewport=useRef(null);
 useEffect(()=>{if(pathViewport.current)pathViewport.current.scrollLeft=0},[selected,index]);
 if(!scenes)return null;
 const scene=scenes[index]||scenes[0],handoff=domainPathHandoff(scene,handoffIndex);
 return <section className="card">
  <div className="section-head"><h2>深入一条实际业务路径</h2><span className="pill">正常、分支与回路</span></div>
  <div className="segmented">{scenes.map((s,i)=><button key={s.name} className={s===scene?'active':''} onClick={()=>{setIndex(i);setHandoffIndex(0)}}>{s.name}</button>)}</div>
  {scene.reference&&<button className="source-link" onClick={()=>source({title:scene.name+' · 正文与公式依据',reference:scene.reference,content:{说明:scene.referenceNote,分支:scene.branch,回路:scene.back}})} data-drilldown-kind="source">本路径正文与公式依据</button>}
  <div className="filterbar"><span className="muted">共{scene.steps.length}个节点；点选箭头查看交接卡，横向查看后续节点。</span><button aria-label="向左查看链路节点" onClick={()=>pathViewport.current?.scrollBy({left:-pathViewport.current.clientWidth*0.8,behavior:'smooth'})}>← 前一屏</button><button aria-label="向右查看链路节点" onClick={()=>pathViewport.current?.scrollBy({left:pathViewport.current.clientWidth*0.8,behavior:'smooth'})}>后一屏 →</button></div>
  <div className="domain-path-steps" ref={pathViewport} tabIndex={0} role="region" aria-label={scene.name+' 横向业务链图'}>{scene.steps.map(([title,pageId,code,av],i)=>{
   const page=product.pages.find(p=>p.pageId===pageId),{action,canPrepare,ambiguous}=domainPathAction(product,pageId,code,av,client);
   return <React.Fragment key={i}><div className="domain-path-node" data-node-help-title={title} data-node-help={workspaceHelp(page)+' 本步骤：'+title+'；点开可看对象、准确输入或该步骤的来源。'}>
    <small>{pageId} / {page.name}</small><h3>{title}</h3>
    <button onClick={()=>navigate('workspace',pageId)} data-drilldown-kind="navigation">进入该岗位</button>
    {['desktop','web'].includes(client)&&<><button onClick={()=>navigate('workspace',pageId,{panel:'details'})} data-drilldown-kind="navigation">查看对象详情</button><button className="text-button" onClick={()=>navigate('workspace',pageId,{panel:'fields'})} data-drilldown-kind="navigation">字段与关系</button></>}
    {action&&<button disabled={!canPrepare} onClick={()=>openAction(chainInputReference(action,pageId))} data-drilldown-kind="task">{canPrepare?'阅读准确输入 · 未选对象':action.code==='mold.receiveCustodyTransfer'?'接收须专业桌面办理':'办理请用专业端；本端可读依据'}</button>}{ambiguous&&<small>多个准确变体，须到工作区选择，不默认采用第一项。</small>}
    <button className="text-button" onClick={()=>source({title,reference:action?(action.detail.domainSemanticReference||action.detail.semanticPin||action.source):(page.pageSource||page.pin),content:action?action.detail:{工作区:page.pageId,职责:page.duty,根:page.roots,当前字段来源:page.fields.map(f=>({fieldId:f.fieldId,position:f.currentPosition})),边界:'节点是阅读位置，不表示真实业务事实、批准或自动执行。'}})} data-drilldown-kind="source">本节点依据</button>
   </div>{i<scene.steps.length-1&&<button data-node-help-title={'这一段怎样交接'} data-node-help={scene.edges[i]+'。点开可看交出什么、由哪一岗位接手及责任边界。'} className="domain-path-edge" aria-pressed={handoff?.index===i} aria-label={'查看交接'+(i+1)+'：'+title+'到'+scene.steps[i+1][0]} onClick={()=>setHandoffIndex(i)}><span aria-hidden="true">→</span><small>{scene.edges[i]}</small><small>查看交接 {i+1}</small></button>}</React.Fragment>
  })}</div>
   {handoff&&<section className="path-handoff" aria-label="当前交接阅读卡">
    <div className="section-head"><h3>交接 {handoff.index+1} / {scene.edges.length}</h3><span className="pill">{scene.name}</span></div>
    <div className="path-handoff-grid">
     <div><small>交出节点</small><h4>{handoff.from[0]}</h4><p>{product.pages.find(p=>p.pageId===handoff.from[1]).name}</p><button onClick={()=>source(pathNodeEvidence(handoff.from,product,client))} data-drilldown-kind="source">交出节点依据</button></div>
     <div className="path-handoff-meaning"><small>这一段的交接含义</small><h4>{handoff.meaning}</h4><p>结合下方“分支与阻断”和“回路与下一责任”阅读。</p></div>
     <div><small>接手节点</small><h4>{handoff.to[0]}</h4><p>{product.pages.find(p=>p.pageId===handoff.to[1]).name}</p><div className="chips"><button onClick={()=>source(pathNodeEvidence(handoff.to,product,client))} data-drilldown-kind="source">接手节点依据</button><button onClick={()=>navigate('workspace',handoff.to[1])} data-drilldown-kind="navigation">进入接手岗位</button></div></div>
    </div><p className="footnote">卡片解释当前阅读连接。两侧可以是同一岗位的不同责任步骤；不自动携带评审对象、不代表已交出实物或已完成接手，也不扩大本端办理范围。</p>
   </section>}
  <div className="two-column"><div className="notice"><strong>分支与阻断</strong><p>{scene.branch}</p></div><div className="notice"><strong>回路与下一责任</strong><p>{scene.back}</p></div></div>
  <p className="footnote">箭头表示具体标注的业务交接、结果或阅读关系，非单事务或全部场景必经；准确输入入口仅阅读该AV的表单和条件，不自动恢复旧尝试；进入岗位选择评审对象后再准备办理。详情/字段入口打开该工作区的评审对象，不把链路节点当成同一业务ID，也不扩展端面办理范围。本端未展示的办理仍可阅读依据，切换专业端后重新核对对象和任务。</p>
 </section>
}

export const domainPaths=paths;

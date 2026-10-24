import React,{useRef,useState} from 'react';
import {ScheduleReleaseTaskReview} from './ScheduleReleaseTaskReview';
import {aiSimulationTeachingGate,aiSimulationTeachingSource} from './ai-simulation-teaching-bridge';
import './ai-simulation-teaching-bridge.css';
export function AISimulationTeachingContent({started,open,product,model,source}){return <div data-ai-simulation-teaching-content="true" hidden={!open}>{started&&<ScheduleReleaseTaskReview product={product} model={model} source={source}/>}</div>;}
function TeachingBridgeInstance({args}){
 const [started,setStarted]=useState(false),[open,setOpen]=useState(false),origin=useRef(null);
 const back=()=>{setOpen(false);origin.current?.focus();};
 return <section className="ai-simulation-teaching-bridge" data-ai-simulation-teaching-bridge="PLN-02"><header><small>原模拟准备 → 已有专业教案</small><h3>仿真后固定候选采纳教学</h3><p>上方保留本次问题与模拟准备说明。下面复用独立固定教案，说明原候选如何经人工核对再采纳；不是本对象的求解结果，也不是 AI 新生成的方案。</p></header><p>现有“排程候选仿真准备”入口仍用于阅读准确原输入。教学不产生仿真报告、候选身份、正式派工、预约或批准。</p><div className="astb-buttons"><button type="button" ref={origin} data-ai-simulation-teaching-open aria-expanded={open} onClick={()=>{setStarted(true);setOpen(true);}}>查看固定候选与采纳教学</button><button type="button" data-ai-simulation-teaching-source onClick={()=>args.source?.(aiSimulationTeachingSource())}>查原准确仿真准备依据</button>{open&&<button type="button" data-ai-simulation-teaching-return onClick={back}>回本次 AI 问题</button>}</div><p className="astb-retention">同一上下文内返回仅折叠，保留教案原行、条件与未知教学截点；再次展开继续原实例。来源窗口往返也不重建。换对象、问题或运行快照会隔离本页教学，不改变任何已有业务尝试。</p><AISimulationTeachingContent started={started} open={open} product={args.product} model={args.model} source={args.source}/>{open&&<button type="button" data-ai-simulation-teaching-return-bottom onClick={back}>收起教学，回上方原问题</button>}</section>;
}
export function AISimulationTeachingBridge(props){const gate=aiSimulationTeachingGate(props);if(!gate.visible)return null;if(!gate.allowed)return <section className="ai-simulation-teaching-bridge astb-blocked" data-ai-simulation-teaching-blocked="true"><h3>专业教学入口保持待核</h3><p>{gate.reason}</p><p>不回放旧对象教案，不新建仿真或重试原未知。</p></section>;return <TeachingBridgeInstance key={gate.scopeKey} args={props}/>;}

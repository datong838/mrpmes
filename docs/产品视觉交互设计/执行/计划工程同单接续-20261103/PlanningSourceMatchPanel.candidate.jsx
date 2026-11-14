import React,{useEffect,useRef,useState} from 'react';
import {createPlanningEngineeringHandoff} from '../../交互原型/src/domains/productionSources/planningEngineeringHandoff.js';
import {assessPlanningOrderEngineering} from '../../交互原型/src/domains/productionSources/planningOrderEngineeringMatch.js';

const labels={engineering_unavailable:'工程资料当前不可用，请联系工程发布岗重新交接并核对。',confirmed_order_unavailable:'订单尚未确认或当前不可读，请回订单责任岗核对原结果。',different_tenant:'订单与工程资料不属于同一企业，请核对来源。',confirmation_original_unavailable:'订单确认原结果未核齐，请按原订单和原键查询。',order_line_unavailable:'本次订单行不可读取，请重新选择。',different_engineering_spec:'订单行与工程规格版本不一致，请核对该行原规格。',product_customer_identity_unavailable:'工程产品或客户身份未核齐，请联系工程责任岗。',different_product_item:'订单行物料与工程产品不一致，请核对原产品。',different_product_customer:'订单客户与工程主资料客户不一致，请核对客户范围。'};
const errorFor=state=>state==='engineering_confirmation_required'?'请先读取并确认这份工程资料。':state==='engineering_not_yet_effective'?'工程资料尚未生效，请核对生效时间。':'当前工程资料不可用于本次核对，请返回工程资料核对版本和读取期限。';
// Handles are passed by the real owner; plain IDs and archives cannot restore them.
export default function PlanningSourceMatchPanel({planningReader,orderOwner,orderLines=[]}){
 const [line,setLine]=useState(''),[result,setResult]=useState(null),[busy,setBusy]=useState(false),running=useRef(false);
 useEffect(()=>{setResult(null);},[planningReader,orderOwner]);
 async function check(){if(running.current)return;running.current=true;setBusy(true);setResult(null);try{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));const h=createPlanningEngineeringHandoff(planningReader);if(!h.ok){setResult({state:'engineering',message:errorFor(h.state)});return;}const r=assessPlanningOrderEngineering(h.handle,orderOwner,line);setResult(r.state==='same_spec_observed'?{state:'matched'}:{state:r.state,message:labels[r.state]||'当前来源尚未核齐，请回原责任岗核对。'});}catch{setResult({state:'error',message:'当前来源未能核回，请保留原订单和工程资料后重试。'});}finally{running.current=false;setBusy(false);}}
 return <section className="surface" aria-label="生产来源工程与订单核对"><h2>核对订单行与工程资料</h2><p>选定已确认订单行，核对本次工程版本、产品和客户；订单确认不会自动产生生产单。</p>
 {!planningReader&&<p role="status">请先读取并确认工程发布岗交付的生产计划工程依据。</p>}{!orderOwner&&<p role="status">请先取得本会话已确认订单及其原结果。</p>}
 {orderOwner&&<label>订单行<select value={line} disabled={busy} onChange={e=>{setLine(e.target.value);setResult(null);}}><option value="">请选择订单行</option>{orderLines.map((x,i)=><option key={x.id} value={x.id}>{x.label||`订单第${i+1}行`}</option>)}</select></label>}
 <button className="button" disabled={busy||!planningReader||!orderOwner||!line} onClick={check}>核对本行工程与客户范围</button>{busy&&<p role="status">正在读取本行和工程原件，请稍候。</p>}
 {result?.state==='matched'?<div role="status"><p>本次核对时，本行产品、客户与工程规格身份一致；办理前需重新核当前来源。</p><p>仍需核本单当前未分配额度、生产用途客户资格、场地物料、材料、岗位权限、校验报告和独立批准。完成这些办理后，才能判断能否发布生产来源。</p></div>:result&&<p role="alert">{result.message}</p>}
 <p><a href="#production-sources">返回生产来源办理</a> · <a href="#sales-orders">返回订单</a></p></section>;
}

import React,{useState} from 'react';
import {reviewPresentationRevision} from './ReviewScenario';
const routeLabels={direct_issue:'直交并实际耗用',staged_use:'先保管、后实际耗用',direct_remainder:'从已确认直接余料耗用',none:'本次确无耗用'};
export function fieldProductionScenario(objectKey,{quantity='',unit='',pieces='',weight='',route='',reason='',minutes=''}={}){
 const raw=v=>String(v).trim()===''?null:String(v);
 return {prototypeOnly:true,advisoryOnly:true,presentationRevision:reviewPresentationRevision,pageId:'SHOP-02',objectKey,title:'现场人工报工准备',
 groups:[{title:'本次未保存的实物记录',rows:[['对象',objectKey],['单条产出数量原文本',raw(quantity),undefined,{literal:true}],['数量单位待核文本',raw(unit),undefined,{literal:true}],['件数原文本',raw(pieces),undefined,{literal:true}],['重量原文本（kg）',raw(weight),undefined,{literal:true}],['实际劳动分钟原文本',raw(minutes),undefined,{literal:true}],['耗用路径意向',routeLabels[route]||null],['无耗用原因说明',route==='none'?raw(reason):null,undefined,{literal:true}],['实际工序/设备/班组/人员/发生时点','尚未采集，不默认登录人或现在'],['输出角色/完成分配/质量位置','仍核真实输出计划及逐行来源，不从实物数量推导'],['正式报工/订单完成/库存/工资','尚未形成']]}],
 limitations:['仅为一条产出及劳动的原文本准备，未收齐完整多产出、耗用分量、任务和来源；不是可直接提交的原生正文。','无耗用仍须真实理由和批准，原生consumptions、scopeAllocations、normalSelections为空；本摘要未生成这些字段或批准。','手工报工可以没有设备事件，不伪造sourceEvent；结果未知只查原尝试，换键不产生新物理事实。']};
}
export function FieldProductionReview({objectKey,actions,openAction}){
 const [quantity,setQuantity]=useState(''),[unit,setUnit]=useState(''),[pieces,setPieces]=useState(''),[weight,setWeight]=useState(''),[minutes,setMinutes]=useState(''),[route,setRoute]=useState(''),[reason,setReason]=useState('');
 const action=actions.find(a=>a.code==='production.submitReport');
 const snapshot=fieldProductionScenario(objectKey,{quantity,unit,pieces,weight,minutes,route,reason});
 return <section className="field-count-review"><h3>人工报工准备</h3><p className="muted">先记录实际产出，再核耗用和人员。以下均为未保存试填。</p>
 <div className="field-production-step"><h4>1 · 本次实际产出</h4><div className="form-grid">
 <label>产出数量原文本<input aria-label="报工产出数量原文本" inputMode="decimal" value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="未采集留空；0明确填写"/></label>
 <label>数量单位待核文本<input aria-label="报工数量单位" value={unit} onChange={e=>setUnit(e.target.value)} placeholder="按真实物料/单位核对"/></label>
 <label>件数原文本<input aria-label="报工件数原文本" inputMode="numeric" value={pieces} onChange={e=>setPieces(e.target.value)} placeholder="未计件留空"/></label>
 <label>重量原文本（kg）<input aria-label="报工重量原文本" inputMode="decimal" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="未称重留空"/></label></div>
 <p className="footnote">数量、件数、重量分开保留，不相加。这里仅准备单条；主产品、副产、废料及其质量位置、完成角色在完整表单逐行核对。</p></div>
 <div className="field-production-step"><h4>2 · 耗用如何发生</h4><label className="stack-label">实际耗用路径<select aria-label="报工耗用路径" value={route} onChange={e=>setRoute(e.target.value)}><option value="">尚未核实</option>{Object.entries(routeLabels).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 {route==='none'?<><label className="stack-label">无耗用原因说明<textarea aria-label="报工无耗用原因" value={reason} onChange={e=>setReason(e.target.value)} placeholder="真实原因和批准仍需分别核对"/></label><p>说明不等于批准；本次确无耗用时不夹带隐藏耗用分量。</p></>:<p className="muted">{route==='direct_issue'?'核直交的库存→保管→原生耗用同一链，不重复记领料和耗用。':route==='staged_use'?'核原保管及本次真实耗用分量；保管不等于已经使用。':route==='direct_remainder'?'沿原直交锚及真实现场余料证据，核本次实际耗用；不造新出库、假保管或未来耗用。':'未核实不默认路径或用量。'}</p>}</div>
 <details className="business-group"><summary>3 · 实际劳动与来源核对</summary><div className="group-content"><label className="stack-label">实际劳动分钟原文本<input aria-label="报工实际劳动分钟" inputMode="decimal" value={minutes} onChange={e=>setMinutes(e.target.value)} placeholder="真实发生后记录"/></label><p>人员、代录人、工序、设备、班组、班次与发生时点分别核。实际劳动和订单分摊分开，不由产出倒算工资。人工记录不强制伪造设备事件。</p></div></details>
 <div className="field-count-value" role="status"><span>本次未保存的产出原文本</span><strong>{quantity.trim()===''?'尚未填写':quantity}</strong><small>单位 {unit.trim()||'待核'} · 不自动计订单完成、不作质量放行</small></div>
 <button className="primary" disabled={!action} onClick={()=>openAction({...action,reviewObject:objectKey,reviewScenario:snapshot})} data-drilldown-kind="task">进入准确人工报工准备</button>
 <details className="business-group"><summary>异常、更正与本次准备的边界</summary><div className="group-content"><p>结果未知保原键查询，不换键重报。劳动纠正和物理更正须回专业任务核原分量及后继责任；自动报工、输出计划发布和设备收件沿各自职责。</p><p>摘要不自动写入原生正文，不产生耗用、库存、订单完成或工资。格式、精度和真实单位仍核准确表单；已有原尝试优先恢复，不被本次试填覆盖。</p></div></details>
 </section>;
}

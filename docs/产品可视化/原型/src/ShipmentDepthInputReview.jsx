import React from 'react';
import {shipmentDepthInputPlan,shipmentDepthInputChange,shipmentDepthInputSource} from './shipment-depth-input';
import './shipment-depth-input.css';
const label=path=>path.endsWith('parentReservation.id')?'父预约身份':path.endsWith('parentReservation.expectedVersion')?'父预约读取版本':path.endsWith('dimensionReservation.id')?'维度预约身份':path.endsWith('dimensionReservation.expectedVersion')?'维度预约读取版本':path.endsWith('.selectedNativeQuantity.value')?'本实际件所选原量':path.endsWith('.selectedNativeQuantity.uomId')?'本实际件原单位':path.endsWith('.kind')?'完整件或真实区段类型':path.endsWith('.coordinateUomId')?'真实区段坐标单位':path.endsWith('.from')?'真实区段起点':path.endsWith('.before')?'真实区段终点（不含）':path.endsWith('.measurementDocumentRevisionId')?'区段测量原件修订':'实际件的原物理选择';
const raw=v=>v===undefined?'保留未定义值':v===null?'明确空值（NULL）':v===''?'空文本（不是NULL）':typeof v==='object'?JSON.stringify(v):String(v);
export function ShipmentDepthInputReview(props){
 const plan=shipmentDepthInputPlan(props);if(!plan)return null;
 const {definition:e,binding}=plan,{FieldTreeComponent,BranchesComponent,values,source,onChange}=props;
 const update=(key,value)=>shipmentDepthInputChange(plan,key,value,onChange);
 return <section className={'shipment-depth-input'+(e.leafPaths.length===1?' shipment-depth-single':'')} data-shipment-depth-input={e.marker.source.pointer} data-shipment-depth-editable={plan.editable?'true':'false'}>
  <h5>{label(e.marker.at)}</h5>
  {plan.editable?<><FieldTreeComponent rows={e.fields} parent={e.parent} prefix={props.prefix} values={values} onChange={update} branchCatalog={e.branches}/>{e.branches.length>0&&<BranchesComponent branches={e.branches} values={values} onChange={update} prefix={props.prefix} boundRow={binding.rows[binding.rows.length-1]} canonicalFields={e.fields}/>}</>:<p className="notice" role="status">{plan.reason}；未开放不明确位置的输入。</p>}
  {binding&&<small className="shipment-depth-status">第 {binding.rows[0]} 行 / 子行 {binding.rows[1]} · 来源与业务资格待核</small>}
  <details className="shipment-depth-notes"><summary>本节点原值和逐字段来源</summary>
   <p>仅补当前准确原节点的控件，不补默认值或证明业务有效。只在具体父行／子行显式编辑原字段；原父选择、NULL和其它旧值均保留。</p>
   <p>两个原数组各自上限：{e.rowBounds.map(x=>x.maxItems).join(' / ')}；另核实际发运行预算。</p>
   {Object.keys(plan.recorded).length?<dl>{Object.entries(plan.recorded).map(([key,value])=><div key={key}><dt>{label(key.slice(key.lastIndexOf(':')+1))}</dt><dd><pre>{raw(value)}</pre><small>{key}</small></dd></div>)}</dl>:<p>没有在此具体位置记录的叶值；不填常量、版本、身份或测量值。</p>}
   <div className="shipment-depth-sources">{e.fields.map(f=><button type="button" key={f.source.pointer} data-shipment-depth-field={f.source.pointer} onClick={()=>shipmentDepthInputSource(e,source,f)}>查看{label(f.path)}原定义</button>)}<button type="button" onClick={()=>shipmentDepthInputSource(e,source)}>查看原深层节点及条件</button></div>
   <p>预约、实际物理范围、测量原件、区段不重叠及当前许可仍须真实来源核验；本控件不产生批准、出库、客户接收或新请求。</p>
  </details>
 </section>;
}

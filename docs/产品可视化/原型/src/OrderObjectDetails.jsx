import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
const valueLabels={active:'活动批次（未退役）',shipment:'原正发货',reverse_shipment:'原发货反向',return_reopen:'获准退货重开',close:'关闭原未发生范围',reopen:'针对原关闭恢复'};
export function OrderObjectDetails({detail,page,model,product,source,initialSection='document'}){
 const [section,setSection]=useState(initialSection);
 const current=detail.sections.find(s=>s.id===section)||detail.sections[0];
 return <section className="card order-object-details"><div className="section-head"><div><p className="eyebrow">订单 → 原行 → 独立承诺 → 原分量</p><h2>订单对象与履约明细</h2></div><span className="pill">{detail.objectKey} / 批次{detail.series}</span></div>
  <p>两批同日交付仍各有身份。下列为同一合成案例的部分读取；未读取的版本、商业条款、件数和单位身份保持待核。</p>
  <div className="stat-grid">{[['批准Q',detail.totals.q],['净履约F',detail.totals.f],['净关闭C',detail.totals.c],['待交R',detail.totals.r]].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value} {detail.unitSymbol}</strong><small>仅当前批次，Q−F−C</small></div>)}</div>
  <div className="tabs" aria-label="订单对象粒度">{detail.sections.map(s=><button key={s.id} className={s.id===current.id?'active':''} onClick={()=>setSection(s.id)}>{s.title}<small> · {s.records.length}个合成记录</small></button>)}</div>
  {current.records.length?current.records.map(record=><NativeRecordCard key={record.key} record={record.table==='order_commitment'?{...record,displayOnly:{uom_id:detail.unitSymbol+' · 单位身份待核'}}:record} page={page} model={model} product={product} source={source} valueLabels={valueLabels}/>):<div className="empty-state">本例批次{detail.series}没有此类原分量，净额为0；不建立零数量占位事实。</div>}
  <div className="notice">本例A以一条正发货60及一条关闭10解释净额，B无这两类原分量。实际多腿、反向和重开须逐原腿有界归并；订单行约定量尚未读取，不能把两批Q相加冒该字段，也不能将净履约量直接填每条分配。</div>
 </section>;
}

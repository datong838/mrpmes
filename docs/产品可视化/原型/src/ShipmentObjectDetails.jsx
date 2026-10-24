import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
export function ShipmentObjectDetails({detail,page,model,product,source,initialSection='headers'}){
 const [section,setSection]=useState(initialSection),current=detail.sections.find(s=>s.id===section)||detail.sections[0];
 return <section className="card order-object-details"><div className="section-head"><div><p className="eyebrow">批准通知 → 真实出库 → 拣配待办</p><h2>发运对象与实际原行</h2></div><span className="pill">{detail.objectKey} · 仓储独立案例</span></div>
  <div className="stat-grid">{[['通知批准',detail.approved],['已发生出库',detail.posted],['未发生余量',detail.remaining]].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value} kg</strong><small>通知范围、实际事实和未交分别核对</small></div>)}</div>
  <div className="notice"><strong>本次待拣：{detail.prepared.quantity} kg / {detail.prepared.pieces}件</strong><p>这两项属于下一次准备，不填回旧发货原行；件、kg和主单位各保测量/换算依据。</p></div>
  <div className="tabs" aria-label="发运对象粒度">{detail.sections.map(s=><button key={s.id} className={s.id===current.id?'active':''} onClick={()=>setSection(s.id)}>{s.title}</button>)}</div>
  {current.id==='prepare'?<div className="two-column"><div className="order-grain-card"><h3>尚未形成下一笔出库</h3><dl className="preview-values"><dt>拟本次重量</dt><dd>{detail.prepared.quantity} kg</dd><dt>独立拟件数</dt><dd>{detail.prepared.pieces} 件</dd><dt>正式出库回执</dt><dd>尚未发生</dd></dl></div><div className="order-grain-card"><h3>办理前分别核对</h3><ul><li>原通知与准确承诺范围</li><li>实物批次、位置与当前质量用途</li><li>全部预约和未用剩余</li><li>计量、包装、来源与本次批准</li></ul><p>准备页不代本页准确出库动作或库存事务。</p></div></div>:current.records.map(record=><NativeRecordCard key={record.key} record={record} page={page} model={model} product={product} source={source} valueLabels={{notice:'依据批准通知发出',direct:'受准真实直发'}}/>)}
  <details className="notice"><summary>通知状态设计差异仍待评审 · VIS-DB-0001</summary><p>本例通知当前数据库状态未读取，部分交付是业务观察；161列宽与允许字面值冲突尚未采纳修正。</p><a href="/产品可视化/方案差异/通知状态列宽差异提案.html" target="_blank" rel="noreferrer">查看独立差异图解</a></details>
  <p className="muted">本例用一条既有原行60解释已发量；旧原行件数/重量、实际时刻、通知版本和客户身份未读取。装车或签收不再次出库；此为部分合成投影。</p>
 </section>;
}

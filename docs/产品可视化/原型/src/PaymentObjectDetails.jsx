import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
export function PaymentObjectDetails({detail,page,model,product,source,initialSection='payment'}){
 const [section,setSection]=useState(initialSection);
 return <section className="card payment-object-details"><div className="section-head"><div><p className="eyebrow">实际原款 → 既有用途 → 有界核销</p><h2>原款、用途与核销分量</h2></div><span className="pill">{detail.objectKey} · 财务独立案例</span></div>
  <div className="stat-grid">{[['原实际款',detail.original],['既有用途',detail.direct+detail.payroll],['当前可新增',detail.available]].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value} CNY</strong><small>原币预算，未随拟核销量扣减</small></div>)}</div>
  <div className="quantity-track" aria-label="原款100，直接用途60，工资用途20，可新增20"><span style={{width:'60%'}}>直接用途60</span><span style={{width:'20%'}}>工资20</span><span style={{width:'20%'}}>余20</span></div><p className="muted">同一份原用途转为核销映射时只计一次。本图是合成预算读取，不代表银行批次或本次所选成功行已证实。</p>
  <div className="tabs" aria-label="原款对象粒度">{[['payment','实际原款'],['allocations','既有核销原行'],['prepare','本次核销准备']].map(([id,label])=><button key={id} className={id===section?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
  {section==='payment'&&<NativeRecordCard record={detail.payment} page={page} model={model} product={product} source={source}/>}
  {section==='allocations'&&<><div className="empty-state">本例尚无已登记核销分量。直接用途60与工资用途20另保，不造零金额核销占位。</div><details><summary>本页核销字段的准确读取位置</summary>{page.fields.filter(f=>f.table==='settlement_allocation').map(f=><p key={f.fieldId}><code>{f.table}.{f.column}</code> · {f.type}；本例无原行，不能补成0。</p>)}</details></>}
  {section==='prepare'&&<><div className="two-column"><div className="order-grain-card"><h3>拟新增，尚未形成核销</h3><dl className="preview-values"><dt>拟原币额</dt><dd>{detail.proposed===null?'未填写 / 待核':detail.proposed+' CNY'}</dd><dt>当前原债余量</dt><dd>{detail.debtRemaining} CNY（独立算例）</dd><dt>候选后款余量</dt><dd>{detail.trialRemaining===null?'未知':detail.trialRemaining+' CNY（仅试算）'}</dd></dl><p>实际原款仍100、当前可新增仍20；拟量不变成已登记核销金额。</p></div><div className="order-grain-card"><h3>本次成功行与双预算</h3><p>成功行：{({unknown:'待证实，批次总额不代本行成功',confirmed:'本例所选稳定行已证实',failed:'本例所选行确定失败'})[detail.recipient]||'待核'}</p><p className={detail.canAllocate?'notice':'notice error'}>{detail.canAllocate?'本例金额及成功行情境齐，可回准确任务继续核来源/当前权/独立批准。':'当前受阻：拟量须正且在原款/原债余量内，所选稳定行成功证据必须齐。'}</p><p>负候选余量保留用于识别超额；缺项不补0。正式原币/本位币分量及估值按准确来源另核。</p></div></div></>}
  <p className="muted">真实支付日、本位币核销与实际估值未读取；此为部分合成投影。反核销、退款与银行撤销各有准确职责，本页不发送付款或记账。</p>
 </section>;
}

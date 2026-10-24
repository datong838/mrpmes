import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
export function StockCountBasisView({trial}){
 const qty=value=>value===null?'待核':value+' kg';
 return <><div className="count-basis-flow" aria-label="盘点三基准及差额公式">{[['截点账量 B0',trial.book,'固定账面'],['实际测量 Cm',trial.count,'本次试填，未记录'],['测量前净移动 M0m',trial.movement,'截点到测量'],['折回截点 C0',trial.atCutoff,'Cm − M0m'],['固定差额 D',trial.delta,'C0 − B0']].map(([label,value,note])=><div key={label}><span>{label}</span><strong>{qty(value)}</strong><small>{note}</small></div>)}</div><div className="two-column"><div className="order-grain-card"><h3>今天余额另列</h3><p>当前过账前：{trial.currentBefore} kg（独立合成读取）</p><p>候选过账后：<strong>{qty(trial.after)}</strong></p><p>公式：当前余额 ＋ 固定差额；不是用实盘值直接覆盖今天余额。</p></div><div className="order-grain-card"><h3>本例可比较性</h3><p className={trial.comparable&&trial.after>=0?'notice':'notice error'}>{trial.mode!=='physical'?'当前是投影核对情境，不产生实物盘差。':trial.count===null?'尚无有效非负测量试填；空白不补0。':trial.movement===null?'逐行测量依据或实际净移动未知，差额待核。':trial.after<0?'候选余额为负，保留异常数值；不得裁零或据此过账，须核测量/移动和当前库存约束。':trial.noChange?'本例两基准差额0；零差不造实际库存调整。':'可阅读本例差额试算；真实测量记录、完整复盘、独立批准及过账仍待核。'}</p><p>本地选择依据不签发measurement proof；件数、重量、母量各自核，不用本例kg反推件数。</p></div></div></>;
}
export function StockCountObjectDetails({detail,page,model,product,source,initialSection='basis'}){
 const [section,setSection]=useState(initialSection);
 return <section className="card stock-count-details"><div className="section-head"><div><p className="eyebrow">截点账面 → 逐行测量 → 独立批准 → 实际调整</p><h2>盘点三基准与真实差额</h2></div><span className="pill">{detail.objectKey} · 合成部分读取</span></div><div className="tabs">{[['basis','三基准试算'],['book','截点与账面原行'],['observations','测量与复盘记录'],['post','批准与实际调整']].map(([id,label])=><button key={id} className={id===section?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
  {section==='basis'&&<StockCountBasisView trial={detail.trial}/>}
  {section==='book'&&<><NativeRecordCard record={detail.header} page={page} model={model} product={product} source={source}/><NativeRecordCard record={detail.bookLine} page={page} model={model} product={product} source={source} valueLabels={{booked:'既有账面维度（booked）'}}/><p className="notice">09:30只是在专业区显示的演示时间线索，未读取完整日期/时区，不冒snapshot_at。流水位置120与投影118不相同；缺行不是账面0。新发现行与既有账面行另有完整范围和永久防重要求。</p></>}
  {section==='observations'&&<><div className="empty-state">本地案例尚未追加实盘或复盘观察。任务区输入属于试填，不能充作已保存的原实盘。</div><p>实际观察按员工、真实测量时点、单位和逐行measurementContext保不可变记录；代录人不冒实际计量者。复盘引用原观察并追加，原初盘不覆盖。measurementContext不可证明时可留unresolved，批准/过账仍受阻。</p></>}
  {section==='post'&&<><div className="empty-state">本例没有已登记review或实际库存调整分量。</div><p>批准选择完整观察及同母明细，不等入账或质量放行。实际过账沿原批准差额和有据移动，在当前库存/质量/期间/hold重核后另执行；本页未做该操作。</p><p className="notice">盘亏后hold可能超过实物时，先沿独立受准职责处理或拒绝整次；不能暗释放预约、把负可用量裁成0。真实零差可留审查记录，两个轴均零不造physical allocation。</p></>}
 </section>;
}

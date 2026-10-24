import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function ScheduleRemainingObjectDetails({detail,page,model,product,source,initialSection='balance'}){
 const [section,setSection]=useState(initialSection),t=detail.trial;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} nullLabels={{fulfilled_qty:'完成归属未齐（NULL）',closed_qty:'关闭归属未齐（NULL）',transferred_qty:'移出归属未齐（NULL）',remaining_qty:'真实余量未知（NULL），不补0'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">原任务余量 / 本次范围 / 关闭额度 / 新意图消费</p><h2>余量处置与恢复额度</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['balance','原任务可处理余量'],['scope','本次影响与变更'],['closure','原关闭与拟恢复'],['intent','新意图与再次采纳']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='balance'&&<><div className="stat-grid">{[['原计划','100 kg'],['已归属完成',t.complete?'40 kg':'未知'],['原关闭',t.complete?'20 kg':'未知'],['已移出',t.complete?'10 kg':'未知']].map(([label,value])=><div key={label} className="stat"><span>{label}</span><strong>{value}</strong></div>)}</div>
 <div className="notice"><strong>{t.complete?'同主量纲余量：max(100−40−20−10,0)=30 kg':'来源不完整：余量保持未知'}</strong><p>{t.complete?'独立来源齐全算例，拟关35超30；拟关10后原余20，不计生产完成。':'没有报告不代表完成0。原实际完成、关闭、移出及余量均保NULL，不用未知参与算术。'}</p></div>
 {card(detail.balance)}<p>真实超产可超过原计划，remaining按原生max公式为0；超额另按分配政策处理，不能硬改完成量回100。支数、重量、金额和主量纲各守原粒度。</p></>}
 {section==='scope'&&<>{card(detail.snapshot)}<div className="compare-grid"><article className="order-grain-card"><h3>本次完整范围</h3><p>原release与assignment、已完成及反向归属、已耗/在外、预留、预约、实际hold、权限与期间。真实用途、摘要、有效期和当前版本另核。</p></article><article className="order-grain-card"><h3>可分离的未发生余量</h3><p>可多对多拆合到真实新候选，同工序及主单位守恒。已经开工不一概禁余量调整；已发生工序、产量、工资、领用和现场占用保留。</p></article></div>
 <p className="notice">专业区“来源完整”仅本地算例，不是实际ready报告。实际snapshot/当前源/新行/批准未读，旧ready不永久授权。未来预约可归属地终结/新建；实际清空和退料各需独立事实。</p>
 <button onClick={()=>navigate('workspace','PLN-03')} data-drilldown-kind="navigation">查看预约与现场事实</button></>}
 {section==='closure'&&<>{card(detail.closure)}<div className="qualification-preview"><div><b>原关闭事实</b><strong>20 kg保留</strong></div><div><b>本次拟恢复</b><strong>{t.reopenValid?t.proposedReopen+' kg（仅拟量）':'无效或来源不完整'}</strong></div><div><b>拟有效取消</b><strong>{t.effectiveCancellation===null?'尚不能计算':t.effectiveCancellation+' kg'}</strong></div></div>
 <p>这是从原未恢复20额度拟新意图的独立例。拟恢复不造正式reopen或回写原closed；实际原关闭已恢复累计/版本未读，不能把20当当前可消费余额。</p>
 <p className="notice">两个请求各恢复12，累计不能超过原20；换键也守恒。close不结束execution、清机、退料或撤工资。材料只处理可归属未履行reservation，不从主量20推退材料20。</p></>}
 {section==='intent'&&<>{card(detail.intent)}<div className="handoff-steps"><span>独立恢复意图5</span><b>→</b><span>新候选采纳3+2</span><b>→</b><span>额度余0，再派1拒绝</span></div>
 <p>上方是与本次拟恢复数量独立的耗尽算例。没有实际line、consumption或release_item全集，不造3/2消费事实或正式ID。实际可派额度仍未知，不因一张卡判断已完整消费。</p>
 <p className="notice">新意图需重新冻结、仿真、批准并采纳；不复活旧assignment/booking/hold，不把恢复5同时加回旧任务再新增5。后续报工反向改变来源时走影响维护，保留已派事实。</p>
 <button onClick={()=>navigate('workspace','PLN-02')} data-drilldown-kind="navigation">新意图重新冻结与仿真</button><button onClick={()=>navigate('database','schedule_reopen_consumption')} data-drilldown-kind="navigation">真实新派工与原意图消费关系</button></>}
 </section>;
}

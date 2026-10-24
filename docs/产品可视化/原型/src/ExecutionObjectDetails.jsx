import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function ExecutionObjectDetails({detail,page,model,product,source,initialSection='execution'}){
 const [section,setSection]=useState(initialSection),s=detail.shared;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} valueLabels={{production:'生产占用语义（production），企业标签另定'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">真实执行 / 阶段事实 / 完整占用 / 独立终结</p><h2>实际执行与跨阶段占用</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['execution','执行与实际员工'],['phase','阶段与不可变历史'],['holds','全占用与共享容量'],['finish','结束与未清占用']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='execution'&&<>{card(detail.execution)}<div className="qualification-preview"><div><b>扫码</b><strong>定位原任务</strong></div><div><b>开工登记</b><strong>真实发生与当前准入</strong></div><div><b>执行归属</b><strong>本人及全资源核验</strong></div></div>
 <p>登录代录者不等实际员工；真实任职/资格、工厂、工程/材料/前序与原派工完整核。没有实际started_at、员工与current_phase_id，不补扫描时刻、登录人或版本1。</p>
 <p className="notice">这里只解析已登记的合成任务码DEMO-TASK-001，其它输入不宣称已定位。扫描不自动开工，也不建立临时工序。实际已发生但准入不明，走受控发生报告与核实，不能在普通页面补造时间。</p>
 <button onClick={()=>navigate('workspace','PLN-03')} data-drilldown-kind="navigation">核原派工与全资源材料承诺</button></>}
 {section==='phase'&&<>{card(detail.phase)}{card(detail.phaseFact)}
 <div className="compare-grid"><article className="order-grain-card"><h3>实际阶段语义</h3><p>setup / production / hold是受控占用分类。企业阶段名称、次序及进入条件按已准工艺/规则定义；不是固定三步模板、BOM工序或报工批次。</p></article><article className="order-grain-card"><h3>历史与当前分别读取</h3><p>当前phase与hold投影指向真实不可变事实；resize保旧量。较早观察不能覆盖更新当前，不按今天指针重建当年用量。</p></article></div>
 <p className="notice">未读真实phase_no、完整时刻、previous/next及phase_end，不造顺序1/2或假时间线。计划时钟到点不会自动转换阶段；保留的hold可连续跨阶段，不先清再占制造空闲。</p></>}
 {section==='holds'&&<><div className="stat-grid">{[['容量',s.capacity],['其它占用',s.other],['本次旧量',s.old],['本次拟新量',s.proposed===null?'未知':s.proposed]].map(([label,value])=><div className="stat" key={label}><span>独立例{label}</span><strong>{value}</strong></div>)}</div>
 <div className={s.exampleFits===true?'notice':'notice error'}><strong>{s.total===null?'未知不当0':`剔旧后加新：4 + ${s.proposed} = ${s.total}，${s.exampleFits?'未超容量10':'超过容量10'}`}</strong><p>本任务旧2已经被替换，不再加一次；尚需真实量纲、其它占用全集、当前容量与并发锁，算例通过不证明实际阶段可变更。</p></div>
 <div className="qualification-preview"><div><b>保留 / 改量</b><strong>逐项保留或调整原占用</strong></div><div><b>新增占用</b><strong>按本阶段真实资源登记</strong></div><div><b>实际清空</b><strong>凭真实清空证据解除</strong></div></div>
 <p className="notice">{detail.exampleCovered?'本地已选择完整处置例；实际活跃hold全集未读。':'本地遗漏一条活跃hold，不能变更阶段。实际全集仍未读。'}每个当前本execution hold在continue或clear恰一，遗漏不自动消失；别任务/未归属占用不能挪成当前execution。</p>
 <p>独占不填假数量1，共享严格正量，不用0表达释放。同物理资源当前仅一个hold，多个预约片归并并保全来源；不能一台主设备代表全部。</p></>}
 {section==='finish'&&<>{card(detail.hold)}<div className="compare-grid"><article className="order-grain-card"><h3>{detail.exampleEnded?'本地选择执行已结束例':'本地选择执行未结束例'}</h3><p>真实执行终结和阶段终结各保原时刻/来源；当前未读取execution_end。合成复选框不生成finished或写真实ended_at。</p></article><article className="order-grain-card"><h3>未证清空仍active</h3><p>独立占用例is_active=true保留。即便执行结束，hold仍需真实清空证据及独立resolution；结束时刻不能补作cleared_at。</p></article></div>
 <p className="notice">执行或阶段结束不产生报工、产量、工资、领料/退料或库存。后续实际clear可关联末阶段作上下文，但不伪该阶段仍在生产。无真实设备启停指令。</p>
 <button onClick={()=>navigate('workspace','SHOP-02')} data-drilldown-kind="navigation">独立报工与原物量</button><button onClick={()=>navigate('workspace','SHOP-03')} data-drilldown-kind="navigation">核当前认知与清空证据</button></>}
 </section>;
}

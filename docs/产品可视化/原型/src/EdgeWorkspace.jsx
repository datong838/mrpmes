import {SourceCaptureJourneyHost} from './SourceCaptureJourneyHost';
import React,{useState} from 'react';
import {initialEdgeMaterials,edgeMaterialCounts,receiveEdgeMaterials} from './edge-queue-review';
import {navigate} from './router';
export function EdgeWorkspace({source}){
 const [online,setOnline]=useState(true),[materials,setMaterials]=useState(initialEdgeMaterials),[lookupCount,setLookupCount]=useState(0);
 const counts=edgeMaterialCounts(materials);
 return <><div className="page-title"><div><p className="eyebrow">DEVICE & SYNC</p><h1>设备采集与同步中心</h1><p>来源材料、传输收件、领域处理和外部设备结果分别查看。</p></div><button onClick={()=>setOnline(!online)}>{online?'模拟断网':'模拟恢复连接'}</button></div>
 <div className="stat-grid">{[['连接情境',online?'在线（演示）':'离线（演示）'],['本地待同步材料',counts.pending],['云端已收材料',counts.received],['外部结果待对账','1 · 原打印尝试']].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 <section className="card"><div className="section-head"><h2>同一批原材料的分阶段状态</h2><span className="pill">{counts.total}条合成材料 · 未执行MES业务</span></div>
 <div className="handoff-steps"><span>本地原材料保存</span><b>→</b><span>云端材料收件</span><b>→</b><span>独立领域核验</span><b>→</b><span>正式事实与原回执</span></div>
 <div className="table-wrap"><table><thead><tr><th>稳定原事件键</th><th>来源设备</th><th>材料传输状态</th><th>领域效力</th></tr></thead><tbody>{materials.map(row=><tr key={row.key}><td><strong>{row.key}</strong><small className="block-code">{row.originSystem}</small></td><td>{row.device}</td><td>{row.materialState==='local_saved'?'本地已保存 · 待同步':'云端已收材料（仅演示）'}</td><td>尚未领域核验，不是正式过账</td></tr>)}</tbody></table></div>
 <div className="chips"><button disabled={!online||counts.pending===0} onClick={()=>setMaterials(rows=>receiveEdgeMaterials(rows,{online,partial:true}))}>模拟只收下一条材料</button><button className="primary" disabled={!online||counts.pending===0} onClick={()=>setMaterials(rows=>receiveEdgeMaterials(rows,{online}))}>模拟收取全部待同步材料</button></div>
 <p className="notice">连接断开或恢复不会把已收材料退回待同步，也不自动重发；两项数量按上方同一份材料行计算。收件不生成报工、库存、放行、工资或资金效力。</p>
 <details><summary>原事件身份、载荷与收件依据</summary><p>真实唯一身份沿tenant/device/originSystem/originEventKey及固定原载荷；同身份同原值重放原capture，异原值冲突不覆盖或换key。原device/binding/scope、固定Schema/codec和可信verificationReceipt仍要核，本页没生成这些真实证据。</p><p>现场发生时点未知不拿云收件时点补。received/needs_review/admitted只是来源资料各自阶段，不能当正式业务接受；后台捕获不变成人工任意写表或仪器指令。</p><button onClick={()=>source?.({title:'来源捕获和正式业务效力分开',reference:{path:'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md'},content:{实际阅读:'第9节；76离线逐条收件与unknown原键核对段',本页边界:'纯内存合成队列，不连接采集服务/仪器/业务writer，不产生真实verificationReceipt或正式回执'}})} data-drilldown-kind="source">当前详细依据</button></details>
 </section>
 <SourceCaptureJourneyHost source={source}/>
 <section className="card"><div className="section-head"><h2>外部设备结果未知，独立对账</h2><span className="pill">DEMO-PRINT-002</span></div><p><strong>演示标签打印机：已发送，原执行结果未知。</strong></p><p>不将它算入上面两条待同步采集材料；材料收完也不能宣布打印成功或自动再印。保持原attempt和原键取证。</p><button onClick={()=>setLookupCount(n=>n+1)}>模拟按原打印键查询</button><p role="status">本页查询{lookupCount}次；没有真实设备结果证据，仍为unknown。</p><button onClick={()=>navigate('workspace','DOC-03',{client:'desktop',panel:'tasks'})} data-drilldown-kind="navigation">进入受控输出与原执行记录</button></section>
 <p className="footnote">本页队列只在当前内存演示中保留；刷新或重新进入会重置合成材料，不能据此推断真实队列丢失或允许重发。正式离线动作名单仍未开放，本页不签发采集或设备权限。</p>
 </>;
}

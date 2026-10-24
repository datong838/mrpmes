import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function DispatchObjectDetails({detail,page,model,product,source,initialSection='assignment'}){
 const [section,setSection]=useState(initialSection),m=detail.materialExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card">
 <div className="section-head"><div><p className="eyebrow">派工结果 / 全资源 / 材料 / 现场交接</p><h2>派工承诺与现场事实</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['assignment','固定派工与任务'],['resources','预约与实际占用'],['material','库存与材料预留'],['handoff','现场接收与作业令']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='assignment'&&<>{card(detail.assignment)}
 <div className="qualification-preview"><div><b>发布来源</b><strong>真实候选与发布版</strong></div><div><b>承诺结果</b><strong>派工 / 预约 / 预留</strong></div><div><b>现场事实</b><strong>另核接收与实际开工</strong></div></div>
 <p>正式结果按原发布版、工序、计划主量及真实单位读取。计划开始/结束保完整时刻，不拿时间轴上的钟点补日期；当前未读，不补固定派工号、版本1或默认dispatched。</p>
 <p className="notice">这是已发布结果的只读交接页。更改走限定变更；此处不生成第二派工或直接开工。真实任务、完整预约/材料/条件集尚未齐。</p>
 <button onClick={()=>navigate('workspace','PLN-02')} data-drilldown-kind="navigation">查看冻结仿真与发布来源</button>
 <button onClick={()=>navigate('workspace','PLN-04')} data-drilldown-kind="navigation">查看余量变更与关闭重开</button></>}
 {section==='resources'&&<>{card(detail.booking)}
 <div className="compare-grid"><article className="order-grain-card"><h3>{detail.manual?'纯人工任务':'多资源工序'}</h3><p>{detail.manual?'按真实人员、班组或共享池及受准容量安排；无需设备的工序不造设备记录。人员资格和全资源范围仍需核。':'设备、模具、人员、班组及共享池各有真实资源身份。一个主设备入口不代表已读取全部应占资源。'}</p></article>
 <article className="order-grain-card"><h3>预约片的需求与量纲</h3><p>独占预约的需求量/单位为NULL；共享定量预约必须有真实正需求和单位。这里没有原预约行，不用0或假容量补齐。</p></article></div>
 <div className="handoff-steps"><span>计划预约时间窗</span><b>→</b><span>真实占用与清空事实</span><b>→</b><span>当前开工条件重核</span></div>
 <p className="notice">取消预约不清实际占用，预计结束不等实际释放。受准政策与可证清空范围可支持未来条件承诺；现场开工仍要真实兑现，未知/未归属/超时占用不能当空闲。</p>
 <button onClick={()=>navigate('database','resource_booking')} data-drilldown-kind="navigation">逐资源预约片与约束</button>
 <button onClick={()=>navigate('database','production_resource')} data-drilldown-kind="navigation">五类资源身份与容量日历</button></>}
 {section==='material'&&<><div className="stat-grid"><div className="stat"><span>独立例实物现存</span><strong>{m.stock} kg</strong></div><div className="stat"><span>预留承诺</span><strong>{m.reserved} kg</strong></div><div className="stat"><span>仅数量差额</span><strong>{m.balance} kg</strong></div><div className="stat"><span>实际用途可用量</span><strong>尚未读取</strong></div></div>
 <div className="quantity-track"><span style={{width:'37.5%'}}>预留30</span><span style={{width:'62.5%'}}>数量差额50</span></div>
 {card(detail.material)}<p>80−30=50仅是同一量纲的独立算例。预留后实物仍80；真正可用须核货权、批次、维度、质量、其它承诺与完整余额集合，不把50直接授作可领或可开工量。</p>
 <p className="notice">reservation_id、balance_id与真实单位身份未读，30不是实际领料腿。当前不造预留ID，不扣库存，不用当前余额重建原发布响应。</p>
 <button onClick={()=>navigate('workspace','WH-02')} data-drilldown-kind="navigation">查看仓储分桶与领料用途</button></>}
 {section==='handoff'&&<><div className="qualification-preview"><div><b>班组接收</b><strong>确认收到任务</strong></div><div><b>作业令</b><strong>固定来源与输出截至</strong></div><div><b>现场执行</b><strong>本人及全条件另核</strong></div></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>带到现场的内容</h3><p>原发布版、工序、适用工程/图纸/方法及条件来源完整对应。当前版有变化，按本域规则重新评估，不默默替换任务原依据。</p></article><article className="order-grain-card"><h3>打印与未知结果</h3><p>模板、数据集、asOf及源版固定；重印有独立作业身份。打印结果未知先查原作业，不因没有看到纸就再发一次。</p></article></div>
 <p className="notice">接收不等开工。首屏可见不等完整条件集合；当前实际占用、资格、材料与开工资格未读，本页没有授予开工。</p>
 <button onClick={()=>navigate('workspace','SHOP-01')} data-drilldown-kind="navigation">进入现场任务接收与开工核验</button>
 <button onClick={()=>navigate('reports','RPT-005')} data-drilldown-kind="navigation">查看任务负荷与受控输出</button></>}
 </section>;
}

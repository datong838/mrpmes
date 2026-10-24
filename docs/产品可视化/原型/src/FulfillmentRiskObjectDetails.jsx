import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function FulfillmentRiskObjectDetails({detail,page,model,product,source,initialSection='risks'}){
 const [section,setSection]=useState(initialSection),c=detail.commitmentExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 const lanes=[['material','材料齐套','完整现存 / 预留 / 在途与需求','PLN-01'],['quality','质量用途','真实物理份额 / 当前许可及限制','QLT-03'],['shipment','实际发运','原发货 / 物理待核 / 客户分类','WH-04'],['handoff','责任交接','发出 / 接受 / 实际解决','WH-05']];
 return <section className="card"><div className="section-head"><div><p className="eyebrow">有权摘要 / 原领域责任 / 物理核实 / 接受交接</p><h2>履约风险与跨岗责任</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['risks','四类风险与原责任'],['order','承诺余量与订单处置'],['physical','已发生核实与真实效果'],['handoff','交接接受与后续闭环']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='risks'&&<><div className="two-column">{lanes.map(([key,title,note,target])=><article className="order-grain-card" key={key}><p className="eyebrow">{detail.selectedRisk===key?'本例当前关注':'独立责任域'}</p><h3>{title}</h3><p>{note}</p><p>真实当前来源尚未读取</p><button onClick={()=>navigate('workspace',target)} data-drilldown-kind="navigation">到{title}责任页核对</button></article>)}</div>
 <p className="notice">风险页只读有权摘要，没有独立写命令。专业区10kg/各分钟截点为合成情境，不代完整时区asOf或现场可用量；各域截点不同不拼成同一实时结论。未查到材料不填0缺口。</p></>}
 {section==='order'&&<>{card(detail.action)}<div className="stat-grid">{[['独立承诺Q',c.quantity],['净履约F',c.fulfilled],['净关闭C',c.closed],['原余量R',c.remaining]].map(([label,value])=><div key={label} className="stat"><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <p>独立100−60−20=20按单一active series和同UOM归约；不是当前所选订单真实余额。暂停/关闭/重开有真实动作/影响/批准/原回执，当前action_kind与receipt_id未读，不按看板颜色猜已关闭。</p>
 <p className="notice">原关闭有界恢复不复活旧预留、预约、客户/信用/质量许可；普通退回不自动重开合同承诺。一次部分关闭不冒整单closed，申请变更不提前改当前承诺。</p>
 <button onClick={()=>navigate('workspace','SAL-03')} data-drilldown-kind="navigation">核真实承诺批次与净履约</button><button onClick={()=>navigate('workspace','SAL-04')} data-drilldown-kind="navigation">到有权变更与生命周期任务</button></>}
 {section==='physical'&&<><div className="two-column">{card(detail.occurrence)}{card(detail.application)}</div>
 <div className="handoff-steps"><span>原发生报告</span><b>→</b><span>发生 / 身份 / 对账核验</span><b>→</b><span>真实受控效果</span><b>→</b><span>各后续用途另核</span></div>
 <p>assurance_state与posting_state独立；已核发生不等已入账、客户认可或可结算。actual effect与delivery_inventory_effect尚未读，不造默认delivery、stock_debit或库存txn ID。</p>
 <p className="notice">原受控效果只落已发生事实，不再发一次货补系统。现行库存/纯在手/混合来源分别解释，custody_only不假造库存过账；真实typed目标及原回执防重复，纯在手与混合来源各核真实交接、原库存分量和完整权限，不重做物理发运。</p>
 <button onClick={()=>navigate('workspace','WH-04')} data-drilldown-kind="navigation">真实发运与原库存/在手来源</button><button onClick={()=>navigate('database','physical_application')} data-drilldown-kind="navigation">原受控效果和三来源约束</button></>}
 {section==='handoff'&&<><div className="qualification-preview"><div><b>发出交接</b><strong>提出范围及原证据</strong></div><div><b>对方接受</b><strong>真实责任人及受权</strong></div><div><b>实际完成</b><strong>原领域事实与回执</strong></div></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>消息已读不是已办</h3><p>原任务/对象/数量或限制范围、完整来源和原查询截点一并交接；不知道接受人/时刻保未知，不从通知已读或角色名称补签收。</p></article><article className="order-grain-card"><h3>物理、合同和商业分别闭环</h3><p>实际发出、客户接受、可结算/开票与真实回款不是同一完成状态。销售看板不能把发货或case入账当全部商业已完成。</p></article></div>
 <p className="notice">成本、底价、工资及原件按当前用途裁权，摘要不授跨域写权。AI先查有权事实及asOf，再用知识解释或准备原任务草稿，不用Wiki记忆推库存/付款。</p>
 <button onClick={()=>navigate('workspace','FIN-03')} data-drilldown-kind="navigation">原款核销与有权余额</button><button onClick={()=>navigate('workspace','WH-05')} data-drilldown-kind="navigation">运输交付与客户分类后续</button></>}
 </section>;
}

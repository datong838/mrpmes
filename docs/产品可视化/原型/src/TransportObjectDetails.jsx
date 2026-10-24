import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function TransportObjectDetails({detail,page,model,product,source,initialSection='trip'}){
 const [section,setSection]=useState(initialSection),q=detail.quantityExample,f=detail.freightExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">路线计划 / 原件采用 / 保管分类 / 费用金融</p><h2>运输责任与客户分类</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['trip','车次路线与原发货'],['event','原件登记与采用'],['quantity','实物保管与客户分类'],['freight','核费整组采用与付款']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='trip'&&<><div className="two-column">{card(detail.trip)}{card(detail.delivery)}</div>
 <div className="handoff-steps"><span>原有效发货</span><b>→</b><span>承运责任</span><b>→</b><span>多车多站计划</span><b>→</b><span>真实装卸与交付</span></div>
 <p>一个delivery的consignment保原总量，换路线/车辆不重生货量。路线仅计划，不等已经装卸；实际departed_at/arrived_at、状态和当前路线未读，不拿站点顺序补时间或planned。</p>
 <p className="notice">车辆、外部承运、司机资格/保险及承运权分别核；车牌与联系人不授签收权。司机私密联系方式按履约目的裁权，不进全部岗位Wiki或AI。</p>
 <button onClick={()=>navigate('workspace','WH-04')} data-drilldown-kind="navigation">原通知许可与真实发货</button></>}
 {section==='event'&&<><div className="qualification-preview"><div><b>原件登记</b><strong>保原记录，尚未采用</strong></div><div><b>受准核验</b><strong>身份 / 时间 / 量 / 因果</strong></div><div><b>正式采用</b><strong>一次真实解释效力</strong></div></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>缺签署也可保原资料</h3><p>缺签署的回单可登记pending，不能admit。caller声明customer、电话号码或会话角色不证明客户授权。实际时间unknown保NULL，不补云端收件时刻。</p></article><article className="order-grain-card"><h3>撤销采用保原历史</h3><p>完整后继、客户、费用/财务及期间先有真实处置。revoke不删签名/事件，也不自动回加可用实物；一个event只能一个当前有效采用。</p></article></div>
 <p className="notice">当前真实event/assessment/issuer/源与readView、全部下游未读。UI不自填verified或admissible。取消未启动须确未启动且无unknown，已出发不能拨回未发生；close不声称费用已付。</p></>}
 {section==='quantity'&&<>{q?<><div className="stat-grid">{[['独立原装载',q.loaded],['真实卸载例',q.unloaded],['客户接受例',q.accepted],['客户拒收例',q.refused]].map(([label,value])=><div className="stat" key={label}><span>{label} 件</span><strong>{value}</strong></div>)}</div>
 <div className="quantity-track"><span style={{width:'60%'}}>接受60</span><span style={{width:'30%',background:'#fff0dd',color:'#7b4c12'}}>拒收30</span><span style={{width:'10%',background:'#edf0f5',color:'#596679'}}>短少10</span></div>
 <p className="notice">卸载90=接受60+拒30，短少10仍未定位，不能虚构卸100。100件是独立原量例，不是100kg称重；未定位10不变可再次装载库存。实际DAG与客户签署未读。</p></>:<div className="notice"><strong>{detail.stop==='refused'?'本例选现场拒收，实际数量待核':'接货尚待核证'}</strong><p>当前未选择部分签收算例，不显示60/30/10为实际分类，也不把未知签收填0；拒收不证明已经实退仓库。</p></div>}
 <div className="compare-grid"><article className="order-grain-card"><h3>跨段保管与客户分类分账</h3><p>按当前有效admit/revoke与前序分量DAG归约，同货经多段不SUM成多次发货。accepted_damaged算实收再走质量，不重复记refused；以后退货保原实收历史。</p></article><article className="order-grain-card"><h3>整车载重仍未知</h3><p>任一在车分量实际kg未测，整车loaded/capacity判断未知。不能按100件的重量比例推卸90件实重，也不SUM忽略NULL宣布未超载。</p></article></div>
 <div className="handoff-steps"><span>真实退货许可</span><b>→</b><span>隔离实退及原分类</span><b>→</b><span>质量处置 / 商业后续</span></div>
 <p>批准不入库，隔离实收才记真实退回；质量pending不恢复旧scope，处置不再收第二次。原退回数量/质量来源未知保待核，不自动全额退款。</p>
 <button onClick={()=>navigate('workspace','QLT-03')} data-drilldown-kind="navigation">实际质量用途与退回处置</button></>}
 {section==='freight'&&<><div className="qualification-preview"><div><b>独立运费（charge）</b><strong>{f.charge} CNY</strong></div><div><b>独立折扣（credit）</b><strong>−{f.credit} CNY</strong></div><div><b>整组净额</b><strong>{f.net} CNY</strong></div></div>
 <p>150−50=100必须整组原子采用，不能先写150超额中间状态或只成功一半。真实allocation剩余、expense全预算、原法人/币/签名及尾差各核；核费是不可变revision，不补row_version。</p>
 <div className="compare-grid"><article className="order-grain-card"><h3>反向保原符号</h3><p>精确原apply及历史累计上界。反向credit恢复原负分量，不能把所有reverse都当减费用；跨币不只换币种硬套。</p></article><article className="order-grain-card"><h3>实际付款独立</h3><p>承运商、payee、员工费用与发票供方不是同角色。核费批准不造expense，费用采用不发款；已付/过账/关期须原财务受准处置。</p></article></div>
 <p className="notice">此CNY费用算例与实物件数独立，实际assessment/expense application/付款未读，不造150/50原腿、费用单或银行动作。unknown原键对账，不再次签收、核费、发货或付款。</p>
 <button onClick={()=>navigate('workspace','FIN-07')} data-drilldown-kind="navigation">真实费用与员工报销责任</button><button onClick={()=>navigate('workspace','FIN-04')} data-drilldown-kind="navigation">真实收付与票据</button></>}
 </section>;
}

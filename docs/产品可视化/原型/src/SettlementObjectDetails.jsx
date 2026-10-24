import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function SettlementObjectDetails({detail,page,model,product,source,initialSection='source'}){
 const [section,setSection]=useState(initialSection),p=detail.physicalExample,r=detail.releaseExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">真实履约 / 固定商业 / 接受分配 / 有界释放</p><h2>结算来源与接受两本容量</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['source','真实来源与计量'],['price','固定价税与原金融行'],['binding','接受分配与两侧容量'],['release','有界释放与后续反向']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='source'&&<>{card(detail.source)}<div className="qualification-preview"><div><b>独立实发</b><strong>{p.delivered} kg</strong></div><div><b>独立客户接受</b><strong>{p.accepted} kg</strong></div><div><b>当前真实可结</b><strong>尚未读取</strong></div></div>
 <p>实发100不自动100可结，客户接受60也不自动建立债务。原九类来源各保准确类型与目标，报价接受不是第十种直接造债来源；多来源分别归约后关联，不平铺重复SUM。</p>
 <p className="notice">物理计量和计价独立：固定总额交付仍保真实物理量，金额计价量/单位/单价为不适用NULL；服务范围不造件数。真实来源版本与不可变折让批准回执分别读取，不给折让补版本1。</p><button onClick={()=>navigate('workspace','WH-05')} data-drilldown-kind="navigation">核原物理交付与客户分类</button></>}
 {section==='price'&&<><div className="two-column">{card(detail.document)}{card(detail.line)}</div>{card(detail.snapshot)}
 <div className="compare-grid"><article className="order-grain-card"><h3>数量计价</h3><p>真计价量/单位、八位单价、固定换算与税口径。原始金额十位、正式金额四位，保原算法及尾差，不按今日价格重算。</p></article><article className="order-grain-card"><h3>固定金额计价独立例</h3><p>billing_mode=amount_only，quantity / uom_id / unit_price 均NULL。不是未知价默认0，也不把总额除件数假造单价。</p></article></div>
 <p className="notice">source_policy / order_terms / accepted_quote三种原依据各核真实出处；采购应付不套销售报价接受。当前价税{detail.pricingReadyExample?'本例准备条件齐全':'尚待核'}仍不补实际金额、税率、币种、批准或回执。</p></>}
 {section==='binding'&&<>{card(detail.allocation)}<div className="handoff-steps"><span>真实bill来源与冻结价税</span><b>↔</b><span>同原接受分配</span><b>↔</b><span>原接受净容量</span></div>
 <p>既有服务债只补同原金融行的来源桥，不再生一笔债。首次accepted_quote确认在同外层事务齐全绑定，不随后重复调用绑定。分批补源累计同时核bill侧与接受侧，不只锁新分配。</p>
 <p className="notice">原款已核销不等来源容量为0，付款不阻断合法补源；已贷减/作废的失效分量不能追加。零价正数量与无量零金额分开，零桥仍有唯一身份和状态，换key不再恢复0。</p><button onClick={()=>navigate('workspace','SAL-02')} data-drilldown-kind="navigation">查看报价接受与原容量</button><button onClick={()=>navigate('workspace','FIN-03')} data-drilldown-kind="navigation">核销预算另核</button></>}
 {section==='release'&&<>{card(detail.release)}<div className="stat-grid">{[['独立原分配',r.originalQuantity],['独立已释放',r.releasedQuantity],['原分配余量',r.remainingQuantity]].map(([label,value])=><div className="stat" key={label}><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <p>独立20−5=15不是上方100/60的同一来源，真实release仍未读取。专业选择“{detail.releaseObservedExample?'本例已释放':'尚未发生'}”只改变本地观察，不产生贷项/商业返还/释放证明或退款。</p>
 <div className="handoff-steps"><span>真实贷项 / 商业返还完成</span><b>→</b><span>结算来源有界释放</span><b>→</b><span>客户接受独立反向</span></div>
 <p className="notice">先核原allocation未释放量及贷项未用五维容量，金额贷项不独自证明实量返还；不以尚未发生的报价反向作前置形成循环。释放恢复原接受的未结算来源额度，不复活退役报价，也不等退款/实退。</p><button onClick={()=>navigate('database','billing_credit_release_capacity')} data-drilldown-kind="navigation">核原贷项释放容量</button></>}
 </section>;
}

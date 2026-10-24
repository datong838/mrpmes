import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function ReceiptObjectDetails({detail,page,model,product,source,initialSection='physical'}){
 const [section,setSection]=useState(initialSection),c=detail.confirmationExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} valueLabels={{planned:'计划来源模式（planned）',unplanned:'限定无计划模式（unplanned）',pending:'缺价待补（pending）',temporary:'暂收数量确认状态（temporary）'}} nullLabels={{received_weight_kg:'真实未称重的独立例（NULL），不填0'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">实物 / 来源绑定 / 确认量 / 价格覆盖 / 质量</p><h2>收货五轴与分量计价</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['physical','原实物与重量'],['binding','补来源与分批确认'],['pricing','计价范围与继承'],['handoff','防重身份与质量交接']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='physical'&&<><div className="two-column">{card(detail.receipt)}{card(detail.line)}</div>
 <p className="notice">暂收不是只有草稿，真实隔离实物可能已记录。模式planned/unplanned与行confirmation_state=temporary是不同轴，不新增receipt_mode=temporary。</p>
 <p>主量80是独立kg情境，真实主单位身份未读；重量{detail.weightCase==='unmeasured'?'未测NULL保原因及证据，不用0替缺测。':detail.weightCase==='measured'?'80是独立已测例，实际称重原件/方法/仪器证据仍未读。':'状态未识别，不补原重量。'}企业物料政策可要求测量，界面不能强迫未知填0。</p>
 <p>received_at是原真实发生，不补系统收件时间。{detail.receiptMode==='unplanned'?'无计划有真实限定许可和原发生责任，当前许可未读，不伪采购行。':'计划按真实采购行/当前数量版及用途规格核；当前原来源仍未读。'}原件按真实文档字节与生命周期，不将图片PDF冒结构化价格Schema。</p></>}
 {section==='binding'&&<><div className="qualification-preview"><div><b>原实物独立例</b><strong>{c.original} kg已记录</strong></div><div><b>本次确认</b><strong>{c.confirmed} kg采购责任</strong></div><div><b>新增库存</b><strong>{c.additionalInventory} kg</strong></div></div>
 <p>这里100/40与上一视图80是独立案例，不拼同一原行。补认先核真实采购承接量和原收货未绑定量，双方退回/关闭/更正及例外影响全集完整；只绑定不再入库。</p>
 <p className="notice">本次receipt_confirmation确认正量，quantityRevision/sourceBinding同真实采购行/原单位及当前有效版本。缺已退确认分类不FIFO倒推。补认不等数量确认，也不把待检物变可用。</p>
 <p>多来源以全部receipt_source_binding为准，line.purchase_order_line_id仅单来源导航，不能取第一条将整行量复制归给每个采购。真实binding/confirmation IDs和原回执未读，不补版本1或假空全集。</p>
 <button onClick={()=>navigate('database','receipt_source_binding')} data-drilldown-kind="navigation">多来源绑定与原责任</button><button onClick={()=>navigate('workspace','BUY-02')} data-drilldown-kind="navigation">原采购数量与承接</button></>}
 {section==='pricing'&&<><div className="stat-grid">{[['独立物理根',100],['父范围残量',60],['确认子范围',40],['当前总覆盖',100]].map(([label,value])=><div key={label} className="stat"><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <div className="quantity-track"><span style={{width:'60%'}}>父残量60</span><span style={{width:'40%'}}>确认子40</span></div>
 <p className="notice">父原100拆子40后残60，60+40=100，不能父100再加子40=140。实际scope树/覆盖/退回/唯一终端未读，一行current_commercial指针不冒所有范围价格。</p>
 <div className="compare-grid"><article className="order-grain-card"><h3>{detail.inheritance==='inherit'?'本例显式选择受准父价复制':'本例选择子范围待补价'}</h3><p>{detail.inheritance==='inherit'?'原父价、继承政策、真实impact与独立批准各核。子首价previous=NULL，inherited_from_revision_id指真实祖先父价，不跨scope串previous链。':'pending_price不偷偷复制父价；实物/数量确认可已有，价款任务继续待补，不用0凑应付完成。'}</p></article><article className="order-grain-card"><h3>逐范围商业结果</h3><p>每clientLineKey/原行/scope返回真实commercialRevisions数组，不取第一项当整单价格确认头。价税、币、价单位/税基及舍入沿原固定版。</p></article></div>
 <p>补价只改变指定当前范围的商业解释，不重收、追写旧库存/结算或已发布成本。scope分叉/断链/多有效头保持不完整，不按最大ID或最后时间猜。</p>
 <button onClick={()=>navigate('database','receipt_pricing_scope')} data-drilldown-kind="navigation">计价根与确认子范围</button></>}
 {section==='handoff'&&<><div className="qualification-preview"><div><b>实收原身份</b><strong>真实供方交接及原明细</strong></div><div><b>质量用途</b><strong>待检 / 合格 / 隔离另核</strong></div><div><b>价格结算</b><strong>获权岗位独立处理</strong></div></div>
 <p>供方交付号及原明细用于真实发生防重；同一次交接换请求key不能再次收货。supplier_delivery_ref尚未读取，不把DEMO-SUP或文件行号/本次数量当真实来源键。</p>
 <p className="notice">goodsReceiptId是业务到货，外层receiptId是命令回执，两者不混UUID。unknown沿原键查原结果，不因没有显示成功就再收一次。数量确认/补来源/补价不取得质量资格，模具另核技术验收。</p>
 <p>仓管只看获权实物/来源，BUY和FIN价格岗按同一计价任务及用途读取，不将隐藏价格原件发前端再遮列。</p>
 <button onClick={()=>navigate('workspace','QLT-01')} data-drilldown-kind="navigation">检验义务与原标准</button><button onClick={()=>navigate('workspace','FIN-01')} data-drilldown-kind="navigation">真实结算来源与价税</button></>}
 </section>;
}

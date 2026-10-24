import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function PurchaseOrderObjectDetails({detail,page,model,product,source,initialSection='order'}){
 const [section,setSection]=useState(initialSection),r=detail.receiptExample,p=detail.priceExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} valueLabels={{pending:'缺价待补（pending）',confirmed:'价已确认（confirmed），不等结算'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">采购主行 / 需求承接 / 实收 / 商业修订</p><h2>采购分配与原商业事实</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['order','采购头与主行'],['allocations','多需求双单位分配'],['receipt','实收未交与质量'],['commercial','缺价零价与未来变价']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='order'&&<><div className="two-column">{card(detail.order)}{card(detail.line)}</div><p>主行100与CNY是部分独立例。实际supplier、原批准、经营日、due_on及商业/数量当前指针未读，不造日期、CAS或approved状态。date经营交期不补午夜。</p>
 <div className="qualification-preview"><div><b>真实草稿</b><strong>全部行与价源选择</strong></div><div><b>独立批准</b><strong>固定完整内容和依赖</strong></div><div><b>一次正式发布</b><strong>主行 / 分配 / 数量商业版</strong></div></div>
 <p className="notice">新行ID由真实事务产生，稳定clientLineKey仅映射。每行恰一quotation/approved_other/pending，不能只给报价行，其它默认0。两个岗位发布保各自身份与批准，不因同code合并权限。</p></>}
 {section==='allocations'&&<><div className={detail.alloc==='conflict'?'notice error':'notice'}><strong>{detail.alloc==='two'?'本例主行100承接A60+B40':detail.alloc==='exception'?'本例独立无需求例外范围':'本例用途/交期条款不兼容'}</strong><p>{detail.alloc==='exception'?'限定例外与真实批准另核，不造申请或allocation；同一行不混一半例外一半正常。':detail.alloc==='conflict'?'同物料不自动合单，需拆真实兼容行再核准，不保原100合单结果冒已通过。':'两个分量是下钻，不是额外两条采购主量。请求单位与采购单位分别保真实换算及批准。'}</p></div>
 {detail.allocationExamples.length>0&&<div className="table-wrap" tabIndex="0" aria-label="采购双单位分配独立例"><table><thead><tr><th>来源示意</th><th>需求原数量</th><th>采购承接量</th><th>真实来源</th></tr></thead><tbody>{detail.allocationExamples.map(a=><tr key={a.label}><td>{a.label}</td><td>{a.requestQuantity} kg示意</td><td>{a.orderQuantity} kg示意</td><td>原申请行 / 换算 / 批准未读</td></tr>)}</tbody></table></div>}
 <p>原allocate不可改，部分调整同事务整段release再建立保留/新段；不是把原60就地改40。吨/公斤不能同数字搬，恒等换算也有固定解释，当前完整事件与需求余额未读。</p>
 <p className="notice">多来源request_line_id可为NULL仅单来源导航投影，不表示无计划。真实无需求需明确例外。主量、收货、金额在RPT010先按采购行归约，JOIN两个分配不能倍增100。</p>
 <button onClick={()=>navigate('database','purchase_demand_allocation')} data-drilldown-kind="navigation">不可变承接与整段释放关系</button></>}
 {section==='receipt'&&<><div className="stat-grid">{[['独立例批准采购',r.ordered],['实际收货例',r.received],['未交数量例',r.notReceived],['质量可用例',r.qualified]].map(([label,value])=><div className="stat" key={label}><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <div className="quantity-track"><span style={{width:'70%'}}>实收内合格70</span><span style={{width:'10%',background:'#fff0dd',color:'#7b4c12'}}>隔离10</span><span style={{width:'20%',background:'#edf0f5',color:'#596679'}}>未交20</span></div>
 <p className="notice">100−80=20未交，不能用100−70=30。实收80内的隔离10不重新变采购未交。实际实收/关闭/冻结责任全集未读，不能拿独立示例替真实余量。</p>
 <p>催交保原承诺、日期变化及责任，不造本页现行三入口之外的写命令。收货、质量用途和结算分别负责，供应商停用或报价到期不抹原在外物理事实。</p>
 <button onClick={()=>navigate('workspace','WH-01')} data-drilldown-kind="navigation">真实实收与补来源</button><button onClick={()=>navigate('workspace','QLT-03')} data-drilldown-kind="navigation">原质量用途与隔离处置</button></>}
 {section==='commercial'&&<><div className="qualification-preview"><div><b>本例价状态</b><strong>{p.state||'未知'}</strong></div><div><b>本例独立单价</b><strong>{p.unitPrice===null?'尚缺价格':p.unitPrice+' CNY/单位'}</strong></div><div><b>实际商业修订</b><strong>尚未读取</strong></div></div>
 <p>{p.state===null?'当前价格情境未识别，原字段保持未知。':p.state==='pending'?'真实pending的单价/税率为NULL，不用0消除待补任务。':p.free?'免费例是confirmed+0.0000，free只是界面情境，不新增数据库price_state=free。原免费/保修依据、真实税率与独立批准仍待核。':'价确认的独立例不等已经收货、验收、开票、结算或付款；实际税率、价单位/税基/政策仍未读。'}</p>
 <div className="handoff-steps"><span>阶梯基数100</span><b>→</b><span>旧实收80保原价</span><b>→</b><span>未来20另准新商业版</span></div>
 <p>原币、主量单位、计价单位、税基、舍入和价源各保固定版本。改价不改需求分配；旧实收缺价/更正走真实已收计价，不能借未来变价重算历史或重入库存。</p>
 <button onClick={()=>navigate('workspace','BUY-01')} data-drilldown-kind="navigation">原来价许可与可比范围</button><button onClick={()=>navigate('workspace','FIN-02')} data-drilldown-kind="navigation">原应付与发票期间核对</button></>}
 </section>;
}

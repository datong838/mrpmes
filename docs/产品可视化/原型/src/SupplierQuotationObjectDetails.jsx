import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function SupplierQuotationObjectDetails({detail,page,model,product,source,initialSection='request'}){
 const [section,setSection]=useState(initialSection);
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} fieldLabels={{request_no:'正式申请号',requested_by:'实际申请人',requested_on:'申请经营日期',status:'申请状态',id:'原修订身份',quote_id:'所属报价系列',revision_no:'原来价修订序号',received_at:'可信接收时刻',quote_no:'报价系列号',supplier_id:'实际供应商',state:'当前采用许可状态',active_revision_id:'当前获准修订',item_id:'适用物料',min_quantity:'数量档下界（含）',max_quantity:'数量档上界（不含）',quantity_uom_id:'报价原数量单位',valid_from:'生效起点（含）',valid_until:'有效终点（不含）',unit_price:'原范围单价',currency_code:'原币种',price_uom_id:'计价单位',price_basis:'计价口径',tax_rate:'税率',tax_basis:'税基'}} nullLabels={{max_quantity:'本例明确无上界（NULL），不代表未知',valid_until:'本例明示无期（NULL），仍核受准政策'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">需求 / 原来价 / 采用许可 / 真范围</p><h2>采购申请与供应商来价</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['request','需求申请与数量核准'],['revision','原来价与当前许可'],['scope','数量档与有效窗'],['adoption','可比矩阵与采用范围']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='request'&&<>{card(detail.request)}<div className="qualification-preview"><div><b>来源性质</b><strong>{detail.requestType==='already'?'已买补真实手续':detail.requestType==='exception'?'限定例外需求':'正常需求申请'}</strong></div><div><b>提交申请</b><strong>正式申请 / 待核任务</strong></div><div><b>独立核准</b><strong>数量与商业分别负责</strong></div></div>
 <p className="notice">{detail.requestType==='already'?'记录原真实采购/收货与发生日期，不倒填批准在先，也不再自动下一单。':detail.requestType==='exception'?'有真实限定用途/例外依据与独立批准，不拿NULL需求ID作通行证。':'草稿不是正式申请，submitted不等所有行数量已批；头状态不能替逐行核准。'}</p>
 <p>申请号、申请人和requested_on尚未读取；经营date不补午夜时刻，申请人不补登录账号。需求、库存、预留、在途和缺口各自核完整源，不把未读量填0。</p>
 <button onClick={()=>navigate('workspace','PLN-01')} data-drilldown-kind="navigation">需求建议与原来源</button></>}
 {section==='revision'&&<>{card(detail.series)}{card(detail.revision)}<div className="qualification-preview"><div><b>本例所选来价</b><strong>{detail.quote==='revoke'?'撤回当前许可':detail.quote==='initial'?'初版待审':'新R2来价'}</strong></div><div><b>本例当前许可</b><strong>{detail.activeRevisionExample||'无可采用版例'}</strong></div><div><b>真实决定与版本</b><strong>尚未读取</strong></div></div>
 <p>追加R2仅加新正文/scopes，不推进原active；拒R2保R1，批准R2才变当前，撤回不复活旧版。实际active_revision_id/head/批准决定未读，不拿R1/R2名称造UUID或控制版1。</p>
 <p className="notice">原修订及条款/原件不可变，当前许可与新来价是两条进度。旧被替代/撤回版不重批复活，需真实新来价或获准新商业确认。询价登记不证明邮件已送达，来价来源事件不靠随机key重生。</p></>}
 {section==='scope'&&<>{card(detail.scope)}<div className="compare-grid"><article className="order-grain-card"><h3>数量窗</h3><p>固定[min,max)；独立[0,100)不含100，100只能去真实下一档。{detail.hasExplicitBounds?'本例明确无上界，max为NULL。':detail.bounded?'本例上界100，保六位原量。':'未知边界仍未读，不用NULL伪无限。'}单位与完整阶梯集合另核。</p></article><article className="order-grain-card"><h3>有效时间窗</h3><p>[valid_from,valid_until)末端不含；完整时区/日历及政策决定采用时点。{detail.hasExplicitBounds?'本例有明示无期才valid_until=NULL，起点仍未读。':'实际起止未读，不把分钟标签或未知截止补NULL。'}企业可以禁止无期，界面不自行授权。</p></article></div>
 <p className="notice">报价范围还需物料、item_only或固定规格、用途、税币和价单位。这里未读单价，不写NULL正式价行或补0；真实零价须免费/保修证据和批准，不因数字0自动拒。</p>
 <button onClick={()=>navigate('database','supplier_quote_scope')} data-drilldown-kind="navigation">真实价档与规格用途范围</button></>}
 {section==='adoption'&&<><div className="compare-grid"><article className="order-grain-card"><h3>独立公斤 / 吨比较例</h3><p>25.0000 CNY/kg，对24000.0000 CNY/t；固定1000 kg/t换算后24.0000 CNY/kg。{detail.comparisonExample?'本地已选择比较依据齐全例。':'当前未选择比较依据齐全，不能排序成最优。'}</p></article><article className="order-grain-card"><h3>实际可比性</h3><p>此公斤/吨算例与任务表A20 CNY/kg、B145 USD/件独立，不能互借换算。税基、税率、币种、交付质量/地点、真实单位和固定估值全部核。当前实际可比性未知；换算只形成比较视图，不改供应商原币报价或自动采用。</p></article></div>
 <div className="handoff-steps"><span>价档计算基数100</span><b>→</b><span>已收80保原商业价</span><b>→</b><span>新价只影响未来20</span></div>
 <p>独立100/80/20例里pricingQuantity决定命中价档，targetScope限定未履约新价范围；不把100全额重价或覆旧收货。完整同物料/规格/用途批准行集合才可做order_item_total，缺隐藏行不取首屏小计。</p>
 <p className="notice">实际完整scopes/当前批准/目标商业版与资格未读；比较勾选不授采用。报价撤回/到期阻新采用，原成立承诺按原合同继续解释，不自动禁收货或改历史价。采用不付款、不动库存。</p>
 <button onClick={()=>navigate('workspace','BUY-02')} data-drilldown-kind="navigation">真实采购分配与商业修订</button></>}
 </section>;
}

import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function QualityReleaseObjectDetails({detail,page,model,product,source,initialSection='rights'}){
 const [section,setSection]=useState(initialSection),r=detail.rightsExample,q=detail.quotaExample,o=detail.originExample;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">物理分量 / 用途权利 / 签发额度 / 后续去向</p><h2>质量用途与免检两本账</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['rights','实物与本次用途'],['quota','依据额度与原反向'],['origin','已放行分量的去向'],['disposition','批准与实际处置']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='rights'&&<><div className="stat-grid">{[['独立例实物范围','100 kg'],['普通许可','70 kg'],['客户A特定许可','20 kg'],['本用途数量示意',r.quantityForPurpose===null?'无法计算':r.quantityForPurpose+' kg']].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
 <p className="notice">{!r.complete?'物理份额重叠/谱系未明，不将70+20当90可用。':r.scopeMatches?'本例三份明确不重叠，可解释70普通+20本特定用途；仍不是实际当前可用90。':'客户B不能用客户A的20。本例最多解释普通70，真实普通义务/范围仍要完整核。'}</p>
 <NativeRecordCard record={detail.release} page={page} model={model} product={product} source={source} valueLabels={{specified_customer:'仅指定客户（specified_customer）'}}/>
 <p>真实customer_id、basis、单位身份、原批准/库存过账未读，不填演示客户UUID、版本1或伪accepted检验。免检可没有检测结果，但要严格exemption根；普通检测/不合格分支保各自原必需根。</p>
 <button onClick={()=>navigate('workspace','WH-02')} data-drilldown-kind="navigation">核实物谱系与保管位置</button></>}
 {section==='quota'&&<><div className="stat-grid">{[['独立许可授权',q.authorized],['累计使用',q.used],['原使用已反向',q.reversed],['实际恢复额度',q.restored]].map(([label,value])=><div className="stat" key={label}><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <div className="notice"><strong>本例额度余量：10−7+0=3 kg</strong><p>反向2没有符合冻结政策及实物回到原受控来源的真实恢复，因此不加2变成5。原反向不等实退、权限恢复或许可自动复活。</p></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>许可还能批准多少</h3><p>basis/control/use/reversal账按真实原量与恢复核；投影不是原证。当前active、有效半开窗、主量纲/批次/主体/范围和不可豁免义务仍须核。</p></article><article className="order-grain-card"><h3>库存已有多少可用许可</h3><p>签发额度不是库存，物料转库/交接/发料不再次扣basis额度。实际source余额和已放行分量另读，不能用剩额3冒库存可发3。</p></article></div>
 <p className="notice">这是与上页20kg用途例独立的10kg许可算例；实际control、使用/反向全集和剩余额度尚未读取。暂停/撤回/过期不能新用，resume不复活已耗权利。</p>
 <button onClick={()=>navigate('database','quality_exemption_basis_control')} data-drilldown-kind="navigation">许可控制与真实额度</button></>}
 {section==='origin'&&<><div className="stat-grid">{[['独立原分量',o.original],['真实库存位置例',o.stock],['在外保管例',o.custody],['已耗/已交付',o.consumed+o.delivered]].map(([label,value])=><div className="stat" key={label}><span>{label} kg</span><strong>{value}</strong></div>)}</div>
 <div className="quantity-track"><span style={{width:'40%'}}>库存8</span><span style={{width:'20%'}}>保管4</span><span style={{width:'25%',background:'#fff0dd',color:'#7b4c12'}}>已耗5</span><span style={{width:'15%',background:'#f1e6f5',color:'#71417e'}}>交付3</span></div>
 <p>独立20=8+4+5+3，所有账户数量守恒；已耗5和交付3不再供新发料/发货。实际origin、账户头/CAS及consumer全集未读，不造这四条真实账户或从其它页面借20串原放行。</p>
 <div className="compare-grid"><article className="order-grain-card"><h3>标识选择</h3><p>真实物理标识/区段互不重叠，质量sample_piece不能当成品条材身份；FIFO与手填origin ID不证明实物选择。</p></article><article className="order-grain-card"><h3>受准同质分摊</h3><p>固定政策、同质证据及分配witness证明数量归属；账面exact不等具体物理因果exact，不能宣称哪根棒材来自哪份许可。</p></article></div>
 <button onClick={()=>navigate('database','quality_scope_account')} data-drilldown-kind="navigation">数量账户、真实位置与终态</button></>}
 {section==='disposition'&&<><div className="qualification-preview"><div><b>本例拟处置</b><strong>{{rework:'返工',scrap:'报废',concession:'受限让步',return:'退供应商'}[detail.disposition]||'待核'}</strong></div><div><b>批准决定</b><strong>固定范围与责任</strong></div><div><b>实际执行</b><strong>原生产/库存/商业事实</strong></div></div>
 <p>不合格登记与批准不会直接移库、执行返工或报废；旧结果不改写。依据撤销阻未来签发，历史分量按原冻结下游政策与当前强制质量门处置，不硬写所有企业统一默认。</p>
 <p className="notice">范围撤权、免检反向与真实退货分开。厂外纯撤权不冒实退，处理当前分量也不宣布全部召回闭合。实际处理范围、未处理风险和原回执逐项核对。</p>
 <button onClick={()=>navigate('workspace','WH-05')} data-drilldown-kind="navigation">实际退回与物流交接</button><button onClick={()=>navigate('workspace','SHOP-02')} data-drilldown-kind="navigation">原生产事实与更正责任</button></>}
 </section>;
}

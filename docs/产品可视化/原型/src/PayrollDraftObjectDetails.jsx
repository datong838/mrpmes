import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
import {PayrollCalculationTaskReview} from './PayrollCalculationTaskReview';
export function PayrollDraftObjectDetails({detail,page,model,product,client,source,initialSection='sources'}){
 const [section,setSection]=useState(initialSection),s=detail.sharingExample,c=detail.componentSignExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">劳动原量 / 分配分钟 / 项目方向 / 独立提成草算</p><h2>工资来源与提成分项草算</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['sources','原劳动与共享分摊'],['component','工资项目与方向'],['commission','提成来源与费用归属'],['handoff','草算差异与独立发布'],...(page.pageId==='HR-02'?[['calculation','同次草算依据与结果']]:[])].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='calculation'&&page.pageId==='HR-02'&&<PayrollCalculationTaskReview product={product} model={model} page={page} client={client} source={source}/>}
 {section==='sources'&&<>{card(detail.run)}<div className="qualification-preview"><div><b>独立原实际分钟</b><strong>{s.actualMinutes}</strong></div><div><b>员工A分配分钟</b><strong>{s.allocatedA}</strong></div><div><b>员工B分配分钟</b><strong>{s.allocatedB}</strong></div></div>
 <p className={s.conserved?'notice':'notice error'}>{s.conserved?'40＋20=60守恒，原实际60不再加一次变120。':'40＋30=70超过原60，不能删人或补0凑齐，仍保原实际劳动。'}</p>
 <p>劳动锚与月载荷按完整时间身份读取，原任职时窗/考勤/规则/计价/舍入各有来源。今天离职不抹原劳动及历史尾薪；当前操作者仍须有权，不对所有固定项强求今天作业资格。</p>
 <p className="notice">本例选择来源齐全不代真实全集证明；计薪量、实物产出、实际分钟和分配分钟分列。工资金额不直接冒劳动成本，不能用多工资项乘多产出明细放大合计。</p></>}
 {section==='component'&&<>{card(detail.line)}<div className="compare-grid"><article className="order-grain-card"><h3>受控扣项示例</h3><p>非负金额存10，项目版按减项扣10；不能先存−10又减一次变加10。当前本例存量{c.stored}，净额效力{c.netEffect===null?'待具体有符号规则':c.netEffect}；仅独立方向示例，非员工真实工资。</p></article><article className="order-grain-card"><h3>展示项与有符号项</h3><p>不计净额项目可展示但不加员工应付；有符号调整按原批准项目版，不凭负号绕更正上限。真实贡献逐原source与line核，固定项/手工项/尾差有据，不造假劳动。</p></article></div>
 <p className="notice">原计算档封存输入输出、规则算法与发生时归属，不按今日任职重写。企业计时计件、津补贴、多人权重与舍入采用受准规则，旧四套SQL不择一硬写所有企业。</p></>}
 {section==='commission'&&<>{card(detail.commission)}<div className="two-column">{card(detail.commissionLine)}{card(detail.expenseAllocation)}</div>
 <div className="handoff-steps"><span>真实结算来源行</span><b>→</b><span>同原债主体 / 币 / 方向</span><b>→</b><span>固定规则、日息及费用版</span></div>
 <p>营业额提成、利润提成、保底补差、类别系数和费用分摊各按原政策。退货保负来源，不取ABS抹符号；有符号重量/绝对重量/平均及一次/月度/年十二分之一基数必须对应真实政策，不任选有利值。</p>
 <p className="notice">commission_run没有legal_entity_id，归属沿source_financial_line→document真实父核，不按同名销售员猜JOIN。原准确动作必需interestRun，不因模型列可NULL就删必填或造假日息；确不适用需受控新合同。预计兑现不自动工资义务、应付或付款。</p></>}
 {section==='handoff'&&<><div className="handoff-steps"><span>原来源 / 差异 / 异常</span><b>→</b><span>工资或提成独立草算</span><b>→</b><span>真实独立批准发布</span><b>→</b><span>实际款与清偿另核</span></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>差异保持可解释</h3><p>缺工价、源未知或不守恒保对应异常，不补0或删员工。草算不创建正式statement/basis/payment；已更正源标影响待重算，原发布保留。</p></article><article className="order-grain-card"><h3>权限与私密计算档</h3><p>销售本人、HR、财务各按目的看投影；客户利润/他人工资/完整计算快照不入通用Wiki。AI解释缺项及政策，不猜单价、任职或替人签批。</p></article></div>
 <button onClick={()=>navigate('workspace','HR-03')} data-drilldown-kind="navigation">正式责任与独立发布</button><button onClick={()=>navigate('workspace','FIN-05')} data-drilldown-kind="navigation">同劳动的独立成本口径</button><button onClick={()=>navigate('workspace','FIN-07')} data-drilldown-kind="navigation">原客户日息任务</button></>}
 </section>;
}

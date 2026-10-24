import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function InvoiceObjectDetails({detail,page,model,product,source,initialSection='invoice'}){
 const [section,setSection]=useState(initialSection),e=detail.independentExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">外部税票 / 原债务 / 到期截点 / 同一期间</p><h2>税票与账款分别核对</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['invoice','真实税票与原债'],['allocation','逐行来源与作废红冲'],['aging','到期日与指定截至日'],['period','会计审核与同一期间']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='invoice'&&<><div className="two-column">{card(detail.invoice)}{card(detail.document)}</div><div className="qualification-preview"><div><b>独立原债务</b><strong>{e.debtAmount} CNY</strong></div><div><b>独立外部票面</b><strong>{e.taxAmount} CNY</strong></div><div><b>当前未清 / 未票</b><strong>分别尚未读取</strong></div></div>
 <p className="notice">原债100与税票60是两个事实维度，不加成160，也不按100−60算未清40。未票不等无债；发票登记只记真实外部结果，不代表平台向税局开票，不新生第二债务或实际收款。</p>
 <p>真实主体、方向、币种和出票身份各核，完整票号保原文；稳定来源键防重复，不仅靠一个租户内票号。当前专业情境为{detail.scenario==='void'?'作废证据待核':detail.scenario==='unbilled'?'未票债务':'已开票登记示例'}，实际票status/编号仍未知。</p></>}
 {section==='allocation'&&<><div className="two-column">{card(detail.line)}{card(detail.allocation)}</div>{card(detail.voidRecord)}
 <div className="handoff-steps"><span>原票 / 红票真实原件</span><b>→</b><span>同票行与原债分量</span><b>→</b><span>原完成回执及当前效力</span></div>
 <p>金额型行不造数量/单位；红票逐行追原票，累计净税和原量有界，不能抄发货重量作计价量。净税总额从真实行归约，不取第一条来源。</p>
 <p className="notice">作废追加原票证据和真实状态，不能作废时走真实冲红。作废响应无金额不等0冲减，未知外部结果保unknown；不删原票、不撤发运、不自动退款或减债。</p><button onClick={()=>navigate('workspace','FIN-01')} data-drilldown-kind="navigation">回原结算价税与来源</button></>}
 {section==='aging'&&<>{card(detail.document)}<div className="qualification-preview"><div><b>独立到期日</b><strong>{e.dueOn}</strong></div><div><b>独立票面日</b><strong>{e.invoiceOn}</strong></div><div><b>独立截至日</b><strong>{e.asOf}</strong></div></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>独立逾期日差：6天</h3><p>10月21日−10月15日=6天，仅日期日差例；票面16日不改为5天，不用创建时刻替到期日。真实账龄桶和企业日界仍按受控政策。</p></article><article className="order-grain-card"><h3>真实未清余额：尚待核</h3><p>原债/贷项、核销与反向分别先归约，再按主体/方向/币种及指定截点关联；缺完整来源不填0。预收预付、争议、冻结和未票单列。</p></article></div>
 <button onClick={()=>navigate('reports','RPT-015')} data-drilldown-kind="navigation">查看原债粒度账龄输出</button><button onClick={()=>navigate('workspace','FIN-03')} data-drilldown-kind="navigation">核原款与净核销</button></>}
 {section==='period'&&<><div className="handoff-steps"><span>会计核对原债 / 原票</span><b>→</b><span>跨域必要来源与阻断</span><b>→</b><span>同一期间受权关闭 / 限定重开</span></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>同一事实，两种岗位视图</h3><p>FIN02与FIN06各保准确动作身份，指向同period/scope。税票无缺项不证明其它域无阻断，输入期望0不证明真实全集为0。</p></article><article className="order-grain-card"><h3>历史保留，当前写另核</h3><p>关期不删除历史，重开只限获准主体/原关闭范围/命令/窗口；不自动改账、退款或重算工资。真实关期准备度尚未读取。</p></article></div>
 <p className="notice">AI只用当前有权事实解释账龄与缺证；银行原件、个人工资、私有请求结果不直接进知识库，知道原件ID不授字节读取权。</p><button onClick={()=>navigate('workspace','FIN-06')} data-drilldown-kind="navigation">完整期间范围与阻断核对</button></>}
 </section>;
}

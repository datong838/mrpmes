import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function ExpenseObjectDetails({detail,page,model,product,source,initialSection='nature'}){
 const [section,setSection]=useState(initialSection),e=detail.replacementExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 const claimLabels={direct_cost:'直接成本',energy_derived:'能源派生',mold_attribution:'模具归属',opening_wip:'期初在制',financial_and_payment:'金融与付款',other_registered_dependencies:'其它已登记依赖'};
 return <section className="card"><div className="section-head"><div><p className="eyebrow">草稿 / 费用原事实 / 当前用途 / 真实依赖</p><h2>费用性质与独立生命周期</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['nature','三类性质与原债务'],['lifecycle','原费用与当前控制'],['claims','六类占用与实际处置'],['special','模具费用与客户日息']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='nature'&&<>{card(detail.expense)}<div className="period-scope-grid">{[['外部应付','真实合作方，不冒员工'],['员工报销','真实员工，不造供应商'],['内部预提','真实期间与政策，不造外债或付款']].map(([title,note])=><article className="order-grain-card" key={title}><h3>{title}</h3><p>{note}</p><small>原正式性质与身份仍待核</small></article>)}</div>{card(detail.financial)}
 <p className="notice">完整草稿修订不生正式费用、控制或转换。post沿原冻结修订唯一完整行和真实批准物化，正常subject→expense，不为补资料假造金融行；内部预提按既有成本版或受准人工依据恰一。</p>
 <p>原charge与credit同法人/币/性质/当事方，credit请求正幅度、正式负效力且指原charge，不credit-of-credit，不取ABS猜方向。当前金额/税币种未读，不以专业性质选择补实际员工资料。</p></>}
 {section==='lifecycle'&&<><div className="two-column">{card(detail.control)}{card(detail.event)}</div><div className="compare-grid"><article className="order-grain-card"><h3>费用原事实与当前准入分开</h3><p>费用事实版本、生命周期版本与当前事件分开，草稿版本另有职责。不可变事件保原生效时刻和业务日，不补当前时刻或伪造版本。</p></article><article className="order-grain-card"><h3>限制与恢复</h3><p>限制保既有贡献，只禁新用途，不要求先全清零。恢复只从受限状态受权进行，仍逐用途核当前资格；已反向或已被替代不能复活。</p></article></div>
 <p className="notice">反向或替代是破坏性经济处置，不能借限制的保历史语义放宽。替代既核生命周期又核新草稿转换两批准，不提前生成未来替代费用或转换标识。</p></>}
 {section==='claims'&&<><div className="period-scope-grid">{detail.claims.map(c=><article className="order-grain-card" key={c.kind}><h3>{claimLabels[c.kind]}</h3><p>真实完整处置集合尚未读取</p><small>{c.kind==='financial_and_payment'?'仅此类可受准绑定同事务处理计划':'须真实已处理或有据不适用，不以将来重算承诺清除'}</small></article>)}</div>
 <div className="qualification-preview"><div><b>独立原已付</b><strong>{e.paid}</strong></div><div><b>独立新费用</b><strong>{e.newExpense}</strong></div><div><b>仍有真实责任</b><strong>{e.responsibility}</strong></div></div>
 <p className="notice">独立100替80仍余20责任，不称银行已退款。前四经济贡献及其它依赖不能用金融计划代清，六类各恰一次完整处置/有据NA；专业resolved选择不证明实际集合已清零。</p><button onClick={()=>navigate('workspace','FIN-04')} data-drilldown-kind="navigation">真实款项与退款原事实</button><button onClick={()=>navigate('workspace','FIN-05')} data-drilldown-kind="navigation">成本经济来源占用另核</button></>}
 {section==='special'&&<><div className="compare-grid"><article className="order-grain-card"><h3>模具维护费用依据</h3><p>unknown为未知NULL，no_charge为明确0，actual_source取真实净归属；set_basis不强求费用，allocate/reverse才核原费用/控制/转换/全部预算，不新费用或退款。</p><button onClick={()=>navigate('workspace','MOLD-03')} data-drilldown-kind="navigation">维护原案与独立费用分量</button></article><article className="order-grain-card"><h3>客户日息独立任务</h3><p>沿本页既有准确customer动作核原本金、逐日经济变动、政策与知识截点。草算raw/rounded与正式收费分开，不因本例来源勾选就新债或发款。</p><button onClick={()=>navigate('reports','RPT-017')} data-drilldown-kind="navigation">成本与日息输出原粒度</button></article></div>
 <p className="notice">本详情聚焦费用三表及原债，未把日息逐日/模具basis原始读取做成完整对象。个人报销、工资与银行原件按当前目的裁权，Wiki与AI只用有权内容解释，不泄漏原件或代独立批准。</p></>}
 </section>;
}

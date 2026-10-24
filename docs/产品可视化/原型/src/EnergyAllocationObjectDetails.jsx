import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function EnergyAllocationObjectDetails({detail,page,model,product,source,initialSection='boundary'}){
 const [section,setSection]=useState(initialSection),q=detail.quantityExample,e=detail.economicExample,b=detail.scenario.boundary;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">互斥物理源 / 未分摊保留 / 独立量价 / 同经济根</p><h2>能源分摊与量价双重责任</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['boundary','总分边界与稳定分量'],['quantity','原量与当前净占用'],['valuation','原NULL与独立补调价'],['economic','费用根与成本交接']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='boundary'&&<><div className="two-column">{card(detail.boundary)}{card(detail.decomposition)}</div>{card(detail.component)}<div className="energy-boundary"><div className="energy-parent">独立父100 kWh<small>{b==='parent'?'父唯一源':'父只核对，不与子相加'}</small></div><div className="energy-components"><div>子40</div><div>子50</div><div className={b==='components'?'':'muted'}>残差10</div></div></div>
 <p className="notice">三模式互斥：父独分100；全部互斥子独分90；子加残差100。不能把父100+子40+50+残差10算200。父−子算术不证明物理排他，缺子/负残差/无完整拓扑不得确认。</p>
 <p>稳定component_key跨版累计，换行ID不重置额度；物理区间、稳定分量、边界总量及run/source四层预算同时核。已有净占用换模式须真实反向/受控迁转，不新channel/epoch绕同物理源。</p></>}
 {section==='quantity'&&<><div className="two-column">{card(detail.run)}{card(detail.line)}</div>{card(detail.use)}<div className="period-scope-grid">{[['独立源总量',q.total],['净明细',q.line],['净未分摊保留',q.reserved],['全部净占用',q.netConsumed],['只减一次后可用',q.available],['真实当前可用',null]].map(([label,value])=><div className="stat" key={label}><span>{label} kWh</span><strong>{value===null?'未知':value}</strong></div>)}</div>
 <p className="notice">净占用已含未分摊，available只减一次，不再扣保留。原量/原保留与当前净量分列，反向不回写原run/line。基数0或缺源不默认平均；权重12位与数量6位、金额4位尾差分别固定，不按UI顺序分尾差。</p>
 <p>反向指原line_source，未分摊释放指原use真实保留，不造假line。量/金额各非负至少一维正，原上限各核；只反金额不恢复物量，真实量释放才恢复原根额度。</p></>}
 {section==='valuation'&&<>{card(detail.adjustment)}<div className="compare-grid"><article className="order-grain-card"><h3>原仅数量模式</h3><p>金额、币种、估值均不适用NULL；不是未知价默认0。后续有真实价源可首次计价，原run/line保持NULL，当前净估值另列。</p></article><article className="order-grain-card"><h3>独立原净价200→220</h3><p>新差额+20，数量变化固定0；不重复耗量或增加可分摊量。真0价也须费用/币/批准原件，不能把未知免费化。</p></article></div>
 <p className="notice">first_price只承接真实未计价份额，reprice追原前价和全部调价反向。数量与金额双尾差各守恒，量价不相加，不通过估值对象付款/退款或改已发布旧成本。</p></>}
 {section==='economic'&&<><div className="two-column">{card(detail.charge)}{card(detail.chargeEvent)}</div><div className="qualification-preview"><div><b>独立原费用预算</b><strong>{e.budget}</strong></div><div><b>直接＋派生净占用</b><strong>{e.direct}＋{e.energy}＝{e.direct+e.energy}</strong></div><div><b>同经济根余量</b><strong>{e.budget-e.direct-e.energy}</strong></div></div>
 <p className={e.direct+e.energy>e.budget?'notice error':'notice'}>同真实expense唯一经济根，不因新估值号、政策或期初再生预算。负余量保异常先限制并列影响，不归0继续发布；费用面额与实际成本占用不同，不叠原源与派生第二份。</p>
 <div className="handoff-steps"><span>物理源与真实分摊</span><b>→</b><span>原费用 / 净估值及期间</span><b>→</b><span>独立成本冻结发布</span></div><p>能源用量、承接量、未分摊、费用、已计成本是不同口径。输出多窗保全集，不用min/max伪连续；能源停机秒数不适用，不填0秒。AI解释缺源，不猜回卷或默认均分。</p>
 <button onClick={()=>navigate('workspace','FIN-05')} data-drilldown-kind="navigation">独立成本结果与原经济根</button><button onClick={()=>navigate('reports','RPT-020')} data-drilldown-kind="navigation">能源两输出变体</button></>}
 </section>;
}

import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function QualityCaseObjectDetails({detail,page,model,product,source,initialSection='case'}){
 const [section,setSection]=useState(initialSection);
 return <section className="card"><div className="section-head"><div><p className="eyebrow">原案 / 原措施 / 独立验证 / 全集关闭</p><h2>客诉措施与独立效果</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['case','原案事实与数量'],['measure','原措施计划与完成'],['effect','独立效果与客户回应'],['close','全部条件与关闭交接']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='case'&&<><NativeRecordCard record={detail.caseRecord} page={page} model={model} product={product} source={source} nullLabels={{total_qty:'总体数量未知（NULL），不补0',defect_qty:'缺陷数量未知（NULL），不补0'}}/>
 <div className="compare-grid"><article className="order-grain-card"><h3>原客户与交付</h3><p>固定客户、原发运/批次、数量单位、缺陷与发生时间，证据按原修订保留。当前原案、责任人和完整数量来源未读，不拿演示对象索引当正式case_no。</p></article><article className="order-grain-card"><h3>数量未知与零缺陷</h3><p>NULL不算0%缺陷率；真实0也不证明可以关闭。没有读到责任人不表示无责任人，owner不补登录账号；closed_at未读不冒已关闭或未关闭。</p></article></div>
 <p className="notice">原检验结果不改写来消除投诉。质量牵头调查，销售回应，工程、库存和财务按各自真实任务处理。</p></>}
 {section==='measure'&&<><div className="qualification-preview"><div><b>本例措施状态</b><strong>{detail.measureExample||'未核'}</strong></div><div><b>原计划身份</b><strong>保留同一原措施</strong></div><div><b>实际完成时刻</b><strong>尚未读取</strong></div></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>新增 / 修订 / 完成分开</h3><p>existingMeasure=NULL表示新增；完成已登记项用真实原ID与正BIGINT版本，不按描述或责任人找“相似措施”。原计划类型、责任人、截止和描述不能借完成暗改。</p></article><article className="order-grain-card"><h3>原时刻与完整证据</h3><p>planned的completedAt为NULL；completed须真实有时区时刻。当前合成选择未读实际时间，不补服务器收件时间。迟到事实可早于建档，但不可伪未来完成。</p></article></div>
 <p className="notice">原措施完成仍返回同measureId与真实measureVersion，不造第二completed项或固定版本5。单证据列不吞证据数组，原准确回执快照恢复全集，不拿第一份附件代全部。</p>
 <button onClick={()=>navigate('database','quality_case_measure')} data-drilldown-kind="navigation">原措施身份与完成事实</button></>}
 {section==='effect'&&<><div className="qualification-preview"><div><b>本例效果</b><strong>{{effective:'有效',ineffective:'未达效',inconclusive:'无法定论'}[detail.effectExample]||'未知'}</strong></div><div><b>本例独立责任</b><strong>{detail.independentExample?'已选择独立例':'未证实'}</strong></div><div><b>本例必要回应</b><strong>{detail.replyExample?'已选择齐全例':'未齐'}</strong></div></div>
 <p>验证人实际获权且不能由措施责任人自验；真实验证时窗、样本范围、结果和证据保全。effective、ineffective、inconclusive均留原结论，不因想关闭改结果。</p>
 <div className="handoff-steps"><span>内部发出</span><b>→</b><span>实际送达</span><b>→</b><span>客户真实回应</span></div>
 <p className="notice">三者不互代；received_only也不等accepted，客户附条件/rejected仍按原证据。专业复选框不生成真实check、verifier、客户回复或批准，实际集合尚未读取，AI不代客户签字。</p>
 <button onClick={()=>navigate('database','quality_effectiveness_check')} data-drilldown-kind="navigation">真实验证与原措施</button></>}
 {section==='close'&&<><div className="notice"><strong>{detail.closePreparation?'本例四项条件齐，可准备原关闭表单':'本例条件未齐，保留原案继续处理'}</strong><p>这是本地条件示例，实际关闭资格仍未知。完整调查、全部必需措施/验证/客户回应与商业依赖在真实case父范围重查，不让请求ID子集排除未完成项。</p></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>关闭原案</h3><p>原case状态、真实closed_at、批准和证据；不能把resolved文字或最后措施时间代关闭事实。父锁防成员新行与父版本推进分责，不机械增加子行就改case版本。</p></article><article className="order-grain-card"><h3>跨域效果</h3><p>退货、补发、折让、退款和清账各有真实事实/回执。case关闭不替它们完成；措施、验证、回应先分别归约再关联，不平铺重复计数。</p></article></div>
 <button onClick={()=>navigate('workspace','WH-05')} data-drilldown-kind="navigation">实际退回与质量交接</button><button onClick={()=>navigate('workspace','FIN-01')} data-drilldown-kind="navigation">折让结算责任</button><button onClick={()=>navigate('reports','RPT-008')} data-drilldown-kind="navigation">客诉闭环输出</button></>}
 </section>;
}

import React,{useState} from 'react';
import {orderChangeCutpoints,orderChangeHandoffReview} from './order-change-handoff-review';
import contracts from './order-change-result-sources.json';
const mappingLabels={newCommitmentSeries:'新增交付系列映射',revisedCommitments:'修订原承诺映射',retiredSeries:'退休原系列映射'};
const fieldLabels={clientBatchKey:'本次新增批次关联键',clientChangeKey:'本次变更关联键',orderLineId:'所属原订单行',seriesId:'实际系列身份',seriesVersion:'实际系列读取版本',commitmentRevisionId:'本次承诺内容身份',previousCommitmentId:'原承诺内容身份',quantity:'新增承诺量',dueOn:'承诺交付日',applicationLineId:'实际应用行',retiredAt:'实际退休时刻',retirementPolicyRevisionId:'退休政策修订'};
const requestLabels={changeRequestId:'冻结申请身份',approvalRequestId:'独立审批工作项',orderVersion:'原订单读取版本',requestContent:'原冻结申请内容',businessContentDigest:'本次业务意图摘要',changeRequestVersion:'原申请读取版本'};
export default function OrderChangeHandoffReview({source}){
 const [cutpoint,setCutpoint]=useState('requested'),review=orderChangeHandoffReview(cutpoint);
 const showContract=kind=>source({title:kind==='request'?'冻结申请响应与原结果':'实际应用响应与三类映射',reference:contracts[kind].source,content:contracts[kind].schema});
 return <section className="card order-change-handoff" aria-label="订单变更申请批准应用交接教学">
  <div className="section-head"><h2>申请、批准与实际应用怎样交接</h2><span className="pill">独立合成教学</span></div>
  <p>这里切换观察截点，帮助阅读职责与结果。示例与上方试算、当前任务和原尝试分开，不带入或改变其数据。</p>
  <div className="chips" aria-label="变更交接观察截点">{orderChangeCutpoints.map(([key,label])=><button key={key} className={cutpoint===key?'active':''} aria-pressed={cutpoint===key} onClick={()=>setCutpoint(key)}>{label}</button>)}</div>
  <div className="change-handoff-stages">
   <article><small>① 冻结申请</small><h3>{review.request.state}</h3><p>响应中的完成，仅表示这一条申请命令已完成。</p><p>{review.request.approvalWorkItem}</p><details><summary>申请交给下一岗的六项结果</summary><ul>{Object.entries(requestLabels).map(([key,label])=><li key={key}>{label}<code>{key}</code></li>)}</ul></details><button onClick={()=>showContract('request')}>查看冻结响应原结构</button></article>
   <article><small>② 独立批准</small><h3>{cutpoint==='requested'?'审批工作项待处理':'核对原批准及其适用依据'}</h3><p>{review.approval}</p><p>绑定同一原申请、固定内容、目标版本与完整影响；批准后仍需独立应用。</p></article>
   <article><small>③ 实际应用</small><h3>{review.application.state}</h3><p>{review.application.receiptKind?'本例该次应用回执已读，结果类型为正式应用；仍逐项核原映射。':review.application.receiptUnknown?'原回执与实际效力待核。':'此截点未产生实际应用结果。'}</p><button onClick={()=>showContract('apply')}>查看应用响应原结构</button></article>
  </div>
  <p className="notice">{review.note}</p>
  <div className="change-handoff-quantities"><div><small>本例原截点 Q / F / C / R</small><strong>100 / 60 / 20 / 20 kg</strong><p>原已知截点，不能代今天的实际值。</p></div><div><small>本例拟批准的绝对量</small><strong>90 kg</strong><p>理论剩余10 kg；不是再增加90 kg。</p></div><div><small>本截点已核的应用后数量</small><strong>{review.actualAppliedQuantity===null?'尚不能据此显示':review.actualAppliedQuantity+' kg · 余'+review.actualAppliedRemaining+' kg'}</strong><p>只在本例明确应用且映射读齐的截点解释；非订单合计或准入判断。</p></div></div>
  <h3>三类结果分别对回本次意图</h3>
  <p>关联键对回本次请求行，实际系列与固定内容对回原业务身份。修订映射不直接返回新数量；数量须沿原批准内容和实际承诺核对。</p>
  <div className="change-handoff-mappings">{Object.entries(mappingLabels).map(([key,label])=><article key={key}><h3>{label}</h3>{review.mappings[key]===null?<p>{review.mappingState==='not_produced'?'尚未到应用阶段，本处不生成映射。':review.mappingState==='unknown'?'原结果未知，映射身份及数量待核。':'此类映射尚未读到，不表示0行。'}</p>:<><strong>已读本例 {review.mappings[key].length} 行{review.mappingState==='partial'?' · 仅局部':''}</strong>{review.mappings[key].map((row,i)=><dl key={i}>{Object.entries(row).map(([field,value])=><React.Fragment key={field}><dt>{fieldLabels[field]}</dt><dd>{field==='quantity'?value.value+' kg（本例单位）':String(value)}</dd></React.Fragment>)}</dl>)}</>}</article>)}</div>
  <details><summary>结果阅读的边界与原字段</summary><p>所有DEMO身份只用于教学，不是满足UUID要求的正式响应实例。两条命令的原响应都可为completed，但申请的requested与应用的posted含义不同；审批工作项身份也不代批准完成。部分映射只是本地阅读层截点，原三数组及其必填/上下限保持。</p><p>实际应用还须读订单身份、应用记录、变更行、客户资格归档、订单版本和完整映射；原资格结论不是其它用途的永久许可。库存、资金、预留等仍按各自实际责任核对。</p><code>newCommitmentSeries / revisedCommitments / retiredSeries</code></details>
 </section>;
}

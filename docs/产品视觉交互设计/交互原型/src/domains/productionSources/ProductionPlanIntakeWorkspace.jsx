import {DesignTool} from '../../shared/DesignReviewTools';
import React,{useState} from 'react';
import { useWorkspaceSnapshot } from '../../shared/WorkspaceSession';
import { readProductionPlanIntake } from './productionPlanIntake';
import ProductionPlanningPreparation from './ProductionPlanningPreparation';
import './productionSources.css';
import './productionPlanIntake.css';
const messages = {
  missing: ['尚未取得本会话的生产来源', '请从生产来源工作区核实已确认的发布结果。本页不会自行生成生产单。'],
  restricted: ['当前不能读取生产来源', '请联系权限责任岗恢复本次读取范围；原生产单和发布记录继续保留。'],
  pending: ['生产来源发布结果仍未知', '请返回生产来源，按原尝试查询确定回执；不能把未知结果排成待生产任务。'],
  unreleased: ['尚无已确认发布的生产单', '已保存来源草稿不代表已发布。先核本稿独立批准和原发布回执。'],
  incomplete: ['原发布结果与来源明细尚未核齐', '原回执、生产单或逐行来源未能准确对应。请交计划责任岗核清原件，不用其他工单补齐。'],
};
const unitName = unit => unit === 'DEMO-PLN01-UOM-PIECE' ? '支' : `原单位 ${unit}`;
function IntakeAiExampleChoice(){
 const [choice,setChoice]=useState(null);
 return <div className="intake-ai-choice"><strong>示例中的人工选择</strong><p>以下选择只改变示例显示，不采纳建议、不修改当前生产单，也不代表已排程。</p><div role="group" aria-label="排程接收示例处理方式"><button type="button" aria-pressed={choice==='reference'} onClick={()=>setChoice('reference')}>仅作参考</button><button type="button" aria-pressed={choice==='followup'} onClick={()=>setChoice('followup')}>交计划岗核对</button></div><p role="status">{choice==='reference'?'示例选择：仅作参考。':choice==='followup'?'示例选择：交计划岗核对。':'示例尚未选择。'}</p><small>仅保留在当前页面内存，重新载入后不保留。实际排程仍按原入口办理。</small></div>;
}
function IntakeAiHint({status,operationsComplete}){
 const step=status==='confirmed'?(operationsComplete?'已取得原发布来源与工序；排程冻结、审核和释放仍分别办理。':'已取得原发布来源，但完整工序尚未核齐；先交责任岗核原件。'):status==='pending'?'发布结果未知，返回生产来源按原尝试查回执，不重复发布。':status==='unreleased'?'来源草稿尚无确认发布，先核独立批准和原回执。':status==='incomplete'?'原发布与来源明细尚未核齐，先核同一原件。':'尚未取得本会话生产来源，先返回来源工作区核对。';
 return <details className="intake-ai"><summary>AI 辅助核对 · 合成示意</summary><p>合成示意：尚未连接 AI 或排程服务，不能生成、采纳或冻结建议。当前仍由计划岗核对原来源。</p><p>{step}</p><ol><li><strong>确认资料范围：</strong>核对本次发布回执、来源分量和未齐条件。</li><li><strong>查看候选与依据：</strong>对照示例原文和建议；来源不足时不把示例写成当前生产单。</li><li><strong>人工决定：</strong>由计划岗核对原件与后继；冻结、审核和释放分别办理。</li></ol><details className="intake-ai-sample"><summary>查看一条合成对照示例</summary><p>独立演示，与当前生产单无关，不是已生成的分析结果。</p><dl><div><dt>示例原文</dt><dd>示例发布回执尚未与来源行对应</dd></div><div><dt>示例候选</dt><dd>先核原回执后再接收排程</dd></div><div><dt>处理状态</dt><dd>待人工核对，未采纳</dd></div></dl><IntakeAiExampleChoice/></details><p>来源变化或读取权限变化时，需重新核对。本示意不读取、不保存、不改写当前生产单。</p></details>;
}
export default function ProductionPlanIntakeWorkspace({planning=false}) {
  const productionSource=useWorkspaceSnapshot('pln01-production-sources-v1');
  const read = readProductionPlanIntake(productionSource);
  return <main className="sources-workspace intake-workspace">
    <header className="sources-heading"><div><p className="sources-eyebrow">计划排程岗 · 生产单交接</p><h1>{planning?'生产单排程':'生产单排程接收'}</h1><details className="product-page-intro"><summary>页面简介</summary><p>沿本会话原发布回执核对生产单、来源分量和排程未齐条件。</p></details></div><DesignTool title="生产单排程接续来源"><p>沿本会话生产来源发布回执读取；冻结、仿真、独立审核、释放共用原账本，不连接正式MES服务。</p></DesignTool></header>{read.status!=='restricted'&&<IntakeAiHint status={read.status} operationsComplete={read.production?.complete}/>}
    {read.status !== 'confirmed' ? <section className="surface" role="status"><h2>{messages[read.status][0]}</h2><p>{messages[read.status][1]}</p><a className="button" href="#production-sources">返回生产来源</a></section> : <>
      <section className="surface intake-order"><div className="sources-section-heading"><h2>已发布来源的生产单</h2><span className="sources-state">沿原生产来源回执接收</span></div><dl className="facts sources-facts"><div><dt>生产单号</dt><dd>{read.productionOrderId}</dd></div><div><dt>原发布回执</dt><dd>{read.receiptId}</dd></div><div><dt>原发布时刻</dt><dd>{read.releasedAt}</dd></div><div><dt>原来源行数</dt><dd>{read.rows.length} 行</dd></div></dl>
      <h3>本单原来源分量</h3><div className="sources-table-scroll"><table><thead><tr><th>来源行编号</th><th>来源</th><th>原数量</th><th>订单分配或备库目的</th></tr></thead><tbody>{read.rows.map(row=><tr key={row.key}><td>{row.key}</td><td>{row.kind==='sales_order'?'客户订单':'备库'}</td><td>{row.quantity.value} {unitName(row.quantity.uomId)}</td><td>{row.kind==='sales_order'?<><span>{row.orderLineId}</span><small>原分配 {row.orderAllocationId}</small></>:<>{row.stockReason}<small>无订单分配</small></>}</td></tr>)}</tbody></table></div>
      <p className="inline-note">本单各来源行保留原分量。独立计划支数和重量未随本次交接提供，不按来源数量补成重量，也不套用其他工单的排程。</p>
      <details className="sources-original"><summary>核对原来源与发布时工程引用</summary><dl className="facts sources-facts">{Object.entries({工厂:read.engineering.site,产品:read.engineering.item,规格:read.engineering.spec,路线:read.engineering.route,物料清单:read.engineering.bom}).map(([label,ref])=><div key={label}><dt>{label}</dt><dd>{ref?.id??'未取得'} · 原版本 {ref?.expectedVersion??'未知'}</dd></div>)}</dl><pre>{JSON.stringify({sourceDraftId:read.sourceDraftId,draftRevisionId:read.draftRevisionId,sourceSnapshotDigest:read.sourceSnapshotDigest,releaseKey:read.releaseKey,rows:read.rows},null,2)}</pre></details></section>
      {read.production.complete?<section className="surface intake-order intake-operations"><div className="sources-section-heading"><h2>本单已生成工序</h2><span className="sources-state">原发布时生成{read.production.operations.length}道</span></div><div className="sources-table-scroll"><table><thead><tr><th>顺序</th><th>生产工序</th><th>计划数量</th><th>前序工序</th></tr></thead><tbody>{read.production.operations.map((op,i)=><tr key={op.id}><td>第{i+1}道</td><td>{op.name}</td><td>{op.plannedQuantity.value} {unitName(op.plannedQuantity.uomId)}</td><td>{op.predecessorOperationIds.length?op.predecessorOperationIds.map(id=>read.production.operations.find(x=>x.id===id)?.name??'前序未核齐').join('、'):'无前序工序'}</td></tr>)}</tbody></table></div><p className="inline-note">以上为这张生产单发布时生成的工序；订单与备库来源行另列，不代表工序数量。原发布回执不包含后续排程安排、资源预约或实际开工；本单排程办理结果见下方。</p><details className="sources-original"><summary>核对本单工序编号与原路线</summary><pre>{JSON.stringify(read.production,null,2)}</pre></details></section>:<section className="surface" role="status"><h2>完整工序尚未核齐</h2><p>原发布未提供完整工序出生记录，或工序与本单原路线、数量、前后序未对应；保原发布，不在接收页补造工序。</p></section>}
      <ProductionPlanningPreparation intake={read} productionSource={productionSource}/>
    </>}
  </main>;
}

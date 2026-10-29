import React from 'react';
import { useWorkspaceSnapshot } from '../../shared/WorkspaceSession';
import { readProductionPlanIntake } from './productionPlanIntake';
import './productionSources.css';
import './productionPlanIntake.css';
const missingInputs = [
  ['完整工序与前后序', '工程与计划岗', '本次发布回执未附完整工序清单和前后序，尚不能确定排程任务。'],
  ['当前工程有效性', '工程责任岗', '发布时引用不替代当前有效性，须重新核规格、路线、物料清单。'],
  ['人员、设备与模具条件', '班组与资源责任岗', '须取得本单当前资格、日历、能力与实际占用；不能借用另一案例。'],
  ['材料预算与质量用途', '物料与质量责任岗', '须取得本单完整材料、可用分量、用途限制和预算依据。'],
  ['冻结报告与排程批准', '计划与独立审批岗', '完整依据取得后再冻结、仿真和独立审批；生产来源批准不代排程批准。'],
];
const messages = {
  missing: ['尚未取得本会话的生产来源', '请从生产来源工作区核实已确认的发布结果。本页不会自行生成生产单。'],
  restricted: ['当前不能读取生产来源', '请联系权限责任岗恢复本次读取范围；原生产单和发布记录继续保留。'],
  pending: ['生产来源发布结果仍未知', '请返回生产来源，按原尝试查询确定回执；不能把未知结果排成待生产任务。'],
  unreleased: ['尚无已确认发布的生产单', '已保存来源草稿不代表已发布。先核本稿独立批准和原发布回执。'],
  incomplete: ['原发布结果与来源明细尚未核齐', '原回执、生产单或逐行来源未能准确对应。请交计划责任岗核清原件，不用其他工单补齐。'],
};
const unitName = unit => unit === 'DEMO-PLN01-UOM-PIECE' ? '支' : `原单位 ${unit}`;
export default function ProductionPlanIntakeWorkspace() {
  const read = readProductionPlanIntake(useWorkspaceSnapshot('pln01-production-sources-v1'));
  return <main className="sources-workspace intake-workspace">
    <header className="sources-heading"><div><p className="sources-eyebrow">计划排程岗 · 生产单交接</p><h1>生产单排程接收</h1><details className="product-page-intro"><summary>页面简介</summary><p>沿本会话原发布回执核对生产单、来源分量和排程未齐条件。</p></details></div><span className="sources-badge">本地合成交接</span></header>
    {read.status !== 'confirmed' ? <section className="surface" role="status"><h2>{messages[read.status][0]}</h2><p>{messages[read.status][1]}</p><a className="button" href="#production-sources">返回生产来源</a></section> : <>
      <section className="surface intake-order"><div className="sources-section-heading"><h2>待补齐排程依据的生产单</h2><span className="sources-state">来源已发布 · 尚未冻结排程</span></div><dl className="facts sources-facts"><div><dt>生产单号</dt><dd>{read.productionOrderId}</dd></div><div><dt>原发布回执</dt><dd>{read.receiptId}</dd></div><div><dt>原发布时刻</dt><dd>{read.releasedAt}</dd></div><div><dt>原来源行数</dt><dd>{read.rows.length} 行</dd></div></dl>
      <h3>本单原来源分量</h3><div className="sources-table-scroll"><table><thead><tr><th>来源行编号</th><th>来源</th><th>原数量</th><th>订单分配或备库目的</th></tr></thead><tbody>{read.rows.map(row=><tr key={row.key}><td>{row.key}</td><td>{row.kind==='sales_order'?'客户订单':'备库'}</td><td>{row.quantity.value} {unitName(row.quantity.uomId)}</td><td>{row.kind==='sales_order'?<><span>{row.orderLineId}</span><small>原分配 {row.orderAllocationId}</small></>:<>{row.stockReason}<small>无订单分配</small></>}</td></tr>)}</tbody></table></div>
      <p className="inline-note">本单各来源行保留原分量。独立计划支数和重量未随本次交接提供，不按来源数量补成重量，也不套用其他工单的排程。</p>
      <details className="sources-original"><summary>核对原来源与发布时工程引用</summary><dl className="facts sources-facts">{Object.entries({工厂:read.engineering.site,产品:read.engineering.item,规格:read.engineering.spec,路线:read.engineering.route,物料清单:read.engineering.bom}).map(([label,ref])=><div key={label}><dt>{label}</dt><dd>{ref?.id??'未取得'} · 原版本 {ref?.expectedVersion??'未知'}</dd></div>)}</dl><pre>{JSON.stringify({sourceDraftId:read.sourceDraftId,draftRevisionId:read.draftRevisionId,sourceSnapshotDigest:read.sourceSnapshotDigest,releaseKey:read.releaseKey,rows:read.rows},null,2)}</pre></details></section>
      {read.production.complete?<section className="surface intake-order intake-operations"><div className="sources-section-heading"><h2>本单已生成工序</h2><span className="sources-state">已取得{read.production.operations.length}道 · 尚未安排</span></div><div className="sources-table-scroll"><table><thead><tr><th>顺序</th><th>生产工序</th><th>计划数量</th><th>前序工序</th></tr></thead><tbody>{read.production.operations.map((op,i)=><tr key={op.id}><td>第{i+1}道</td><td>{op.name}</td><td>{op.plannedQuantity.value} {unitName(op.plannedQuantity.uomId)}</td><td>{op.predecessorOperationIds.length?op.predecessorOperationIds.map(id=>read.production.operations.find(x=>x.id===id)?.name??'前序未核齐').join('、'):'无前序工序'}</td></tr>)}</tbody></table></div><p className="inline-note">以上为这张生产单发布时生成的工序；订单与备库来源行另列，不代表工序数量。尚无排程安排、资源预约或实际开工。</p><details className="sources-original"><summary>核对本单工序编号与原路线</summary><pre>{JSON.stringify(read.production,null,2)}</pre></details></section>:<section className="surface" role="status"><h2>完整工序尚未核齐</h2><p>原发布未提供完整工序出生记录，或工序与本单原路线、数量、前后序未对应；保原发布，不在接收页补造工序。</p></section>}
      <section className="surface intake-next"><h2>本单排程还需取得</h2><div className="sources-table-scroll"><table><thead><tr><th>未齐依据</th><th>下一责任岗</th><th>当前办理提示</th></tr></thead><tbody>{missingInputs.filter((_,i)=>i!==0||!read.production.complete).map(([name,owner,note])=><tr key={name}><td>{name}</td><td>{owner}</td><td>{note}</td></tr>)}</tbody></table></div><p id="intake-freeze-reason" role="status">{read.production.complete?'本次已取得原生产来源及完整工序；其他当前排程依据仍未取得，暂不能冻结或释放。':'本次接收只取得原生产来源；完整排程输入尚未取得，暂不能冻结或释放。'}</p><div className="sources-actions"><button className="button primary" disabled aria-describedby="intake-freeze-reason">冻结本单排程输入（依据未齐）</button><a className="button" href="#production-sources">返回生产来源核对原件</a></div></section>
    </>}
  </main>;
}

import React, { useState } from 'react';
import { ArrowRight, ClipboardText, Info, Warning } from '@phosphor-icons/react';
import { useWorkspaceState } from '../../shared/WorkspaceSession';
import {DesignTool} from '../../shared/DesignReviewTools';
import './requestDraftPresentation.css';
import { createBusiness, hasUnsaved, identities, initialState, newLine, observations, queryOriginal, saveLocal, scenarioNotes, submitReadiness, validate } from './requestDraftModel';

const purposes = { production: '生产用料', maintenance: '设备维修', office: '办公用途', other: '其它明确用途' };
export default function RequestDraftWorkspace() {
  const [state, setState] = useWorkspaceState('Q4.P12.01.author.v1', initialState);
  const [scenario, setScenario] = useState('ready');
  const [details, setDetails] = useState(null);
  const [readyView, setReadyView] = useState(false);
  const denied = scenario === 'denied', locked = denied || Boolean(state.pending);
  const current = state.saved.at(-1);
  const errors = validate(state), selected = state.saved.find(x => x.draftVersion === state.historyVersion) || current;
  const dirty = hasUnsaved(state);
  const patch = update => setState(s => ({ ...s, ...update }));
  const linePatch = (key, update) => setState(s => ({ ...s, lines: s.lines.map(l => l.clientLineKey === key ? { ...l, ...update } : l) }));
  const save = () => { setState(s => saveLocal(s, { scenario })); setReadyView(false); };
  return <section className="surface buy-author" aria-labelledby="buy-author-title">
    <div className="buy-section-head"><div><span className="buy-eyebrow">BUY-01 · 申请人 / 部门编制</span><h2 id="buy-author-title"><ClipboardText size={23}/>采购申请编制</h2><p>逐行填写物料、用途、数量单位和需要日。保存草稿后，仍需校验与独立许可才能提交数量核准。</p></div><DesignTool title="采购申请编制验证条件"><div className="buy-author buy-author-test"><label className="buy-author-case">本地演练条件<select aria-label="申请编制演练条件" value={scenario} onChange={e => { setScenario(e.target.value); setDetails(null); }}>{Object.entries(scenarioNotes).map(([key, text]) => <option key={key} value={key}>{({ ready:'观察可读', missing:'缺工单来源', stale:'来源过期', conflict:'当前头冲突', denied:'读取撤权', offline:'离线保留编辑', lost:'保存回显丢失' })[key]}</option>)}</select></label></div></DesignTool></div>
    <div className="buy-summary"><Info size={19}/><span>合成申请案例。保存的是申请草稿，尚未提交数量核准，不产生采购单。</span></div>
    <p className="buy-author-condition" role="status">{scenarioNotes[scenario]}</p>
    {denied ? <div className="buy-author-block"><Warning size={23}/><h3>读取范围已撤回</h3><p>正文、原观察与历史均已遮蔽。原未知键继续保留；恢复本例读取条件后才能读回。</p>{state.pending && <code>{state.pending.key}</code>}</div> : <>
      <div className="buy-author-top"><div><small>申请场地</small><strong>{observations.site.label}</strong><details className="buy-author-reference"><summary>查看场地来源版本</summary><code>{observations.site.expectedVersion}</code></details></div><div><small>当前编制状态</small><strong>{state.pending ? '原保存回显未知' : current ? `本地版本 ${current.draftVersion}${dirty ? ' · 有未保存编辑' : ' · 已保存'}` : '尚未保存新稿'}</strong><span>{state.lines.length} 行 · 单位、工单与价格各自保留</span></div><button className="button" onClick={() => setDetails(details === 'observations' ? null : 'observations')}>查看本例来源观察</button></div>
      <fieldset disabled={locked} className="buy-author-fields"><legend className="sr-only">申请完整编制</legend>
        <div className="buy-form-row"><label>主体业务日<input aria-label="申请主体业务日" type="date" value={state.businessDate} onChange={e => patch({ businessDate: e.target.value })}/></label><label>申请日期<input type="date" value={state.requestedOn} onChange={e => patch({ requestedOn: e.target.value })}/></label></div>
        <div className="buy-author-lines">{state.lines.map((l, i) => <article className="buy-author-line" key={l.clientLineKey}>
          <header><div><small>申请行 {i + 1}</small><h3>{purposes[l.purpose]} · {observations.items.find(x => x.id === l.itemId)?.label}</h3><details className="buy-author-reference"><summary>查看行标识</summary><code>{l.clientLineKey}</code></details></div><button className="button" disabled={state.lines.length <= 1 || locked} onClick={() => patch({ lines: state.lines.filter(x => x.clientLineKey !== l.clientLineKey) })} aria-label={`移除 ${l.clientLineKey}`}>移除此行</button></header>
          <div className="buy-author-form-grid">
            <label>物料<select value={l.itemId} onChange={e => { const item = observations.items.find(x => x.id === e.target.value); linePatch(l.clientLineKey, { itemId: item.id, uomId: item.uomId, price: '', priceUomId: '' }); }}>{observations.items.map(x => <option key={x.id} value={x.id}>{x.label} · v{x.expectedVersion}</option>)}</select></label>
            <label>明确用途<select value={l.purpose} onChange={e => linePatch(l.clientLineKey, { purpose: e.target.value, productionOrderId: e.target.value === 'production' ? observations.productionOrders[0].id : '' })}>{Object.entries(purposes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label>申请量<input aria-label={`${l.clientLineKey}申请量`} inputMode="decimal" value={l.quantity} onChange={e => linePatch(l.clientLineKey, { quantity: e.target.value })}/><small>最多6位小数；不得填0或静默四舍五入。</small></label>
            <label>数量单位<select value={l.uomId} onChange={e => linePatch(l.clientLineKey, { uomId: e.target.value })}>{observations.units.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
            <label>需求日期<input type="date" value={l.neededOn} onChange={e => linePatch(l.clientLineKey, { neededOn: e.target.value })}/></label>
            {l.purpose === 'production' ? <label>生产来源（逐行保留）<select value={l.productionOrderId} onChange={e => linePatch(l.clientLineKey, { productionOrderId: e.target.value })}>{observations.productionOrders.map(x => <option key={x.id} value={x.id}>{x.label} · v{x.expectedVersion}</option>)}</select></label> : <div className="buy-author-explain">非生产用途不携带生产工单；维修或办公需求不能凭空借用生产来源。</div>}
            <label>意向供方（可不指定）<select value={l.supplierId} onChange={e => linePatch(l.clientLineKey, { supplierId: e.target.value })}><option value="">未指定；不是缺失即默认批准</option>{observations.suppliers.map(x => <option key={x.id} value={x.id}>{x.label} · v{x.expectedVersion}</option>)}</select></label>
            <label>币种<select value={l.currencyCode} onChange={e => linePatch(l.clientLineKey, { currencyCode: e.target.value })}><option value="CNY">人民币（CNY）</option></select></label>
            <label>参考价格（空白表示未提出）<input aria-label={`${l.clientLineKey}参考价格`} inputMode="decimal" value={l.price} onChange={e => linePatch(l.clientLineKey, { price: e.target.value })}/><small>留空表示未提出参考价；填写0表示明确零价，正式价格仍须独立核对。</small></label>
            <label>参考计价单位<select value={l.priceUomId} onChange={e => linePatch(l.clientLineKey, { priceUomId: e.target.value })}><option value="">未指定</option>{observations.units.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
          </div>
        </article>)}</div>
        <button className="button" disabled={state.lines.length >= 500 || locked} onClick={() => patch({ lines: [...state.lines, newLine(state.nextLine)], nextLine: state.nextLine + 1 })}>添加独立需求行</button>
        <label className="buy-author-reason">本次编制 / 修订原因<textarea rows={3} value={state.reason} onChange={e => patch({ reason: e.target.value })}/><small>非生产例外在原因和用途内说明；本页没有无计划自动放行或已买补手续再采购。</small></label>
      </fieldset>
      {errors.length > 0 && <div className="buy-error" role="alert"><strong>先补齐本次编制</strong><ul>{errors.map(e => <li key={e}>{e}</li>)}</ul></div>}
      <div className="buy-author-actions"><button className="button primary" onClick={save} disabled={Boolean(state.pending)}>{current ? '保存完整修订（本地）' : '保存申请新稿（本地）'}<ArrowRight size={18}/></button><button className="button" onClick={() => setReadyView(v => !v)}>检查提交前准备</button><button className="link" onClick={() => setDetails(details === 'business' ? null : 'business')}>查看完整字段与来源</button></div>
      <p className="buy-footnote">不同工单拆独立稳定行。三行不合并成一个“总采购量”，kg与件不相加；正式采购需求分配属于后续准确动作。</p>
      {readyView && <div className="buy-author-block"><h3>尚不能提交正式数量核准</h3><ul>{submitReadiness(state).map(t => <li key={t}>{t}</li>)}</ul><p>下一责任：当前校验服务与独立转换批准岗。收到准确原材料后按同一草稿版本重核；这里不生成报告ID、许可或submitted结果。</p><details><summary>提交动作与结果要求</summary><p>{identities.submit.unit} / {identities.submit.av}</p><p>B仅含businessDate、reason、payload.draft、contentDigest、validationReportId。成功R需submitted申请、全行lineMappings、procurementOrderCreated=false及实际committedBusinessObjects。尚未生成该R。</p></details></div>}
      {details === 'business' && <details open className="buy-author-code"><summary>精确业务字段（本地观察预览，非完整五角色可执行B/R）</summary><p>{(current ? identities.revise : identities.create).command} · {current ? identities.revise.av : identities.create.av}</p><pre>{JSON.stringify(createBusiness(state), null, 2)}</pre><p>摘要用途：完整payload（去掉修订定位字段）的本地canonical SHA-256。不是已发行codec/服务签名。五角色逻辑仍需沿采用闭包校核，不能仅替换业务ref。</p></details>}
      {details === 'observations' && <details open className="buy-author-code"><summary>Q4具名合成观察及完整引用角色</summary><p>这些ID仅为合成观察身份，不产生授权或批准。普通原件若参与后续询报价，须带documentRevisionId/documentId/observedLifecycleVersion/sha256/byteSize；本申请Schema不接受新增原件字段。</p><pre>{JSON.stringify({ observations, referenceObservationsNotRawRows: (selected?.references || []), pendingReferences: !selected ? '尚无保存引用；保存后显示逐行引用定位（不冒domain_draft_reference原行）' : undefined }, null, 2)}</pre></details>}
      {state.saved.length > 0 && <section className="buy-author-history" aria-labelledby="buy-author-history"><h3 id="buy-author-history">已保存申请版本</h3><div className="buy-author-history-tabs">{state.saved.map(r => <button className="button" key={r.key} aria-pressed={selected?.key === r.key} onClick={() => patch({ historyVersion: r.draftVersion })}>v{r.draftVersion}{r.key === current.key ? ' 当前版' : ' 历史'}</button>)}</div>{selected && <><p>正在阅读 v{selected.draftVersion} / {selected.body.lines.length}行 · {selected.key === current.key ? '当前保存版本' : '历史只读，不回写编辑器'}</p>{dirty&&<p className="buy-author-dirty-note" role="status">上方有未保存编辑；此处仍为已保存版本 {selected.draftVersion}。</p>}<p className="buy-author-snapshot-note">下方读取所选已保存版本；上方未保存的编辑不改变这份记录。</p><div className="buy-author-snapshot" aria-label="已保存逐行需求">{selected.body.lines.map((row,index)=><article key={row.clientLineKey}><small>已保存行 {index+1} · {purposes[row.purpose]}</small><h4>{observations.items.find(x=>x.id===row.item.id&&x.expectedVersion===row.item.expectedVersion)?.label||'物料名称待核'}</h4><strong>{row.quantity.value} <span>{observations.units.find(x=>x.id===row.quantity.uomId)?.label||'单位待核'}</span></strong><p>需要日：{row.neededOn}</p><p>{row.requestedUnitPrice===undefined?'未提出参考价':`参考价：${row.requestedUnitPrice} ${row.currencyCode} / ${observations.units.find(x=>x.id===row.requestedPriceUomId)?.label||'单位待核'}`}</p></article>)}</div><p>原因：{selected.reason}</p><details><summary>查看这版保存依据与完整字段</summary><code className="buy-author-digest">{selected.contentDigest}</code><pre>{JSON.stringify(selected, null, 2)}</pre></details></>}</section>}
    </>}
    {state.pending && <div className="buy-author-block"><h3>原保存回显未知 · 编辑已冻结</h3><p>只查询原身份和原键。场景切换、not_found或离线都不授权另起保存。</p><code>{state.pending.key}</code><button className="button" onClick={() => setState(s => queryOriginal(s, !denied && scenario !== 'offline'))}>查询原保存记录</button></div>}
    {state.lastNotice && <p role="status" className="buy-author-notice">{state.lastNotice}</p>}
    <details className="buy-author-boundary"><summary>本包效力、六端适用与后继责任</summary><p>专业桌面/Web：完整编制与逐行核对；移动端：只读审阅和补证任务，当前仍为响应式编制稿，尚未完成独立移动岗位验收；触摸端：本任务无实物扫描动作；管理端：查看缺口与责任，不代申请人改稿；设备观察端：无本申请写权限。以上为适用设计，不是当前账号授权。</p><p>AI可以解释逐行来源与缺项、准备建议，不能伪造工单、校验报告、批准或替人提交。KB-D06/KB-R13/KB-R14与RPT-010后续消费仍待逐库/逐族验收。普通原件与结构化条款分角色，表面ID齐全不能当作受信来源齐全。</p></details>
  </section>;
}

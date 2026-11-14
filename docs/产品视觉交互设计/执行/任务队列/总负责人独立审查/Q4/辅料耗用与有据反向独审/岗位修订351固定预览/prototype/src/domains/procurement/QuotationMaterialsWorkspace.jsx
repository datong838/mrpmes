import React, { useState } from 'react';
import { Info, Warning, FileText } from '@phosphor-icons/react';
import { useWorkspaceState } from '../../shared/WorkspaceSession';
import { candidateBusiness, compareQuoteBodies, loadQuoteEvent, ordinaryReference, probeQuotation, sourceAlignmentErrors, quotationErrors, quotationInitial, quoteBody, quoteConditions, quoteEvents, quoteIdentity, quoteMaterial, quoteOriginal, readQuotationOriginal, saveQuotationCandidate, scopeLine, termsReference, quotationAccess, setQuotationCondition } from './quotationModel';

export default function QuotationMaterialsWorkspace() {
  const [s, set] = useWorkspaceState('Q4.P12.02.materials.v1', quotationInitial);
  const [open, setOpen] = useState(false);
  const access=quotationAccess(s),condition=access.condition;
  const [panel, setPanel] = useState(null), [quantity, setQuantity] = useState('500.000000'), [at, setAt] = useState('2026-10-27T09:00:00+08:00');
  const [compareMode, setCompareMode] = useState('same');
  const hidden = condition === 'denied'||!access.hasOwner||!access.cursorMatches, locked = hidden || Boolean(s.pending);
  const patch = update => set(x => ({ ...x, ...update }));
  const patchScope = (key, update) => set(x => ({ ...x, scopes:x.scopes.map(v => v.clientLineKey === key ? { ...v, ...update } : v) }));
  const errors = quotationErrors(s), matched = probeQuotation(s, quantity, at);
  const latest = s.candidates.at(-1), selected = s.candidates.find(x => x.version === s.selectedVersion) || latest;
  const leftBody = s.candidates[0]?.body || quoteBody(s);
  const rightBody = JSON.parse(JSON.stringify(latest?.body || quoteBody(s)));
  for (const row of rightBody.scopes) Object.assign(row, compareMode==='currency'?{currencyCode:'USD'}:compareMode==='tax'?{taxBasis:'exclusive'}:compareMode==='uom'?{priceUomId:quoteMaterial.piece}:{});
  if(compareMode==='terms')rightBody.terms.sha256='0'.repeat(64);
  const comparison = !latest && sourceAlignmentErrors(s).length ? {comparable:false,explanation:'当前未保存解释与原件不一致，先处理来源诊断。'} : compareQuoteBodies(leftBody,rightBody,quantity,at);
  return <section className="surface buy-quote-materials" aria-labelledby="buy-quote-materials-title">
    <div className="buy-section-head"><div><span className="buy-eyebrow">BUY-01 · 采购员 / 商业审阅岗</span><h2 id="buy-quote-materials-title"><FileText size={23}/>把来价原件、价档和许可分开核对</h2><p>接收原件 → 编制全部价档 → 核对完整来源与当前范围 → 独立商业审核 → 采购采用。每一步保留自己的证据。</p></div><button className="button" aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? '收起来价核对' : '展开来价核对'}</button></div>
    {open && <>
      <div className="buy-summary"><Info size={19}/><span>独立合成来价案例。这里保存资料候选，不登记正式报价、不产生许可或改价；下方原商业审核代表保留独立案例。</span></div>
      <label className="buy-quote-condition">本地读取 / 保存条件<select aria-label="来价材料演练条件" value={condition} onChange={e => { set(setQuotationCondition(s,e.target.value)); setPanel(null); }}>{Object.entries(quoteConditions).map(([key]) => <option key={key} value={key}>{({ready:'合成原件可读',denied:'读取撤权',missing:'原件缺失',changed:'原件观察变化',conflict:'最新来价冲突',offline:'离线',lost:'保存回显丢失'})[key]}</option>)}</select></label><p className="buy-author-condition" role="status">{quoteConditions[condition]}</p>
      {hidden ? <div className="buy-author-block"><Warning size={22}/><h3>{access.hasOwner&&access.cursorMatches?'商业资料读取已撤回':'原会话保存依据或当前定位不可读'}</h3><p>原件、条款、全部价档和候选历史均已遮蔽。保留原未知键；不从旧公开对象重建原包或恢复读取权。</p></div> : <>
        <div className="buy-quotation-progress"><div><small>最新资料候选</small><strong>{latest ? `v${latest.version}` : '尚无保存候选'}</strong><span>保存候选不会推进许可头版本</span></div><div><small>正式现行许可</small><strong>尚未取得</strong><span>没有独立审核决定或可采购采用范围</span></div><div><small>历史采购 / 实收</small><strong>没有重价</strong><span>未来报价不覆盖既有商业事实</span></div></div>
        <fieldset className="buy-quote-fieldset" disabled={locked}><legend>这次来价从哪里来</legend>
          <label>具名供方来源事件<select aria-label="选择具名来价事件" value={s.sourceEventKey} onChange={e => set(x => loadQuoteEvent(x,e.target.value))}>{quoteEvents.map(x => <option key={x.key} value={x.key}>{x.reference} · {x.key}</option>)}</select><small>明确切换合成原稿后载入完整价档；不能随机改事件键重报同一次来价。</small></label>
          <div className="buy-form-row"><label>本地报价资料编号<input value={s.quoteNo} readOnly={Boolean(latest)} onChange={e => patch({quoteNo:e.target.value})}/></label><label>原接收时间（含时区）<input value={s.receivedAt} readOnly/></label></div>
          <div className="buy-author-explain">主动来价：{s.originReason} 本例没有受邀询价修订或询价行，相关字段保持明确NULL。</div>
          <label>本次核对原因<textarea rows={2} value={s.reason} onChange={e => patch({reason:e.target.value})}/></label>
          <div className="buy-quote-document-actions"><button type="button" className="button" onClick={() => setPanel(panel==='original' ? null : 'original')}>查看普通原件与五元引用</button><button type="button" className="button" onClick={() => setPanel(panel==='terms' ? null : 'terms')}>查看结构化条款角色</button></div>
          <div className="buy-author-lines">{s.scopes.map((x,i) => <article className="buy-author-line" key={x.clientLineKey}><header><div><small>{x.clientLineKey} · 全部价档中的第{i+1}档</small><h3>6063 铝棒 · {x.currencyCode} / kg</h3></div><button type="button" className="button" disabled={locked || s.scopes.length <= 1} onClick={() => patch({scopes:s.scopes.filter(v=>v.clientLineKey!==x.clientLineKey)})} aria-label={`移除价档 ${x.clientLineKey}`}>移除此档</button></header>
            <div className="buy-author-form-grid">
              <label>数量下限（含）<input aria-label={`${x.clientLineKey}数量下限`} inputMode="decimal" value={x.minQuantity} onChange={e=>patchScope(x.clientLineKey,{minQuantity:e.target.value})}/></label>
              <label>数量上限（不含）<input aria-label={`${x.clientLineKey}数量上限`} inputMode="decimal" value={x.maxQuantity ?? ''} onChange={e=>patchScope(x.clientLineKey,{maxQuantity:e.target.value})} disabled={locked || x.maxQuantityKind==='unbounded'}/></label>
              <label>上限含义<select value={x.maxQuantityKind} onChange={e=>patchScope(x.clientLineKey,{maxQuantityKind:e.target.value,maxQuantity:e.target.value==='unbounded'?null:'500.000000'})}><option value="bounded">有明确上限</option><option value="unbounded">明确无上限（本例缺政策）</option></select></label>
              <label>数量档基数<select value={x.tierBasis} onChange={e=>patchScope(x.clientLineKey,{tierBasis:e.target.value})}><option value="order_line_quantity">采购行数量</option><option value="order_item_total">采购单同物料总量</option></select></label>
              <label>原报价单价（最多4位小数）<input aria-label={`${x.clientLineKey}报价单价`} inputMode="decimal" value={x.unitPrice} onChange={e=>patchScope(x.clientLineKey,{unitPrice:e.target.value})}/></label>
              <label>用途<select value={x.purpose} onChange={e=>patchScope(x.clientLineKey,{purpose:e.target.value})}><option value="production">生产用途</option><option value="nonproduction">非生产用途</option><option value="general">一般用途</option></select></label>
              <label>生效起点（含，带时区）<input value={x.validFrom} onChange={e=>patchScope(x.clientLineKey,{validFrom:e.target.value})}/></label>
              <label>截止时点（不含，带时区）<input aria-label={`${x.clientLineKey}有效截止`} value={x.validUntil ?? ''} onChange={e=>patchScope(x.clientLineKey,{validUntil:e.target.value})} disabled={locked || x.validityEndKind==='open_ended'}/></label>
              <label>截止含义<select value={x.validityEndKind} onChange={e=>patchScope(x.clientLineKey,{validityEndKind:e.target.value,validUntil:e.target.value==='open_ended'?null:'2026-11-01T00:00:00+08:00'})}><option value="end_at">有明确截止</option><option value="open_ended">明确开放期限（本例缺政策）</option></select></label>
              <label>税率（0—1）<input value={x.taxRate} inputMode="decimal" onChange={e=>patchScope(x.clientLineKey,{taxRate:e.target.value})}/></label>
              <label>税基<select value={x.taxBasis} onChange={e=>patchScope(x.clientLineKey,{taxBasis:e.target.value})}><option value="inclusive">含税</option><option value="exclusive">未税</option></select></label>
              <label>原件位置<input value={x.sourceLocator} onChange={e=>patchScope(x.clientLineKey,{sourceLocator:e.target.value})}/></label>
            </div><details><summary>查看该价档全部准确字段</summary><pre>{JSON.stringify(x,null,2)}</pre></details>
          </article>)}</div>
          <button type="button" className="button" disabled={locked || s.scopes.length>=500} onClick={()=>patch({scopes:[...s.scopes,{...scopeLine(s.nextScope),minQuantity:'1000.000000',maxQuantity:'1500.000000',sourceLocator:'待补当前原件对应位置'}],nextScope:s.nextScope+1})}>添加独立价档</button>
        </fieldset>
        {panel==='original' && <div className="buy-author-code"><h3>普通原件 · {quoteOriginal(s).label}</h3><p>本例从实际UTF-8字符串重算SHA-256及字节数，生命周期观察以字符串保真；这些本地坐标不代文档服务的父子、当前状态与ACL核验。</p><pre>{quoteOriginal(s).bytes}</pre><pre>{JSON.stringify(ordinaryReference(s),null,2)}</pre></div>}
        {panel==='terms' && <div className="buy-author-code"><h3>结构化条款 · 单独的解释角色</h3><p>结构化Schema/修订/摘要三元组与普通原件五元组各司其职。本例条款未签发，运费与付款仍待责任岗确认，不凭JSON可读判商业批准。</p><pre>{JSON.stringify({reference:termsReference(),body:quoteMaterial.terms.body},null,2)}</pre></div>}
        {errors.length>0 && <div role="alert" className="buy-error"><strong>先处理完整来价的缺项</strong><ul>{errors.map(x=><li key={x}>{x}</li>)}</ul></div>}
        <div className="buy-author-actions"><button className="button primary" disabled={Boolean(s.pending)} onClick={()=>set(saveQuotationCandidate(s,{condition}))}>保存本地完整来价候选</button><button className="button" onClick={()=>setPanel(panel==='business'?null:'business')}>查看登记 / 追加字段预览</button><button className="link" onClick={()=>setPanel(panel==='admission'?null:'admission')}>正式登记还缺什么</button></div>
        {panel==='business' && <div className="buy-author-code"><h3>{latest?quoteIdentity.append.command:quoteIdentity.register.command} · 本地坐标预览</h3><p>存在完整业务字段不代表transport/source/writer准入；候选坐标不能冒真实quote/revision行。</p><pre>{JSON.stringify(candidateBusiness(s),null,2)}</pre></div>}
        {panel==='admission' && <div className="buy-author-block"><h3>尚不能登记、追加或变更正式许可</h3><ul><li>缺当前受准供方、法人/场地与同租户文档源、原件当前读取范围和角色解码登记。</li><li>缺真实quote根/最大revision序号/完整来源事件集合，不能只核许可头版本。</li><li>缺477公开命令修订与意图、485当前完整来源/IAM/政策及独立商业批准、全部writer准入。</li></ul><p>资料核对不授正式许可。新来价待审、现行许可、采购采用和历史采购/实收商业结果应分别读取。</p></div>}
        <section className="buy-quote-probe" aria-labelledby="buy-quote-probe"><h3 id="buy-quote-probe">按数量和时点核对适用价档</h3><div className="buy-form-row"><label>比较数量基数（kg）<input aria-label="来价比较数量" value={quantity} inputMode="decimal" onChange={e=>setQuantity(e.target.value)}/></label><label>业务时点（带时区）<input aria-label="来价比较时点" value={at} onChange={e=>setAt(e.target.value)}/></label></div><p role="status">{matched.error || (!matched.matches.length?'没有价档覆盖本次数量/时点；不取邻档价格。':matched.matches.map(x=>`${x.clientLineKey}：${x.unitPrice} ${x.currencyCode}/kg（仅资料匹配，未获采购许可）`).join('；'))}</p><p>下限与生效起点包含；上限与截止不包含。500.000000进第二档，1000.000000不在当前两档内。</p></section>
        <section className="buy-quote-probe"><h3>先同口径，再比较价格</h3><label>独立比较演练<select aria-label="报价可比性演练" value={compareMode} onChange={e=>setCompareMode(e.target.value)}><option value="same">首个候选与最新候选，同原口径</option><option value="currency">右侧币种不同</option><option value="tax">右侧税基不同</option><option value="uom">右侧计价单位不同</option><option value="terms">右侧条款不同</option></select></label><p role="status">{comparison.explanation}</p><p className="buy-footnote">此处比较已保存的首个与最新候选，不随未保存表单改价；不把不同币种税基换成“最低价”；固定汇率、换算、舍入与准入仍须准确来源。</p></section>
        {s.candidates.length>0 && <section className="buy-author-history" aria-labelledby="buy-quote-history"><h3 id="buy-quote-history">原来价候选与追加候选历史</h3><div className="buy-author-history-tabs">{s.candidates.map(x=><button key={x.key} className="button" aria-pressed={selected?.key===x.key} onClick={()=>patch({selectedVersion:x.version})}>候选v{x.version}{x.key===latest.key?' 最新':''}</button>)}</div><p>正式许可仍未取得；候选新增不意味着许可头+1。</p>{selected && <details><summary>查看候选v{selected.version}完整业务、原件引用与原键</summary><pre>{JSON.stringify(selected,null,2)}</pre></details>}</section>}
      </>}
      {s.pending && access.cursorMatches && <div className="buy-author-block"><h3>本地候选保存回显未知</h3><code>{s.pending.key}</code><p>原身份和完整输入已冻结；只查原键，不换供应商事件再造一次来价。</p><button className="button" onClick={()=>set(readQuotationOriginal(s,condition))}>查询原候选保存</button></div>}
      {s.pending && !access.hasOwner && <div className="buy-author-block"><h3>原会话未知键仅作旧观察保留</h3><code>{s.pending.key}</code><p>当前私有保存依据已不可读，不能验证这是当前待核包；不重签、不重建、不提供伪恢复查询。原状态保留，交有权原归档核查。</p></div>}
      {s.notice && <p role="status" className="buy-author-notice">{s.notice}</p>}
      <details className="buy-author-boundary"><summary>岗位接力、知识与端面边界</summary><p>采购桌面/Web编制完整资料；移动审阅适用性仍待独立端面核查；仓库/设备观察端不应取得完整供方价税原件。真实ACL应由服务裁字段，不能只靠隐藏组件。AI可解释同口径差异、准备询价草案，不能证实原件、发邮件或代独立审核。KB-D06/KB-R13/KB-R14及RPT-010缺价/在途后继仍需逐项证据。</p><p>正式review指定revision，reject仍追加决定但保旧active；revoke只能撤当前active；不能把旧被撤或替代修订原样重批复活。原件/许可纠正另存原历史，任何动作不重价既有订单或实收。</p></details>
    </>}
  </section>;
}

import QuoteReviewWorkspace from './QuoteReviewWorkspace';
import QuoteDraftWorkspace from './QuoteDraftWorkspace';
import { createPortal } from "react-dom";
import React, { useState, useEffect, useLayoutEffect, useRef, useId, useCallback } from "react";
import { X, ArrowRight, Info, ListChecks, Warning, Check } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { actions, roles, tasks, route, initialQuotationState, quotationReducer, current, capacity, lineContent, netAcceptance, priceSnapshot, businessError, status } from "./quotationModel";
import "./quotation.css";
function QotAiExampleChoice(){
 const [choice,setChoice]=useState(null);
 return <div className="qot-ai-choice"><strong>样例中的人工选择</strong><p>以下选择只改变样例显示，不采纳建议、不登记接受，也不代表报价已经发布。</p><div role="group" aria-label="报价样例处理方式"><button type="button" aria-pressed={choice==='reference'} onClick={()=>setChoice('reference')}>仅作参考</button><button type="button" aria-pressed={choice==='followup'} onClick={()=>setChoice('followup')}>交报价岗核对</button></div><p role="status">{choice==='reference'?'样例选择：仅作参考。':choice==='followup'?'样例选择：交报价岗核对。':'样例尚未选择。'}</p><small>仅保留在当前页面内存，重新载入后不保留。登记接受仍按原按钮办理。</small></div>;
}
function QotAiHint(){
 return <details className="qot-ai"><summary>AI 辅助核对 · 合成示意</summary><p>合成示意：尚未连接 AI 或报价服务，不能生成、采纳或提交建议。当前仍由报价编制核客户接受。</p><ol><li><strong>确认资料范围：</strong>核对本次任务、接受量和原接受目标。</li><li><strong>查看候选与依据：</strong>对照样例原文和建议；来源不足时不把样例写成已经接受。</li><li><strong>人工决定：</strong>由报价编制选择是否登记；订单确认另办。</li></ol><details className="qot-ai-sample"><summary>查看一条合成对照样例</summary><p>独立预览，与当前报价无关，不是已生成的分析结果。</p><dl><div><dt>样例原文</dt><dd>当前客户接受尚未在本示意中办理</dd></div><div><dt>样例候选</dt><dd>先核原响应后再决定</dd></div><div><dt>处理状态</dt><dd>待人工核对，未采纳</dd></div></dl><QotAiExampleChoice/></details><p>来源变化或读取权限变化时，需重新核对。本示意不读取、不登记、不改写当前报价。</p></details>;
}
let closeQuotationTip = null;
function Hint({ text: text2, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null), tipRef = useRef(null);
  const [position, setPosition] = useState({ left: 8, top: 8 });
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = ref.current?.getBoundingClientRect(), t = tipRef.current?.getBoundingClientRect();
      if (!r || !t) return;
      if (r.bottom < 0 || r.top > window.innerHeight) {
        setOpen(false);
        return;
      }
      const below = r.bottom + 10;
      setPosition({ left: Math.max(8, Math.min(r.left, window.innerWidth - t.width - 8)), top: Math.max(8, Math.min(below + t.height <= window.innerHeight - 8 ? below : r.top - t.height - 10, window.innerHeight - t.height - 8)) });
    };
    place();
    window.addEventListener("resize", place);
    document.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      document.removeEventListener("scroll", place, true);
    };
  }, [open]);
  const show = () => {
    closeQuotationTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeQuotationTip = close;
    const key = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      }
    };
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      if (closeQuotationTip === close) closeQuotationTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`quote-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && createPortal(<span ref={tipRef} id={id} role="tooltip" className="quote-tooltip" style={position}>{text2}</span>, document.body)}</span>;
}
function Detail({ title, close, children }) {
  const ref = useRef(null), id = useId();
  useEffect(() => {
    const previous = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key !== "Tab") return;
      const items = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')];
      if (!items.length) return;
      if (e.shiftKey && document.activeElement === items[0]) {
        e.preventDefault();
        items.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
        e.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      if (previous?.isConnected) previous.focus();
    };
  }, [close]);
  useEffect(() => {
    ref.current?.querySelector("button:not(:disabled)")?.focus();
  }, [title]);
  return <div className="quote-detail-layer"><div className="quote-scrim" aria-hidden="true" onClick={close} /><section className="quote-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>报价、接受与商业价 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="quote-close" aria-label="关闭报价详情" onClick={close}><X size={22} /></button></Hint></header><div className="quote-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="quote-fact"><small>{label}</small><strong>{children}</strong></div>;
}
function readableResult(data) {
  const labels = {
    actualAuthorEmployeeId: "报价编制人", quotedAt: "报价时间", validFrom: "有效期开始", validUntil: "有效期至",
    currencyCode: "币种", lines: "报价明细行", draft: "原草稿版本核对", contentDigest: "内容校验码",
    draftId: "草稿编号", draftVersion: "草稿版本", state: "办理结果", draftRevisionId: "草稿内容版本",
    quoteDraft: "待发布的草稿", quoteId: "正式报价编号", quoteRevisionId: "正式报价版本", lineMappings: "报价行对应关系",
    scopeId: "采用范围编号", scopeVersion: "范围版本", lifecycleEventId: "版本变更记录",
    quote: "报价单", targetKind: "接受对象类型", financialLine: "服务金额记录", amount: "本次金额",
    orderLine: "订单行", orderTermsRevisionId: "订单条款版本", quantity: "本次数量", acceptedAt: "客户接受时间",
    evidenceRevisionId: "客户回应原件", acceptanceId: "接受记录编号", priceSnapshotId: "价格快照编号",
    acceptanceVersion: "接受记录版本", capacityId: "报价余量编号", capacityVersion: "余量版本",
    acceptance: "对应的原接受", impactSnapshotId: "下游影响快照", downstreamResolutionReceiptIds: "下游处置回执",
    reversalId: "撤销记录编号", restoredQuoteBasisAmount: "恢复的原报价金额",
    scopeExpectedVersion: "原范围版本", replacementQuoteRevisionId: "替代版本",
    atomicityMode: "整批生效方式", instruction: "调价指令", selections: "涉及的报价组", batchId: "调价批次编号", groups: "各组结果",
    items: "同步明细", syncId: "同步记录编号", effectiveFrom: "生效开始", partnerRole: "客户角色",
    pricePurpose: "价格用途", sourceKind: "价格来源", pricingMode: "计价方式", unitPrice: "单价",
    priceUomId: "计价单位", scopeKind: "适用范围类型", scopeQuantity: "适用数量", taxBasis: "计税方式",
    taxRate: "税率", pieceSurcharge: "每件附加费", target: "工艺价目标", previousTermsId: "原条款版本",
    priceId: "工艺价编号", revisionId: "条款版本", priceVersion: "价格版本", pieceSurchargeId: "附加费编号",
  };
  const entries = Object.entries(data || {});
  return <><dl className="quote-source">{entries.map(([k, v]) => <React.Fragment key={k}><dt>{labels[k] || k}{labels[k] && <small>（原始字段 {k}）</small>}</dt><dd>{v === null || v === undefined || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v)}</dd></React.Fragment>)}</dl><details className="quote-line-detail"><summary>查看原始记录</summary><pre>{JSON.stringify(data, null, 2)}</pre></details></>;
}
export function ReversalPreparation({ c, field }) {
  const original = c.acceptances[0];
  if (!original) return <section className="quote-reversal-preparation"><h3>先明确原接受与本次撤销</h3><p className="quote-block">本任务尚无实际原接受，不能撤销未发生的分量。先读取或登记真实原接受，不使用隐藏默认值。</p></section>;
  const net = netAcceptance(c, original), service = original.amount !== null, cap = capacity(c);
  return <section className="quote-reversal-preparation"><h3>先明确原接受与本次撤销</h3><div className="quote-compare"><Fact label="本次操作的原接受">{original.id}<small>原价格快照 {original.snapshotId} / 当前接受版本 {original.version}</small></Fact><Fact label="原接受当前尚未撤销">{service ? net.amount + " CNY（原报价basis金额）" : net.quantity + " 支"}<small>{service ? "service_debt：按原金额，无quantity" : "order：按原真实支数，无amount"}</small></Fact></div><div className="quote-form">{service ? field("本次撤销原金额（CNY；最多4位）", "reverseAmount") : field("本次撤销原数量（支；最多6位）", "reverseQuantity")}</div><p className="quote-note">本次将对上述原接受撤销{service ? c.form.reverseAmount + " CNY原basis金额" : c.form.reverseQuantity + "支"}，不是撤销全部接受。原价{original.unitPrice === null ? "为固定总额、无单位价" : original.unitPrice + " CNY/支"}，税口径{original.taxBasis} / 原税率{original.taxRate}保持；按原净/税/毛分量恢复，不按当前价重算或退款。</p><p>当前报价源净剩余 {cap.remaining ?? "未知"}{service ? "元" : "支"}；真实目标独立净剩余 {cap.targetRemaining ?? "未知"}{service ? "元" : "支"}。修改本次数量/金额会清本轮查阅与效力确认，必须重新核本步。</p>{net.zeroClosed && <p className="quote-block">原真实0金额承诺已经闭合，不再重复撤销。</p>}</section>;
}
function PartialAcceptanceExample() {
  const [choice, setChoice] = useState('product');
  const product = choice === 'product';
  return <details className="quote-line-detail"><summary>查看部分采纳样例</summary><p>本地样例：客户可分别考虑型材和检测服务；选择仅切换展示，不登记客户接受。</p><div role="group" aria-label="比较报价项目"><button type="button" className="button secondary" aria-pressed={product} onClick={() => setChoice('product')}>型材报价</button><button type="button" className="button secondary" aria-pressed={!product} onClick={() => setChoice('service')}>检测服务</button></div><div className="quote-compare" aria-live="polite"><Fact label="报价项目">{product ? '型材' : '检测服务'}</Fact><Fact label="价格方式">{product ? '32.12345678 CNY/支 · 不含税' : '1,000 CNY · 固定总额 · 不含税'}</Fact><Fact label="样例采纳范围">{product ? '100 支报价中仅考虑 20 支' : '单独考虑服务金额，不换算件数'}</Fact><Fact label="当前结果">仅比较，尚未登记客户接受</Fact></div><details><summary>并列查看两项报价</summary><table><thead><tr><th>报价项目</th><th>价格方式</th><th>样例采纳范围</th></tr></thead><tbody><tr><td>型材</td><td>32.12345678 CNY/支 · 不含税</td><td>100 支中考虑 20 支</td></tr><tr><td>检测服务</td><td>1,000 CNY · 固定总额 · 不含税</td><td>单独考虑服务金额</td></tr></tbody></table></details><p>实际采纳需核客户响应和对应订单或服务资料；本样例不改报价、订单或收款。</p></details>;
}
function QuoteTable(){
  const [rows,setRows]=React.useState([
    {id:1,customer:'华辰制造',product:'铝型材 A-01（6063 · 6000mm）',process:'挤压 → 时效 → 切割',qty:'100',unit:'支',price:'32.12345678',due:'2026-11-28'},
    {id:2,customer:'华辰制造',product:'检测服务',process:'来料检验',qty:'1',unit:'项',price:'1000.00',due:'2026-12-05'},
  ]);
  const [saved,setSaved]=React.useState(false);
  const edit=(id,k,v)=>setRows(rs=>rs.map(r=>r.id===id?{...r,[k]:v}:r));
  const add=()=>setRows(rs=>[...rs,{id:Date.now(),customer:'华辰制造',product:'',process:'',qty:'',unit:'支',price:'',due:''}]);
  const del=(id)=>setRows(rs=>rs.filter(r=>r.id!==id));
  const amount=(r)=>{const n=Number(r.qty||0)*Number(r.price||0);return Number.isFinite(n)?n.toFixed(2):'—';};
  const total=rows.reduce((s,r)=>s+(Number(r.qty||0)*Number(r.price||0)||0),0).toFixed(2);
  const pre=[['customer','客户'],['product','产品'],['process','工艺'],['qty','数量'],['unit','单位'],['price','单价']];
  return <main className="qj-page">
    <header className="qj-page-head"><div><p>销售 / SAL-02 · 报价编制</p><h1>报价单 Q-2026-018</h1><span className="qj-badge" data-tone="warning">草稿 R7 · 待独立审价</span></div><a className="qj-btn" href="#workbench">返回我的工作</a></header>
    <dl className="qj-fieldgrid qj-docmeta">
      <div><dt>报价单号</dt><dd>Q-2026-018</dd></div>
      <div><dt>客户 / 法人</dt><dd>华辰制造 / A 法人</dd></div>
      <div><dt>币种 · 税口径</dt><dd>CNY · 未税（税率 0.13）</dd></div>
      <div><dt>首批交期</dt><dd>2026-11-28</dd></div>
    </dl>
    <div className="qj-titlebar"><h2>报价行项目</h2><span>共 {rows.length} 行 · 金额＝数量 × 单价（未税）</span></div>
    <div className="qj-table-wrap"><table className="qj-table">
      <thead><tr><th>客户</th><th>产品</th><th>工艺</th><th>数量</th><th>单位</th><th>单价</th><th>金额</th><th>交期</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}>
        {pre.map(([k,label])=><td key={k} data-label={label}><input className="qj-input" value={r[k]} onChange={e=>edit(r.id,k,e.target.value)} aria-label={label}/></td>)}
        <td data-label="金额"><strong>{amount(r)}</strong></td>
        <td data-label="交期"><input className="qj-input" value={r.due} onChange={e=>edit(r.id,'due',e.target.value)} aria-label="交期"/></td>
        <td data-label="操作"><button type="button" className="qj-link" onClick={()=>del(r.id)}>删除</button></td>
      </tr>)}</tbody>
      <tfoot><tr><td colSpan="6">合计（未税）</td><td><strong>{total} CNY</strong></td><td colSpan="2">共 {rows.length} 行</td></tr></tfoot>
    </table></div>
    {rows.length===0&&<p className="qj-empty">报价行项目为空。<button type="button" onClick={add}>新增行</button>后开始编制。</p>}
    <p className="qj-hint">改期 ≠ 改价（交期变更不动单价） · 未税与含税不可混算 · 价格待定保留空白，不写成 0 · 检测服务按「项」计，不折算支数</p>
    <footer className="qj-actions">
      <button type="button" onClick={add}>新增行</button>
      <button type="button" onClick={()=>setSaved(true)}>{saved?'草稿已保存':'保存草稿'}</button>
      <button type="button">提交审价</button><button type="button">退回上一岗</button><button type="button">预览报价单</button>
      <button type="button" className="qj-primary">提交发布 →</button>
    </footer>
  </main>;
}
export default function QuotationWorkspace(){return <QuoteTable/>;}
function __LegacyQuotationWorkspace() {
  const [reviewPreparationOpen,setReviewPreparationOpen]=useWorkspaceState("sales.quote.reviewPreparation.open.v1",false);
  const [completeDraftOpen,setCompleteDraftOpen]=useWorkspaceState("sales.quote.completeDraft.open.v1",false);
  const [state, dispatch] = useWorkspaceReducer("sales.quotation.workspace.v1", quotationReducer, initialQuotationState), [tab, setTab] = useWorkspaceState("sales.quotation.tab.v1", "task");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("accept"), [step, setStep] = useState(0), [search, setSearch] = useState(""), [taskFilter, setTaskFilter] = useState("all"), [selectedLine, setSelectedLine] = useState(null);
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "mount" });
  }, [dispatch]);
  const c = current(state), f = c.form, task = tasks.find((t) => t.id === c.id), cap = capacity(c), lines = lineContent(f), locked = !!c.unknown || c.role === "reader", edit = (patch) => dispatch({ type: "edit", patch });
  const filteredTasks = tasks.filter((t) => (taskFilter === "all" || t.kind === taskFilter) && t.title.includes(search.trim()));
  const field = (label, key) => <label className="quote-field">{label}<input value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  const pick = (label, key, options) => <label className="quote-field">{label}<select value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })}>{options.map(([v, n]) => <option value={v} key={v}>{n}</option>)}</select></label>;
  const act = (key) => <Hint text={actions[key][3]}><button className="button secondary" onClick={() => {
    setAction(key);
    setPanel("action");
  }}>{actions[key][0]}</button></Hint>;
  const open = (name, label, note) => <Hint text={note}><button className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={16} /></button></Hint>;
  const scopeLabel = { active: "未来采用范围有效", retired: "未来采用已退役", superseded: "由相容正式版取代" };
  if(reviewPreparationOpen)return <><button className="button secondary" onClick={()=>{setReviewPreparationOpen(false);setCompleteDraftOpen(false);}}>返回原报价任务工作区</button><QuoteReviewWorkspace onOpenDraft={()=>{setReviewPreparationOpen(false);setCompleteDraftOpen(true);}}/></>;
  if(completeDraftOpen)return <><button className="button secondary" onClick={()=>setCompleteDraftOpen(false)}>返回原报价任务工作区</button><button className="button secondary" onClick={()=>setReviewPreparationOpen(true)}>查看同稿审价发布准备</button><QuoteDraftWorkspace/></>;
  return <div className="quote-workspace"><div className="quote-main" inert={!!panel}>
 <header className="quote-heading"><div><small>销售 / SAL-02 · 报价编制与审价</small><h1>报价与审价</h1><p className="ui-state">当前：报价单 Q-2026-018 · 同稿审价中</p><div className="ui-filter"><label>单号／对象<input placeholder="输入单号或对象"/></label><label>状态<select><option>全部状态</option><option>待办理</option><option>已办结</option></select></label><button type="button">重置</button></div><div className="ui-panel-head"><span className="ui-badge" data-tone="warning">同稿审价中</span><span>共 1 条 · 按单号分别打开</span></div><div className="ui-actions"><button type="button">保存草稿</button><button type="button">提交</button><button type="button">退回</button><button type="button" className="ui-primary">预览</button></div></div><span className="quote-demo">交互原型 · 本地资料</span></header>
 <section className="surface quote-sheet" aria-label="报价要素与计价范围">
  <div className="quote-sheet-head"><div><h2>报价要素</h2><p>客户、产品、工艺、数量、单位、单价/金额与交期在同一张表内核对。</p></div><span className="quote-sheet-status">草稿 R7 · 待独立审价</span></div>
  <p className="quote-sheet-state">当前状态：草稿 R7 尚未独立审价，客户尚未接受；型材 100 支、检测服务 1 项，首批交期 2026-11-28。</p>
  {c.sourceComplete && !c.unknown ? <div className="quote-sheet-scroll"><table className="quote-sheet-table">
   <thead><tr><th>要素</th><th>当前填写</th><th>口径与边界</th></tr></thead>
   <tbody>
    <tr><td data-label="要素">客户</td><td data-label="当前填写">华辰制造 / A 法人 / CNY</td><td data-label="口径与边界">客户身份、收货地址与信用条件分岗核对；报价不代替订单确认。</td></tr>
    <tr><td data-label="要素">产品</td><td data-label="当前填写">铝型材 A-01（6063 · 6000mm）</td><td data-label="口径与边界">按固定规格版本报价；规格变更须重新核价。</td></tr>
    <tr><td data-label="要素">工艺</td><td data-label="当前填写">挤压 → 时效 → 切割（STEP-1）</td><td data-label="口径与边界">仅覆盖本工艺路线；外协、表面处理与加急另计。</td></tr>
    <tr><td data-label="要素">数量</td><td data-label="当前填写">型材 100 支；检测服务 1 项</td><td data-label="口径与边界">100 支为报价上限；超出部分不沿用本单价。</td></tr>
    <tr><td data-label="要素">单位</td><td data-label="当前填写">支 / 项</td><td data-label="口径与边界">服务按“项”计，不折算成支数，也不与型材数量相乘。</td></tr>
    <tr><td data-label="要素">单价/金额</td><td data-label="当前填写">32.12345678 CNY/支；1,000.00 CNY/项（未税）</td><td data-label="口径与边界">未税与含税不可混算；单价改动会使原审价批准失效。</td></tr>
    <tr><td data-label="要素">交期</td><td data-label="当前填写">首批 2026-11-28；尾批 2026-12-05（待客户确认）</td><td data-label="口径与边界">交期以订单承诺为准；改期不改单价。</td></tr>
   </tbody>
  </table></div> : <div className="quote-sheet-empty" role="status"><strong>报价要素尚未齐全</strong><p>客户、产品、工艺、数量、单位、单价/金额或交期缺少任一项时，不进入审价与发布；请先补齐固定来源。</p><small>当前没有可展示的完整报价表，不以 0 或空值代替待定。</small></div>}
  <div className="quote-sheet-scope"><strong>计价范围说明</strong><p>型材单价只覆盖 100 支以内的挤压、时效与切割；超过 100 支须按新报价重算。检测服务按 1 项固定总价计，不按支折算、不随型材数量比例变化。报价不含运费、模具费与加急费；价格待定时保留空白，不写成 0。</p></div>
 </section>
 {c.sourceComplete && !c.unknown && <section className="surface quote-review-overview" aria-label="报价明细概览"><div><small>当前事项的报价填写内容</small><h2>报价明细</h2><p>客户：明远门窗 · {f.currency || '币种待填写'} · {f.taxBasis === 'inclusive' ? '含税' : f.taxBasis === 'exclusive' ? '不含税' : '税口径待核'}</p></div><div className="quote-review-table"><table><thead><tr><th>报价项目</th><th>计价方式</th><th>计价范围</th><th>填写价格</th><th>查看</th></tr></thead><tbody><tr><td>型材</td><td>按支计价</td><td>{lines.find(line=>line.clientLineKey==='PROFILE-L1')?.quantityLimit?.value||'待核'} 支</td><td>{f.priceInputState === 'known' && f.unitPrice ? `${f.unitPrice} ${f.currency || '币种待填写'} / 支` : '待填写'}</td><td><button type="button" aria-pressed={tab==='prices'&&selectedLine==='PROFILE-L1'} onClick={()=>{setSelectedLine('PROFILE-L1');setTab('prices');requestAnimationFrame(()=>document.querySelector('.quote-editor')?.scrollIntoView({behavior:'smooth',block:'start'}));}}>{tab==='prices'&&selectedLine==='PROFILE-L1'?'正在查看型材':'查看型材明细'}</button></td></tr><tr><td>检测服务</td><td>固定总额</td><td>无量服务</td><td>{f.priceInputState === 'known' && f.totalAmount ? `${f.totalAmount} ${f.currency || '币种待填写'}` : '待填写'}</td><td><button type="button" aria-pressed={tab==='prices'&&selectedLine==='SERVICE-L2'} onClick={()=>{setSelectedLine('SERVICE-L2');setTab('prices');requestAnimationFrame(()=>document.querySelector('.quote-editor')?.scrollIntoView({behavior:'smooth',block:'start'}));}}>{tab==='prices'&&selectedLine==='SERVICE-L2'?'正在查看服务':'查看服务明细'}</button></td></tr></tbody></table></div><small>价格为本页填写样例，不代表已发布报价；切换事项后以该事项内容为准。</small></section>}
 <section className="surface quote-entry-card"><h2>报价单编制</h2><p>填写客户、报价明细与价格条件，查看报价版本。</p><button className="button secondary" onClick={()=>setCompleteDraftOpen(true)}>进入完整报价草稿</button></section>
 <section className="surface quote-entry-card"><h2>同稿审价与发布准备</h2><p>读原编制已收到的完整报价，核待补价与条件，按同一固定稿交独立责任。</p><button className="button secondary" onClick={()=>setReviewPreparationOpen(true)}>进入同稿审价发布准备</button></section>
 <div className="quote-toolbar"><label className="quote-field">当前办理岗位<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><p><Info size={18} />朱琳是这份报价的原编制人；换成本页当前岗位，不会改变报价上记录的编制人与报价时间。本页岗位仅用于查看，不授予真实办理权限。</p></div>
 <section className="ui-panel"><div className="ui-panel-head"><h2>办理全程</h2><span>按环节分别打开</span></div><section className="surface quote-route"><Hint text="把一件报价从整理到后续变化完整看清：报价口径→独立审价→正式发布→客户真实接受→受控变化。"><button className="quote-route-heading" onClick={() => setPanel("journey")}><ListChecks size={24} /><span><strong>办理前先看完整路线</strong><small>责任 · 原件 · 本步效力 · 后继</small></span></button></Hint><div className="quote-route-steps">{route.map(([title, before, after], i) => <Hint key={title} text={before + " " + after}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{title}</button></Hint>)}</div></section></section>
 <div className="quote-layout"><aside className="surface quote-queue"><h2>报价任务</h2><label className="quote-field">查找办理事项<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="接受、调价、原回执…" /></label><label className="quote-field">办理类型<select value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)}><option value="all">全部类型</option><option value="draft">报价编制</option><option value="publish">报价发布</option><option value="accept">客户接受</option><option value="reverse">接受撤销</option><option value="reprice">报价调整</option><option value="lifecycle">报价版本变更</option><option value="sync">销售工艺价同步</option><option value="terms">工艺销售条款</option></select></label><p role="status">显示 {filteredTasks.length} 项报价任务</p>{filteredTasks.length === 0 && <div><p>没有找到符合条件的报价任务；右侧仍显示上次选择的事项。</p><button type="button" className="button secondary" onClick={() => { setSearch(""); setTaskFilter("all"); }}>清除筛选</button></div>}{filteredTasks.map((t) => <Hint key={t.id} text={t.title + "：按原版本与明确角色办理，只完成本步，不扩大到订单或财务效果。"}><button className={"quote-task" + (c.id === t.id ? " selected" : "")} onClick={() => {
    dispatch({ type: "select", id: t.id });
    setTab("task");
  }}><small>{t.id === "terms" ? "独立工艺商业价子任务" : "报价与原接受"}</small><strong>{t.title}</strong><span>{status(state.cases[t.id])}</span></button></Hint>)}</aside>
 <div className="quote-content"><section className="surface quote-object"><div className="quote-title"><div><small>明远门窗 / A法人 / CNY</small><h2>{task.title}</h2></div>{open("source", "核固定原件与当前条件", "逐项核对：谁编制的报价、报价时间、全部报价明细、有没有独立审价批准，以及客户已接受的数量或金额和当前还能用的余量；不同岗位各看各的记录。")}</div><div className="quote-facts"><Fact label="采用固定版">{c.published ? "本任务正式R7" : c.draft ? "草稿版 " + c.draft.version : c.quoteRevision}<small>改版不影响客户已接受的数量和价格，也不改订单条款</small></Fact><Fact label="价税与原币">{f.currency} / {f.taxBasis === "exclusive" ? "未税口径" : "含税口径"}<small>原税率 {f.taxRate}；未税与含税金额不能混算</small></Fact><Fact label="当前范围">{c.unknown ? "发布结果待核实" : c.hasFormalQuote ? scopeLabel[c.scopeState] : "尚无正式采用范围"}<small>{c.hasFormalQuote ? "当前采用范围版本 " + c.scopeVersion : "新范围以正式发布结果为准"}；旧版本保留可查，但不再用于新订单</small></Fact><Fact label="报价源净剩余">{cap.remaining === null ? c.unknown || c.hasFormalQuote ? "当前未知" : "尚无正式容量" : cap.remaining + (c.targetKind === "order" ? "支" : "元（按原报价金额）")}<small>{c.targetKind === "order" ? "订单按实际支数计，不折算服务件数" : "检测服务按一笔总价计，不折算成支数"}</small></Fact></div></section>
 {c.unknown && <section className="surface quote-unknown"><h2>原发布结果未知</h2><p>{c.unknown.key} / {c.unknown.input}</p>{open("unknown", "只查原发布键", "未知不代表未执行，保原完整2行输入，不换价/换key再发布。")}</section>}
 <nav className="quote-tabs" aria-label="报价工作面">{[["task", "办理本任务"], ["prices", "明细口径与条件"], ["acceptance", "原接受与净容量"], ["history", "原结果与后继"]].map(([id, title]) => <Hint key={id} text={{ task: "按本步要办的事分别办理：编制、发布、接受、撤销各是一步，不合并成一个开关。", prices: "按支计价与固定总价分开填写；价格待定就先留空，'不限'、'待定'、'不适用'是三种不同情况，不能当成一回事。", acceptance: "客户接受时固定下来的单价、税率不变，和当前剩余量分开看；撤销按原价计算，不按今天的新价重算，余量恢复也不会让已停用的旧版本重新可用。", history: "查看本步实际填写内容、办理结果、被驳回的组和下一步由谁负责；发布不等于客户接受，接受也不等于订单已确认。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{title}</button></Hint>)}</nav>
 {tab === "task" && <section className="surface quote-editor">
 {["draft", "publish"].includes(task.kind) && <><h2>完整报价与独立审价依据</h2><div className="quote-form">{pick("报价编制人", "author", [["DEMO-EMP-ZHU", "朱琳 · 报价时在岗、有据可查"], ["CURRENT-LOGIN", "改用当前登录人（缺当时依据）"]])}{field("报价时间（quotedAt）", "quotedAt")}{field("报价有效期开始（含时区）", "validFrom")}{field("报价有效期至（validUntil）", "validUntil")}{field("业务日期", "businessDate")}{field("报价说明", "note")}{pick("价格是否已确定", "priceInputState", [["known", "价格已确定"], ["pending", "价格待定，先不填 0"]])}{pick("是否含税", "taxBasis", [["exclusive", "不含税（exclusive）"], ["inclusive", "含税（inclusive）"]])}{field("税率（按小数填写，如 0.13）", "taxRate")}{field("币种", "currency")}{field("型材单价（元/支，最多 8 位小数）", "unitPrice")}{field("检测服务总价（元，最多 4 位小数）", "totalAmount")}</div><div className="quote-price-summary"><Fact label="型材单价">{f.priceInputState === "known" ? f.unitPrice + " CNY/支" : "待定（暂不填单价）"}<small>本报价最多 100 支；不能拿服务总价倒算出单价</small></Fact><Fact label="检测服务总价">{f.priceInputState === "known" ? f.totalAmount + " CNY" : "待定（暂不填总价）"}<small>服务按一笔总价计，不折算成 1 件</small></Fact></div><p className="quote-note">报价编制人：{c.authorAtQuote}。本页样例只列两行：型材按支计价、最多 100 支；检测服务按一笔固定总价、不计数量。价格、税率或时间一旦改动，就不能沿用旧草稿的审价批准直接发布，须由独立审价岗重新批准。</p><div className="quote-actions">{act("create")}{act("revise")}{act("publish")}{open("approval", "看原审价与批准", "审价报告和批准记录针对的是当时那版全部明细和原编制人；不是在本页勾选一下就算批准。")}</div></>}
 {task.kind === "accept" && <><h2>记录真实客户接受</h2><PartialAcceptanceExample/><p>客户回应原件：Q-2026-018-R2；{c.targetKind === "order" ? "对应真实订单 MY-SO-L1 和固定条款 MY-TERMS-R4，本次按 20 支登记；登记接受不等于订单已确认。" : "对应客户服务金额记录 MY-SERVICE-DEBT-L1；这次接受只是确认价格来源，不会新增一笔欠款。"}</p><div className="quote-form">{c.targetKind === "order" ? field("本次客户接受量（支）", "acceptQuantity") : field("本次客户接受金额（元）", "acceptAmount")}{field("客户接受时间", "acceptedAt")}{pick("接受对应的订单或服务", "target", [["same", "同一客户/法人/币种的真实订单"], ["other", "另一客户或币种（不匹配，需核对）"], ["unresolved", "下游对象尚未确认（暂不可办理）"]])}</div><section className="quote-acceptance-preview" aria-live="polite"><h3>本次接受内容核对</h3><div className="quote-compare"><Fact label="接受内容">{c.targetKind === "order" ? (f.acceptQuantity || "待填写") + " 支" : (f.acceptAmount || "待填写") + " CNY"}</Fact><Fact label="接受目标">{f.target === "same" ? "同客户原目标" : f.target === "other" ? "另一客户或币种，需核对" : "下游目标待确认"}</Fact><Fact label="报价版本">{c.published ? "本任务正式R7" : c.draft ? "草稿版 " + c.draft.version : c.quoteRevision}</Fact><Fact label="报价源当前剩余">{cap.remaining === null ? "待核对" : cap.remaining + (c.targetKind === "order" ? " 支" : " 元")}</Fact><Fact label="记录状态">当前填写待核对</Fact></div><p>合成资料；当前剩余为填写前的报价来源数量或金额，并非提交后的结果。核对客户回应与接受范围后，再选择本页办理操作。</p></section><div className="quote-price-summary"><Fact label="本次记录的量">{c.targetKind === "order" ? "按实际支数登记，不记金额" : "按服务金额登记，不记支数"}</Fact><Fact label="报价源净剩余">{cap.remaining === null ? "未完整读取，未知" : cap.remaining + (c.targetKind === "order" ? "支" : "元")}<small>对应订单或服务的剩余：{cap.targetRemaining ?? "未知"}{c.targetKind === "order" ? "支" : "元"}；报价余量和它分开核对，未确认前不按 0 处理</small></Fact></div><p className="quote-note">员工本人也可能同时是客户，但员工工资、报销不属于对客户的应收款。客户接受记录、内部发布批准、订单商业条款和履约承诺各自独立、分别留存。</p><div className="quote-actions">{act("accept")}{act("reverse")}{open("handoff", "接受之后谁负责", "订单确认、实际履约和结算由各自岗位分别办理；登记接受不会自动新建订单、新增欠款或付款。")}</div></>}
 {task.kind === "reverse" && <><h2>原接受的部分撤销</h2><p>对应原接受记录 Q-2026-018-ACCEPT 和当时固定下来的价格、税率快照；同一笔接受累计可撤的量有上限，下游处置回执已备好、可查。</p><div className="quote-form">{c.targetKind === "order" ? field("本次撤销数量（支）", "reverseQuantity") : field("本次撤销金额（元）", "reverseAmount")}{pick("下游处置回执", "target", [["same", "已有完成回执，覆盖本次数量"], ["unresolved", "只有申请、结果未知（暂不可办理）"]])}</div><p className="quote-note">按当时价格快照的净额、税额、毛额分摊，最后一笔承担尾差，不按今天的新报价重算；余量恢复也不会让已停用或被替代的旧版本重新可用，且不自动退款。</p>{act("reverse")}</>}
 {task.kind === "reprice" && <><h2>逐报价分组的受控调价</h2><p>MY 型材原单价 32.12345678 元/支；HZ 组的计价单位不同，不能照搬 MY 的“每支加价”直接改价。原市场行情为 2026-10-25 固定版，不能刷新到今天尚不确定的数值。</p><div className="quote-form">{pick("调价方式", "method", [["unit_delta", "按每支加价（unit_delta）"], ["market_refresh", "按固定市场行情刷新（market_refresh）"], ["factor", "按比例系数调整（factor，暂未开放）"], ["total_replacement", "整单替换价格（total_replacement，暂未开放）"]])}{field("每支加价金额（元/支，最多 8 位小数）", "delta")}{pick("生效方式", "atomicity", [["per_quote", "各报价组分别生效（per_quote）"], ["atomic", "整批同时生效，不允许部分成功（atomic）"]])}</div><label className="quote-check"><input type="checkbox" checked={f.includeSecond} disabled={locked} onChange={(e) => edit({ includeSecond: e.target.checked })} />同时选择独立HZ报价组</label><label className="quote-check"><input type="checkbox" checked={f.marketPresent} disabled={locked} onChange={(e) => edit({ marketPresent: e.target.checked })} />使用本案例已有的固定市场行情资料（不新造行情、不新造批准）</label><p className="quote-note">不按市场行情刷新时，就不填行情资料。调价只生成新草稿和对应关系，已发布的正式报价、客户已接受的内容和订单条款都不跟着变。</p>{act("reprice")}{c.batch && <div className="quote-table-wrap"><table><thead><tr><th>原报价组</th><th>实际结果</th><th>原价 → 本次草稿价 / 失败责任</th></tr></thead><tbody>{c.batch.groups.map((g) => <tr key={g.groupId}><td>{g.sourceQuoteId}</td><td>{g.status === "generated" ? "已生成调价草稿" : "该组未通过"}</td><td>{g.draftId || g.errorCode}{c.batchDrafts?.find((d) => d.draftId === g.draftId) && <small>{c.batchDrafts.find((d) => d.draftId === g.draftId).oldUnitPrice} → {c.batchDrafts.find((d) => d.draftId === g.draftId).newUnitPrice} CNY/{c.batchDrafts.find((d) => d.draftId === g.draftId).uom}</small>}</td></tr>)}</tbody></table></div>}</>}
 {task.kind === "lifecycle" && <><h2>未来采用范围的生命周期</h2><div className="quote-form">{pick("替代用的已发布版本", "replacement", [["DEMO-QUOTE-MY-R6", "MY 正式 R6 · 同客户/法人/币种/范围"], ["DRAFT-R6", "未发布的草稿 R6（不可选用）"]])}</div><p>原报价 R5、当前采用范围版本 {c.scopeVersion}，以及客户已接受和下游影响记录都已备好；这一步只决定新订单还能不能采用这版，不会删掉旧价格、已接受内容或固定订单条款。</p><div className="quote-actions">{act("retire")}{act("supersede")}</div></>}
 {task.kind === "sync" && <><h2>报价组件到工艺销售价</h2><div className="quote-flow"><div>报价R5 / 挤压组件C1<br />12.12345678 CNY/支</div><ArrowRight /><div>真实工艺销售价目标<br />PROCESS-SALES-1 / 原版5</div></div><div className="quote-form">{field("生效开始时间", "validFrom")}{field("生效结束时间", "validUntil")}</div><p className="quote-note">这一步整批同时生效、不允许部分成功：所有明细要么一起完成、要么一起驳回。如果目标版本已被改动，整批驳回，不能只算成功一部分。同步销售价不会改动工资工价、库存数量或订单原价。</p>{act("sync")}{c.sync && <p className={c.sync.state === "completed" ? "quote-ready" : "quote-block"}>{c.sync.state === "completed" ? "已按选定范围同步到销售价" : "目标版本已变更，整批驳回，未同步"}</p>}</>}
 {task.kind === "terms" && <><h2>独立工艺商业条款</h2><p>客户 MY-001 / 销售用途 / 挤压工序 STEP-1；对应工艺销售价 PROCESS-SALES-1（版本 5），原条款 R5，独立批准的条款原件已备好。</p><div className="quote-form">{pick("价格来源", "termsSource", [["manual", "手工填价 · 已批准原件（manual）"], ["quote_component", "引用报价组件（quote_component，需另附来源与批准）"]])}{field("工艺单价（元/支，最多 8 位小数）", "termsPrice")}{field("适用数量上限（支）", "termsScope")}{field("每件附加费（元，最多 8 位小数）", "pieceSurcharge")}{field("生效开始时间", "validFrom")}{field("生效结束时间", "validUntil")}</div><p className="quote-note">本页是客户销售、手工填价、按支计价、限定数量的情形。每件附加费单独记录、单独加收，不悄悄并进单价；面向供应商的采购价、服务固定总价、不限数量等其它情形仍保留，本页不擅自扩展。</p>{act("terms")}</>}
 </section>}
 {tab === "prices" && <section className="surface quote-editor"><h2>逐行价格含义与条件</h2><div className="quote-table-wrap"><table><thead><tr><th>稳定行与用途</th><th>价格模式 / 范围</th><th>单位价</th><th>固定总额</th><th>原税口径</th></tr></thead><tbody>{lines.map((l) => <tr key={l.clientLineKey}><td><button type="button" className="quote-line-select" aria-pressed={selectedLine === l.clientLineKey} onClick={() => setSelectedLine(l.clientLineKey)}>{l.clientLineKey}</button><small>{l.itemId}</small></td><td>{l.priceMode === "fixed_unit" ? "按支计价 · 100 支以内" : "固定总额 · 无数量"}<small>{l.priceMode === "fixed_unit" ? "按每支单价结算，数量上限 100 支" : "按一笔总价结算，不计支数"}</small></td><td>{l.unitPrice ?? (l.priceMode === "manual_total" ? "不适用，非0" : "待定，非0")}</td><td>{l.totalAmount ?? (l.priceMode === "fixed_unit" ? "不适用，非0" : "待定，非0")}</td><td>{l.taxBasis === "exclusive" ? "不含税" : "含税"} / {l.taxRate}</td></tr>)}</tbody></table></div>{lines.filter((line) => line.clientLineKey === selectedLine).map((line) => <section className="quote-line-detail" aria-label="报价行详情" key={line.clientLineKey}><h3>{line.clientLineKey === "PROFILE-L1" ? "型材报价详情" : line.clientLineKey === "SERVICE-L2" ? "检测服务报价详情" : "报价行详情"} · {line.clientLineKey}</h3><p>产品或服务：{line.itemId}</p><p>价格：{line.priceMode === "fixed_unit" ? (line.unitPrice == null ? "待定" : line.unitPrice + " CNY/支") : (line.totalAmount == null ? "待定" : line.totalAmount + " CNY（固定总额）")}</p><p>适用范围：{line.priceMode === "fixed_unit" ? "实际 100 支" : "无量服务"} · {line.taxBasis === "exclusive" ? "不含税" : "含税"} / 税率 {line.taxRate}</p></section>)}<h3>报价条件的几种填写情况</h3><div className="quote-compare"><Fact label="材质与长度">6063 / 6000mm<small>已明确指定，按原定范围采用</small></Fact><Fact label="颜色">不限色<small>表示颜色不限，不是没填，也不是不适用</small></Fact><Fact label="单位重量">待定<small>暂时未知，不拿 0 来凑数换算</small></Fact><Fact label="表面膜厚/损耗条件">不适用<small>本项不适用，不是填 0，也不是漏填资料</small></Fact></div><h3>销售报价是怎么算出来的</h3><p>挤压报价组件 C1：12.12345678 元/支，对应实际工艺工序；组件只是销售报价的计价依据，不等于对外底价或成本。检测服务{f.totalAmount}按一笔固定总价结算，不能拿组件单价统一相乘去改这笔总价。</p>{open("precision", "查看本案例价税口径", "金额按 4 位小数、数量按 6 位、单价按 8 位小数登记；本例采用分层舍入，客户接受时记下的价格、税率、币种和单位不会被之后的新报价覆盖。")}</section>}
 {tab === "acceptance" && <section className="surface quote-editor"><h2>原接受与当前净效力</h2><div className="quote-price-summary"><Fact label="当前完整容量净已用">{cap.used === null ? "未知" : cap.used + (c.targetKind === "order" ? "支" : "元basis")}</Fact><Fact label="当前净剩余">{cap.remaining === null ? "未知" : cap.remaining + (c.targetKind === "order" ? "支" : "元basis")}<small>容量恢复不改变scope生命周期</small></Fact></div>{c.acceptances.map((a) => {
    const net = netAcceptance(c, a);
    return <article className="quote-history" key={a.id}><h3>{a.id}</h3><div className="quote-compare"><Fact label="原接受分量">{a.quantity === null ? a.amount + "元（无quantity）" : a.quantity + "支（无amount）"}<small>原snapshot {a.snapshotId}</small></Fact><Fact label="当前净分量">{net.quantity === null ? net.amount + "元" : net.quantity + "支"}<small>{net.zeroClosed ? "真实0承诺已闭合，不能再撤" : net.reversed ? "已有原身份反向" : "原接受仍有效"}</small></Fact><Fact label="原单位价 / 原税">{a.unitPrice === null ? "固定总额，无单位价" : a.unitPrice + " CNY/支"}<small>{a.taxBasis} / {a.taxRate}</small></Fact><Fact label="原价税金额">净{a.net} / 税{a.tax} / 毛{a.gross}<small>不可变原值，不随新报价重算</small></Fact></div></article>;
  })}{!c.acceptances.length && <p>本任务尚无独立原接受；发布不默认有客户回应。</p>}{c.reversals.map((r) => <article className="quote-history" key={r.id}><h3>原接受反向 {r.id}</h3><p>恢复{r.quantity === null ? r.amount + "元basis" : r.quantity + "支"}；原价税分量：净{r.restored.net} / 税{r.restored.tax} / 毛{r.restored.gross}。只释放原容量，不生成付款退款。</p></article>)}</section>}
 {tab === "history" && <section className="surface quote-editor"><h2>办理记录与下一责任</h2>{c.history.length ? c.history.map((h) => <article className="quote-history" key={h.key}><h3>{h.command}</h3><small>{h.key}</small><div className="quote-compare"><div><h4>本步填写内容</h4>{readableResult(h.input)}</div><div><h4>本步办理结果</h4>{readableResult(h.result)}</div></div></article>) : <p>尚无本任务新办理结果；已有具名原件不冒本轮新完成。</p>}{open("handoff", "查看后继责任", "正式发布不等于客户已经接受，登记接受也不会自动生成订单或欠款；调价草稿还要独立审价和发布，销售价同步不影响工资工价。")}</section>}
 {(c.error || c.notice) && <p role="status" className={c.error ? "quote-block" : "quote-feedback"}>{c.error || c.notice}</p>}
 </div></div></div>
 {panel && <Detail title={panel === "action" ? actions[action][0] : panel === "result" ? "本步实际结果" : panel === "journey" ? "报价整件事办理路线" : panel === "step" ? route[step][0] : panel === "unknown" ? "原键查询与恢复" : panel === "approval" ? "原审价报告与独立批准" : panel === "handoff" ? "下一责任与实际边界" : panel === "precision" ? "原价格与价税分量" : "本次准确来源与准入"} close={close}>
 {panel === "journey" && route.map(([title, before, after], i) => <section className="quote-route-detail" key={title}><h3>{i + 1}. {title}</h3><p>{before}</p><p className="quote-note">{after}</p></section>)}
 {panel === "step" && <><p>{route[step][1]}</p><p className="quote-note">{route[step][2]}</p><button className="button secondary" onClick={() => setPanel("journey")}>展开全部路线</button></>}
 {panel === "source" && <><dl className="quote-source"><dt>本次报价单</dt><dd>客户 MY-001 / A法人 / CNY，含原报价 R5 的全部明细行；只看本单，不翻其它客户资料。</dd><dt>报价编制人</dt><dd>{c.authorAtQuote} / {f.quotedAt}；报价由原编制人署名，发布人另行核对，不替原编制人。</dd><dt>资料是否齐全</dt><dd>{c.sourceComplete ? "本任务相关原件已备齐" : "资料不全或暂无查看权限，此时不能把剩余量当成 0"}；客户已接受量、后续撤销、金额释放都要分别核对。</dd><dt>原批准</dt><dd>{c.approval?.id || "本步所需来源与范围由对应岗位提供；新草稿尚未审价批准，不会临时生成"}。</dd><dt>当前采用范围</dt><dd>{scopeLabel[c.scopeState]} / 余量版本 {c.capacityVersion}；旧审价报告不能当作今天的许可。</dd><dt>办理责任</dt><dd>报价编制岗负责整理与送审，独立审价岗负责批准，发布岗负责正式发布；工艺商业条款由工艺销售岗另办。各岗按本岗范围办理，不互相代替。</dd></dl><p>原件、字段权限、当前准入和批准记录都由业务服务保管；本页仅作展示，不授予办理权限，也不把页面勾选当成真实批准。</p></>}
 {panel === "approval" && <>{c.approval ? <dl className="quote-source"><dt>对应草稿版本</dt><dd>草稿R{c.approval.version}</dd><dt>审价报告</dt><dd>{c.approval.report}</dd><dt>审价依据资料</dt><dd>{c.approval.dependency}</dd><dt>独立批准</dt><dd>{c.approval.id} / {c.approval.reviewer}</dd></dl> : <p>这份编制稿还没有完成独立审价与批准；可以保存、修订，但发布会被拦下。正常发布由已独立批准的 R7 任务办理。</p>}<p>审价不等于客户接受；价格、税率、币种、时间、编制人或明细行一旦改动，就要重新出审价报告并重新批准，不是改个标签就行。</p></>}
 {panel === "precision" && <><p>单价保留 8 位小数、数量 6 位、金额 4 位。本例按已舍入后的金额计税，净额、税额、毛额三者对得上；这只是本案例的舍入做法，不代表平台统一算法。</p><p>原订单接受 40 支时的价格快照：净额 1284.9383 / 税额 167.0420 / 毛额 1451.9803。撤销按当时快照的分量分摊，最后一笔承担尾差；旧版本停用也不会抹掉这份快照。</p><p>按支计价时不记金额容量，按服务总价时不记件数容量。真实的 0 价、0 额要有原始凭证；价格待定不等于 0，未显示的值也不能当成空值或 0。</p></>}
 {panel === "unknown" && <><p>{c.unknown?.key}</p><p>{c.unknown?.input}</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原发布签收</button><p role="status">已查{c.unknown?.queries || 0}次，结果仍未知，不会重复发布第二份报价。</p></>}
 {panel === "handoff" && <><h3>报价与客户回应</h3><p>正式发布后，由有权限的岗位登记客户真实接受记录；客户接受时固定下来的价格快照，不会被新报价替换。</p><h3>订单及财务</h3><p>订单商业条款、工程、信用和客户确认与承诺各自批准；服务只是补上价格来源，不会重新生成一笔欠款。实际履约与结算另行办理。</p><h3>后续变化</h3><p>批量调价生成的草稿仍要完整审价报告和独立批准、发布；停用或替代只影响以后新订单能否采用。销售工艺价与工资工价各自独立，撤销不会自动退款。</p></>}
 {panel === "action" && <><p>{actions[action][3]}</p>{action === "reverse" && <ReversalPreparation c={c} field={field} />}<div className="quote-confirm"><h3>本轮查阅与效力确认</h3><p>责任：{roles.find((r) => r[0] === c.role)?.[1]}；原准入与当前真实批准另核。</p><label className="quote-check"><input type="checkbox" checked={c.read} onChange={(e) => dispatch({ type: "read", value: e.target.checked })} />本轮已核完整原源/版本/当前限制（只查阅，不生成批准）</label><label className="quote-check"><input type="checkbox" checked={c.confirmation === action} onChange={(e) => dispatch({ type: "confirm", action, value: e.target.checked })} />理解本动作完成范围与后继责任</label><p className={businessError(c, action) ? "quote-block" : "quote-ready"}>{businessError(c, action) || "本代表的具名原件与本步条件齐备，可办理当前合成动作。"}</p><Hint text="只运行本步准确动作的本地合成分支，不网络/批准/订单确认/付款。"><button className="button" onClick={() => {
    dispatch({ type: action });
    setPanel("result");
  }}>办理本步合成动作</button></Hint></div></>}
 {panel === "result" && <><h3>{c.error ? "本步未能办理" : "本步办理结果"}</h3><p className={c.error ? "quote-block" : "quote-ready"}>{c.error || c.notice}</p>{!c.error && c.history.at(-1) && readableResult(c.history.at(-1).result)}<button className="button secondary" onClick={() => {
    setTab("history");
    close();
  }}>返回原任务查看结果</button></>}
 </Detail>}
 </div>;
}

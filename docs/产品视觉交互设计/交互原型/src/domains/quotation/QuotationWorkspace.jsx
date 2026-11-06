import QuoteReviewWorkspace from './QuoteReviewWorkspace';
import QuoteDraftWorkspace from './QuoteDraftWorkspace';
import { createPortal } from "react-dom";
import React, { useState, useEffect, useLayoutEffect, useRef, useId, useCallback } from "react";
import { X, ArrowRight, Info, ListChecks, Warning, Check } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { actions, roles, tasks, route, initialQuotationState, quotationReducer, current, capacity, lineContent, netAcceptance, priceSnapshot, businessError, status } from "./quotationModel";
import "./quotation.css";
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
export function ReversalPreparation({ c, field }) {
  const original = c.acceptances[0];
  if (!original) return <section className="quote-reversal-preparation"><h3>先明确原接受与本次撤销</h3><p className="quote-block">本任务尚无实际原接受，不能撤销未发生的分量。先读取或登记真实原接受，不使用隐藏默认值。</p></section>;
  const net = netAcceptance(c, original), service = original.amount !== null, cap = capacity(c);
  return <section className="quote-reversal-preparation"><h3>先明确原接受与本次撤销</h3><div className="quote-compare"><Fact label="本次操作的原接受">{original.id}<small>原价格快照 {original.snapshotId} / 当前接受版本 {original.version}</small></Fact><Fact label="原接受当前尚未撤销">{service ? net.amount + " CNY（原报价basis金额）" : net.quantity + " 支"}<small>{service ? "service_debt：按原金额，无quantity" : "order：按原真实支数，无amount"}</small></Fact></div><div className="quote-form">{service ? field("本次撤销原金额（CNY；最多4位）", "reverseAmount") : field("本次撤销原数量（支；最多6位）", "reverseQuantity")}</div><p className="quote-note">本次将对上述原接受撤销{service ? c.form.reverseAmount + " CNY原basis金额" : c.form.reverseQuantity + "支"}，不是撤销全部接受。原价{original.unitPrice === null ? "为固定总额、无单位价" : original.unitPrice + " CNY/支"}，税口径{original.taxBasis} / 原税率{original.taxRate}保持；按原净/税/毛分量恢复，不按当前价重算或退款。</p><p>当前报价源净剩余 {cap.remaining ?? "未知"}{service ? "元" : "支"}；真实目标独立净剩余 {cap.targetRemaining ?? "未知"}{service ? "元" : "支"}。修改本次数量/金额会清本轮查阅与效力确认，必须重新核本步。</p>{net.zeroClosed && <p className="quote-block">原真实0金额承诺已经闭合，不再重复撤销。</p>}</section>;
}
export default function QuotationWorkspace() {
  const [reviewPreparationOpen,setReviewPreparationOpen]=useWorkspaceState("sales.quote.reviewPreparation.open.v1",false);
  const [completeDraftOpen,setCompleteDraftOpen]=useWorkspaceState("sales.quote.completeDraft.open.v1",false);
  const [state, dispatch] = useWorkspaceReducer("sales.quotation.workspace.v1", quotationReducer, initialQuotationState), [tab, setTab] = useWorkspaceState("sales.quotation.tab.v1", "task");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("accept"), [step, setStep] = useState(0), [search, setSearch] = useState("");
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "mount" });
  }, [dispatch]);
  const c = current(state), f = c.form, task = tasks.find((t) => t.id === c.id), cap = capacity(c), lines = lineContent(f), locked = !!c.unknown || c.role === "reader", edit = (patch) => dispatch({ type: "edit", patch });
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
 <header className="quote-heading"><div><small>销售 / SAL-02 · 报价编制与审价</small><h1>报价与审价</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>报价、独立审价、正式发布、客户接受与订单承诺分别成事实。</p></div></details></div><span className="quote-demo">交互原型 · 独立合成资料</span></header>
 <section className="surface"><h2>完整报价编制与修订</h2><p>沿准确全文和原作者保存，待补价格不补0，修订核旧版摘要；原件与独立审价分责。</p><button className="button secondary" onClick={()=>setCompleteDraftOpen(true)}>进入完整报价草稿</button></section>
 <section className="surface"><h2>同稿审价与发布准备</h2><p>读原编制已收到的完整报价，核待补价与条件，按同一固定稿交独立责任。</p><button className="button secondary" onClick={()=>setReviewPreparationOpen(true)}>进入同稿审价发布准备</button></section>
 <div className="quote-toolbar"><label className="quote-field">本次演示责任<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><p><Info size={18} />朱琳是原作者；当前登录/发布人不会替换原quotedAt的作者身份。演示角色不授真实准入。</p></div>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface quote-route"><Hint text="把一件报价从整理到后续变化完整看清：报价口径→独立审价→正式发布→客户真实接受→受控变化。"><button className="quote-route-heading" onClick={() => setPanel("journey")}><ListChecks size={24} /><span><strong>办理前先看完整路线</strong><small>责任 · 原件 · 本步效力 · 后继</small></span></button></Hint><div className="quote-route-steps">{route.map(([title, before, after], i) => <Hint key={title} text={before + " " + after}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{title}</button></Hint>)}</div></section></details>
 <div className="quote-layout"><aside className="surface quote-queue"><h2>报价任务</h2><label className="quote-field">查找客户或办理事项<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="接受、调价、原回执…" /></label><p>各案例有独立已完成原件，不依其它工作区状态。</p>{tasks.filter((t) => t.title.includes(search)).map((t) => <Hint key={t.id} text={t.title + "：按原版本与明确角色办理，只完成本步，不扩大到订单或财务效果。"}><button className={"quote-task" + (c.id === t.id ? " selected" : "")} onClick={() => {
    dispatch({ type: "select", id: t.id });
    setTab("task");
  }}><small>{t.id === "terms" ? "独立工艺商业价子任务" : "报价与原接受"}</small><strong>{t.title}</strong><span>{status(state.cases[t.id])}</span></button></Hint>)}</aside>
 <div className="quote-content"><section className="surface quote-object"><div className="quote-title"><div><small>明远门窗 / A法人 / CNY</small><h2>{task.title}</h2></div>{open("source", "核固定原件与当前条件", "原作者/quotedAt、完整报价行、真实批准、scope/capacity全接受/反向与财务绑定释放、字段权限与当前头分别核。")}</div><div className="quote-facts"><Fact label="采用固定版">{c.published ? "本任务正式R7" : c.draft ? "草稿版 " + c.draft.version : c.quoteRevision}<small>最新版不自动改原接受或订单条款</small></Fact><Fact label="价税与原币">{f.currency} / {f.taxBasis === "exclusive" ? "未税口径" : "含税口径"}<small>原税率 {f.taxRate}，不同basis不直接加总</small></Fact><Fact label="当前范围">{c.unknown ? "原发布效力未知" : c.hasFormalQuote ? scopeLabel[c.scopeState] : "尚无正式报价scope"}<small>{c.hasFormalQuote ? "原scope版本 " + c.scopeVersion : "新scope由正式发布实际返回"}，退役不删历史</small></Fact><Fact label="报价源净剩余">{cap.remaining === null ? c.unknown || c.hasFormalQuote ? "当前未知" : "尚无正式容量" : cap.remaining + (c.targetKind === "order" ? "支" : "元原报价basis")}<small>{c.targetKind === "order" ? "订单按实量，不补服务假件数" : "服务无量：quantity=NULL，不是0件"}</small></Fact></div></section>
 {c.unknown && <section className="surface quote-unknown"><h2>原发布结果未知</h2><p>{c.unknown.key} / {c.unknown.input}</p>{open("unknown", "只查原发布键", "未知不代表未执行，保原完整2行输入，不换价/换key再发布。")}</section>}
 <nav className="quote-tabs" aria-label="报价工作面">{[["task", "办理本任务"], ["prices", "明细口径与条件"], ["acceptance", "原接受与净容量"], ["history", "原结果与后继"]].map(([id, title]) => <Hint key={id} text={{ task: "专业任务按准确动作办理，发布/接受/反向不共用一个审核开关。", prices: "固定单位价8位与固定总额4位分开；pending保未知，条件any/NA/pending不能当相同。", acceptance: "原不可变价税和当前净分量并列；反向不按今日价重算，容量恢复不复活退役scope。", history: "读实际原输入/结果、分组失败和后继责任，不冒客户接受或订单确认。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{title}</button></Hint>)}</nav>
 {tab === "task" && <section className="surface quote-editor">
 {["draft", "publish"].includes(task.kind) && <><h2>完整报价与独立审价依据</h2><div className="quote-form">{pick("实际原作者", "author", [["DEMO-EMP-ZHU", "朱琳 · 原时刻有任职证据"], ["CURRENT-LOGIN", "改为当前登录人（无原依据）"]])}{field("原报价时刻 quotedAt", "quotedAt")}{field("有效期起（含时区）", "validFrom")}{field("有效期止（半开窗）", "validUntil")}{field("业务日", "businessDate")}{field("报价说明", "note")}{pick("价格输入状态", "priceInputState", [["known", "已知价格"], ["pending", "价格待定，不补0"]])}{pick("税口径", "taxBasis", [["exclusive", "不含税 exclusive"], ["inclusive", "含税 inclusive"]])}{field("税率 fraction", "taxRate")}{field("原币代码", "currency")}{field("型材单位价（每支，8位）", "unitPrice")}{field("检测服务固定总额（4位）", "totalAmount")}</div><div className="quote-price-summary"><Fact label="型材固定单位价">{f.priceInputState === "known" ? f.unitPrice + " CNY/支" : "待定 · 无unitPrice"}<small>bounded实际范围100支，不能把固定总额除出假单价</small></Fact><Fact label="无量服务固定总额">{f.priceInputState === "known" ? f.totalAmount + " CNY" : "待定 · 无totalAmount"}<small>service无量，不制造1件</small></Fact></div><p className="quote-note">原作者 {c.authorAtQuote}。本稿只用受准演示的两行：型材fixed_unit/per_piece/bounded，检测manual_total/fixed_total/service。任意改价/税/时间后，不沿旧草稿批准直接发布；实际价格授权另有独立责任。</p><div className="quote-actions">{act("create")}{act("revise")}{act("publish")}{open("approval", "看原审价与批准", "原报告/依赖/独立批准绑定固定全部行和原作者，不是当前勾选签出批准。")}</div></>}
 {task.kind === "accept" && <><h2>记录真实客户接受</h2><p>客户响应原件 DEMO-CUSTOMER-RESPONSE-R2；{c.targetKind === "order" ? "真实订单MY-SO-L1及固定条款MY-TERMS-R4，按20支，不替订单确认。" : "实际amount_only客户服务债务MY-SERVICE-DEBT-L1，接受价格来源不再造一笔债务。"}</p><div className="quote-form">{c.targetKind === "order" ? field("本次客户接受量（支）", "acceptQuantity") : field("本次原报价basis金额（元）", "acceptAmount")}{field("实际接受时刻", "acceptedAt")}{pick("原接受目标", "target", [["same", "同客户/法人/币种、真实原目标"], ["other", "另一客户/币种（不相容）"], ["unresolved", "仅计划处理的下游（未完成）"]])}</div><div className="quote-price-summary"><Fact label="本分支量纲">{c.targetKind === "order" ? "quantity为真实支数；无financialLine/amount" : "amount为真实服务金额；无orderLine/quantity"}</Fact><Fact label="报价源净剩余">{cap.remaining === null ? "未完整读取，未知" : cap.remaining + (c.targetKind === "order" ? "支" : "元")}<small>目标独立净剩余：{cap.targetRemaining ?? "未知"}{c.targetKind === "order" ? "支" : "元"}；两边分别核，未授权不当0</small></Fact></div><p className="quote-note">员工可以另有客户身份，但员工工资/报销不是business_partner客户债务。客户接受原件、内部发布批准、订单商业条款及承诺分别保留。</p><div className="quote-actions">{act("accept")}{act("reverse")}{open("handoff", "接受之后谁负责", "订单确认、实际履约和结算各沿原责任；价格接受不新建订单/债务或自动付款。")}</div></>}
 {task.kind === "reverse" && <><h2>原接受的部分撤销</h2><p>原接受DEMO-ACCEPT-ORIGINAL及原不可变价税快照；同一原身份累计有界，下游完成处置原件已具名准备。</p><div className="quote-form">{c.targetKind === "order" ? field("撤销原实量（支）", "reverseQuantity") : field("撤销原basis金额（元）", "reverseAmount")}{pick("下游实际处置", "target", [["same", "原实际完成回执覆盖本分量"], ["unresolved", "仅申请/UNKNOWN（不可用）"]])}</div><p className="quote-note">按原快照净/税/毛分量分摊，最后一笔吸收原尾差，不按今天报价重算；容量恢复不重新开放已退役/被取代范围，不触发退款。</p>{act("reverse")}</>}
 {task.kind === "reprice" && <><h2>逐报价分组的受控调价</h2><p>MY型材原单位价32.12345678；HZ组单位不同，不可沿MY的“每支价差”直接改价。原市场观察为2026-10-25固定版，不能刷新到今日未知值。</p><div className="quote-form">{pick("原合同调价方法", "method", [["unit_delta", "单位价差（increase）"], ["market_refresh", "按固定市场观察刷新"], ["factor", "factor（本代表尚未实现）"], ["total_replacement", "total_replacement（本代表尚未实现）"]])}{field("单位价差（CNY/支，8位）", "delta")}{pick("提交原子范围", "atomicity", [["per_quote", "按报价独立组 per_quote"], ["atomic", "全部原子 atomic"]])}</div><label className="quote-check"><input type="checkbox" checked={f.includeSecond} disabled={locked} onChange={(e) => edit({ includeSecond: e.target.checked })} />同时选择独立HZ报价组</label><label className="quote-check"><input type="checkbox" checked={f.marketPresent} disabled={locked} onChange={(e) => edit({ marketPresent: e.target.checked })} />选择本案例已存在的固定市场观察原件（不生成新观察/批准）</label><p className="quote-note">非market_refresh不传marketInputs。生成的是新草稿及行映射，原正式报价、原接受/订单条款不跟随改变。</p>{act("reprice")}{c.batch && <div className="quote-table-wrap"><table><thead><tr><th>原报价组</th><th>实际结果</th><th>原价 → 本次草稿价 / 失败责任</th></tr></thead><tbody>{c.batch.groups.map((g) => <tr key={g.groupId}><td>{g.sourceQuoteId}</td><td>{g.status === "generated" ? "已生成调价草稿" : "该组拒绝"}</td><td>{g.draftId || g.errorCode}{c.batchDrafts?.find((d) => d.draftId === g.draftId) && <small>{c.batchDrafts.find((d) => d.draftId === g.draftId).oldUnitPrice} → {c.batchDrafts.find((d) => d.draftId === g.draftId).newUnitPrice} CNY/{c.batchDrafts.find((d) => d.draftId === g.draftId).uom}</small>}</td></tr>)}</tbody></table></div>}</>}
 {task.kind === "lifecycle" && <><h2>未来采用范围的生命周期</h2><div className="quote-form">{pick("已发布替代版", "replacement", [["DEMO-QUOTE-MY-R6", "MY正式R6 · 同客户/法人/币/范围"], ["DRAFT-R6", "未发布草稿R6（不可用）"]])}</div><p>原报价R5、scope版本{c.scopeVersion}及全部原接受/下游影响已准备；本步只改变未来可采用性，不删除旧价、原接受或固定订单条款。</p><div className="quote-actions">{act("retire")}{act("supersede")}</div></>}
 {task.kind === "sync" && <><h2>报价组件到工艺销售价</h2><div className="quote-flow"><div>报价R5 / 挤压组件C1<br />12.12345678 CNY/支</div><ArrowRight /><div>真实工艺销售价目标<br />PROCESS-SALES-1 / 原版5</div></div><div className="quote-form">{field("实际范围生效起", "validFrom")}{field("实际范围生效止", "validUntil")}</div><p className="quote-note">本命令atomicityMode只能atomic；R所有items和顶层同completed或同rejected。目标版本冲突案例整组拒绝，不能发明部分成功。销售价不改工资工价、库存量或订单原价。</p>{act("sync")}{c.sync && <p className={c.sync.state === "completed" ? "quote-ready" : "quote-block"}>{c.sync.state === "completed" ? "原准范围已同步销售价" : "目标实际版本已变，整组拒绝，未同步"}</p>}</>}
 {task.kind === "terms" && <><h2>独立工艺商业条款</h2><p>客户MY-001 / sales / 路线实际挤压工序STEP-1；原target PROCESS-SALES-1版本5，previousTerms R5，独立已批准条款原件已准备。</p><div className="quote-form">{pick("实际来源", "termsSource", [["manual", "manual · 手工批准原件"], ["quote_component", "quote_component（需另准确来源/批准）"]])}{field("独立工艺单位价（8位）", "termsPrice")}{field("受准实际范围（支）", "termsScope")}{field("独立每件附加费（8位）", "pieceSurcharge")}{field("生效起", "validFrom")}{field("生效止", "validUntil")}</div><p className="quote-note">此代表customer-sales/manual/unit/bounded。件附加费specified/add单独保存，不偷偷并入单位基价；供应商purchase、fixed_total/service/unbounded等原分支仍保留，未在本任务擅扩。</p>{act("terms")}</>}
 </section>}
 {tab === "prices" && <section className="surface quote-editor"><h2>逐行价格含义与条件</h2><div className="quote-table-wrap"><table><thead><tr><th>稳定行与用途</th><th>价格模式 / 范围</th><th>单位价</th><th>固定总额</th><th>原税口径</th></tr></thead><tbody>{lines.map((l) => <tr key={l.clientLineKey}><td>{l.clientLineKey}<small>{l.itemId}</small></td><td>{l.priceMode === "fixed_unit" ? "固定单位价 / 实际100支" : "固定总额 / 无量服务"}<small>{l.priceMode} / {l.quantityScopeKind}</small></td><td>{l.unitPrice ?? (l.priceMode === "manual_total" ? "不适用，非0" : "待定，非0")}</td><td>{l.totalAmount ?? (l.priceMode === "fixed_unit" ? "不适用，非0" : "待定，非0")}</td><td>{l.taxBasis === "exclusive" ? "不含税" : "含税"} / {l.taxRate}</td></tr>)}</tbody></table></div><h3>原条件各自有含义</h3><div className="quote-compare"><Fact label="材质与长度">6063 / 6000mm<small>specified，采用原政策范围</small></Fact><Fact label="颜色">不限色 any<small>不是unknown或不适用</small></Fact><Fact label="单位重量">待定 pending<small>保未知，不用假0作转换</small></Fact><Fact label="表面膜厚/损耗条件">不适用 not_applicable<small>不是全0或缺资料</small></Fact></div><h3>原销售报价分解</h3><p>挤压报价组件C1：12.12345678 CNY/支，对应真实路线工序；组件是销售报价来源，不表示可见底价/成本。固定总额服务{f.totalAmount}只按原amount-policy分配，不能用组件或前端统一乘价改总额。</p>{open("precision", "查看本案例价税口径", "演示注册算法采用分层四位舍入；单位价8位、数量6位、金额4位，原价税/币/单位不被当前报价覆盖。")}</section>}
 {tab === "acceptance" && <section className="surface quote-editor"><h2>原接受与当前净效力</h2><div className="quote-price-summary"><Fact label="当前完整容量净已用">{cap.used === null ? "未知" : cap.used + (c.targetKind === "order" ? "支" : "元basis")}</Fact><Fact label="当前净剩余">{cap.remaining === null ? "未知" : cap.remaining + (c.targetKind === "order" ? "支" : "元basis")}<small>容量恢复不改变scope生命周期</small></Fact></div>{c.acceptances.map((a) => {
    const net = netAcceptance(c, a);
    return <article className="quote-history" key={a.id}><h3>{a.id}</h3><div className="quote-compare"><Fact label="原接受分量">{a.quantity === null ? a.amount + "元（无quantity）" : a.quantity + "支（无amount）"}<small>原snapshot {a.snapshotId}</small></Fact><Fact label="当前净分量">{net.quantity === null ? net.amount + "元" : net.quantity + "支"}<small>{net.zeroClosed ? "真实0承诺已闭合，不能再撤" : net.reversed ? "已有原身份反向" : "原接受仍有效"}</small></Fact><Fact label="原单位价 / 原税">{a.unitPrice === null ? "固定总额，无单位价" : a.unitPrice + " CNY/支"}<small>{a.taxBasis} / {a.taxRate}</small></Fact><Fact label="原价税金额">净{a.net} / 税{a.tax} / 毛{a.gross}<small>不可变原值，不随新报价重算</small></Fact></div></article>;
  })}{!c.acceptances.length && <p>本任务尚无独立原接受；发布不默认有客户回应。</p>}{c.reversals.map((r) => <article className="quote-history" key={r.id}><h3>原接受反向 {r.id}</h3><p>恢复{r.quantity === null ? r.amount + "元basis" : r.quantity + "支"}；原价税分量：净{r.restored.net} / 税{r.restored.tax} / 毛{r.restored.gross}。只释放原容量，不生成付款退款。</p></article>)}</section>}
 {tab === "history" && <section className="surface quote-editor"><h2>原输入、实际结果与下一责任</h2>{c.history.length ? c.history.map((h) => <article className="quote-history" key={h.key}><h3>{h.command}</h3><small>{h.key}</small><div className="quote-compare"><div><h4>原业务输入投影</h4><pre>{JSON.stringify(h.input, null, 2)}</pre></div><div><h4>本步实际结果投影</h4><pre>{JSON.stringify(h.result, null, 2)}</pre></div></div></article>) : <p>尚无本任务新办理结果；已有具名原件不冒本轮新完成。</p>}{open("handoff", "查看后继责任", "发布不等客户接受，接受不生订单/债务；调价草稿仍待独立批准/发布，销售价同步不改工资。")}</section>}
 {(c.error || c.notice) && <p role="status" className={c.error ? "quote-block" : "quote-feedback"}>{c.error || c.notice}</p>}
 </div></div></div>
 {panel && <Detail title={panel === "action" ? actions[action][0] : panel === "result" ? "本步实际结果" : panel === "journey" ? "报价整件事办理路线" : panel === "step" ? route[step][0] : panel === "unknown" ? "原键查询与恢复" : panel === "approval" ? "原审价报告与独立批准" : panel === "handoff" ? "下一责任与实际边界" : panel === "precision" ? "原价格与价税分量" : "本次准确来源与准入"} close={close}>
 {panel === "journey" && route.map(([title, before, after], i) => <section className="quote-route-detail" key={title}><h3>{i + 1}. {title}</h3><p>{before}</p><p className="quote-note">{after}</p></section>)}
 {panel === "step" && <><p>{route[step][1]}</p><p className="quote-note">{route[step][2]}</p><button className="button secondary" onClick={() => setPanel("journey")}>展开全部路线</button></>}
 {panel === "source" && <><dl className="quote-source"><dt>本次报价单</dt><dd>客户MY-001 / A法人 / CNY / 原报价R5与全部真实行；不是全租户扫描。</dd><dt>原作者</dt><dd>{c.authorAtQuote} / {f.quotedAt}，今天发布人权限独立。</dd><dt>当前完整源</dt><dd>{c.sourceComplete ? "本任务具名全部原件已备" : "缺页/无权，不能把容量当0"}；全接受/反向/计费绑定及释放都要核。</dd><dt>原批准</dt><dd>{c.approval?.id || "当前动作有独立具名来源/范围原件；任意新草稿没有批准，不临时生成"}。</dd><dt>当前范围</dt><dd>{scopeLabel[c.scopeState]} / capacity版{c.capacityVersion}；原报告不能替今天许可。</dd><dt>执行责任</dt><dd>9个interactive_main＋工艺条款interactive_subtask，logical未明示具体端许可，不推任意设备/移动写权。</dd></dl><p>原件、ACL、当前guard和批准在可信服务；页面只读投影不授执行，不把本地勾选当真实批准。</p></>}
 {panel === "approval" && <>{c.approval ? <dl className="quote-source"><dt>准确原修订</dt><dd>草稿R{c.approval.version}</dd><dt>完整报告</dt><dd>{c.approval.report}</dd><dt>原依赖</dt><dd>{c.approval.dependency}</dd><dt>独立批准</dt><dd>{c.approval.id} / {c.approval.reviewer}</dd></dl> : <p>该任意编制稿没有已完成独立审价/批准；可保存和修订，发布会阻断。正常发布由独立已批R7任务演示。</p>}<p>审价不是客户接受；换价/税/币/时间/作者或完整行后，须重走真实报告和独立批准，不只换标签。</p></>}
 {panel === "precision" && <><p>单位价32.12345678按8位保留，数量按6位，金额4位。此合成案例注册舍入政策以已舍入金额basis计税并保净/税/毛守恒，不宣称平台统一企业算法。</p><p>原订单接受40支快照：净1284.9383 / 税167.0420 / 毛1451.9803。反向按原snapshot分量，最终一笔吸收原尾差；原scope退役也不抹原snapshot。</p><p>fixed_unit原金额容量不适用NULL；manual_total/service量容量NULL。真实0价/0额要原证据，pending不0，masked也不NULL或0。</p></>}
 {panel === "unknown" && <><p>{c.unknown?.key}</p><p>{c.unknown?.input}</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原发布签收</button><p role="status">已查{c.unknown?.queries || 0}次，仍UNKNOWN，不再发布第二份报价。</p></>}
 {panel === "handoff" && <><h3>报价与客户回应</h3><p>发布后由有权责任岗记录真实客户接受原件；原接受固定价格快照，不被新价替换。</p><h3>订单及财务</h3><p>订单商业条款/工程/信用/客户工程确认与承诺各自批准；服务只补真实金融行价格来源，不重造债务。实际履约及结算另办。</p><h3>后续变化</h3><p>批量调价生成草稿仍须完整报告和独立批准/发布；退役/取代只管未来采用。销售工艺价与工资工价独立，反向不自动退款。</p></>}
 {panel === "action" && <><p>{actions[action][3]}</p>{action === "reverse" && <ReversalPreparation c={c} field={field} />}<div className="quote-confirm"><h3>本轮查阅与效力确认</h3><p>责任：{roles.find((r) => r[0] === c.role)?.[1]}；原准入与当前真实批准另核。</p><label className="quote-check"><input type="checkbox" checked={c.read} onChange={(e) => dispatch({ type: "read", value: e.target.checked })} />本轮已核完整原源/版本/当前限制（只查阅，不生成批准）</label><label className="quote-check"><input type="checkbox" checked={c.confirmation === action} onChange={(e) => dispatch({ type: "confirm", action, value: e.target.checked })} />理解本动作完成范围与后继责任</label><p className={businessError(c, action) ? "quote-block" : "quote-ready"}>{businessError(c, action) || "本代表的具名原件与本步条件齐备，可办理当前合成动作。"}</p><Hint text="只运行本步准确动作的本地合成分支，不网络/批准/订单确认/付款。"><button className="button" onClick={() => {
    dispatch({ type: action });
    setPanel("result");
  }}>办理本步合成动作</button></Hint></div></>}
 {panel === "result" && <><h3>{c.error ? "本步未产生业务效果" : "本步实际结果保留"}</h3><p className={c.error ? "quote-block" : "quote-ready"}>{c.error || c.notice}</p>{!c.error && c.history.at(-1) && <pre>{JSON.stringify(c.history.at(-1).result, null, 2)}</pre>}<button className="button secondary" onClick={() => {
    setTab("history");
    close();
  }}>返回原任务查看结果</button></>}
 </Detail>}
 </div>;
}

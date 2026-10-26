import { createPortal } from "react-dom";
import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useId } from "react";
import { ArrowRight, Info, X, ListChecks, Warning, Check } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { actions, roles, tasks, route, initialOrdersState, ordersReducer, current, status, seriesTotals, bindingIssue, validate, draftBusiness, canonical, dec, fmt } from "./orderModel";
import { approvalDocuments } from "./orderApprovals";
import "./salesOrders.css";
let closeOrderTip = null;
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
    closeOrderTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeOrderTip = close;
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
      if (closeOrderTip === close) closeOrderTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`sorder-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && createPortal(<span ref={tipRef} id={id} role="tooltip" className="sorder-tooltip" style={position}>{text2}</span>, document.body)}</span>;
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
  return <div className="sorder-detail-layer"><div className="sorder-scrim" aria-hidden="true" onClick={close} /><section className="sorder-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>订单、批次与商业条款 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="sorder-close" aria-label="关闭订单详情" onClick={close}><X size={22} /></button></Hint></header><div className="sorder-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="sorder-fact"><small>{label}</small><strong>{children}</strong></div>;
}
export default function SalesOrdersWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("sales.orders.workspace.v1", ordersReducer, initialOrdersState), [tab, setTab] = useWorkspaceState("sales.orders.tab.v1", "task");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("confirm"), [step, setStep] = useState(0), [search, setSearch] = useState(""), [busy, setBusy] = useState(false);
  const close = useCallback(() => setPanel(null), []), alive = useRef(true), busyRef = useRef(false), stateRef = useRef(state);
  stateRef.current = state;
  useLayoutEffect(() => {
    dispatch({ type: "mount" });
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, [dispatch]);
  const c = current(state), f = c.form, task = tasks.find((t) => t.id === c.id), proof = approvalDocuments[c.approvalKey], proofAction = proof ? Object.keys(actions).find((k) => actions[k][1] === proof.command) : null, locked = !!c.unknown || c.role === "reader", edit = (patch) => dispatch({ type: "edit", patch }), line = c.order?.lines[0];
  const approvalIssue = proof ? c.unknown ? "原确认签收UNKNOWN；原件相符也不授重发，只查原key。" : bindingIssue(c, proofAction) : "没有本次独立批准原件。";
  const field = (label, key) => <label className="sorder-field">{label}<input disabled={locked || busy} value={f[key] ?? ""} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  const pick = (label, key, options) => <label className="sorder-field">{label}<select disabled={locked || busy} value={f[key] ?? ""} onChange={(e) => edit({ [key]: e.target.value })}>{options.map(([id, label2]) => <option value={id} key={id}>{label2}</option>)}</select></label>;
  const act = (key) => <Hint text={actions[key][3]}><button className="button secondary" onClick={() => {
    setAction(key);
    setPanel("action");
  }}>{actions[key][0]}</button></Hint>;
  const open = (name, label, note) => <Hint text={note}><button className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={16} /></button></Hint>;
  const execute = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const identity = c.id, snapshot = canonical(f);
    try {
      let contentDigest = null;
      if (["create", "revise"].includes(action)) {
        const bytes = new TextEncoder().encode(canonical(draftBusiness(f))), hash = await globalThis.crypto.subtle.digest("SHA-256", bytes);
        contentDigest = [...new Uint8Array(hash)].map((v) => v.toString(16).padStart(2, "0")).join("");
      }
      if (alive.current && identity === current(stateRef.current).id && canonical(current(stateRef.current).form) === snapshot) {
        dispatch({ type: action, contentDigest });
        setPanel("result");
      }
    } catch {
      if (alive.current) {
        dispatch({ type: "localError" });
        setPanel("result");
      }
    } finally {
      busyRef.current = false;
      if (alive.current) setBusy(false);
    }
  };
  const sum = () => {
    if (!c.source.complete || c.unknown) return "未知";
    return fmt(c.series.filter((s) => s.status === "active").reduce((n, s) => n + dec(seriesTotals(s).R), 0n)) + "支";
  };
  return <div className="sorder-workspace"><div className="sorder-main" inert={!!panel}>
 <header className="sorder-heading"><div><small>销售 / SAL-03 · 订单与批次交付</small><h1>先形成订单，再逐批作出承诺</h1><p>真实客户原件、固定商业条款和每批交付责任各自有据；确认承诺不等实际履约。</p></div><span className="sorder-demo">交互原型 · 独立合成资料</span></header>
 <div className="sorder-toolbar"><label className="sorder-field">本次演示责任<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><p><Info size={18} />查阅或演示角色不授批准；新稿没有独立批准，只能保存，不能直接形成订单或承诺。</p></div>
 <section className="surface sorder-route"><Hint text="一件订单从完整内容、独立物化批准、实际订单映射、逐批确认到履约跟踪；每步前提与后继责任可以先看全。"><button className="sorder-route-heading" onClick={() => setPanel("journey")}><ListChecks size={24} /><span><strong>办理前先看完整路线</strong><small>订单出生 · 承诺 · 履约，分清终点</small></span></button></Hint><div className="sorder-route-steps">{route.map(([title, before, after], i) => <Hint key={title} text={before + " " + after}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{title}</button></Hint>)}</div></section>
 <div className="sorder-layout"><aside className="surface sorder-queue"><h2>订单具体任务</h2><label className="sorder-field">查找办理事项<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="批次、条款、原回执…" /></label><p>本页独立源/条款/批准，其他工作区操作不改变此案例。</p>{tasks.filter((t) => t.title.includes(search)).map((t) => <Hint key={t.id} text={t.title + "：采用本任务实际对象/原件/冻结范围，不能跨任务挪用批准。"}><button className={"sorder-task" + (c.id === t.id ? " selected" : "")} onClick={() => {
    dispatch({ type: "select", id: t.id });
    setTab("task");
  }}><small>{t.kind === "history" ? "原履约读取" : t.kind === "terms" ? "商业条款" : t.kind === "confirm" ? "逐批承诺" : "订单编制/形成"}</small><strong>{t.title}</strong><span>{status(state.cases[t.id])}</span></button></Hint>)}</aside>
 <div className="sorder-content"><section className="surface sorder-object"><div className="sorder-title"><div><small>明远门窗 / A法人 / 一厂 / CNY</small><h2>{task.title}</h2></div>{open("source", "核本次源与原批准", "准确动作/原对象头/固定条款、原T及摘要/完整报告/依赖/独立批准逐项核；完整读取或打勾不签发批准。")}</div><div className="sorder-facts"><Fact label="订单实际身份">{c.order?.id || "尚无正式订单"}<small>{c.order ? c.unknown ? "原签收前版本 " + c.order.version + " / 当前确认效力未知" : "当前版本 " + c.order.version + " / " + (c.order.state === "confirmed" ? "已确认商业承诺" : "正式对象仍draft，非承诺") : "由物化本事务实际返回，不手填未来ID"}</small></Fact><Fact label="固定条款与约定量">{line ? line.quantity + "支 / " + line.termsId : "草稿单位价/总额各自准备"}<small>支数、重量、计价数量分别核，不以报工量抵订单量</small></Fact><Fact label="当前承诺批次">{c.unknown ? "原确认效力未知" : c.series.length ? c.series.filter((s) => s.status === "active").length + "个active series" : "尚未新增确认批次"}<small>同一天不合并真实clientBatchKey</small></Fact><Fact label="当前可执行未履约">{c.series.length ? sum() : c.unknown ? "未知" : "尚无承诺，不冒0欠交"}<small>active同line/UOM的R=Q−F−C；不是发货许可</small></Fact></div></section>
 {c.unknown && <section className="surface sorder-unknown"><h2>原批次确认结果UNKNOWN</h2><p>{c.unknown.key} / {c.unknown.input}</p>{open("unknown", "只查询原确认键", "保原对象/条款/两个批次及原生效时点，不改日期/量或换key重发。")}</section>}
 {!c.source.complete && <p className="sorder-block">完整series/履约/关闭/客户源缺页，当前余量和可确认条件未知；不从首屏或空列表推0。</p>}
 <nav className="sorder-tabs" aria-label="订单办理工作面">{[["task", "本次办理"], ["batches", "承诺与真实履约"], ["terms", "原条款与数量口径"], ["history", "原结果与后继"]].map(([id, label]) => <Hint key={id} text={{ task: "每个准确动作有本步表单和独立原批准，保存/物化/确认分开。", batches: "逐series看Q/F/C/R及原实际腿，普通退回不自动恢复承诺，retired不算当前可执行。", terms: "单位价8位与固定总额4位互斥；原terms不被新条款追改，件/重/计价量分开。", history: "读取本步实际映射/原批准与原历史，不自动产生后继工程、排程或发货事实。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button></Hint>)}</nav>
 {tab === "task" && <section className="surface sorder-editor">
 {["draft", "materialize"].includes(task.kind) && <><h2>两行订单完整正文</h2><div className="sorder-form">{field("客户来源订单号", "customerOrderNo")}{field("客户订单日期", "orderedOn")}{field("业务日", "businessDate")}{field("已启用原币", "currency")}</div><div className="sorder-table-wrap"><table><thead><tr><th>稳定行 / 实际物料与规格</th><th>约定量与单位</th><th>本行交期</th><th>明确商业模式</th></tr></thead><tbody><tr><td>PROFILE-L1<br />6063型材 / MY-R6</td><td>{field("型材数量（支）", "quantityA")}</td><td>{field("型材交期", "dueA")}</td><td>unit / piece{field("每支单位价（8位）", "unitPriceA")}</td></tr><tr><td>BRACKET-L2<br />支架 / 规格未提供（原item不要求规格）</td><td>{field("支架数量（支）", "quantityB")}</td><td>{field("支架交期", "dueB")}</td><td>fixed_total{field("本范围固定总额（4位）", "fixedAmountB")}</td></tr></tbody></table></div>{field("本次办理原因", "reason")}<p className="sorder-note">真实客户/法人/厂区及其原版本、PO-R3与草稿政策R3已准备。固定总额不是单位价×件数；未提供规格不造假版本。改数量/日期/价/原件后，旧物化批准不适用。</p><div className="sorder-actions">{act("create")}{act("revise")}{act("materialize")}{open("approval", "查看冻结T与独立原批准", "只有原R7正文/摘要/依赖/报告/准确materialize命令相同才可形成订单；新稿不取得批准。")}</div>{c.order && <p className="sorder-ready">本任务已实际形成订单，状态仍draft。条款/行映射见原结果；没有本对象确认批准，不自动调用confirm。</p>}</>}
 {task.kind === "confirm" && <><h2>按原获准量逐批确认</h2><p>真实订单{c.order?.id} / 原行L1 / 当前固定termsR4；100支分成两个独立批次，不按日期猜身份。</p><div className="sorder-table-wrap"><table><thead><tr><th>稳定批次身份</th><th>原订单行 / 单位</th><th>本批承诺量</th><th>独立交期</th><th>客户原件</th></tr></thead><tbody><tr><td>MY-BATCH-A</td><td>MY-L1 / 支</td><td>{field("批次A数量", "batchA")}</td><td>{field("批次A交期", "dueA")}</td><td>客户批次A-R2</td></tr><tr><td>MY-BATCH-B</td><td>MY-L1 / 支</td><td>{field("批次B数量", "batchB")}</td><td>{field("批次B交期", "dueB")}</td><td>客户批次B-R2</td></tr></tbody></table></div><div className="sorder-form">{field("本次生效时刻（含时区）", "effectiveAt")}{field("业务日", "businessDate")}{field("办理原因", "reason")}</div><div className="sorder-flow"><div>原行获准100支</div><ArrowRight /><div>A {f.batchA}支</div><span>＋</span><div>B {f.batchB}支</div><ArrowRight /><div>{dec(f.batchA) !== null && dec(f.batchB) !== null ? fmt(dec(f.batchA) + dec(f.batchB)) : "输入未齐"}支 · 同单位归约</div></div><p className="sorder-note">两个批次同日仍分别返回series。工程/信用/能力/客户用途由可信准备核，不能手填批准引用；来源或旧批准变化不能换标签恢复。更改40/60配比、任一交期、原terms或effectiveAt均需匹配新独立批准。</p><div className="sorder-actions">{act("confirm")}{open("approval", "比较本次与原批准范围", "原准确命令、订单/行/条款、两batch及生效时刻完整绑定；查阅不生成批准。")}</div></>}
 {task.kind === "terms" && <><h2>只发布准确获准商业条款</h2><p>原真实行MY-L1 v{line?.version}，已有previousTerms {line?.termsId}；原接受/承诺继续引用各自固定原价，不能用当前指针重构历史。</p><div className="sorder-form">{pick("计价模式", "pricingMode", [["unit", "单位价 unit"], ["fixed_total", "固定总额 fixed_total"]])}{pick("原字面计价依据", "priceBasis", [["piece", "piece · 每支"], ["fixed_total", "fixed_total · 实际范围总额"]])}{field("实际范围数量（支）", "scopeQuantity")}{f.pricingMode === "unit" ? field("单位价（8位）", "unitPrice") : field("范围总额（4位）", "fixedTotalAmount")}{pick("原税口径", "taxBasis", [["exclusive", "不含税 exclusive"], ["inclusive", "含税 inclusive"]])}{field("税率 fraction", "taxRate")}{field("原币", "currency")}{field("业务日", "businessDate")}{field("本次办理原因", "reason")}</div><p className="sorder-note">unit只带priceUom/unitPrice/pricePolicy，fixed_total只带总额/amountPolicy，禁止同时带。两个正常任务各有不同准确已批原件，改模式/价税/范围或当前line版本不沿用旧批准。</p><div className="sorder-actions">{act("terms")}{open("approval", "看原条款批准内容", "包含原orderLine/CAS、previousTerms、真实scope与价税/原币/政策/原件/摘要。")}</div></>}
 {task.kind === "history" && <><h2>本任务只读实际承诺与履约</h2><p>当前active承诺100，原发货60，错误发货反向10，实际获准return_reopen5，普通退回8；关闭20、恢复5。应为F45/C15/R40，普通退回8不自动再减F。</p><button className="button secondary" onClick={() => setTab("batches")}>逐批查看原腿和当前余量</button><p>本页没有发货、关闭或重开按钮；它们属于各自领域/SAL04受控动作。</p></>}
 </section>}
 {tab === "batches" && <section className="surface sorder-editor"><h2>承诺原量、净履约和净关闭</h2><p>Q/F/C/R按同series/line/UOM核。confirmed只是商业承诺，不代表生产完工或实物发货许可。</p>{c.series.length ? <><div className="sorder-table-wrap"><table><thead><tr><th>series / 固定原版</th><th>生命周期 / 交期</th><th>Q原量</th><th>F净履约</th><th>C净关闭</th><th>R未履约</th></tr></thead><tbody>{c.series.map((s) => {
    const t = seriesTotals(s);
    return <tr key={s.id}><td>{s.clientBatchKey}<small>{s.id} / {s.commitmentId}</small></td><td>{s.status === "active" ? "当前active" : "历史retired"}<small>{s.dueOn}</small></td><td>{t.Q}支</td><td>{t.F}支</td><td>{t.C}支</td><td>{t.R}支<small>{t.active ? "当前未履约量，非可发许可" : "仅历史，不算当前可执行"}</small></td></tr>;
  })}</tbody></table></div><Fact label="active当前合计R">{sum()}</Fact>{c.series.map((s) => <article className="sorder-history" key={s.id}><h3>原事实腿 · {s.clientBatchKey}</h3><p>发货{s.ship} − 错误反向{s.reverseShipment} − 实际获准return_reopen{s.actualReturnReopen} = 净履约{seriesTotals(s).F}；原关闭{s.closed} − 原恢复{s.reopened} = 净关闭{seriesTotals(s).C}。</p><p>普通实际退回{s.ordinaryReturn}支单独保留，不自动恢复商业承诺。固定条款 {s.termsId}；不可变commitment不造row_version，当前头版本为series.version={s.version}。</p></article>)}</> : <p>{c.unknown ? "原确认结果未知，未返回的series集合不能当空集或0承诺。" : "尚无本任务新确认series，不能从订单物化或报工量猜承诺/未发。"}</p>}</section>}
 {tab === "terms" && <section className="surface sorder-editor"><h2>固定条款与计量口径</h2>{c.order ? c.order.lines.map((l) => <article className="sorder-history" key={l.id}><h3>{l.id} / 行版本 {l.version}</h3><div className="sorder-compare"><Fact label="约定实际量">{l.quantity}支<small>约定支数 {l.contractPieces ?? "未提供"} / 约定重量 {l.contractWeight ?? "未提供，非0kg"}</small></Fact><Fact label="当前导航条款">{l.termsId}<small>第{l.termsNo}版，历史消费者不自动追新</small></Fact><Fact label="单位价">{l.unitPrice === null ? "不适用，非0" : l.unitPrice + " CNY/支"}</Fact><Fact label="固定总额">{l.fixedTotalAmount === null ? "不适用，非0" : l.fixedTotalAmount + " CNY"}</Fact></div></article>) : <p>正式订单与条款还未出生；草稿模式明确，但不手填未来条款ID。</p>}<p>订单terms的piece与报价per_piece属于不同对象字面，须受准映射，不直接跨复制。原接受/原承诺保其原条款，当前头只导航。</p></section>}
 {tab === "history" && <section className="surface sorder-editor"><h2>本步实际结果与原依据</h2>{c.history.length ? c.history.map((h) => <article className="sorder-history" key={h.key}><h3>{h.command}</h3><small>{h.key} / 原批准 {h.approvalId || "草稿保存不需要此正式批准"}</small><div className="sorder-compare"><div><h4>本次原业务投影</h4><pre>{JSON.stringify(h.input, null, 2)}</pre></div><div><h4>本步实际结果投影</h4><pre>{JSON.stringify(h.result, null, 2)}</pre></div></div></article>) : <p>本任务尚无新办理结果，既存原件不冒本轮完成。</p>}{open("handoff", "下一责任与完整接力", "正式对象、条款、批次承诺、工程/计划/履约和结算各自有真实动作，不能串行自动全部完成。")}</section>}
 {(c.error || c.notice) && <p className={c.error ? "sorder-block" : "sorder-feedback"} role="status">{c.error || c.notice}</p>}
 </div></div></div>
 {panel && <Detail title={panel === "action" ? actions[action][0] : panel === "result" ? "本步实际结果" : panel === "journey" ? "订单整件事的完整路线" : panel === "step" ? route[step][0] : panel === "unknown" ? "原确认键恢复" : panel === "approval" ? "准确冻结内容与独立原批准" : panel === "handoff" ? "后继责任与禁止越界" : "本次完整来源及准入"} close={close}>
 {panel === "journey" && route.map(([title, before, after], i) => <section className="sorder-route-detail" key={title}><h3>{i + 1}. {title}</h3><p>{before}</p><p className="sorder-note">{after}</p></section>)}
 {panel === "step" && <><p>{route[step][1]}</p><p className="sorder-note">{route[step][2]}</p><button className="button secondary" onClick={() => setPanel("journey")}>展开完整路线</button></>}
 {(panel === "source" || panel === "approval") && <><dl className="sorder-source"><dt>当前对象</dt><dd>{c.order?.id || c.draft?.id || "尚无正式对象/草稿，首次身份由结果返回"}</dd><dt>真实头/原T</dt><dd>order {c.order?.version ?? "未出生"} / line {line?.version ?? "未出生"} / {c.draft?.revision || "既有正式订单，用本次准确意图"}</dd><dt>源完整性</dt><dd>{c.source.complete ? "本任务具名原件集合已准备" : "缺完整相关事实/权限，不能假0"} / {c.source.readViewId}</dd><dt>当前客户用途</dt><dd>{c.source.customerEligibility === "eligible" ? "本任务已具名核齐用途原件" : "存在当前客户用途限制，不可确认"}</dd><dt>原独立批准</dt><dd>{proof?.approvalId || "没有此新稿的独立批准"} / {proof?.reviewer || "不由勾选/保存生成"}</dd><dt>完整原报告</dt><dd>{proof?.reportId || "尚未具备"}</dd><dt>原依赖</dt><dd>{proof?.dependencyId || "尚未具备"}<small>{proof?.dependencyDigest}</small></dd><dt>冻结意图摘要</dt><dd>{proof?.frozenIntentDigest || "未批准的新意图"}</dd></dl>{proof ? <><h3>与当前准确动作匹配</h3><p className={approvalIssue ? "sorder-block" : "sorder-ready"}>{approvalIssue || "原命令、对象/版本、完整正文或批次与生效时点、依赖和当前状态相符；仍只合成原件演示。"}</p><details><summary>展开原批准准确业务范围</summary><pre>{JSON.stringify(proof.business, null, 2)}</pre></details></> : <p className="sorder-block">任意新稿无批准，不生成报告或批准原件，不允许靠ready布尔值补齐。</p>}<p>完整源/读权不授执行；工程/信用/能力/客户当前证明留可信准备，前端不能手填。真实Schema/UUID/签发/ACL未实现，本页仅具名合成投影。</p></>}
 {panel === "unknown" && <><p>{c.unknown?.key}</p><p>{c.unknown?.input}</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原确认签收</button><p role="status">已查询{c.unknown?.queries || 0}次，仍UNKNOWN，未形成第二组承诺。</p></>}
 {panel === "handoff" && <><h3>物化后：订单仍draft</h3><p>携完整lineMappings与commercialTermsMappings，核当前客户/工程/信用/能力及准确确认批准；不直接把物化成功当商业承诺。</p><h3>确认后：计划、生产与交付</h3><p>携真实series/commitment原版、量单位、交期和固定terms。生产、库存质量、实物发运与结算仍各核真实条件，不由本页写入。</p><h3>变更与余量</h3><p>普通编辑不改已发生事实；申请、实际批准应用、暂停、关闭/重开沿SAL04专门动作，旧预约、客户资格或质量hold不自动恢复。</p></>}
 {panel === "action" && <><p>{actions[action][3]}</p>{action === "confirm" && <div className="sorder-compare"><Fact label="本次准确原行/条款">{line?.id || "缺真实行"}<small>{line?.termsId || "缺固定条款"}</small></Fact><Fact label="本次两个批次">A {f.batchA}支 / {f.dueA}<small>B {f.batchB}支 / {f.dueB}；逐key独立，不按日期合并</small></Fact></div>}<div className="sorder-confirm"><h3>本轮查阅与效力确认</h3><p>当前演示责任 {roles.find((r) => r[0] === c.role)?.[1]}；独立批准ID {proof?.approvalId || "无此新稿批准"}。不是下拉ready或勾选授予。</p><label className="sorder-check"><input type="checkbox" checked={c.read} onChange={(e) => dispatch({ type: "read", value: e.target.checked })} />本轮已核原对象/版本/完整来源（仅查阅）</label><label className="sorder-check"><input type="checkbox" checked={c.confirmation === action} onChange={(e) => dispatch({ type: "ack", action, value: e.target.checked })} />理解当前实际效力与后继责任</label><p className={validate(c, action) ? "sorder-block" : "sorder-ready"}>{validate(c, action) || "当前合成原件与本步条件齐备；不请求真实服务。"}</p><Hint text="仅执行本准确动作的合成分支，独立批准匹配不由该按钮生产。"><button disabled={busy} className="button" onClick={execute}>{busy ? "保存本地内容摘要…" : "办理本步合成动作"}</button></Hint></div></>}
 {panel === "result" && <><h3>{c.error ? "本步未产生业务效果" : "本步实际结果已保留"}</h3><p className={c.error ? "sorder-block" : "sorder-ready"}>{c.error || c.notice}</p>{!c.error && c.history.at(-1) && <pre>{JSON.stringify(c.history.at(-1).result, null, 2)}</pre>}<button className="button secondary" onClick={() => {
    setTab("history");
    close();
  }}>回本任务查看原结果</button></>}
 </Detail>}
 </div>;
}

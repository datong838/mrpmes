import { createPortal } from "react-dom";
import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useId } from "react";
import { ArrowRight, Info, X, ListChecks, Warning, Check, Coins, GitBranch } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { roles, actions, tasks, route, initialAllocationState, allocationReducer, current, boundaryPreview, allocationPreview, balances, lineNet, expectedDelta, queueStatus, issue } from "./allocationModel";
import "./energyAllocation.css";
function AllocAiExampleChoice(){
 const [choice,setChoice]=useState(null);
 return <div className="ealloc-ai-choice"><strong>示例中的人工选择</strong><p>以下选择只改变示例显示，不采纳建议、不修改当前计划，也不代表已正式分摊。</p><div role="group" aria-label="能源分摊示例处理方式"><button type="button" aria-pressed={choice==='reference'} onClick={()=>setChoice('reference')}>仅作参考</button><button type="button" aria-pressed={choice==='followup'} onClick={()=>setChoice('followup')}>模拟由分摊岗核对</button></div><p role="status">{choice==='reference'?'示例选择：仅作参考。':choice==='followup'?'示例选择：由分摊岗核对。':'示例尚未选择。'}</p><small>仅保留在当前页面内存，重新载入后不保留。正式分摊仍按原按钮办理。</small></div>;
}
function AllocDepartmentAiHint(){
 return <details className="ealloc-ai"><summary>AI 辅助核对本部门份额 · 合成示意</summary><p>未连接 AI 或分摊服务；请按本部门当前获权范围核对已提交份额。未展示的其他范围和金额不代表零，也不能由本投影发起分摊或纠正。</p></details>;
}
function AllocAiHint({tab,role,sourceComplete,locked,showExample}){
 const areas={allocation:['完整T与分摊计划','核对来源、目标、保留量与批准范围。'],boundary:['互斥来源与四预算','核对物理边界与来源预算，避免重复计量。'],economic:['费用、估值与谱系','核对费用依据、原币与估值谱系，费用不等付款。'],correction:['原份额反向与计价','核对原份额与纠正依据，金额反向不自动退款。'],history:['原结果与净效力','分别核对原分摊记录及当前净效力。']};
 const responsibilities={manager:'能源配置',finance:'费用及估值',approver:'独立分摊与纠正'};
 return <details className="ealloc-ai"><summary>AI 辅助核对 · 合成示意</summary><p>当前工作：{areas[tab][0]}；责任视图：{responsibilities[role]||'待核'}。本示意未连接 AI 或分摊服务，不能生成、采纳或提交建议。</p>{locked?<p>原分摊回执待核，保原输入与编号，只查原回执，不换键重做。</p>:!sourceComplete?<p>来源不完整，先由责任岗核原件；缺页不当零。</p>:<ol><li><strong>确认范围：</strong>{areas[tab][1]}</li><li><strong>查看依据：</strong>核对当前有权来源、单位和完整范围；缺项保留待核。</li><li><strong>人工决定：</strong>由相应责任岗办理，分摊、估值和成本接力分别核对。</li></ol>}{showExample&&<details className="ealloc-ai-sample"><summary>查看一条合成对照示例</summary><p>独立演示，与当前计划无关，不是已生成的分析结果。</p><dl><div><dt>示例原文</dt><dd>来源量尚未办成正式分摊</dd></div><div><dt>示例候选</dt><dd>先核完整T后再决定</dd></div><div><dt>处理状态</dt><dd>待人工核对，未采纳</dd></div></dl><AllocAiExampleChoice/></details>}<p>来源或读取权限变化时需重新核对。本示意不读取、不保存、不改写办理资料。</p></details>;
}
let closeAllocationTip = null;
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
    closeAllocationTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeAllocationTip = close;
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
      if (closeAllocationTip === close) closeAllocationTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`ealloc-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && createPortal(<span ref={tipRef} id={id} role="tooltip" className="ealloc-tooltip" style={position}>{text2}</span>, document.body)}</span>;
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
  return <div className="ealloc-detail-layer"><div className="ealloc-scrim" aria-hidden="true" onClick={close} /><section className="ealloc-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>能源分摊与经济归属 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="ealloc-close" aria-label="关闭分摊详情" onClick={close}><X size={22} /></button></Hint></header><div className="ealloc-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="ealloc-fact"><small>{label}</small><strong>{children}</strong></div>;
}
const modes = { parent_direct: "只用父表", children_direct: "只用完整子表", disjoint_components: "子表＋互斥残差" };
const descriptions = { boundary: "真实同窗父子interval/单位/拓扑/identity profile，完整components与排除子集合；三模式互斥，稳定component跨版不重置预算。", charge: "existingCharge NULL或原CAS，唯一真实expense/版、能源可归属金额/原币/主体/价税与覆盖原件；独立批准，不按valuation另起费用根。", restrictCharge: "当前真实charge/CAS和原reason，只限制未来经济承接，原expense/估值/已计成本历史保留。", valuation: "原interval/usage revision、confirmed charge/原币、真实价款/单位/规则与previousValuation；只独立估值不新增物理占用或成本。", allocate: "真实捕获前业务T-R5/摘要/报告/独立批准，完整sources/targets/linePlan/未分摊/双尾差；四重数量预算及同费用谱系锁内核。", reverse: "只原run/line_source/source_use，量/金额非负且至少一维正，累计不超原净剩；只金额反向不释放量，不是退款。", release: "只原source_use封存未分摊，真实reason/原件与净剩，originalLineSourceId=NULL；不假造一行，也不减两次未分摊。", adjust: "原line_source/use、新实际valuation/前adjustment、first_price或reprice及有符号价差；quantityDelta不接受输入，真实结果生成0，不自动付款退款。" };
export default function EnergyAllocationWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("energy.allocation.workspace.v1", allocationReducer, initialAllocationState), [tab, setTab] = useWorkspaceState("energy.allocation.tab.v1", "allocation");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("allocate"), [step, setStep] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "begin_review_session" });
  }, [dispatch]);
  const c = current(state), f = c.form, B = balances(c), P = allocationPreview(c), BP = boundaryPreview(c), task = tasks.find((t) => t.id === c.id), locked = Boolean(c.unknown), edit = (patch) => dispatch({ type: "edit", patch });
  const field = (label, key) => <label className="ealloc-field">{label}<input value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  const pick = (label, key, options) => <label className="ealloc-field">{label}<select value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  const open = (name, label, hint) => <Hint text={hint}><button type="button" className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={16} /></button></Hint>;
  const act = (a) => <Hint text={descriptions[a]}><button type="button" className="button secondary" onClick={() => {
    setAction(a);
    setPanel("action");
  }}>{actions[a].label}</button></Hint>;
  const rolePicker = <label className="ealloc-role">演示责任 / 字段投影<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option value={r.id} key={r.id}>{r.name}</option>)}</select></label>;
  const PlanArea = c.run || locked ? "details" : "div";
  if (c.role === "department") {
    const own = c.run ? lineNet(c, "A") : null;
    return <div className="ealloc-workspace"><header className="ealloc-heading"><div><small>能源分摊 / ENE-02 · 受限投影</small><h1>A部门获权份额</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>只读本范围，不返回全源预算、其他目标、费用或金额；遮蔽不等0或NULL事实。</p></div></details></div></header>{rolePicker}<AllocDepartmentAiHint/><section className="surface ealloc-editor"><h2>本部门已提交承接量</h2><Fact label="A部门净量">{own ? `${own.netQuantity} kWh` : "尚无已提交份额"}</Fact><p className="ealloc-note">金额字段：redacted（本用途未授权）；其他部门/完整原源未返回。page_slice/本部门投影不可作为正式分摊或纠正来源。</p><Hint text="该视图只展示本部门已提交量，不提供正式动作；切演示角色不等真实授权。"><button className="button secondary" disabled>本投影只读，不办理正式动作</button></Hint><p>此处为合成权限分支演示，真实字段与源读取由当前IAM/用途决定。</p></section></div>;
  }
  return <div className="ealloc-workspace"><div className="ealloc-main" inert={Boolean(panel)}><header className="ealloc-heading"><div><small>能源承接 / ENE-02</small><h1>能源分摊与估值</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>能源分摊异常与成本交接 · 原物理量、分量、份额、未分摊及净估值各自有账。</p></div></details></div><span className="ealloc-demo">交互原型 · 独立合成资料</span></header><AllocAiHint tab={tab} role={c.role} sourceComplete={c.sourceComplete} locked={locked} showExample={tab==="allocation"&&c.role==="approver"&&c.sourceComplete&&!locked&&!c.run}/><div className="ealloc-toolbar">{rolePicker}<p><Info size={17} />切角色/读资料不授执行权，不触发仪器、付款、退款或第二次耗量。</p></div>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface ealloc-route"><Hint text="办前先读互斥源→真实费用与估值→完整T/目标计划→一次正式承接→原份额纠正，知道每一步条件和后继。"><button className="ealloc-route-heading" onClick={() => setPanel("journey")}><ListChecks size={23} /><span><strong>办理前先看完整路线</strong><small>前提 · 责任 · 本步效力 · 后继边界</small></span></button></Hint><div className="ealloc-route-steps">{route.map((r, i) => <Hint key={r.title} text={`${r.before} ${r.boundary}`}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{r.title}</button></Hint>)}</div></section></details>
 <div className="ealloc-layout"><aside className="surface ealloc-queue"><h2>具体承接任务</h2><p>每件任务有独立已完成原件，不消费ENE01当前状态。</p>{tasks.map((t) => <Hint key={t.id} text={t.note}><button className={c.id === t.id ? "ealloc-task selected" : "ealloc-task"} onClick={() => dispatch({ type: "select", id: t.id })}><small>{t.code}</small><strong>{t.title}</strong><span>{queueStatus(state.cases[t.id])}</span></button></Hint>)}</aside><div className="ealloc-content"><section className="surface ealloc-object"><div className="ealloc-title"><div><small>{task.code}</small><h2>{task.title}</h2></div>{open("source", "核完整来源与当前门", "原interval/usage、稳定boundary/component、全部用量/反向/未分摊、真实expense/估值/期间及T批准；page_slice不等完整source。")}</div><div className="ealloc-facts"><Fact label="真实物理根">DEMO-PHYSICAL-INTERVAL-A<small>原确认100 kWh / USAGE-100-R4</small></Fact><Fact label="稳定边界分量">{c.boundary?.mode || "尚未发布"}<small>{c.boundary?.revision || "existingBoundary=NULL，不预造版"}</small></Fact><Fact label="原分摊量 / 原金额">{c.run ? `${c.run.sourceQuantity} kWh` : locked ? "原回执待查" : "尚未登记"}<small>{c.run?.sourceAmount === null ? "原金额NA，非0元" : c.run ? `${c.run.sourceAmount} CNY` : locked ? "按原键查询" : "暂无已登记结果"}</small></Fact><Fact label="唯一费用与当前状态">{c.expense.id}<small>{c.charge?.state || "尚无charge"} / {c.charge?.amount === null ? "当前金额NULL（限制）" : c.charge ? `${c.charge.amount} CNY` : "待确认，非0"}</small></Fact></div>{!c.sourceComplete && <p className="ealloc-block">来源缺页/无权不等0行，不能沿不完整预算正式办理。</p>}{!c.periodOpen && <p className="ealloc-block">原期间已关，正式分摊/反向/调价须真实有界重开；不能改period绕关。</p>}</section>
 {c.unknown && <section className="surface ealloc-unknown"><h2>原分摊回执未知</h2><p>{c.unknown.key} / {c.unknown.input}</p>{open("unknown", "只查原分摊键", "保原T/source/component/完整目标及输入，不新key/新run重做。")}</section>}
 <nav className="ealloc-tabs" aria-label="能源分摊办理面板">{[["allocation", "完整T与分摊计划"], ["boundary", "互斥来源与四预算"], ["economic", "费用、估值与谱系"], ["correction", "原份额反向与计价"], ["history", "原结果与净效力"]].map(([id, t]) => <Hint key={id} text={{ allocation: "完整来源/目标/未分摊和双尾差按真实T，改字段不能沿旧批准。", boundary: "物理interval/稳定component/边界总量和本次守恒分别核，未分摊含在netConsumed。", economic: "唯一expense/真实价与经济归属，不把估值面额再算成本，不自动退款。", correction: "原line_source与原use未分摊分开，first_price/reprice前链正确，原金额不覆盖。", history: "原run/line原量价不变，净量/净估值、金额NA/真实0与当前权限分别看。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{t}</button></Hint>)}</nav>
 <section className="surface ealloc-editor">
 {tab === "allocation" && <>
 {locked ? <><h2>分摊原回执待查</h2><p>请按上方原键查询。当前预览仅供对照，原登记结果以回执为准。</p></>
   : c.run ? <><h2>本次分摊已登记</h2>
     <dl className="ealloc-source">
       <dt>原分摊单号</dt><dd>{c.run.id}</dd>
       <dt>登记来源量 / 原金额</dt><dd>{c.run.sourceQuantity} kWh / {c.run.sourceAmount === null ? "金额不适用" : `${c.run.sourceAmount} CNY`}</dd>
       <dt>本单当前净占用</dt><dd>{B.newQuantity} kWh（含未分摊 {B.reserved} kWh）</dd>
     </dl>
     <p>逐项原量和净量见「原结果与净效力」。反向、释放或调价请从「原份额反向与计价」办理。</p></>
   : <h2>核对本次分摊计划</h2>}
 <PlanArea key={c.id}>
 {(locked || c.run) && <summary>查看本地计划预览（仅供对照）</summary>}
 {c.role === "approver" && c.sourceRead && c.sourceComplete && c.periodOpen && !locked && !c.run && P.valid && <details><summary>AI 辅助核对分摊计划</summary><p>规则示意：仅整理当前页面预览与原T，不调用AI或知识库，不判断批准或执行资格。</p><dl className="ealloc-source"><dt>原批准来源量 / 未分摊</dt><dd>{c.approvedT.sourceQuantity} / {c.approvedT.unallocated} kWh</dd><dt>当前预览来源量 / 未分摊</dt><dd>{P.sourceQuantity} / {P.unallocated} kWh</dd><dt>当前物理 / 分量 / 边界可用量</dt><dd>{B.physicalAvailable} / {B.componentAvailable} / {B.boundaryAvailable} kWh</dd><dt>当前预览金额</dt><dd>{P.sourceAmount === null ? "NA，非0元" : `${P.sourceAmount} CNY`}</dd><dt>费用确认状态</dt><dd>{!c.charge ? "尚未确认" : c.charge.state === "restricted" ? "已限制，当前金额NULL" : `${c.charge.state} / ${c.charge.amount} CNY`}</dd></dl><p>本工作区为独立合成来源，不承接上一工作区当前数值；计划更改须核新的T及批准，预算和期间须分别核对。</p></details>}<p>本地预览随填写变化。计划变更后，须重新核对完整来源和独立批准。</p><div className="ealloc-form">{pick("量价模式", "mode", [["priced", "priced · 有真实费用/原币/估值"], ["quantity_only", "quantity_only · 量承接，原金额NA"]])}{field("本次正量source quantity（kWh）", "sourceQuantity")}{field("封存未分摊量（也占原源）", "unallocated")}{field("实际覆盖起点", "from")}{field("实际覆盖终点（半开）", "until")}</div><h3>完整目标及原基数</h3><div className="ealloc-table-wrap"><table><thead><tr><th scope="col">稳定目标/真实范围</th><th scope="col">原基数/单位</th><th scope="col">normalizedWeight（12位）</th></tr></thead><tbody><tr><th scope="row">A · 生产一部/设备A当时context</th><td>{field("A原工时基数（h）", "basisA")}</td><td>{field("A归一权重", "weightA")}</td></tr><tr><th scope="row">B · 生产二部</th><td>{field("B原工时基数（h）", "basisB")}</td><td>{field("B归一权重", "weightB")}</td></tr></tbody></table></div><p className="ealloc-note">本演示受准舍入原件：数量6位尾差给稳定A，金额4位尾差给稳定B；不是UI排序，也不是企业通用默认。原基数1:2归一0.333333333333/0.666666666667，不截六位。</p>
 {P.valid ? <div className="ealloc-table-wrap"><table><thead><tr><th scope="col">本地计划预览</th><th scope="col">量kWh</th><th scope="col">金额CNY</th><th scope="col">量尾差/额尾差</th></tr></thead><tbody>{P.lines.map((l) => <tr key={l.key}><th scope="row">目标{l.key}</th><td>{l.quantity}</td><td>{l.amount === null ? "NA（非0价）" : l.amount}</td><td>{l.quantityTail} / {l.amountTail === null ? "NA" : l.amountTail}</td></tr>)}<tr><th scope="row">未分摊保留</th><td>{P.unallocated}</td><td>{P.unallocatedAmount === null ? "NA" : P.unallocatedAmount}</td><td>保留在原source_use</td></tr><tr><th scope="row">完整来源合计</th><td>{P.sourceQuantity}</td><td>{P.sourceAmount === null ? "NA" : P.sourceAmount}</td><td>逐源逐行守恒</td></tr></tbody></table></div> : <p className="ealloc-block">预览待核：{P.reason}</p>}
 </PlanArea>
 <div className="ealloc-actions">{!locked && !c.run && act("allocate")}{open("budgets", "先看当前四数量预算", "物理/稳定分量/边界总量及run各自守恒；物理可用不代表分量或边界可用，预检不授正式执行。")}</div></>}
 {tab === "boundary" && <>{c.id === "boundary" ? <><h2>父子表是同一边界的不同观察</h2><div className="ealloc-tree"><div><strong>父表 100 kWh</strong><small>完整同窗已确认</small></div><span aria-hidden="true">↓</span><div className="ealloc-tree-children"><div>子A 40</div><div>子B 50</div><div>完整排除后残差10</div></div></div>{pick("本次互斥分解模式", "boundaryMode", Object.entries(modes))}<label className="ealloc-check"><input type="checkbox" checked={f.completeChildren} disabled={locked} onChange={(e) => edit({ completeChildren: e.target.checked })} />已完整选择同窗全部子interval及原排除证据（仅本地选择，不自证完整源）</label><div className="ealloc-components">{BP.components.map((x) => <article key={x.key}><small>{x.key}</small><strong>{x.kind === "residual" ? "互斥残差" : "物理分量"} · {x.quantity} kWh</strong></article>)}</div><p>所选{modes[f.boundaryMode]}总量{BP.quantity}；不能100+40+50+10。children_direct的父子差10只是核对，只有disjoint_components有受准残差来源；稳定key跨版不重置。</p><div className="ealloc-form">{field("分解同窗起点", "from")}{field("分解同窗终点", "until")}</div><div className="ealloc-actions">{act("boundary")}</div></> : <><h2>当前原边界与稳定分量</h2><p>本任务当前模式 {c.boundary?.mode}，候选原分量 {c.componentKey}。本图不临时替换拓扑或发布另一份批准；编制父100/子40、50的三模式分解，请选左侧独立分解任务。</p><div className="ealloc-components">{c.boundary?.components.map((x) => <article key={x.key}><small>{x.key}</small><strong>{x.kind === "residual" ? "有完整排除原件的残差" : "物理分量"} · {x.quantity} kWh</strong></article>)}</div>{c.id === "overBoundary" && <p className="ealloc-note">当前边界净占70含其它/旧版来源已占的份额；完整源保既有占用并阻本次60，不用当前interval余量代边界总余量。</p>}</>}<hr /><h3>当前四重数量预算</h3><BudgetGrid c={c} B={B} /><p className="ealloc-note">netConsumed已经含未分摊{B.reserved}。available=确认总量−净占用，不再减一次未分摊。预算视图grantsExecution=false；本次run守恒在正式动作再核。</p></>}
 {tab === "economic" && <><h2>费用只有一个真实经济根</h2><div className="ealloc-lineage"><strong>原expense {c.expense.id} / v{c.expense.version}</strong><div><span>已直入经济分量 {c.directEconomic} CNY</span><span>既有能源净归属 {c.oldEnergyEconomic} CNY</span><span>本次已知能源净归属 {B.knownNewMoney} CNY</span></div><p>本次独立估值面额不再加一次成本；实际成本发布责任另核，不因本页登记估值宣称已计成本。</p></div><div className="ealloc-form">{field("原expense能源可归属金额（CNY）", "chargeAmount")}{pick("具名真实价格原件", "quote", [["base", "BASE · 100kWh对应100 CNY"], ["lower", "LOWER · 100kWh对应90 CNY"], ["zero", "ZERO · 真实费用0的独立原件"]])}{field("本次估值面额（100kWh）", "valuationAmount")}</div><p>正常费用任务有真实200份额；真实0任务有expense=0原件。价款字段变化不能沿旧费用原件。估值引用同原费用/CAS/原币和previousValuation，不新造另一expense额度。</p><div className="ealloc-actions">{act("charge")}{act("restrictCharge")}{act("valuation")}</div><div className="ealloc-records">{c.valuations.map((v) => <article key={v.id}><strong>{v.id} · {v.amount} CNY / {v.valuedQuantity} kWh</strong><small>原quote={v.quote}；previous={v.previousValuationId || "NULL（已有或初版）"}；面额不是额外成本/物量占用</small></article>)}</div><p className="ealloc-result">同唯一expense已知经济净归属 {B.economicUsed} CNY；当前经济可用解释 {B.economicAvailable === null ? "NA（未确认/已限制），非0" : `${B.economicAvailable} CNY`}{B.partlyUnpriced ? "；仍有未计价份额，不把其未知价当0成本或直接授执行。" : ""}</p>{c.lineageConflict && <p className="ealloc-block">候选派生能源份额与已直入的同一经济分量重叠，不能再计一份。</p>}</>}
 {tab === "correction" && <><h2>只办理原run的真实份额</h2>{c.run ? <><div className="ealloc-form">{pick("原明细来源（不是任意目标）", "line", c.run.lines.map((l) => [l.key, `${l.sourceId} · ${l.key}`]))}{field("反向量（非负，可真0）", "reverseQuantity")}{field("反向金额（非负；原NA留空）", "reverseAmount")}{field("释放原未分摊量", "releaseQuantity")}{field("释放原未分摊金额（原NA留空）", "releaseAmount")}{pick("真实纠正原因", "reason", [["allocation_error", "allocation_error · 分摊误记"], ["reading_correction", "reading_correction · 读数修订"], ["valuation_adjustment", "valuation_adjustment · 计价调整"]])}</div><div className="ealloc-actions">{act("reverse")}{act("release")}</div><p className="ealloc-note">reverse只原line_source；release只原use封存未分摊，originalLineSourceId=NULL。不负reverse，量/额至少一维正；只金额反向不返量，不自动退款。</p><hr /><h3>首次计价/重估，只追加原币价差</h3><div className="ealloc-form">{pick("计价路径", "adjustKind", [["first_price", "first_price · 原NA首次计价"], ["reprice", "reprice · 已计价份额重估"]])}{pick("真实已登记估值来源", "adjustQuote", [["base", "BASE · 已有100/100原件"], ["lower", "LOWER · 须已有真实90/100原件"], ["zero", "ZERO · 仅真实0费用任务"]])}{field("有符号amountDelta（4位，真实0须依据）", "amountDelta")}</div><p>所选原份额当前净量{lineNet(c, f.line)?.netQuantity}；当前净金额{lineNet(c, f.line)?.netAmount ?? "NA，非0"}；原前adjustment {lineNet(c, f.line)?.lastAdjustment || "NULL"}。按真实新估值与净前链应为价差 {expectedDelta(c) ?? "待核"} CNY。</p><Hint text="只把当前真实新估值/原净金额计算到本地草案；不代独立批准，不新增valuation或执行。"><button className="button secondary" disabled={locked} onClick={() => dispatch({ type: "adoptDelta" })}>采用当前有据价差到草案</button></Hint><p className="ealloc-note">quantityDelta不提供输入。结果STORED 0，不重耗或释放物量；原run/line金额NA保NA，仅netValuation出现首次价格；不是付款/退款。</p><div className="ealloc-actions">{act("adjust")}</div></> : <p>当前尚无原run/source_use，先正常分摊或选独立已有原份额任务；不伪未来明细ID。</p>}</>}
 {tab === "history" && <><h2>原量价不变，净效力另列</h2>{c.run && <><p>原run {c.run.id} / inputArchive {c.run.inputArchive}；原source quantity={c.run.sourceQuantity} / amount={c.run.sourceAmount === null ? "NA" : c.run.sourceAmount} / mode={c.run.mode}。</p><div className="ealloc-table-wrap"><table><thead><tr><th scope="col">原来源</th><th scope="col">原量 / 净量kWh</th><th scope="col">原额 / 净额CNY</th></tr></thead><tbody>{B.lines.map((l) => <tr key={l.key}><th scope="row">{l.sourceId}</th><td>{l.quantity} / {l.netQuantity}</td><td>{l.amount === null ? "NA" : l.amount} / {l.netAmount === null ? "NA（非0）" : l.netAmount}</td></tr>)}<tr><th scope="row">原use未分摊</th><td>{c.run.unallocatedQuantity} / {B.reserved}</td><td>{c.run.unallocatedAmount === null ? "NA" : c.run.unallocatedAmount} / {B.reservedAmount === null ? "NA" : B.reservedAmount}</td></tr></tbody></table></div></>}{c.history.length ? c.history.map((h) => <article className="ealloc-history" key={h.id}><small>{h.command} / {h.id}</small><strong>{actions[h.action].label} · 本步有限合成结果</strong><p>{h.result.runId ? `原run=${h.result.runId}；sourceUse/line仅本次实际集合。` : ""}{h.result.componentKind ? `componentKind=${h.result.componentKind}；原lineSource=${h.result.originalLineSourceId ?? "NULL"}；量${h.result.quantity}；额${h.result.amount === null ? "NA" : h.result.amount}。` : ""}{h.result.amountDelta !== void 0 ? `原价差${h.result.amountDelta}，quantityDelta=${h.result.quantityDelta}。` : ""}{h.result.confirmedEnergyAmount !== void 0 ? `当前费用提交结果${h.result.confirmedEnergyAmount === null ? "NULL（限制）" : h.result.confirmedEnergyAmount}。` : ""}</p><p className="ealloc-note">原R按原Schema保；无仪器命令/付款退款/第二次耗量。当前预算和ACL另核。</p></article>) : <p>尚无本轮新增结果；任务中已有原件不冒本轮执行。</p>}{open("boundaryScope", "准确覆盖与未覆盖", "本页8身份有限代表，不含ENE01用量命令；全部复杂目标、审批、并发及真实成本/资金仍待工程。")}</>}
 <label className="ealloc-field ealloc-common-note">本步实际依据/原件说明<textarea value={f.note} disabled={locked} onChange={(e) => edit({ note: e.target.value })} /></label></section></div></div>{c.error && <p className="ealloc-feedback error" role="alert"><Warning size={18} />{c.error}</p>}{c.notice && <p className="ealloc-feedback" role="status"><Check size={18} />{c.notice}</p>}</div>
 {panel && <Detail title={panel === "source" ? "当前真实来源与准确批准" : panel === "journey" ? "办理前完整承接路线" : panel === "step" ? route[step].title : panel === "action" ? actions[action].label : panel === "execute" ? "只办理本步独立效力" : panel === "budgets" ? "四数量预算及经济上限" : panel === "unknown" ? "只查询原分摊回执" : "准确覆盖与剩余"} close={close}>
 {panel === "source" && <><dl className="ealloc-source"><dt>物理/边界</dt><dd>独立既有DEMO-PHYSICAL-INTERVAL-A / USAGE-100-R4=100kWh，原epoch/确认/完整倍率与单位转换已完成。BOUNDARY-R4 / 稳定{c.componentKey}，跨版净占不按新行重置。</dd><dt>完整T与目标</dt><dd>DEMO-ALLOC-T-R5/原digest/依赖/报告/准确独立批准；完整1:2工时目标与12位权重，逐源逐行和未分摊、双尾差原件。修改需新真实T，非本地勾选造批准。</dd><dt>真实费用与估值</dt><dd>{c.expense.id} v{c.expense.version} / 能源可归属{c.expense.energyAmount} CNY，所有直入/派生/净反向及实际成本源同谱系。估值各自原件，不因多valuation产生多expense额度。</dd><dt>原份额</dt><dd>{c.run ? `${c.run.id} / ${c.run.sourceUse}；原line_source和封存未分摊有完整原archive及原Schema。` : "新run尚未产生，不拿未来ID作读源条件。"}</dd><dt>完整性/期间</dt><dd>{c.sourceComplete ? "当前相关表/全部writer/原净量价合成来源齐" : "来源缺页，不冒0行/NA"}；{c.periodOpen ? "当前原期与登记期均有准入（合成）" : "原期已关缺有界重开，不换period"}。</dd><dt>类型与权限</dt><dd>energy496 document.ref为revisionId/sha256/schemaRevisionId，真实byte/角色/用途与life另核；七准备proof预检不授锁内写。三种金额状态NA/unknown/redacted与真实0分开。原private raw/全IAM不返岗位。</dd></dl><button className="button" onClick={() => {
    dispatch({ type: "read" });
    close();
  }}>本轮已核完整有权来源，返回办理</button></>}
 {panel === "journey" && route.map((r, i) => <article className="ealloc-route-detail" key={r.title}><h3>{i + 1}. {r.title}</h3><p>责任：{r.who}</p><p>前提：{r.before}</p><p>本步结果：{r.after}</p><p className="ealloc-note">{r.boundary}</p></article>)}
 {panel === "step" && <><h3>责任：{route[step].who}</h3><p>{route[step].before}</p><p>{route[step].after}</p><p className="ealloc-note">{route[step].boundary}</p><button className="button secondary" onClick={() => setPanel("journey")}>返回完整路线</button></>}
 {panel === "action" && <><small>{actions[action].code}</small><h3>本动作原资料</h3><p>{descriptions[action]}</p><p>原boundary {c.boundary?.revision || "NULL"}；charge v{c.charge?.version || "NULL"}；原run {c.run?.id || "尚无"}。当前全部净余额与前链须按同版输入核。</p><p className="ealloc-note">准确logical仅interactive_desktop/authorized_assistant，不借采集/普通导入；助手不代独立批准。所有本地数据合成，不签发真实准入。</p><button className="button" onClick={() => {
    dispatch({ type: "confirm", action });
    setPanel("execute");
  }}>核同版资料，继续看效力</button></>}
 {panel === "execute" && <><h3>{actions[action].label}</h3><div className="ealloc-confirm"><p>{descriptions[action]}</p><p>{action === "allocate" ? `本次${f.sourceQuantity}kWh，未分摊${f.unallocated}也占源；${f.mode}；完整T不能换内容。` : action === "reverse" ? `原明细${f.line}；量${f.reverseQuantity}，额${f.reverseAmount || "NA"}，只有量反向才返物量。` : action === "release" ? `只原use未分摊；量${f.releaseQuantity}，额${f.releaseAmount || "NA"}；无line ID。` : action === "adjust" ? `价差${f.amountDelta}；quantityDelta结果0、不可写，不退款。` : "只本动作具名阶段结果，不自动代办后继。"}</p></div>{issue(c, action) && <p className="ealloc-block" role="status">{issue(c, action)}</p>}<div className="ealloc-actions"><button className="button secondary" onClick={() => setPanel("action")}>返回资料</button><Hint text={issue(c, action) || "只写本步本地合成事实，保原结果；没有真实网络/资金/仪器。"}><button className="button" disabled={Boolean(issue(c, action))} onClick={() => {
    dispatch({ type: action });
    close();
  }}>只记录这一步</button></Hint></div></>}
 {panel === "budgets" && <><BudgetGrid c={c} B={B} /><p className="ealloc-note">物理有80，不代表稳定分量或边界也有80。原run/source/line/未分摊逐条守恒；未分摊是netConsumed子集。不重复加费用面额、估值面额及派生成本。</p></>}
 {panel === "unknown" && <><p>{c.unknown?.key} / {c.unknown?.input}</p><p>{c.unknown?.draft} / {c.unknown?.interval} / {c.unknown?.component}；完整原目标计划保留。</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原回执</button>{c.queried && <p role="status">仍unknown，不新key/新run/价版重做。</p>}</>}
 {panel === "boundaryScope" && <><p>本页准确8身份全部有有限独立代表，未新增退款/支付/成本发布或ENE01用量命令。原R、净量/净价和当前权限分开。</p><p>复杂多源/多目标/多币/分类基数、所有typed编译/审批/期间与全writer并发、完整首次计价后混合金额反向/未计价保留处理仍未覆盖；不得把有限脚本当全部8协议/六端验收。</p></>}
 </Detail>}
 </div>;
}
function BudgetGrid({ c, B }) {
  return <div className="ealloc-budget-grid"><Fact label="① 同物理interval">总{c.physicalCap} − 净占{B.physicalUsed} = {B.physicalAvailable} kWh</Fact><Fact label="② 稳定component跨版">总{c.componentCap} − 净占{B.componentUsed} = {B.componentAvailable} kWh</Fact><Fact label="③ 同边界全部分量">总{c.boundaryCap} − 净占{B.boundaryUsed} = {B.boundaryAvailable} kWh</Fact><Fact label="④ 本run/source/line/未分摊">本run净占{B.newQuantity}（含未分摊{B.reserved}）kWh</Fact></div>;
}

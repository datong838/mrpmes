import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useId } from "react";
import { ArrowRight, Info, X, ListChecks, Warning, ShieldCheck, Wrench, Clock, Check } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { roles, actions, tasks, route, initialMaintenanceState, maintenanceReducer, current, status, issue, signature } from "./maintenanceModel";
import "./equipmentMaintenance.css";
let closeMaintenanceTip = null;
function Hint({ text, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const show = () => {
    closeMaintenanceTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeMaintenanceTip = close;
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
      if (closeMaintenanceTip === close) closeMaintenanceTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`maint-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && <span id={id} role="tooltip" className="maint-tooltip">{text}</span>}</span>;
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
  return <div className="maint-detail-layer"><div className="maint-scrim" aria-hidden="true" onClick={close} /><section className="maint-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>维修真实作业 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="maint-close" aria-label="关闭维修详情" onClick={close}><X size={22} /></button></Hint></header><div className="maint-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="maint-fact"><small>{label}</small><strong>{children}</strong></div>;
}
const labels = { reported: "已报障", assigned: "已邀约/责任待核", in_progress: "维修进行中", awaiting_acceptance: "待独立验收", accepted: "已有独立验收", closed: "已结案", cancelled: "未开工已取消", stopped: "实际已停止", unknown: "未知", restricted: "受限", repaired: "实际修复", failed: "实际失败", incomplete: "部分完成", pass: "试机通过", fail: "试机失败", not_performed: "未实施试机", installed: "实际安装", consumed_loss: "实际损耗", removed_to_custody: "真实拆出交新保管人", correction_reverse: "误记反向", fact_only: "仅事实说明更正", wrong_material_reverse_and_optional_replace: "误记材料反向并可选重记", offered: "待本人回复", declined: "本人已拒绝" };
const explain = { create: "保设备/site、候选优先级、现象、可NULL故障细类、稳定sourceNamespace/key、安全原观察及原文件；不生正式工单。", revise: "按原draft/expectedVersion替代完整正文并保存新修订，同一真实报障不换sourceKey。", register: "从当前草稿真T、内容摘要、依赖冻结与完整校验报告一次转换，产生首report和restricted；不再调用report。", report: "同设备v4与稳定发生来源直接首报，reportedAt是登记时刻，观察日级/未知不补停机午夜。", assign: "真实内部责任user/employee、实际自然人和资格原件、workKey/方法/场地/政策；本例完整合成已准维修程序。只offer不代accept。", accept: "仅interactive_desktop且真实认证账号映射陈工本人；本页合成自接受原件与实际acceptedAt不代表运行授权。", decline: "仅interactive_desktop本人拒绝，原拒绝理由原件；旧currentAssignmentId保留，不冒本人已承责。", start: "control、qualification、已本人接受assignment；actualWork.started保原crew/安全/实际时刻/措施，非计划时间。", part: "当前准确integration465：B引用真实已登记partUse文档，物理selection保原issue/id+createdAt/holder/UOM/量/件、质量许可；本页合成文档输入随原事实编制，不发第二次领料。", complete: "actualFinishedAt与execution.actualAt同值；finished+repaired/failed/incomplete、全部材料声明、试机/未实施原件与unknown分开，不自动恢复。", reject: "针对原completionId真实退回依据；R physicalWorkRestarted=false，后继实际开工与新完成独立记录。", close: "actualClosure真实原因/原件及已处理义务引用；本例仅已有独立验收任务，不以计划处置冒已完成。", cancel: "只表达control和原因原件；可信源完整核全部事件/材料/现场未开，不由空started_at或用户勾选证明。", stop: "actualStoppedAt与actualWork.stopped实际时刻一致；剩余风险/材料原件保unresolved与NULL责任，不伪已经转交。", correct: "当前integration465引用真实已登记fullCorrection；fact_only不改物理元组，误记另保原use/digest/实际未用与下游处置、reverse/可选replacement原件。" };
const stages = { reported_restricted: "报障已记，资格受限", responsibility_offered: "邀约已发出，未代本人接受", responsibility_accepted: "本人承责已记", responsibility_declined: "本人拒绝已记，旧责任保留", work_recorded: "实际开工事实已记", material_fact_recorded: "材料实际事实已记", completion_submitted_restricted: "完工已记，仍受限待验收", completion_rejected: "原完工已退回，未物理重开", order_closed_only: "仅工单已结案", unstarted_cancelled: "真实未开工已取消", work_stopped_restricted: "实际停止已记，仍受限", correction_recorded: "原事件纠正已追加" };
export default function EquipmentMaintenanceWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("equipment.maintenance.workspace.v1", maintenanceReducer, initialMaintenanceState), [tab, setTab] = useWorkspaceState("equipment.maintenance.tab.v1", "report");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("report"), [step, setStep] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "begin_review_session" });
  }, [dispatch]);
  const c = current(state), task = tasks.find((t) => t.id === c.id), f = c.form, locked = Boolean(c.unknown), edit = (patch) => dispatch({ type: "edit", patch });
  const field = (label, key, type = "text") => <label className="maint-field">{label}<input type={type} value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  const text = (label, key) => <label className="maint-field maint-wide">{label}<textarea value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  const select = (label, key, options) => <label className="maint-field">{label}<select value={f[key]} disabled={locked} onChange={(e) => edit({ [key]: e.target.value })}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
  const open = (p, label, hint) => <Hint text={hint}><button type="button" className="link" onClick={() => setPanel(p)}>{label}<ArrowRight size={15} /></button></Hint>;
  const act = (a) => <Hint key={a} text={explain[a]}><button type="button" className="button secondary" onClick={() => {
    setAction(a);
    setPanel("action");
  }}>{actions[a].label}</button></Hint>;
  const timeNote = <p className="inline-note">经营日为2026-10-26；时刻须含时区。计划窗口不复制为实际。现场日级/未知观察保原精度，不能据报障时刻补停机区间。</p>;
  return <div className="maint-workspace"><div className="maint-main" inert={Boolean(panel)}>
 <header className="maint-heading"><div><small>设备维修 / EQ-02</small><h1>维修工单与备件</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>报障、本人承责、实际维修、材料和完工各自记实；复验与恢复另有责任。</p></div></details></div><span className="maint-demo">交互原型 · 合成资料</span></header>
 <div className="maint-toolbar"><label>演示责任视图<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label><span><Info size={17} />切换视图不授权限或替本人签认。</span></div>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface maint-route"><Hint text="办事前先看全部路线、每步前提及后继责任；任何单步成功都不代表设备可开机。"><button className="maint-route-heading" onClick={() => setPanel("journey")}><ListChecks size={22} /><span><strong>这件事从头到尾怎么走</strong><small>五个阶段 · 条件、证据与交接</small></span></button></Hint><div className="maint-route-steps">{route.map((r, i) => <Hint key={r.title} text={`${r.before} 责任：${r.who}`}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{r.title}</button></Hint>)}</div></section></details>
 <div className="maint-layout"><aside className="surface maint-queue"><h2>岗位任务</h2><p>选择一件实际事情，保留各自记录。</p>{tasks.map((t) => <Hint key={t.id} text={t.note}><button className={c.id === t.id ? "maint-task selected" : "maint-task"} onClick={() => dispatch({ type: "select", id: t.id })}><small>{t.code}</small><strong>{t.title}</strong><span>{status(state.cases[t.id])}</span></button></Hint>)}</aside>
 <div className="maint-content"><section className="surface maint-object"><div className="maint-title"><div><small>{task.code}</small><h2>{task.title}</h2></div>{open("source", "维修工单与故障依据", "查看设备/工单/control/原发生身份、人员政策、完整性及原件；阅源不签发准入。")}</div><div className="maint-facts"><Fact label="当前工单">{c.order ? `${labels[c.order.state]} · v${c.order.version}` : "未正式出生"}</Fact><Fact label="技术资格">{labels[c.qualification]}（{c.qualification}）</Fact><Fact label="实际占用 / hold">未知 / {c.hold}</Fact><Fact label="本人当前责任">{c.currentAssignment || "尚无"}</Fact></div><p className="inline-note">{c.sourceComplete ? "本任务有完整合成来源与受准维修程序；实际服务仍核权限、版本、批准和原件。" : "材料源缺页：未读全不等没有材料，保补齐责任。"}</p></section>
 {c.unknown && <section className="surface maint-unknown"><h2>原完工提交尚未确认</h2><p>原key：{c.unknown.key}</p><p>冻结输入 {c.unknown.input} · assignment {c.unknown.assignment} · 完成 {c.unknown.finishedAt} · 原结果 {c.unknown.result}</p>{open("unknown", "查原回执", "只查询原key/输入和原结果，不以not_found或unknown授权新提交。")}</section>}
 <nav className="maint-tabs" aria-label="维修任务步骤">{[["report", "报障与草稿"], ["responsibility", "邀约与本人承责"], ["work", "实际作业与材料"], ["completion", "完工与停止"], ["correction", "纠正与结案"], ["history", "原结果与历史"]].map(([id, t]) => <Hint key={id} text={{ report: "同一发生可走草稿转换或直接首报，不能两路重复出生。", responsibility: "计划邀约与本人承担分开，旧责任不因新offer消失。", work: "真实措施、人时与安装/损耗/拆出独立。", completion: "实际修复、证据齐备、独立验收和恢复分别办理。", correction: "追加历史，不覆盖原事实；结案不授资格。", history: "原R结果与当前各轴分别看，历史不代当前准入。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{t}</button></Hint>)}</nav>
 <section className="surface maint-editor">
 {tab === "report" && <><h2>把故障和观察说清楚</h2><div className="maint-form">{text("现场现象 / description", "description")}{field("故障细类（草稿可空；直接报障必需）", "failureCode")}{field("候选优先级", "priority")}{field("真实报障登记时刻 / reportedAt", "reportedAt")}{select("原观察时间精度", "precision", [["instant", "确定时刻"], ["local_date", "只有当地日期"], ["unknown", "真实起点未知"]])}{f.precision === "instant" ? field("原观察时刻", "observedAt") : f.precision === "local_date" ? field("当地日期（Asia/Shanghai）", "localDate", "date") : text("未知起点的真实原因", "unknownTime")}{select("原现场观察", "physicalState", [["isolated", "现场已隔离"], ["stopped", "观察到停止"], ["running", "观察到运行"], ["unknown", "现场状态未知"]])}</div>{timeNote}<div className="maint-actions">{act("create")}{act("revise")}{act("register")}{act("report")}</div>{c.draft && <p className="maint-result">草稿 {c.draft.id} · v{c.draft.version} · 原冻结T {c.draft.revision}。草稿不等正式维修单。</p>}</>}
 {tab === "responsibility" && <><h2>先邀约，再由本人答复</h2><div className="maint-facts"><Fact label="拟责任">陈工 user/employee · 合成真实自然人映射</Fact><Fact label="工作范围">温控端子检修 / DEMO-WORK-SCOPE-R3</Fact><Fact label="原政策与方法">DEMO-REPAIR-POLICY-R4 / SOP-R7</Fact><Fact label="当前邀约">{c.offer ? `${c.offer.id} · ${c.offer.state === "accepted" ? "本人已接受" : labels[c.offer.state] || c.offer.state}` : "尚无新邀约"}</Fact></div><div className="maint-form">{field("计划开始", "planFrom")}{field("计划结束", "planUntil")}{field("本人实际接受时刻", "acceptedAt")}{select("本人签认渠道约束演示", "channel", [["interactive_desktop", "专业桌面（准确原渠道）"], ["web", "Web（本签认不准入）"], ["touch", "触摸（本签认不准入）"], ["mobile", "移动（本签认不准入）"]])}</div><p className="inline-note">本人接受/拒绝仅interactive_desktop，原自接受/拒绝文档与认证自然人由服务核。陈工视图只供演示，不授权代签；新邀约期间旧责任 {c.currentAssignment || "NULL"} 保留。</p><div className="maint-actions">{act("assign")}{act("accept")}{act("decline")}{act("cancel")}</div></>}
 {tab === "work" && <><h2>记录实际修了什么、用了什么</h2><div className="maint-form">{field("实际开工时刻（不是计划）", "startAt")}{text("实际措施 / actualWork.measures", "measures")}{field("实际材料发生时刻", "actualAt")}{select("材料事实种类", "partKind", [["installed", "安装到设备"], ["consumed_loss", "真实消耗损耗"], ["removed_to_custody", "从原安装真实拆出"]])}{field("原量已知 native 数量（kg）", "partQuantity")}{f.partKind === "removed_to_custody" && <label className="maint-field">必须选择原安装事实<select value={f.originalUse} onChange={(e) => edit({ originalUse: e.target.value })} disabled={locked}><option value="">请选择原安装</option>{c.uses.filter((u) => u.kind === "installed" && !u.reversedBy).map((u) => <option key={u.id} value={u.id}>{u.id} · {u.quantity}kg</option>)}</select></label>}</div><p className="inline-note">原领料 DEMO-ISSUE-LINE-100 / createdAt 2026-10-26T09:40+08:00，原保管事件与原质量许可单独核。本例原量已知100kg，件数NULL，不反推件数；unknown原量与真0件预算未在本代表中实现。</p><div className="maint-budget"><Fact label="原holder尚在手">{c.holder} kg</Fact><Fact label="实际在役">{c.inService} kg</Fact><Fact label="拆出新holder">{c.newHolder} kg</Fact><Fact label="真实损耗">{c.loss} kg</Fact></div><p>真拆出由张师傅在保管点B实际受领（合成原件），归已使用/待再检；不加回原holder，不生成退仓、不继承原许可。误记反向在“纠正”办理。</p><div className="maint-actions">{act("start")}{act("part")}</div><div className="maint-records">{c.uses.map((u) => <article key={u.id}><strong>{labels[u.kind]} · {u.quantity}kg</strong><small>{u.id}{u.originalUseId ? ` ← ${u.originalUseId}` : ""}</small>{u.reversedBy && <span>原记录保留，已被 {u.reversedBy} 反向</span>}</article>)}</div></>}
 {tab === "completion" && <><h2>实际完工、未完成与停止分别记录</h2><div className="maint-form">{select("真实维修结果", "result", [["repaired", "repaired · 实际修复"], ["failed", "failed · 实际失败"], ["incomplete", "incomplete · 部分完成"]])}{field("实际完成时刻 / execution.actualAt同值", "finishedAt")}{text("实际完成措施", "measures")}{select("真实试机结果（不等独立验收）", "trial", [["pass", "实际试机通过"], ["fail", "实际试机失败"], ["incomplete", "试机不完整"], ["not_performed", "未实施，保原依据"]])}{f.trial !== "not_performed" && field("实际试机时刻（允许不完整时空）", "trialAt")}{text("全部材料声明：仍未登记的未知事项", "materialUnknowns")}</div><p className="inline-note">材料scope固定all_registered_for_this_order，服务查询全部writer/安装/损耗/拆出/反向与在手；非空首屏证明。未实施试机时actualTrialAt=NULL，产品inspection=NULL，原未实施依据保留，不能自选not_required绕策略。</p><div className="maint-actions">{act("complete")}{act("reject")}</div>{c.completion && <p className="maint-result">原完工 {c.completion.id} · {labels[c.completion.result]} · {c.completion.at}；仍受限待独立验收。</p>}<hr /><h3>确已停止作业：保风险与材料</h3><div className="maint-form">{field("真实停止时刻 / actualWork.stopped", "stoppedAt")}{text("剩余风险描述", "risk")}{select("真实风险处置", "riskDisposition", [["unresolved", "尚未解决 · 责任NULL"], ["contained", "有原件证明已控制 · 责任可NULL"], ["transferred_with_actual_acceptance", "已受领转交（本包缺真实接收原件，阻断）"]])}</div><div className="maint-actions">{act("stop")}{act("cancel")}</div></>}
 {tab === "correction" && <><h2>原事件保留，追加纠正</h2><div className="maint-form">{select("更正路径", "correctionKind", [["fact_only", "仅事实说明，不改物理元组"], ["wrong_material_reverse_and_optional_replace", "误记材料：实际未用→反向→可选重记"]])}{text("完整更正事实 / 原件说明", "correctedFact")}{f.correctionKind !== "fact_only" && <><label className="maint-check"><input type="checkbox" checked={f.replacement} disabled={locked} onChange={(e) => edit({ replacement: e.target.checked })} />反向后还有受准新replacement原件</label>{f.replacement && field("新replacement实际安装量（kg）", "replacementQuantity")}</>}</div><p className="inline-note">误记演示仅“误记安装”任务有原use/digest、真实未使用、全部下游处置、反向原件。实际安装/真实拆出不借此回滚。fact_only不改原source/kind/量/件/受领。</p><div className="maint-actions">{act("correct")}</div>{c.corrections.map((x) => <article className="maint-result" key={x.id}>{x.id} ← {x.originalEvent}<p>{labels[x.kind]}：{x.fact}</p></article>)}<hr /><h3>办理后：只关闭实际工单</h3><p>“已有独立验收”任务预置同basis验收与已完成义务处置原件。其它任务须交EQ03，不在此页自造验收/恢复批准。</p><div className="maint-actions">{act("close")}{open("handoff", "看复验与后继责任", "同basis两类验收、Scope窗口恢复、明确停机结束另由EQ03；不自动idle/清hold。")}</div></>}
 {tab === "history" && <><h2>原结果不可变，当前准入另核</h2><p>当前技术资格 {labels[c.qualification]}，实际占用未知，原hold保留；费用 {c.cost}。</p>{c.history.length ? c.history.map((h) => <article className="maint-history" key={h.event}><small>{h.command} · {h.event}</small><strong>{stages[h.stage || h.outcome?.stage] || "本步草稿/转换记录"}</strong><p>{h.physicalWorkRestarted === false ? "退回未物理重开。 " : ""}{h.result ? `真实结果：${labels[h.result]}。 ` : ""}{h.sourceDraftRevisionId ? `原冻结T：${h.sourceDraftRevisionId}。 ` : ""}{h.outcome ? "integration465 outcome / secondEffect=false" : "equipment484 原阶段结果"}；无机器命令、无第二次库存领用。</p><details><summary title="查看该事件发生时保存的原输入；不会被当前表单修改覆盖，且只是原B/R的有限合成投影。">查看本动作原输入快照（合成投影）</summary><p>原报障时刻：{h.inputSnapshot.reportedAt}；现场观察：{h.observedTime ? JSON.stringify(h.observedTime) : "沿对应实际步骤原件"}；实际措施：{h.inputSnapshot.measures}</p><p>原材料：{labels[h.inputSnapshot.partKind]} / {h.inputSnapshot.partQuantity}kg；完工原结果：{labels[h.inputSnapshot.result]}；试机：{labels[h.inputSnapshot.trial] || h.inputSnapshot.trial}；未登记材料unknown：{h.inputSnapshot.materialUnknowns || "声明无新增unknown，非服务完整性结论"}</p></details></article>) : <p>本轮尚无新增事实；任务已有来源不冒本轮新执行。</p>}{c.rejected.map((x) => <article className="maint-history" key={x.id}>原退回完工 {x.id} / {labels[x.result]} 保留；新完成须previousCompletionId承接。</article>)}{c.remaining && <p className="maint-result">原停止风险：{c.remaining.risk} · {c.remaining.disposition} · 责任人NULL；原材料未知：{c.remaining.materialUnknowns || "本声明无新增unknown，不等全服务材料已齐"}</p>}{open("boundary", "本包覆盖和未覆盖", "15准确身份有有限合成交互；完整Schema/并发/批准/全部物量件分支、EQ03与六端验收仍未实现。")}</>}
 </section></div></div>{c.error && <p className="maint-feedback error" role="alert"><Warning size={18} />{c.error}</p>}{c.notice && <p className="maint-feedback" role="status"><Check size={18} />{c.notice}</p>}
 </div>
 {panel && <Detail title={panel === "action" ? actions[action].label : panel === "execute" ? "确认本动作独立效力" : panel === "source" ? "维修工单与完整故障依据" : panel === "journey" ? "办理前的完整路线" : panel === "step" ? route[step].title : panel === "unknown" ? "保原输入查询未知回执" : panel === "handoff" ? "后继复验与恢复责任" : "准确覆盖与未覆盖"} close={close}>
 {panel === "source" && <><h3>真实来源与各轴</h3><dl className="maint-source"><dt>设备 / site</dt><dd>DEMO-EQUIPMENT-08 v4 / DEMO-SITE-A v3；资源 DEMO-RESOURCE-EQ08 v9 不等设备ID。</dd><dt>工单control</dt><dd>{c.order ? `${c.order.id} / v${c.order.version} / ${c.order.state}` : "NULL；尚未正式出生"}</dd><dt>稳定发生身份</dt><dd>namespace DEMO-REPAIR-FAULT / sourceKey DEMO-FAULT-{c.id}；草稿修订不换key。</dd><dt>人员 / 政策 / 方法</dt><dd>陈工真实账号→employee自然人、资格/范围原件；POLICY-R4 / SOP-R7；主管发offer不替本人签认。均合成已存在输入，非本页新造批准。</dd><dt>普通原件</dt><dd>本任务现场观察/本人/维修/试机/风险/结案每份各自documentId、documentRevisionId、observedLifecycleVersion、sha256、byteSize；服务核原字节/生命周期/ACL，不把附件形状当passed。</dd><dt>结构化引用</dt><dd>crew/scope/材料selection/partUse/correction保各自受准Schema与真实原件；integration465两动作不是equipment487泛结果。</dd><dt>完整性</dt><dd>{c.sourceComplete ? "本任务完整合成受准来源可演示正常；不代运行验证。" : "材料页缺失；完整性不足，不可填0或声称全部无材料。"}</dd><dt>现实与费用</dt><dd>实际占用unknown / {c.hold}仍有效；费用源未读取，不显示0元。</dd></dl><button className="button" onClick={() => {
    dispatch({ type: "read" });
    close();
  }}>本轮已查看原来源，返回办理</button></>}
 {panel === "journey" && <>{route.map((r, i) => <article className="maint-route-detail" key={r.title}><h3>{i + 1}. {r.title}</h3><p>责任：{r.who}</p><p>办理前：{r.before}</p><p>完成后：{r.after}</p><p className="inline-note">{r.boundary}</p></article>)}</>}
 {panel === "step" && <><p>责任：{route[step].who}</p><h3>办理前</h3><p>{route[step].before}</p><h3>本步结果</h3><p>{route[step].after}</p><p className="inline-note">{route[step].boundary}</p><button className="button secondary" onClick={() => setPanel("journey")}>返回完整路线</button></>}
 {panel === "action" && <><small>{actions[action].code}</small><h3>本步需要哪些资料</h3><p>{explain[action]}</p><p>当前control版本 {c.order?.version || "NULL"}；当前责任 {c.currentAssignment || "NULL"}；技术资格 {labels[c.qualification]}。当前演示视图 {roles.find((r) => r.id === c.role)?.name}。</p><p className="inline-note">只有本动作有自己的效力。所有输入为合成，不构成运行授权；后端并发、原源、完整性和真实批准仍由准确合同执行。</p><button className="button" onClick={() => {
    dispatch({ type: "confirm", action });
    setPanel("execute");
  }}>核对本动作同版资料，继续看效力</button></>}
 {panel === "execute" && <><h3>{actions[action].label}</h3><p>{explain[action]}</p><div className="maint-confirm"><strong>本步将记录</strong><p>{action === "complete" ? `${labels[f.result]}；${labels[f.trial] || f.trial}；全部材料unknown保原声明。` : action === "part" ? `${labels[f.partKind]} ${f.partQuantity}kg；原安装 ${f.originalUse || "NULL"}。` : action === "correct" ? `${labels[f.correctionKind]}；${f.correctedFact}` : "对应独立事件/草稿及准确阶段结果。"}</p></div><p className="inline-note">机器命令=false；第二次库存领用=false；实际占用unknown与原hold不因本步清除，费用不二次发生。</p>{issue(c, action) && <p role="status" className="maint-block">{issue(c, action)}</p>}<div className="maint-actions"><button className="button secondary" onClick={() => setPanel("action")}>返回本步资料</button><Hint text={issue(c, action) || "仅执行这一准确动作的本地合成分支，保原结果与历史。"}><button className="button" disabled={Boolean(issue(c, action))} onClick={() => {
    dispatch({ type: action });
    close();
  }}>只记录这一动作</button></Hint></div></>}
 {panel === "unknown" && <><p>原key {c.unknown?.key}</p><p>原输入 {c.unknown?.input} / assignment {c.unknown?.assignment} / 完工 {c.unknown?.finishedAt} / result {c.unknown?.result}</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原回执</button>{c.queried && <p role="status">回执仍unknown，原输入不变；不新key重发、不补成功。</p>}</>}
 {panel === "handoff" && <><h3>EQ03：同basis独立验收，再有限恢复</h3><p>保真实维修自然人独立性、同maintenance basis安全/功能测试，scope与有限窗；停机结束逐id/版/原观察明确选择。失败/不确定仍保限制。</p><p>复验不在本页伪按钮；恢复不自动idle/清其它hold、解产品质量或自动排程。原能源/费用按各自来源继续。</p><button className="button secondary" onClick={close}>返回当前维修记录</button></>}
 {panel === "boundary" && <><p>本包15准确身份，13个equipment484 B/R，材料与纠正两动作准确integration465。正常/草稿/拒绝邀约/部分完工/停止/退回重开/材料安装损耗拆出与误记/已验收结案/缺源/UNKNOWN有有限合成路径。</p><p>未实现完整Schema校验、运行锁/ACL、全部外修人员/多件/真0件和unknown原量、全部下游反向处置、真实批准、EQ03复验恢复和六端验收。所有演示资料不等真实posted。</p></>}
 </Detail>}
 </div>;
}

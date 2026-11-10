import { DesignTool } from '../../shared/DesignReviewTools';
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Info, Warning, X, ArrowsLeftRight, ShieldCheck, Check, MagnifyingGlass, ListChecks } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { tasks, roles, directions, workflow, initialCustodyState, custodyReducer, currentCase, queueStatus, positionText, issue } from "./custodyModel";
import "./custody.css";
let closeCustodyTip = null;
function Hint({ text, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const show = () => {
    closeCustodyTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeCustodyTip = close;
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
      if (closeCustodyTip === close) closeCustodyTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`custody-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && <span id={id} role="tooltip" className="custody-tooltip">{text}</span>}</span>;
}
function Detail({ title, close, children }) {
  const ref = useRef(null), id = useId();
  useLayoutEffect(() => {
    const previous = document.activeElement, overflow = document.body.style.overflow;
    const background = ref.current?.closest(".custody-workspace")?.querySelector(".custody-main");
    const priorInert = background?.getAttribute("inert");
    if (background) background.setAttribute("inert", "");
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
      if (background) {
        if (priorInert === null) background.removeAttribute("inert");
        else background.setAttribute("inert", priorInert);
      }
      if (previous?.isConnected) previous.focus();
    };
  }, [close]);
  useEffect(() => {
    ref.current?.querySelector("button:not(:disabled)")?.focus();
  }, [title]);
  return <div className="custody-detail-layer"><div className="custody-scrim" aria-hidden="true" onClick={close} /><section className="custody-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>模具真实保管交接 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="custody-close" aria-label="关闭保管详情" onClick={close}><X size={22} /></button></Hint></header><div className="custody-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="custody-fact"><small>{label}</small><strong>{children}</strong></div>;
}
const transferStatusText = {prepared:"已筹备",dispatched:"已发出 · 待接收",received:"已接收",cancelled:"已取消"};
const taskNoteText = (task) => task.id === "unknown" ? "保留原交接任务、发出记录、接收输入和请求编号；只核原回执，不更换编号再次签收。" : task.note;
const taskStatusText = (item) => item.unknown ? "接收结果待核 · 查原回执" : !item.control ? "保管记录待核 · 不补版本" : queueStatus(item);
const taskTitleText = (task) => task.id === "absence" ? "旧资料保管记录待核" : task.title;
const directionText = (id) => directions.find((d) => d.id === id)?.name || id;
const historyCommandText = {"mold.prepareCustodyTransfer":"筹备交接", "mold.cancelPreparedCustodyTransfer":"取消未发出任务", "mold.dispatchCustodyTransfer":"登记实际发出", "mold.receiveCustodyTransfer":"登记本人实际受领", "mold.correctCustodyRecord":"更正保管记录", "mold.reconcileCustody":"核对保管位置"};
const historyEventText = {custody_dispatched:"实际发出",custody_received:"实际受领",custody_corrected:"保管记录更正",custody_reconciled:"保管位置核对"};
const tabs = [["transfer", "交接任务与实际两腿"], ["records", "原记录纠正与位置核对"], ["history", "原结果与后继责任"]];
const labels = { prepare: "筹备交接", dispatch: "登记实际发出", receive: "本人实际受领", cancel: "取消未发出任务", correct: "追加原保管记录更正", reconcile: "核对既有保管位置" };
const titles = { source: "原位置、版本与责任来源", journey: "办理前先看完整路线", step: "步骤责任与完成证据", evidence: "本动作原资料核对", execute: "确认本步独立效力", unknown: "只查同一原接收回执", boundary: "准确范围与终端本人边界" };
function CustodyAiExampleChoice(){
 const [choice,setChoice]=useState(null);
 return <div className="custody-ai-choice"><strong>示例中的人工选择</strong><p>以下选择只改变示例显示，不采纳建议、不修改当前交接，也不代表已筹备。</p><div role="group" aria-label="保管交接示例处理方式"><button type="button" aria-pressed={choice==='reference'} onClick={()=>setChoice('reference')}>仅作参考</button><button type="button" aria-pressed={choice==='followup'} onClick={()=>setChoice('followup')}>交保管岗核对</button></div><p role="status">{choice==='reference'?'示例选择：仅作参考。':choice==='followup'?'示例选择：交保管岗核对。':'示例尚未选择。'}</p><small>仅保留在当前页面内存，重新载入后不保留。筹备、发出和受领仍按原按钮办理。</small></div>;
}
const custodyAiScopes={transfer:{title:"交接任务与实际两腿",focus:"核对原位置、方向和接收责任；筹备、发出与本人受领分别办理。"},records:{title:"原记录纠正与位置核对",focus:"核对原记录、现场位置和证据；纠正追加记录，不重演运输。"},history:{title:"原结果与后继责任",focus:"查看原发出与受领记录，归还、使用和资格分别由责任岗核对。"}};
function CustodyAiHint({tab,pending}){
 return <details className="custody-ai"><summary><span className="custody-ai-icon" aria-hidden="true">✦</span><span className="custody-ai-title"><strong>AI 保管助手</strong><small>梳理交接资料与责任</small></span><span className="custody-ai-badge">交互示例</span></summary><div className="custody-ai-body"><p className="custody-ai-context" role="status"><strong>本次关注</strong><span>当前工作面：{custodyAiScopes[tab].title}。{pending?"原接收结果待核，保留原记录并查询原回执，不重复签收。":custodyAiScopes[tab].focus}</span></p><ol><li><strong>确认资料范围：</strong>核对本任务模具、原记录、实际位置和当前条件。</li><li><strong>查看候选与依据：</strong>对照示例原文和建议；来源不足时不把示例写成当前结果。</li><li><strong>人工决定：</strong>由相应责任岗核对；发出、受领和原记录纠正分别办理。</li></ol><details className="custody-ai-sample"><summary>查看交接核对示例</summary><p>独立示例，与当前交接无关。</p><dl><div><dt>示例原文</dt><dd>交接方向尚未与实际发出对应</dd></div><div><dt>示例候选</dt><dd>先核原位置后再筹备</dd></div><div><dt>处理状态</dt><dd>待人工核对，未采纳</dd></div></dl><CustodyAiExampleChoice/></details><p className="custody-ai-foot">来源或读取权限变化时，请重新核对原件。</p></div></details>;
}
export default function ToolingCustodyWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("mold.custody.workspace.v1", custodyReducer, initialCustodyState);
  const [tab, setTab] = useWorkspaceState("mold.custody.tab.v1", "transfer");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("prepare"), [step, setStep] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "begin_review_session" });
  }, [dispatch]);
  const c = currentCase(state), task = tasks.find((x) => x.id === c.id), t = c.transfer, edit = (patch) => dispatch({ type: "edit", patch }), intentLocked = Boolean(c.unknown || t && ["prepared", "dispatched"].includes(t.state));
  const open = (name, label, text) => <Hint text={text}><button type="button" className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={15} /></button></Hint>;
  const show = (which, name) => {
    setAction(which);
    setPanel(name);
  };
  const next = !t || ["received", "cancelled"].includes(t.state) ? "prepare" : t.state === "prepared" ? "dispatch" : "receive";
  const showStep = (i) => {
    setStep(i);
    setPanel("step");
  };
  const evidence = action === "prepare" ? "原expectedReceiverEvidenceRevisionId=DEMO-EXPECTED-RECEIVER-08；sourceNamespace=DEMO-CUSTODY、sourceKey随本次任务固定；maintenanceRequestId/maintenanceId在本非维修分支均为NULL。" : action === "dispatch" ? "原dispatch occurredAt、actualPerson、factEvidenceRevisionId=DEMO-DISPATCH-FACT-08；同transfer/version和control/head/mold版本。" : action === "receive" ? "原transfer+originalDispatchEventId、receive实际人/时点/事实证据；独立确认DEMO-INDEPENDENT-08；responsibilityExceptionRevisionId=NULL；预置王工本人绑定/实际受领材料，不能角色切换代替。" : action === "cancel" ? "原cancellationEvidenceRevisionId=DEMO-CANCEL-08；服务重核仍prepared未发出。取消无custody事件。" : action === "correct" ? "originalEventId为本次原head、originalErrorEvidenceRevisionId=DEMO-ERROR-08、correctionEvidenceRevisionId=DEMO-CORRECTION-08；追加，不重演运输。" : "resolution.mode=existing；原expected control/head、observedPosition、现场confirmation及独立确认DEMO-INDEPENDENT-09；本例originalUnknownKey=NULL、unresolvedTransferId=NULL。bootstrap不在本次实现。";
  return <div className="custody-workspace"><div className="custody-main">
 <header className="custody-heading"><div><small>模具工作区 / MOLD-02</small><h1>真实保管、借还与返修交接</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>筹备不是发出；发出不是收到。每条实际腿保留原任务、人员、时点与位置。</p></div></details></div><DesignTool title="模具合成资料边界"><span className="custody-demo">交互原型 · 合成资料</span></DesignTool></header>
 <CustodyAiHint tab={tab} pending={Boolean(c.unknown)}/>
 <div className="custody-toolbar"><DesignTool title="模具职责验证"><label>演示责任视图<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option value={r.id} key={r.id}>{r.name}</option>)}</select></label></DesignTool><span><Info size={16} />接收须由有权本人在专业桌面办理；发出与接收分别记录。</span></div>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface custody-route"><Hint text="先看原位置与责任、筹备、真实发出、本人实际接收以及归还/使用后继；不是默认一路成功。"><button type="button" className="custody-route-heading" onClick={() => setPanel("journey")}><ListChecks size={22} /><span><strong>这次交接怎么办</strong><small>全程路线与每步完成证据</small></span></button></Hint><div className="custody-route-steps">{workflow.map((w, i) => <Hint key={w.title} text={`${w.before} 责任：${w.who}。`}><button type="button" className="custody-route-step" onClick={() => showStep(i)}><span>{i + 1}</span><strong>{w.title}</strong></button></Hint>)}</div></section></details>
 <div className="custody-layout"><aside className="surface custody-queue"><header><h2>保管任务</h2><DesignTool title="模具独立任务覆盖"><small>5 个独立合成案例</small></DesignTool></header><p className="custody-queue-help">当前：{taskTitleText(task)}。左右滚动可切换任务。</p><div className="custody-task-list" role="group" aria-label="保管任务选择" tabIndex={0}>{tasks.map((x) => <Hint key={x.id} className="custody-queue-hint" text={`${taskNoteText(x)} 打开此独立对象，其它本地事实保留。`}><button type="button" className={`custody-task ${x.id === c.id ? "custody-selected" : ""}`} aria-pressed={x.id === c.id} onClick={() => {
    dispatch({ type: "select", id: x.id });
    setTab(["correction", "absence"].includes(x.id) ? "records" : "transfer");
  }}><small>{x.code}</small><strong>{taskTitleText(x)}</strong><span>{taskStatusText(state.cases[x.id])}</span></button></Hint>)}</div></aside>
 <div className="custody-center"><section className="surface custody-object"><header><Hint text="查看原control/head/版本、最后可证位置、未决任务与独立技术/资源状态。"><button type="button" className="custody-object-link" onClick={() => setPanel("source")}><ArrowsLeftRight size={23} /><span>{task.code}<small>{c.control ? `${c.control.id} / v${c.control.version}` : "保管记录待核 · 不补版本"}</small></span><ArrowRight size={18} /></button></Hint><span className="custody-tag">{taskStatusText(c)}</span></header><p>{taskNoteText(task)}</p><div className="custody-object-facts"><Fact label={c.unknown ? "原最后可证位置 / 本次效力待核" : "真实保管位置"}>{positionText(c.control?.position)}</Fact><Fact label="技术资格（不由保管改）">已具原技术资格；新用途另核（ready）</Fact><Fact label="占用 / 寿命 / 维修">占用待核；寿命缺期初不补0；维护另核</Fact></div></section>
 <div className="custody-tabs" role="tablist" aria-label="模具保管工作面">{tabs.map(([id, label]) => <button type="button" key={id} role="tab" id={`custody-tab-${id}`} aria-controls={`custody-panel-${id}`} aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
 <section className="surface custody-work-panel" role="tabpanel" id={`custody-panel-${tab}`} aria-labelledby={`custody-tab-${tab}`}>
 {tab === "transfer" && <><header className="custody-section-heading"><div><h2>本次任务与目标先说清</h2><p>起点、目标和外部伙伴按交接方向填写；未适用的字段不当作默认仓库。</p></div>{open("source", "看原位置与来源", "核原head与责任来源，不能按最新时间戳猜head。")}</header><div className="custody-form"><label className="custody-field">交接方向<select value={c.form.direction} disabled={intentLocked} onChange={(e) => edit({ direction: e.target.value })}>{directions.map((d) => <option value={d.id} key={d.id}>{d.name}</option>)}</select></label><label className="custody-field">{c.form.direction === "loan" ? "目标内部库位（原B必须NULL）" : "目标内部库位"}<input value={c.form.direction === "loan" ? "NULL" : c.form.target} disabled={intentLocked || c.form.direction === "loan"} onChange={(e) => edit({ target: e.target.value })} /></label><label className="custody-field">外部伙伴（internal_move为NULL）<input value={c.form.direction === "internal_move" ? "NULL" : c.form.partner} disabled={intentLocked || c.form.direction === "internal_move"} onChange={(e) => edit({ partner: e.target.value })} /></label><div className="custody-form-note">当前起点：{positionText(c.control?.position)}。维修方向须真实maintenanceRequestId，本首包不造维护申请。</div><div className={`custody-form-note custody-direction-guide${c.unknown ? " custody-direction-pending" : ""}`} role="note"><strong>{c.unknown ? "接收结果待核" : "本次交接重点"}</strong><span>{c.unknown ? "原接收结果待核：保留原发出和请求，先查原回执，不重复签收。" : ({internal_move:"内部移库：核原库位与目标库位，实际发出和本人接收分别留证。",loan:"借出：核外部伙伴及原位置，实际发出不等于对方已接收。",loan_return:"借出归还：核原借出和归还方向，沿新交接分别记录实际发出与厂内本人接收。",send_for_repair:"送修须先核真实维修申请与交接依据；本案例尚未接入该申请。",return_from_repair:"维修返厂须核原维修及真实发出接收依据；本案例尚未接入该申请。"})[c.form.direction]}</span></div><label className="custody-field custody-wide">本次原因<textarea rows={2} value={c.form.reason} disabled={Boolean(c.unknown)} onChange={(e) => edit({ reason: e.target.value })} /></label></div>
 <div className="custody-transfer-flow">{[["prepare", "筹备", "仅待发出任务，位置未动，无实物事件"], ["dispatch", "实际发出", "已登记发出，仍在途中"], ["receive", "本人实际接收", "沿原发出登记实际收到"]].map(([id, label, note], i) => <Hint key={id} className="custody-flow-hint" text={`${note}，点击查看本步准确证据与限制。`}><button type="button" className={`custody-flow-node ${next === id ? "custody-current" : ""}`} onClick={() => show(id, "evidence")}><span>{i + 1}</span><div><strong>{label}</strong><small>{note}</small></div><ArrowRight size={17} /></button></Hint>)}</div>
 <div className="custody-scope-strip"><Fact label="原交接任务 / 状态">{t ? `${t.id} / ${c.unknown && t.state === "dispatched" ? "已发出 · 接收结果待核" : transferStatusText[t.state] || t.state} / v${t.version}` : "尚未筹备"}</Fact><Fact label="发出事件">{t?.dispatch || "尚无实际发出记录"}</Fact><Fact label="接收事件">{t?.receive || "尚无已确认的接收记录"}</Fact></div>
 <div className="custody-form"><label className="custody-field">实际发出时点（带时区）<input value={c.form.dispatchAt} disabled={Boolean(c.unknown) || t?.state === "dispatched"} onChange={(e) => edit({ dispatchAt: e.target.value })} /></label><label className="custody-field">实际发出经手人<input value={c.form.dispatcher} disabled={Boolean(c.unknown) || t?.state === "dispatched"} onChange={(e) => edit({ dispatcher: e.target.value })} /></label><label className="custody-field">实际受领时点（带时区）<input value={c.form.receiveAt} disabled={Boolean(c.unknown)} onChange={(e) => edit({ receiveAt: e.target.value })} /></label><label className="custody-field">实际受领人（本人另核）<select value={c.form.receiver} disabled={Boolean(c.unknown)} onChange={(e) => edit({ receiver: e.target.value })}><option value="王工">王工 · 本例预置本人材料</option><option value="赵工">赵工 · 本包无同人例外</option><option value="其他人">其他人 · 无本人绑定材料</option></select></label></div><div className="custody-alternative"><span>尚未发出？只有已筹备的任务可取消。已发出后须沿原任务核对接收，不抹去实际发出。</span><Hint text="核原取消证据，prepare/cancel都无实物event，不恢复技术资格。"><button type="button" className="link" onClick={() => show("cancel", "evidence")}>核未发出取消<ArrowRight size={15} /></button></Hint></div>{c.unknown && <div className="inline-note custody-warn"><Warning size={19} /><span>原接收结果待核，不能再次签收。</span>{open("unknown", "查原接收", "保留原交接任务、发出记录和请求编号，只核原回执。")}</div>}</>}
 {tab === "records" && <><header className="custody-section-heading"><div><h2>纠正原记录，不重演实物运输</h2><p>核对原保管记录及当前事件；没有可证原记录时不能自行建立。</p></div></header><dl className="facts custody-record-facts"><dt>原保管记录</dt><dd>{c.control ? `${c.control.id} / v${c.control.version}` : "尚不可证；不填版本0/1"}</dd><dt>当前事件编号</dt><dd>{c.control?.head || "当前事件不可证"}</dd><dt>当前实际模式</dt><dd>{c.control ? "有原记录：按原保管记录、当前事件及现场观察核对" : "原记录不可证：尚不能确认记录不存在，也不能补建"}</dd><dt>未决交接</dt><dd>{t && ["prepared", "dispatched"].includes(t.state) ? `${t.id} / ${c.unknown ? "接收结果待核" : transferStatusText[t.state] || t.state}` : "本例当前无已知未决（实际服务须完整重查）"}</dd></dl><label className="custody-field custody-record-input">有据更正/观察位置<input value={c.form.correctedLocation} disabled={Boolean(c.unknown)} onChange={(e) => edit({ correctedLocation: e.target.value })} /></label><div className="custody-draft-actions">{[["correct", "原事件错误更正"], ["reconcile", "已有保管记录的位置核对"]].map(([id, label]) => <Hint text={id === "correct" ? "需原事件/原错误及更正证据，追加记录不再运输。" : "核对须有原记录、现场确认和独立依据；不能借核对补建缺失记录。"} key={id}><button type="button" className="button" onClick={() => show(id, "evidence")}>{label}</button></Hint>)}</div>{!c.control && <div className="inline-note custody-warn"><Warning size={20} />需先核实原记录是否确不存在、全部未决交接、现场及模具资料；当前不能据此建立新保管记录。</div>}</>}
 {tab === "history" && <><header className="custody-section-heading"><div><h2>原两腿、回执与后继</h2><p>实物事件与业务回执分开；筹备和取消都不代表发生过实物移动。</p></div></header>{c.history.length ? <ol className="custody-history-list">{c.history.map((h, i) => <li key={i}><strong>{historyCommandText[h.command] || h.command}</strong><small>{h.eventKind ? historyEventText[h.eventKind] || h.eventKind : "无实物事件"}{h.eventId ? ` / 事件编号 ${h.eventId}` : ""}{h.originalDispatch ? ` / 原发出记录 ${h.originalDispatch}` : ""}{h.originalEvent ? ` / 原事件 ${h.originalEvent}` : ""}</small></li>)}</ol> : <p className="custody-no-events">当前没有新增办理记录；已有原保管记录和交接资料按原样保留。</p>}<div className="custody-reference"><strong>归还也重走真实两条腿</strong><p>外部收到借出模具后，归还须另行筹备、登记实际发出并由厂内本人接收；原借出记录保留。内部移库不能仅靠改变方向当作借出归还。实际使用与寿命由后续岗位另办，接收不授开机许可。</p><p>接收不改变原技术资格、不解除占用，也不产生付款；缺少寿命期初资料时仍为未知，运输次数不等于实际使用次数。</p></div><div className="custody-table-scroll"><table className="custody-table"><thead><tr><th>历次任务</th><th>方向 / 状态</th><th>实际两腿</th></tr></thead><tbody>{c.transfers.map((x) => <tr key={x.id}><td>{x.id}</td><td>{directionText(x.direction)}<small>{c.unknown && x.id === t?.id ? "已发出 · 接收结果待核" : transferStatusText[x.state] || x.state}</small></td><td>{x.dispatch || "尚无发出记录"}<small>{x.receive || "尚无已确认接收记录"}</small></td></tr>)}</tbody></table></div></>}
 </section>{(c.error || c.notice) && <div className={`custody-feedback ${c.error ? "custody-feedback-error" : ""}`} role={c.error ? "alert" : "status"}>{c.error ? <Warning size={18} /> : <Check size={18} />}<span>{c.error || c.notice}</span></div>}
 </div><aside className="surface custody-context"><header><ShieldCheck size={23} /><h2>本步只产生本步效力</h2></header><p>六项办理各保原责任；本人接收与独立确认分别核对权限和本人证据。</p><div className="custody-context-facts"><Fact label="本任务办理职责">{roles.find((r) => r.id === c.role).name}</Fact><Fact label="真实位置 / 资格">{positionText(c.control?.position)} / 技术资格不变</Fact><Fact label="占用 / 寿命 / 费用">当前占用待核；寿命缺源不0；无付款效力</Fact></div><Hint className="custody-full-hint" text="核真实head/control/版本、预期接收责任、未决transfer与当前位置，不从ready推已收到。"><button type="button" className="button custody-full" onClick={() => setPanel("source")}>查看办理前原来源</button></Hint>{!c.unknown && tab !== "history" && <Hint className="custody-full-hint" text="核下一步同原输入/版本的真实资料，切角色后仍须重新核。"><button type="button" className="button custody-full" onClick={() => show(tab === "records" ? "reconcile" : next, "evidence")}>{tab === "records" ? "核已有保管原资料" : `核${labels[next]}资料`}</button></Hint>}<p className="custody-block-reason">{c.unknown ? "原接收结果未知，下一步只查询原回执。" : !c.control ? "原保管记录及其是否不存在均待核，不补建版本。" : tab === "history" ? "回看原交接与实际两腿；需要办理时返回相应工作面。" : "选择具体动作后先核资料，再独立确认本步。"}</p>{c.unknown && open("unknown", "只查原接收回执", "不重复签收，保留原请求编号、输入和发出记录。")}<div className="custody-boundary"><h3>本人受领的办理条件</h3><ul><li>正式协议限专业桌面端。</li><li>本人绑定/实际受领证据。</li><li>与原交接任务及发出记录一致。</li><li>独立确认/例外原件另核。</li><li>不允许AI、管理员代签。</li></ul></div>{open("boundary", "依据与未覆盖", "6准确身份；使用和寿命归MOLD03，bootstrap/外部本人完整分支不冒已完成。")}</aside></div>
 <DesignTool title="模具会话与验证边界"><footer className="custody-footer">全部资料合成，无网络/实物/设备/真实签收。应用会话保原事实，重挂清本轮查阅/本人证据确认。</footer></DesignTool>
 </div>{panel && <Detail title={panel === "step" ? `${step + 1}. ${workflow[step].title}` : panel === "evidence" ? `${labels[action]} · 原资料` : panel === "execute" ? `确认${labels[action]}` : titles[panel]} close={close}>
 {panel === "source" && <><dl className="facts"><dt>原模具 / 版本</dt><dd>{task.code} / mold v{c.moldVersion}</dd><dt>保管记录 / 当前事件</dt><dd>{c.control ? `${c.control.id} / v${c.control.version} / ${c.control.head}` : "无可证control；legacy_unknown不当真零行"}</dd><dt>最后可证位置</dt><dd>{positionText(c.control?.position)}{c.unknown ? "；原receive效力仍待核，不能冒当前已收到" : ""}</dd><dt>预期责任原件</dt><dd>{c.id === "missing" ? "expectedReceiverEvidenceRevisionId来源未齐，不能凭备注代替" : "DEMO-EXPECTED-RECEIVER-08（预置合成已有材料）"}</dd><dt>独立状态</dt><dd>技术ready是原事实，不授任意新用途；现场占用、维护、寿命/质量均另核。</dd></dl><div className="inline-note"><Info size={19} />所有正式服务还须当前IAM/准入、真实外层意图/依赖/批准与锁内版本重核；本浏览器不冒协议桌面渠道。</div><button type="button" className="button primary wide" onClick={() => {
    dispatch({ type: "read" });
    close();
  }}>已看本轮原来源，返回</button></>}
 {panel === "journey" && <>{workflow.map((w, i) => <Hint key={w.title} className="custody-route-detail-hint" text={`${w.before} 完成证据：${w.done}`}><button type="button" className="custody-route-detail" onClick={() => showStep(i)}><span>{i + 1}</span><div><strong>{w.title}</strong><small>{w.who} · {w.before}</small></div><ArrowRight size={18} /></button></Hint>)}<div className="inline-note">UNKNOWN先核原key；bootstrap与existing不同；取消只prepared，不是一般“撤销运输”。</div></>}
 {panel === "step" && <><h3>谁负责</h3><p>{workflow[step].who}</p><h3>先有什么、怎样办理</h3><p>{workflow[step].before}</p><h3>完成证据</h3><p>{workflow[step].done}</p><div className="inline-note"><Info size={19} />{workflow[step].boundary}</div><button type="button" className="button primary wide" onClick={() => {
    setTab(step === 4 ? "history" : "transfer");
    close();
  }}>返回对应工作面</button><button type="button" className="button wide" onClick={() => setPanel("journey")}><ArrowLeft size={16} />回完整路线</button></>}
 {["evidence", "execute"].includes(panel) && <><p>{evidence}</p><dl className="facts"><dt>保管记录 / 当前事件</dt><dd>{c.control ? `${c.control.id} / v${c.control.version} / ${c.control.head}` : "未知，不造版本"}</dd><dt>同原任务</dt><dd>{t ? `${t.id} / v${t.version} / ${t.state}` : "prepare前无原transfer"}<br />原dispatch={t?.dispatch || "NULL"}</dd><dt>方向 / 实际人</dt><dd>{t?.direction || c.form.direction}；发出{c.form.dispatcher} / 接收{c.form.receiver}</dd><dt>本步不授</dt><dd>technicalEligibilityEffect=unchanged、financialEffect=false；不改使用寿命或现场hold。</dd></dl>{action === "receive" && <div className="custody-self-proof"><strong>本人受领，不因角色视图获得</strong><p>本地示例只预置王工账号/员工本人对应材料DEMO-SELF-BINDING-08及实际受领凭据；当前浏览器展示不意味着真实身份或权限已验。其它人/同发出人无本包例外材料。</p><label className="custody-checkbox"><input type="checkbox" checked={c.selfProof} onChange={(e) => dispatch({ type: "selfProof", value: e.target.checked })} />已核上列预置本人绑定与实际受领材料（不生成授权）</label></div>}{panel === "evidence" ? <button type="button" className="button primary wide" onClick={() => {
    dispatch({ type: "confirm", action });
    setPanel("execute");
  }}>已查阅本次模具交接资料，核对当前办理条件</button> : <><p className="custody-block-reason">{issue(c, action) || "仅改变本地合成状态，不发真实命令。"}</p><button type="button" className="button primary wide" disabled={Boolean(issue(c, action))} onClick={() => {
    dispatch({ type: action });
    close();
  }}>模拟{labels[action]}</button><button type="button" className="button wide" onClick={() => setPanel("evidence")}>返回本步原资料</button></>}</>}
 {panel === "unknown" && <><div className="inline-note custody-warn"><Warning size={19} />保留原接收输入与请求编号，不重复签收。未查到回执不代表可以重新办理。</div><dl className="facts"><dt>原接收请求键 / 输入依据</dt><dd>{c.unknown?.key}<br />{c.unknown?.input}</dd><dt>原交接任务 / 发出事件</dt><dd>{t?.id}<br />{c.unknown?.originalDispatch}</dd><dt>当前效力</dt><dd>待原回执核对，不能补收到、失败或零。</dd></dl><button type="button" className="button primary wide" onClick={() => dispatch({ type: "query" })}><MagnifyingGlass size={17} />模拟查同一原接收回执</button>{c.queried && <p role="status">本次仍未确认，原请求编号、交接任务及发出记录保留，没有新增接收记录。</p>}</>}
 {panel === "boundary" && <><p>现行MOLD02 page.actualActions∩516为6身份：prepare/dispatch/receive/cancelPrepared/correctCustodyRecord/reconcileCustody。保管使用页面不等包含mold.recordUse，实际使用/寿命归MOLD03。</p><p>receive原logical仅interactive_desktop，其它五动作另有authorized_assistant候选，但不是任意代理授权。本人/独立责任、实际证据和例外仍另核；界面不授Web/移动/触摸接收权限。</p><p>本包有限internal_move/loan/loan_return、prepared取消、既有control错误/现场核对、缺证和UNKNOWN。send/return repair、bootstrap真absence、真实外部本人/完整责任例外、全部当前/历史来源与并发服务未实现。无网络或真实移动。</p></>}
 {panel !== "step" && <button type="button" className="button wide" onClick={close}><ArrowLeft size={16} />保留原记录，返回任务</button>}
 </Detail>}</div>;
}

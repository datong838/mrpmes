import ContextHint from '../../shared/ContextHint';
import { DesignTool } from "../../shared/DesignReviewTools";
import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useId } from "react";
import { ArrowRight, Info, X, ListChecks, Warning, ShieldCheck, Wrench, Clock, Check } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { roles, actions, tasks, route, initialMaintenanceState, maintenanceReducer, current, status, issue, signature } from "./maintenanceModel";
import "./equipmentMaintenance.css";

const repairActionEffects = {"create": "保存一份完整报障草稿，尚不登记正式报障。", "revise": "保存报障草稿的新版本，原稿仍留存。", "register": "从已核对的冻结草稿登记维修报障，后续派工另办。", "report": "登记这次故障报告与设备现场观察，后续派工另办。", "assign": "发出维修邀约，仍需维修人员本人答复。", "accept": "登记本人接受这次维修邀约，实际开工另行记录。", "decline": "登记本人拒绝这次维修邀约，不代另一人接单。", "start": "记录维修实际开工时间与本人责任，设备资格及实际占用仍须分别核对。", "reject": "记录退回本次完工的理由，保留原完工提交。", "close": "记录本次维修工单结案，不自动恢复设备资格或清除实际占用。", "cancel": "取消尚未开工的维修工单，原故障记录和历史保留。", "stop": "记录实际停止和剩余风险，不自动清除设备占用。"};
const repairIssueText=value=>({"本轮先查看原对象、完整来源与当前各轴。":"请返回任务，打开「维修工单与故障依据」核对资料并确认，再回来提交。", "原完工效力未知，保原输入/key，只查原回执。":"原完工提交是否成功尚未确认。请保留原提交内容与编号查询回执，不能重复提交。"}[value] || value);
function Hint({text,children,className=""}){return <ContextHint className={`maint-hint ${className}`} text={text} tabIndex={children.props.disabled?0:undefined}>{children}</ContextHint>;}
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
function MaintenanceHistoryInput({record: h}) {
  const f = h.inputSnapshot;
  const fields = {
    "maintenance.createDraft": [["故障现象", f.description], ["故障细类", f.failureCode || "尚未填写"], ["报障优先级", f.priority]],
    "maintenance.reviseDraft": [["故障现象", f.description], ["故障细类", f.failureCode || "尚未填写"], ["报障优先级", f.priority]],
    "maintenance.registerDraft": [["采用的冻结草稿修订", h.sourceDraftRevisionId]],
    "maintenance.report": [["故障现象", f.description], ["故障细类", f.failureCode], ["报障优先级", f.priority], ["报障登记时刻", f.reportedAt]],
    "maintenance.assign": [["计划开始", f.planFrom], ["计划结束", f.planUntil]],
    "maintenance.acceptAssignment": [["本人实际接受时刻", f.acceptedAt]],
    "maintenance.declineAssignment": [["拒绝邀约依据", f.reason]],
    "maintenance.startWork": [["实际开工时刻", f.startAt], ["实际维修措施", f.measures]],
    "maintenance.recordPartUse": [["备件事实种类", labels[f.partKind]], ["实际数量（kg）", f.partQuantity], ["实际材料发生时刻", f.actualAt], ...(f.originalUse ? [["原安装记录", f.originalUse]] : [])],
    "maintenance.submitCompletion": [["实际完工时刻", f.finishedAt], ["维修结果", labels[f.result]], ["实际维修措施", f.measures], ["试机结果", labels[f.trial] || f.trial], ["材料待核事项", f.materialUnknowns || "本次未声明新增未知事项；仍须核对全部材料来源"]],
    "maintenance.rejectCompletion": [["退回依据", f.reason]],
    "maintenance.closeOrder": [["结案依据", f.reason]],
    "maintenance.cancelUnstarted": [["取消依据", f.reason]],
    "maintenance.stopWork": [["实际停止时刻", f.stoppedAt], ["剩余风险", f.risk], ["风险处置", {unresolved:"尚未解决", contained:"已有控制依据", transferred_with_actual_acceptance:"有据受领转交"}[f.riskDisposition] || f.riskDisposition]],
    "maintenance.correctRecord": [["更正路径", labels[f.correctionKind]], ["更正说明", f.correctedFact]],
  }[h.command] || [];
  const observation = h.observedTime;
  return <><dl className="maint-source">{fields.map(([label,value])=><React.Fragment key={label}><dt>{label}</dt><dd>{value ?? "尚未提供"}</dd></React.Fragment>)}{observation && <><dt>报障时的现场观察</dt><dd>{observation.precision === "instant" ? observation.observedAt : observation.precision === "local_date" ? `${observation.localDate}（当地日期）` : `起点未知：${observation.reason}`}；{({isolated:"已隔离",stopped:"已停止",running:"仍在运行",unknown:"现场状态未知"})[f.physicalState] || f.physicalState}</dd></>}</dl><p>这里只展示本动作对应的资料。其它步骤尚未办理时，表单预填值不代表已用料、已完工或已通过试机。</p></>;
}
function MaintAiExampleChoice(){
 const [choice,setChoice]=useState(null);
 return <div className="maint-ai-choice"><strong>示例中的人工选择</strong><p>以下选择只改变示例显示，不采纳建议、不修改当前报障，也不代表已登记。</p><div role="group" aria-label="报障示例处理方式"><button type="button" aria-pressed={choice==='reference'} onClick={()=>setChoice('reference')}>仅作参考</button><button type="button" aria-pressed={choice==='followup'} onClick={()=>setChoice('followup')}>交报修岗核对</button></div><p role="status">{choice==='reference'?'示例选择：仅作参考。':choice==='followup'?'示例选择：交报修岗核对。':'示例尚未选择。'}</p><small>仅保留在当前页面内存，重新载入后不保留。草稿和正式报障仍按原按钮办理。</small></div>;
}
function MaintAiHint({tab,role,sourceComplete,locked,showExample}){
 const areas={report:['报障与草稿','核故障现象、观察时刻及可用原件。'],responsibility:['邀约与本人承责','核邀约范围与本人答复；邀约不等实际承责。'],work:['实际作业与材料','分别核实际措施、人时和材料来源。'],completion:['完工与停止','核实际结果、试机记录与独立验收责任。'],correction:['纠正与结案','核原事件、纠正依据及未结事项。'],history:['原结果与历史','核原事件、回执及其对应版本。']};
 const responsibility={reporter:'报修人',supervisor:'设备主管',repairer:'本人维修责任',reviewer:'完工审阅人'};
 return <details className="maint-ai"><summary>AI 辅助核对 · 合成示意</summary><p>当前工作：{areas[tab][0]}；责任视图：{responsibility[role]||'待核'}。本示意未连接 AI 或维修服务，不能生成、采纳或提交建议。</p>{locked?<p>原完工提交结果待核，请沿原提交编号查询回执，不重复报完工。</p>:!sourceComplete?<p>当前来源不完整，先由责任岗补核原件，不能据缺页推断无材料或已完成。</p>:<ol><li><strong>核对范围：</strong>{areas[tab][1]}</li><li><strong>查看依据：</strong>核对当前工作面的原记录与责任；欠缺时保留待核。</li><li><strong>人工决定：</strong>由相应责任岗办理；完工、独立验收与恢复分别处理。</li></ol>}{showExample&&<details className="maint-ai-sample"><summary>查看一条合成对照示例</summary><p>独立演示，与当前报障无关，不是已生成的分析结果。</p><dl><div><dt>示例原文</dt><dd>故障现象尚未与正式报障对应</dd></div><div><dt>示例候选</dt><dd>先核现象和时刻后再登记</dd></div><div><dt>处理状态</dt><dd>待人工核对，未采纳</dd></div></dl><MaintAiExampleChoice/></details>}<p>来源或权限变化时需重新核对。本示意不读取、不保存、不改写维修资料，也不决定设备恢复。</p></details>;
}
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
  const act = (a) => <Hint key={a} text={repairActionEffects[a] || "核对本次维修事实、材料和办理条件后提交；不会自动恢复设备。"}><button type="button" className="button secondary" onClick={() => {
    setAction(a);
    setPanel("action");
  }}>{actions[a].label}</button></Hint>;
  const timeNote = <p className="inline-note">经营日为2026-10-26；时刻须含时区。计划窗口不复制为实际。现场日级/未知观察保原精度，不能据报障时刻补停机区间。</p>;
  return <div className="maint-workspace"><div className="maint-main" inert={Boolean(panel)}>
 <header className="maint-heading"><div><small>设备维修 / EQ-02</small><h1>维修工单与备件</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>报障、本人承责、实际维修、材料和完工各自记实；复验与恢复另有责任。</p></div></details></div><span className="maint-demo">交互原型 · 合成资料</span></header>
 <MaintAiHint tab={tab} role={c.role} sourceComplete={c.sourceComplete} locked={locked} showExample={tab==="report"&&c.role==="reporter"&&c.sourceComplete&&!locked&&!c.order}/>
 <div className="maint-toolbar"><span>当前办理人：{roles.find(r => r.id === c.role)?.name || "身份待核"}</span><span>当前身份、本人责任与设备资格分别核对。</span></div><DesignTool title="设备维修合成责任"><div className="maint-toolbar"><label>演示责任视图<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label><span><Info size={17} />切换视图不授权限或替本人签认。</span></div></DesignTool>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface maint-route"><Hint text="办事前先看全部路线、每步前提及后继责任；任何单步成功都不代表设备可开机。"><button className="maint-route-heading" onClick={() => setPanel("journey")}><ListChecks size={22} /><span><strong>这件事从头到尾怎么走</strong><small>五个阶段 · 条件、证据与交接</small></span></button></Hint><div className="maint-route-steps">{route.map((r, i) => <Hint key={r.title} text={`${r.before} 责任：${r.who}`}><button onClick={() => {
    setStep(i);
    setPanel("step");
  }}><span>{i + 1}</span>{r.title}</button></Hint>)}</div></section></details>
 <div className="maint-layout"><aside className="surface maint-queue"><h2>岗位任务</h2><p>选择一件实际事情，保留各自记录。</p>{tasks.map((t) => <Hint key={t.id} text={t.note}><button className={c.id === t.id ? "maint-task selected" : "maint-task"} onClick={() => dispatch({ type: "select", id: t.id })}><small>{t.code}</small><strong>{t.title}</strong><span>{status(state.cases[t.id]).replace("原完工未知 · 查原key", "完工结果待确认 · 查询回执")}</span></button></Hint>)}</aside>
 <div className="maint-content"><section className="surface maint-object"><div className="maint-title"><div><small>{task.code}</small><h2>{task.title}</h2></div>{open("source", "维修工单与故障依据", "核对维修工单、设备现况、故障证据、维修人员及备件来源；查看资料不代表批准维修或复机。")}</div><div className="maint-facts"><Fact label="当前工单">{c.order ? `${labels[c.order.state]} · v${c.order.version}` : "尚未登记工单"}</Fact><Fact label="技术资格">{labels[c.qualification]}</Fact><Fact label="设备实际占用与限制记录">未知 / {c.hold}</Fact><Fact label="本人当前责任">{c.currentAssignment || "尚无"}</Fact></div><p className="inline-note">{c.sourceComplete ? "本任务有完整合成来源与受准维修程序；实际服务仍核权限、版本、批准和原件。" : "材料源缺页：未读全不等没有材料，保补齐责任。"}</p></section>
 {c.unknown && <section className="surface maint-unknown"><h2>原完工提交尚未确认</h2><p>原提交编号：{c.unknown.key}</p><p>原提交内容：{c.unknown.input} · 维修承接记录：{c.unknown.assignment} · 实际完工时刻：{c.unknown.finishedAt} · 原申报结果：{labels[c.unknown.result] || c.unknown.result}</p>{open("unknown", "查原回执", "按原提交编号核对回执。未查到或仍不确定时，保留原提交，不重复报完工。")}</section>}
 <nav className="maint-tabs" aria-label="维修任务步骤">{[["report", "报障与草稿"], ["responsibility", "邀约与本人承责"], ["work", "实际作业与材料"], ["completion", "完工与停止"], ["correction", "纠正与结案"], ["history", "原结果与历史"]].map(([id, t]) => <Hint key={id} text={{ report: "同一故障可先存草稿再登记，或直接报障；两条路径不能重复登记。", responsibility: "维修邀约须由本人答复；新邀约尚未被接受时，原维修责任仍保留。", work: "真实措施、人时与安装/损耗/拆出独立。", completion: "实际修复、证据齐备、独立验收和恢复分别办理。", correction: "追加历史，不覆盖原事实；结案不授资格。", history: "查看原维修办理记录；设备当前资格、占用和费用仍分别核对。" }[id]}><button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{t}</button></Hint>)}</nav>
 <section className="surface maint-editor">
 {tab === "report" && <><h2>把故障和观察说清楚</h2>{c.role === "reporter" && c.sourceComplete && !locked && !c.order && <details><summary>AI 辅助核对本次报障</summary><p>规则示意：仅整理当前填写，未调用AI或知识库；请报修人核对，不推断故障原因。</p><dl className="maint-source"><dt>当前填写的现象</dt><dd>{f.description || "尚未填写"}</dd>{c.draft && <><dt>已保存草稿 v{c.draft.version} 的现象</dt><dd>{c.draft.content?.description || "保存时未填写"}</dd></>}<dt>观察时间精度</dt><dd>{f.precision === "instant" ? `确定时刻：${f.observedAt || "尚未填写"}` : f.precision === "local_date" ? `当地日期：${f.localDate || "尚未填写"}` : "真实起点未知，原因请核当前填写"}</dd><dt>填写的现场状态</dt><dd>{{isolated:"现场已隔离",stopped:"观察到停止",running:"观察到运行",unknown:"现场状态未知"}[f.physicalState] || "尚未核对"}</dd></dl><p>以上是当前填写，不代表已登记；设备占用与资格须另核。报障不等维修完成，试机、独立复验与恢复分别办理。</p></details>}<div className="maint-form">{text("故障现象", "description")}{field("故障细类（草稿可空；直接报障必需）", "failureCode")}{field("报障优先级", "priority")}{field("报障登记时刻（含时区）", "reportedAt")}{select("现场状态记录的时间精度", "precision", [["instant", "确定时刻"], ["local_date", "只有当地日期"], ["unknown", "真实起点未知"]])}{f.precision === "instant" ? field("现场状态观察时间", "observedAt") : f.precision === "local_date" ? field("当地日期（Asia/Shanghai）", "localDate", "date") : text("未知起点的真实原因", "unknownTime")}{select("报障时的设备现场状态", "physicalState", [["isolated", "现场已隔离"], ["stopped", "观察到停止"], ["running", "观察到运行"], ["unknown", "现场状态未知"]])}</div>{timeNote}<div className="maint-actions">{act("create")}{act("revise")}{act("register")}{act("report")}</div>{c.draft && <p className="maint-result">草稿 {c.draft.id} · v{c.draft.version} · 原冻结T {c.draft.revision}。草稿不等正式维修单。</p>}</>}
 {tab === "responsibility" && <><h2>先邀约，再由本人答复</h2><div className="maint-facts"><Fact label="拟责任">陈工 user/employee · 合成真实自然人映射</Fact><Fact label="工作范围">温控端子检修 / DEMO-WORK-SCOPE-R3</Fact><Fact label="原政策与方法">DEMO-REPAIR-POLICY-R4 / SOP-R7</Fact><Fact label="当前邀约">{c.offer ? `${c.offer.id} · ${c.offer.state === "accepted" ? "本人已接受" : labels[c.offer.state] || c.offer.state}` : "尚无新邀约"}</Fact></div><div className="maint-form">{field("计划开始", "planFrom")}{field("计划结束", "planUntil")}{field("本人实际接受时刻", "acceptedAt")}<p>本人签认渠道：{f.channel === "interactive_desktop" ? "专业桌面" : f.channel === "web" ? "Web" : f.channel === "touch" ? "触摸端" : f.channel === "mobile" ? "移动端" : f.channel}；渠道条件与本人资格分别核对。</p><DesignTool title="维修签认渠道条件">{select("本人签认渠道约束演示", "channel", [["interactive_desktop", "专业桌面（准确原渠道）"], ["web", "Web（本签认不准入）"], ["touch", "触摸（本签认不准入）"], ["mobile", "移动（本签认不准入）"]])}</DesignTool></div><p className="inline-note">本人接受/拒绝仅interactive_desktop，原自接受/拒绝文档与认证自然人由服务核。陈工视图只供演示，不授权代签；新邀约期间旧责任 {c.currentAssignment || "NULL"} 保留。</p><div className="maint-actions">{act("assign")}{act("accept")}{act("decline")}{act("cancel")}</div></>}
 {tab === "work" && <><h2>记录实际修了什么、用了什么</h2><div className="maint-form">{field("实际开工时刻（不是计划）", "startAt")}{text("实际维修措施", "measures")}{field("实际材料发生时刻", "actualAt")}{select("材料事实种类", "partKind", [["installed", "安装到设备"], ["consumed_loss", "真实消耗损耗"], ["removed_to_custody", "从原安装真实拆出"]])}{field("本次实际用料数量（kg，原量已知）", "partQuantity")}{f.partKind === "removed_to_custody" && <label className="maint-field">必须选择原安装事实<select value={f.originalUse} onChange={(e) => edit({ originalUse: e.target.value })} disabled={locked}><option value="">请选择原安装</option>{c.uses.filter((u) => u.kind === "installed" && !u.reversedBy).map((u) => <option key={u.id} value={u.id}>{u.id} · {u.quantity}kg</option>)}</select></label>}</div><p className="inline-note">原领料 DEMO-ISSUE-LINE-100 / createdAt 2026-10-26T09:40+08:00，原保管事件与原质量许可单独核。本例原量已知100kg，件数NULL，不反推件数；unknown原量与真0件预算未在本代表中实现。</p><div className="maint-budget"><Fact label="原保管人尚在手">{c.holder} kg</Fact><Fact label="实际在役">{c.inService} kg</Fact><Fact label="拆出后交新保管人">{c.newHolder} kg</Fact><Fact label="真实损耗">{c.loss} kg</Fact></div><p>真拆出由张师傅在保管点B实际受领（合成原件），归已使用/待再检；不加回原holder，不生成退仓、不继承原许可。误记反向在“纠正”办理。</p><div className="maint-actions">{act("start")}{act("part")}</div><div className="maint-records">{c.uses.map((u) => <article key={u.id}><strong>{labels[u.kind]} · {u.quantity}kg</strong><small>{u.id}{u.originalUseId ? ` ← ${u.originalUseId}` : ""}</small>{u.reversedBy && <span>原记录保留，已被 {u.reversedBy} 反向</span>}</article>)}</div></>}
 {tab === "completion" && <><h2>实际完工、未完成与停止分别记录</h2><div className="maint-form">{select("真实维修结果", "result", [["repaired", "repaired · 实际修复"], ["failed", "failed · 实际失败"], ["incomplete", "incomplete · 部分完成"]])}{field("实际完工时刻", "finishedAt")}{text("实际完成措施", "measures")}{select("真实试机结果（不等独立验收）", "trial", [["pass", "实际试机通过"], ["fail", "实际试机失败"], ["incomplete", "试机不完整"], ["not_performed", "未实施，保原依据"]])}{f.trial !== "not_performed" && field("实际试机时刻（允许不完整时空）", "trialAt")}{text("全部材料声明：仍未登记的未知事项", "materialUnknowns")}</div><p className="inline-note">材料scope固定all_registered_for_this_order，服务查询全部writer/安装/损耗/拆出/反向与在手；非空首屏证明。未实施试机时actualTrialAt=NULL，产品inspection=NULL，原未实施依据保留，不能自选not_required绕策略。</p><div className="maint-actions">{act("complete")}{act("reject")}</div>{c.completion && <p className="maint-result">原完工 {c.completion.id} · {labels[c.completion.result]} · {c.completion.at}；仍受限待独立验收。</p>}<hr /><h3>确已停止作业：保风险与材料</h3><div className="maint-form">{field("实际停止时刻", "stoppedAt")}{text("剩余风险描述", "risk")}{select("真实风险处置", "riskDisposition", [["unresolved", "尚未解决 · 责任NULL"], ["contained", "有原件证明已控制 · 责任可NULL"], ["transferred_with_actual_acceptance", "已受领转交（本包缺真实接收原件，阻断）"]])}</div><div className="maint-actions">{act("stop")}{act("cancel")}</div></>}
 {tab === "correction" && <><h2>原事件保留，追加纠正</h2><div className="maint-form">{select("更正路径", "correctionKind", [["fact_only", "仅事实说明，不改物理元组"], ["wrong_material_reverse_and_optional_replace", "误记材料：实际未用→反向→可选重记"]])}{text("完整更正事实 / 原件说明", "correctedFact")}{f.correctionKind !== "fact_only" && <><label className="maint-check"><input type="checkbox" checked={f.replacement} disabled={locked} onChange={(e) => edit({ replacement: e.target.checked })} />反向后还有受准新replacement原件</label>{f.replacement && field("新replacement实际安装量（kg）", "replacementQuantity")}</>}</div><p className="inline-note">误记演示仅“误记安装”任务有原use/digest、真实未使用、全部下游处置、反向原件。实际安装/真实拆出不借此回滚。fact_only不改原source/kind/量/件/受领。</p><div className="maint-actions">{act("correct")}</div>{c.corrections.map((x) => <article className="maint-result" key={x.id}>{x.id} ← {x.originalEvent}<p>{labels[x.kind]}：{x.fact}</p></article>)}<hr /><h3>办理后：只关闭实际工单</h3><p>“已有独立验收”任务预置同basis验收与已完成义务处置原件。其它任务须交EQ03，不在此页自造验收/恢复批准。</p><div className="maint-actions">{act("close")}{open("handoff", "看复验与后继责任", "同basis两类验收、Scope窗口恢复、明确停机结束另由EQ03；不自动idle/清hold。")}</div></>}
 {tab === "history" && <><h2>维修办理结果与历史</h2><p>当前技术资格：{labels[c.qualification]}；设备实际占用仍未知，原限制记录保留；费用：{c.cost}。</p>{c.history.length ? c.history.map((h) => <article className="maint-history" key={h.event}><small>维修记录：{h.event}</small><strong>{stages[h.stage || h.outcome?.stage] || "本步草稿/转换记录"}</strong><p>{h.physicalWorkRestarted === false ? "退回未物理重开。 " : ""}{h.result ? `真实结果：${labels[h.result]}。 ` : ""}{h.sourceDraftRevisionId ? `原冻结T：${h.sourceDraftRevisionId}。 ` : ""}本次只登记对应维修结果，不发送设备指令或再次领用库存。</p><details><summary title="查看当时保存的办理内容，当前表单修改不会覆盖这份合成记录。">查看当时提交的维修资料</summary><p>技术动作：{h.command}；结果依据：{h.outcome ? "integration465 outcome / secondEffect=false" : "equipment484 原阶段结果"}。</p><MaintenanceHistoryInput record={h} /></details></article>) : <p>本轮尚无新增事实；任务已有来源不冒本轮新执行。</p>}{c.rejected.map((x) => <article className="maint-history" key={x.id}>原退回完工 {x.id} / {labels[x.result]} 保留；新完成须previousCompletionId承接。</article>)}{c.remaining && <p className="maint-result">原停止风险：{c.remaining.risk} · {c.remaining.disposition} · 责任人NULL；原材料未知：{c.remaining.materialUnknowns || "本声明无新增unknown，不等全服务材料已齐"}</p>}{open("boundary", "本包覆盖和未覆盖", "15准确身份有有限合成交互；完整Schema/并发/批准/全部物量件分支、EQ03与六端验收仍未实现。")}</>}
 </section></div></div>{c.error && <p className="maint-feedback error" role="alert"><Warning size={18} />{c.error}</p>}{c.notice && <p className="maint-feedback" role="status"><Check size={18} />{c.notice === "原回执仍unknown，保原key与输入，不再次提交完工。" ? "完工回执仍未确认，请保留原提交编号继续查询，不重复提交。" : c.notice}</p>}
 </div>
 {panel && <Detail title={panel === "action" ? actions[action].label : panel === "execute" ? `确认：${actions[action].label}` : panel === "source" ? "维修工单与完整故障依据" : panel === "journey" ? "办理前的完整路线" : panel === "step" ? route[step].title : panel === "unknown" ? "查询这次完工提交的原回执" : panel === "handoff" ? "后继复验与恢复责任" : "准确覆盖与未覆盖"} close={close}>
 {panel === "source" && <><h3>工单、设备现况与故障依据</h3><dl className="maint-source"><dt>设备与所在工厂</dt><dd>DEMO-EQUIPMENT-08 v4 / DEMO-SITE-A v3；资源 DEMO-RESOURCE-EQ08 v9 不等设备ID。</dd><dt>维修工单及当前版本</dt><dd>{c.order ? `${c.order.id} / v${c.order.version} / ${c.order.state}` : "尚未登记工单"}</dd><dt>故障报告的唯一来源标识</dt><dd>namespace DEMO-REPAIR-FAULT / sourceKey DEMO-FAULT-{c.id}；草稿修订不换key。</dd><dt>人员 / 政策 / 方法</dt><dd>陈工真实账号→employee自然人、资格/范围原件；POLICY-R4 / SOP-R7；主管发offer不替本人签认。均合成已存在输入，非本页新造批准。</dd><dt>现场观察、试机及结案资料</dt><dd>本任务现场观察/本人/维修/试机/风险/结案每份各自documentId、documentRevisionId、observedLifecycleVersion、sha256、byteSize；服务核原字节/生命周期/ACL，不把附件形状当passed。</dd><dt>参与人员、维修范围和备件记录</dt><dd>crew/scope/材料selection/partUse/correction保各自受准Schema与真实原件；integration465两动作不是equipment487泛结果。</dd><dt>维修资料是否齐全</dt><dd>{c.sourceComplete ? "本任务完整合成受准来源可演示正常；不代运行验证。" : "材料页缺失；完整性不足，不可填0或声称全部无材料。"}</dd><dt>设备占用与维修费用</dt><dd>实际占用unknown / {c.hold}仍有效；费用源未读取，不显示0元。</dd></dl><button className="button" onClick={() => {
    dispatch({ type: "read" });
    close();
  }}>已核对工单与故障依据，返回办理</button></>}
 {panel === "journey" && <>{route.map((r, i) => <article className="maint-route-detail" key={r.title}><h3>{i + 1}. {r.title}</h3><p>责任：{r.who}</p><p>办理前：{r.before}</p><p>完成后：{r.after}</p><p className="inline-note">{r.boundary}</p></article>)}</>}
 {panel === "step" && <><p>责任：{route[step].who}</p><h3>办理前</h3><p>{route[step].before}</p><h3>本步结果</h3><p>{route[step].after}</p><p className="inline-note">{route[step].boundary}</p><button className="button secondary" onClick={() => setPanel("journey")}>返回完整路线</button></>}
 {panel === "action" && <><small>{actions[action].code}</small><h3>提交前需核对的维修资料</h3><p>{repairActionEffects[action] || "核对本次填写的维修事实、材料和办理条件。"}</p><details><summary>查看对应维修动作的技术依据</summary><p>{explain[action]}</p></details><p>当前工单版本 {c.order?.version || "尚未登记"}；维修承接记录 {c.currentAssignment || "未提供承接记录"}；设备技术资格 {labels[c.qualification]}。当前办理岗位（合成演示）{roles.find((r) => r.id === c.role)?.name}。</p><p className="inline-note">本次只登记所选的维修办理内容，后续责任仍须逐步办理。当前使用合成演示资料，正式业务仍需核准权限、版本、证据和批准。</p><button className="button" onClick={() => {
    dispatch({ type: "confirm", action });
    setPanel("execute");
  }}>已核对维修资料，查看提交确认</button></>}
 {panel === "execute" && <><h3>{task.title}</h3><p>维修事项：{task.code}</p><details><summary>查看维修办理依据与技术说明</summary><p>{explain[action]}</p></details><div className="maint-confirm"><strong>本次拟登记的内容</strong><p>{action === "complete" ? (c.unknown ? `原提交申报为${labels[c.unknown.result] || c.unknown.result}，实际完工时刻为${c.unknown.finishedAt}；回执待确认，本次不能另行登记。` : `${labels[f.result]}；${labels[f.trial] || f.trial}；材料未确认事项保留原声明。`) : action === "part" ? `${labels[f.partKind]} ${f.partQuantity}kg；原安装 ${f.originalUse || "NULL"}。` : action === "correct" ? `${labels[f.correctionKind]}；${f.correctedFact}` : repairActionEffects[action]}</p></div><p className="inline-note">本次不会发送设备指令、再次领用库存或重复发生费用；设备占用尚未核实时，仍保留原占用记录。</p>{issue(c, action) && <p role="status" className="maint-block">{repairIssueText(issue(c, action))}</p>}<div className="maint-actions"><button className="button secondary" onClick={() => setPanel("action")}>返回维修资料核对</button><Hint text={repairIssueText(issue(c, action)) || "仅演示本次维修办理，保留原结果与历史；不连接正式MES。"}><button className="button" disabled={Boolean(issue(c, action))} onClick={() => {
    dispatch({ type: action });
    close();
  }}>{actions[action].label}（演示）</button></Hint></div></>}
 {panel === "unknown" && <><p>原提交编号：{c.unknown?.key}</p><p>原提交内容：{c.unknown?.input} · 维修承接记录：{c.unknown?.assignment} · 实际完工时刻：{c.unknown?.finishedAt} · 原申报结果：{labels[c.unknown?.result] || c.unknown?.result}</p><button className="button" onClick={() => dispatch({ type: "query" })}>查询原回执</button>{c.queried && <p role="status">这次完工的回执仍未确认。保留原提交内容与编号，继续查询，不重复提交或补记成功。</p>}</>}
 {panel === "handoff" && <><h3>EQ03：同basis独立验收，再有限恢复</h3><p>保真实维修自然人独立性、同maintenance basis安全/功能测试，scope与有限窗；停机结束逐id/版/原观察明确选择。失败/不确定仍保限制。</p><p>复验不在本页伪按钮；恢复不自动idle/清其它hold、解产品质量或自动排程。原能源/费用按各自来源继续。</p><button className="button secondary" onClick={close}>返回当前维修记录</button></>}
 {panel === "boundary" && <><p>本包15准确身份，13个equipment484 B/R，材料与纠正两动作准确integration465。正常/草稿/拒绝邀约/部分完工/停止/退回重开/材料安装损耗拆出与误记/已验收结案/缺源/UNKNOWN有有限合成路径。</p><p>未实现完整Schema校验、运行锁/ACL、全部外修人员/多件/真0件和unknown原量、全部下游反向处置、真实批准、EQ03复验恢复和六端验收。所有演示资料不等真实posted。</p></>}
 </Detail>}
 </div>;
}

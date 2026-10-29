import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Info, Warning, X, Factory, ShieldCheck, Check, MagnifyingGlass, ListChecks } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { tasks, roles, actions, workflow, initialEquipmentCareState, equipmentCareReducer, currentCase, queueStatus, issue } from "./equipmentCareModel";
import "./equipmentCare.css";
let closeCareTip = null;
function Hint({ text, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const show = () => {
    closeCareTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeCareTip = close;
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
      if (closeCareTip === close) closeCareTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`care-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && <span id={id} role="tooltip" className="care-tooltip">{text}</span>}</span>;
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
  return <div className="care-detail-layer"><div className="care-scrim" aria-hidden="true" onClick={close} /><section className="care-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>设备能力与投用准备 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="care-close" aria-label="关闭设备详情" onClick={close}><X size={22} /></button></Hint></header><div className="care-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="care-fact"><small>{label}</small><strong>{children}</strong></div>;
}
const tabs = [["definition", "设备身份与定义"], ["resource", "资源与独立容量池"], ["capacity", "有限窗容量"], ["calendar", "工作/维护日历"], ["technical", "投用与资格限制"], ["history", "原结果与后继"]];
const groups = { definition: ["create", "revise", "publish"], resource: ["resource", "pool"], capacity: ["capacity"], calendar: ["calendar"], technical: ["commission", "restrict"] };
const evidence = { create: "target=NULL、真实site/department；fields code/name/kind、capacityPerHour与capacityUomId成对NULL/原量、maxBilletLengthMm可NULL；原证据与policy。", revise: "同原draft/version、完整fields与来源摘要，保存新修订，不覆盖已发布内容。", publish: "同原draft/contentDigest/dependencySnapshot/effectiveAt/validationReport；publishedRevisionId必须等真实sourceDraftRevisionId，不新造equipment_revision。", resource: "kind=equipment，sourceRef指真实equipment/id+version，site/原政策/证据另核。resourceId不同于equipmentId，新actualState=unknown。", pool: "真实site/code/name/uomId/note、原政策/证据；池登记只产生poolId，不自动生产资源/成员能力。", capacity: "resourceRef、shared_quantity正量/原UOM、effectiveFrom/validUntil、policy/evidence；每小时产能与同时容量分开。exclusive原Schema闭合性待核，不静默修正。", calendar: "准确父capacityRevisionId/shared_quantity/timezone Asia/Shanghai、coversFrom/Until、working+holdAllowed=true一段、work/hold量同父UOM、原SHIFT-08/v3来源。manual/非working/独占分支疑点另交协调者。", commission: "真实设备+独立投用frozenDraft（DEMO-COMMISSIONING-INTENT-R2，非设备定义T），实际kind=new_install/actualAt/Scope/原crew/actualEvidence/sourceNamespace/key，historicalObservation=NULL。", restrict: "qualification.kind=uninitialized或current真实control/版；actualRestriction desiredState=restricted、原限制依据/typed Scope/实际安全观察；未初始化须服务锁设备父核absence，不补假版本。" };
const titles = { source: "原设备、资源与完整来源", journey: "办理前先看完整路线", step: "步骤责任与完成证据", evidence: "本动作同版资料", execute: "确认本步独立效力", unknown: "核原日历发布回执", schema: "原契约分支待核", boundary: "准确范围与未覆盖" };
export default function EquipmentCareWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("equipment.care.workspace.v1", equipmentCareReducer, initialEquipmentCareState);
  const [tab, setTab] = useWorkspaceState("equipment.care.tab.v1", "definition");
  const [panel, setPanel] = useState(null), [action, setAction] = useState("create"), [step, setStep] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  useLayoutEffect(() => {
    dispatch({ type: "begin_review_session" });
  }, [dispatch]);
  const c = currentCase(state), task = tasks.find((t) => t.id === c.id), edit = (patch) => dispatch({ type: "edit", patch }), locked = Boolean(c.unknown);
  const open = (name, label, text) => <Hint text={text}><button type="button" className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={15} /></button></Hint>;
  const show = (id) => {
    setAction(id);
    setPanel("evidence");
  };
  const showStep = (i) => {
    setStep(i);
    setPanel("step");
  };
  const input = (label, key, disabled = false) => <label className="care-field">{label}<input value={c.form[key]} disabled={locked || disabled} onChange={(e) => edit({ [key]: e.target.value })} /></label>;
  return <div className="care-workspace"><div className="care-main" inert={Boolean(panel)}>
 <header className="care-heading"><div><small>设备工作区 / EQ-01</small><h1>设备能力与预防维护准备</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>定义设备、登记资源、发表计划能力与记录投用分别办理；真实占用和资格独立。</p></div></details></div><span className="care-demo">交互原型 · 合成资料</span></header>
 <div className="care-toolbar"><label>演示责任视图<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option value={r.id} key={r.id}>{r.name}</option>)}</select></label><span><Info size={16} />视图不授权限；投用不发机器指令、二次领料或自动验收。</span></div>
 <details className="product-full-guide"><summary>办理全程与岗位职责</summary><section className="surface care-route"><Hint text="先核设备/resource/资格/占用，再定义、资源化、容量/日历、投用与后继验收；每步有自己的效力。"><button type="button" className="care-route-heading" onClick={() => setPanel("journey")}><ListChecks size={22} /><span><strong>这件事怎么办</strong><small>完整路线、条件与下一责任</small></span></button></Hint><div className="care-route-steps">{workflow.map((w, i) => <Hint key={w.title} text={`${w.before} 责任：${w.who}。`}><button type="button" className="care-route-step" onClick={() => showStep(i)}><span>{i + 1}</span><strong>{w.title}</strong></button></Hint>)}</div></section></details>
 <div className="care-layout"><aside className="surface care-queue"><header><h2>设备准备任务</h2><small>6 个独立合成案例</small></header>{tasks.map((t) => <Hint className="care-queue-hint" key={t.id} text={`${t.note} 查看此独立对象，其它原记录保留。`}><button type="button" className={`care-task ${t.id === c.id ? "care-selected" : ""}`} aria-pressed={t.id === c.id} onClick={() => {
    dispatch({ type: "select", id: t.id });
    setTab(t.id === "new" ? "definition" : t.id === "restriction" ? "technical" : "capacity");
  }}><small>{t.code}</small><strong>{t.title}</strong><span>{queueStatus(state.cases[t.id])}</span></button></Hint>)}</aside>
 <div className="care-center"><section className="surface care-object"><header><Hint text="设备身份与生产资源分别有ID/版本；查看原资格与实际运行认知，不能从定义反推ready或idle。"><button type="button" className="care-object-link" onClick={() => setPanel("source")}><Factory size={23} /><span>{c.equipment?.id || task.code}<small>{c.equipment ? `正式定义 ${c.equipment.publishedRevision}` : "本地编制 · 未正式物化"}</small></span><ArrowRight size={18} /></button></Hint><span className="care-tag">{queueStatus(c)}</span></header><p>{task.note}</p><div className="care-axis-grid"><Fact label="设备 / 资源身份">{c.equipment?.id || "尚无正式设备"}<small>{c.resource?.id || "尚无生产资源，不代填设备ID"}</small></Fact><Fact label="技术资格">{c.qualification ? c.qualification.state === "restricted" ? "相关Scope受限（restricted）" : "仍待资格（unknown）" : "尚无本次资格事实"}</Fact><Fact label="现实运行 / 占用">未知（{c.actualOccupancy}）<small>{c.activeHold}，本页不清</small></Fact><Fact label="维修 / 复验">另在EQ02/EQ03办理<small>投用不是维修或两类验收通过</small></Fact><Fact label="能源 / 费用">没有本页实测/费用来源<small>未知不补0，日历不冒实耗/已付</small></Fact></div></section>
 <div className="care-tabs" role="tablist" aria-label="设备准备工作面">{tabs.map(([id, title]) => <button type="button" role="tab" key={id} id={`care-tab-${id}`} aria-controls={`care-panel-${id}`} aria-selected={tab === id} onClick={() => setTab(id)}>{title}</button>)}</div>
 <section className="surface care-work-panel" role="tabpanel" id={`care-panel-${tab}`} aria-labelledby={`care-tab-${tab}`}>
 {tab === "definition" && <><header className="care-section-heading"><div><h2>设备参数有原值、单位与版本</h2><p>另授主数据；草稿不等设备已投用。</p></div></header><div className="care-form">{input("设备码", "code", Boolean(c.equipment))}{input("设备名称", "name", Boolean(c.equipment))}<label className="care-field">设备类别<select value={c.form.kind} disabled={locked || Boolean(c.equipment)} onChange={(e) => edit({ kind: e.target.value })}><option value="furnace">炉（furnace）</option><option value="press">挤压机（press）</option><option value="cnc">加工中心（cnc）</option><option value="line">产线（line）</option><option value="other">其它（other）</option></select></label><p className="care-form-note">site一厂、department热处理部为真实受准引用的合成显示；不以树形层级代计量汇总。</p>{input("每小时产能（空白=NULL；有值配kg/h）", "rate", Boolean(c.equipment))}{input("最大棒长mm（空白=NULL）", "maxLength", Boolean(c.equipment))}</div><div className="care-reference"><strong>{c.draft ? `${c.draft.id} / v${c.draft.version} / ${c.draft.revision}` : "未保存编制，不预填正式设备版本"}</strong><p>发布时 publishedRevisionId=sourceDraftRevisionId，即真实冻结草稿T；不是另造equipment_revision。空参数保NULL，产能和UOM成对；参数发布不自动commissioning。</p>{c.equipment && <p>正式定义 {c.equipment.publishedRevision}；原冻结输入 {c.equipment.sourceDraftRevision}，两者相同。</p>}</div></>}
 {tab === "resource" && <><header className="care-section-heading"><div><h2>设备档案与可计划资源分别管理</h2><p>登记resource不自动生成容量、日历或现实idle。</p></div></header><div className="care-scope-strip"><Fact label="本例原kind">equipment</Fact><Fact label="sourceRef">{c.equipment ? `${c.equipment.id} / v${c.equipment.version}` : "设备尚未正式发布"}</Fact><Fact label="生产资源">{c.resource ? `${c.resource.id} / actualState=unknown` : "尚未登记"}</Fact></div><div className="care-form">{input("独立资源池名称", "poolName", Boolean(c.pool))}<div className="care-form-note">本例池UOM=料框位；池登记只产生poolId，不自动把设备挂进池或生成同时容量。</div></div>{c.pool && <div className="care-recorded"><Check size={18} /><span>{c.pool.id} / {c.pool.name} / {c.pool.uom}</span></div>}<div className="inline-note"><Info size={20} />设备每小时kg产能与同时可占用料框位是不同维度；新resource实际状态unknown，不补stopped/idle或ready。</div></>}
 {tab === "capacity" && <><header className="care-section-heading"><div><h2>有限窗容量，不是实际占用</h2><p>本例共享炉内料框位，按原量/单位发布，不能取默认数量1。</p></div>{open("schema", "独占分支待核", "独占能力保留；原required/not闭合性疑点列准确指针交协调者，不静默修Schema。")}</header><div className="care-form"><label className="care-field">容量模式<select value={c.form.mode} disabled={locked || Boolean(c.capacity)} onChange={(e) => edit({ mode: e.target.value })}><option value="shared_quantity">共享正量（shared_quantity）</option><option value="exclusive">独占（exclusive），原量应NULL，当前契约待核</option></select></label><label className="care-field">同时容量 / 料框位<input value={c.form.mode === "exclusive" ? "NULL" : c.form.capacity} disabled={locked || Boolean(c.capacity) || c.form.mode === "exclusive"} onChange={(e) => edit({ capacity: e.target.value })} /></label>{input("有效起点（带时区）", "from", Boolean(c.capacity))}{input("有效终点（带时区）", "until", Boolean(c.capacity))}</div><div className="care-reference"><strong>{c.capacity ? `${c.capacity.id} / ${c.capacity.quantity} ${c.capacity.uom}` : "尚无本次正式容量版"}</strong><p>约束版/影响集合和已有booking/实际hold由服务按完整Scope重核；本页不拿当前屏幕数量冒impactCount=0。</p></div></>}
 {tab === "calendar" && <><header className="care-section-heading"><div><h2>工作、维护计划与真实维修分别看</h2><p>日历的一段maintenance不代表保养已做，也不自动报障/完修。</p></div>{open("schema", "原分支待核", "当前有限分支仅shared working+holdAllowed=true；其它能力保留待准确契约复核。")}</header><div className="care-scope-strip"><Fact label="准确父容量版">{c.capacity?.id || "尚无父容量"}</Fact><Fact label="时区 / 来源">Asia/Shanghai / SHIFT-08 v3</Fact><Fact label="日历覆盖窗">{c.form.from} → {c.form.until}</Fact></div><div className="care-form"><label className="care-field">区间性质<select value={c.form.intervalKind} disabled={locked || Boolean(c.calendar)} onChange={(e) => edit({ intervalKind: e.target.value })}><option value="working">工作（working）· 本次可表达代表</option><option value="maintenance">维护计划（maintenance）· 空值分支待核</option><option value="break">休息（break）· 空值分支待核</option><option value="unavailable">不可用（unavailable）· 空值分支待核</option></select></label><p className="care-form-note">本有限代表holdAllowed=true；只有working段有work量，所有量同父UOM，正式非working/NULL分支先核原契约闭合性。</p>{input("工作量（同父料框位）", "workCapacity", Boolean(c.calendar))}{input("允许现实保留量（同父料框位）", "holdCapacity", Boolean(c.calendar))}</div><div className="care-calendar-preview"><span>原窗口</span><strong>{c.form.intervalKind === "working" ? "工作计划段" : "当前选择为计划性质，未代表实际维护发生"}</strong><small>08:00 ───────────── 16:00 · +08:00<br />真实shift来源；不以手工备注补原sourceRef/版本</small></div>{c.calendar && <div className="care-recorded"><Check size={18} /><span>{c.calendar.id} / 父 {c.calendar.parentCapacity}；现实状态仍unknown。</span></div>}</>}
 {tab === "technical" && <><header className="care-section-heading"><div><h2>投用登记仍待独立验收与资格</h2><p>投用事实和相关Scope限制是两件事；不制造维修工单或机器命令。</p></div></header><div className="care-form">{input("实际投用时刻（新安装原事实）", "actualAt", Boolean(c.commission))}<div className="care-form-note">kind=new_install；实际crew陈工及身份/参与证据预置；投用冻结输入DEMO-COMMISSIONING-INTENT-R2独立于设备定义T。</div></div><dl className="facts care-record-facts"><dt>当前资格选择</dt><dd>{c.qualification ? `current / ${c.qualification.id} / v${c.qualification.version}` : "uninitialized：仅原选择，不预填control版本；服务须锁设备父核absence"}</dd><dt>实际投用结果</dt><dd>{c.commission ? "已记录投用，仍待资格（commissioning_recorded_pending_qualification）" : "尚未记录"}</dd><dt>当前Scope限制</dt><dd>{c.restriction ? "已记录受限（restricted），原投用历史仍保留" : "尚无本次限制记录，不代表当前可开工"}</dd><dt>机器/库存影响</dt><dd>未发送开停机指令，也未再次领料；投用记录不代现场实际开工。</dd></dl><div className="inline-note"><ShieldCheck size={20} />投用记录qualification只能unknown/restricted；安全/功能验收和有限恢复在EQ03，当前占用、其它故障/产品质量、日历与新排程门仍另核。</div></>}
 {tab === "history" && <><header className="care-section-heading"><div><h2>原版本、计划与实际结果可追</h2><p>本地摘要不冒完整canonical响应；UNKNOWN保原输入/窗口/源。</p></div></header>{c.history.length ? <ol className="care-history-list">{c.history.map((h, i) => <li key={i}><strong>{h.command}</strong><small>{h.reference || "本动作结果独立记录"}</small></li>)}</ol> : <p className="care-no-events">暂无本包新记录；原定义/资源或原key仍保留。</p>}<div className="care-reference"><strong>下一责任与能力边界</strong><p>设备/资源基础准备后交计划；投用交EQ03独立安全/功能验收；故障与维修交EQ02。能源实测/分摊另属ENE，不把计划工作量当kWh或费用。</p><p>预防维护计划可来自真实maintenance_order日历来源，但本页没有新造通用“完成保养”API；提醒不等实际保养。原exclusive和非working能力没有删，只保留原契约待核。</p></div></>}
 {groups[tab] && <div className="care-task-actions">{groups[tab].map((id) => <Hint key={id} text={`${actions[id].label}：看准确输入、同版资料及独立效力，不是统一通过。`}><button type="button" className="button" onClick={() => show(id)}>{actions[id].label}<ArrowRight size={15} /></button></Hint>)}</div>}
 </section>{(c.error || c.notice) && <div className={`care-feedback ${c.error ? "care-feedback-error" : ""}`} role={c.error ? "alert" : "status"}>{c.error ? <Warning size={18} /> : <Check size={18} />}<span>{c.error || c.notice}</span></div>}
 </div><aside className="surface care-context"><header><ShieldCheck size={23} /><h2>本步效力不代其它状态</h2></header><p>按所选设备、当前版本、原始依据和授权范围逐步办理；设备定义/资源/资格与现实占用不混同。</p><div className="care-context-facts"><Fact label="当前演示责任">{roles.find((r) => r.id === c.role).name}</Fact><Fact label="设备 / 生产资源">{c.equipment?.id || "未正式设备"}<small>{c.resource?.id || "无生产资源"}</small></Fact><Fact label="当前本轮查阅">{c.sourceRead ? "已看原来源，不等批准" : "尚未核本轮原来源"}</Fact></div><Hint className="care-full-hint" text="查看设备/部门/资源源、原定义T、当前资格、原容量和日历影响；缺证不补0或默认版本。"><button type="button" className="button care-full" onClick={() => setPanel("source")}>查看办理前完整依据</button></Hint>{c.unknown && open("unknown", "只查原日历回执", "保原resource/capacity/window/input/key，不换键发布。")}<div className="care-boundary"><h3>本页不会自动</h3><ul><li>把发布定义当投用或ready。</li><li>把登记资源当实际idle。</li><li>因容量/日历清现实hold。</li><li>因投用发机器/二次领料。</li><li>把计划当维修、能耗或费用。</li></ul></div>{open("boundary", "准确范围与未覆盖", "EQ01九身份有限分支；验收、维修、能源后继不在本页造接口。")}</aside></div>
 <footer className="care-footer">合成资料，无网络/真实设备或数据库动作。会话保草稿/记录，重挂清本轮查阅；独占页面不授运行权限。</footer>
 </div>{panel && <Detail title={panel === "step" ? `${step + 1}. ${workflow[step].title}` : ["evidence", "execute"].includes(panel) ? `${actions[action].label} · ${panel === "evidence" ? "原资料" : "确认本步"}` : titles[panel]} close={close}>
 {panel === "source" && <><dl className="facts"><dt>原设备 / 正式定义</dt><dd>{c.equipment ? `${c.equipment.id} / v${c.equipment.version} / ${c.equipment.publishedRevision}` : "本地编制，未物化正式设备，不补对象版本"}</dd><dt>真实资源 / 能力</dt><dd>{c.resource ? `${c.resource.id} / v${c.resource.version} / actualState=unknown` : "未登记，不用equipment.id冒resourceId"} / {c.capacity?.id || "暂无容量版"}</dd><dt>当前完整性</dt><dd>{c.id === "missing" ? "证据/完整影响来源未齐，保未正式" : c.id === "changed" ? "来源版本已变化，回完整准备，原事实保留" : c.unknown ? "原日历效力待核，不补发布成功" : "本例资料预置完整，非正式服务核验通过"}</dd><dt>技术与实际现场</dt><dd>资格只本Scope原依据；现实占用unknown，未决hold及其它故障/产品质量由当前真实源核。</dd><dt>人员 / 能源 / 费用</dt><dd>陈工投用crew及参与原件预置；本人/独立验收另核。无能耗实测或费用来源，不补0。</dd></dl><div className="inline-note"><Info size={19} />原logical端渠道、当前IAM、人员资格/现场绑定及外层意图/依赖/批准由服务核，界面不扩Web/触摸/移动或AI准入。</div><button type="button" className="button primary wide" onClick={() => {
    dispatch({ type: "read" });
    close();
  }}>已看本轮原来源，返回</button></>}
 {panel === "journey" && <>{workflow.map((w, i) => <Hint key={w.title} className="care-route-detail-hint" text={`${w.before} 完成证据：${w.done}`}><button type="button" className="care-route-detail" onClick={() => showStep(i)}><span>{i + 1}</span><div><strong>{w.title}</strong><small>{w.who} · {w.before}</small></div><ArrowRight size={18} /></button></Hint>)}<div className="inline-note">缺源/来源变化回准备；UNKNOWN查原key。表单可编辑与正式可办理分开。</div></>}
 {panel === "step" && <><h3>谁负责</h3><p>{workflow[step].who}</p><h3>前提与步骤</h3><p>{workflow[step].before}</p><h3>完成证据</h3><p>{workflow[step].done}</p><div className="inline-note"><Info size={19} />{workflow[step].boundary}</div><button type="button" className="button primary wide" onClick={() => {
    setTab(step === 1 ? "definition" : step === 2 ? "resource" : step >= 3 ? "technical" : "definition");
    close();
  }}>返回对应工作面</button><button type="button" className="button wide" onClick={() => setPanel("journey")}><ArrowLeft size={16} />回全程路线</button></>}
 {["evidence", "execute"].includes(panel) && <><p>{evidence[action]}</p><dl className="facts"><dt>准确命令</dt><dd>{actions[action].command}</dd><dt>设备或资源档案 / 当前版本</dt><dd>{c.equipment ? `${c.equipment.id} / v${c.equipment.version}` : "target=NULL新定义"}<br />{c.resource ? `${c.resource.id} / v${c.resource.version}` : "无真实生产资源"}</dd><dt>原资料选择</dt><dd>DEMO-EVID-v4、POLICY-v2、完整校验/依赖报告预置合成。当前批准/依赖由原职责核，不由UI勾选签发。</dd><dt>独立状态</dt><dd>真实占用unknown、现存hold未清；energy/费用无来源不补0；不发机器命令/二次领料。</dd></dl>{panel === "evidence" ? <button type="button" className="button primary wide" onClick={() => {
    dispatch({ type: "confirm", action });
    setPanel("execute");
  }}>已核同版原资料，查看本步效力</button> : <><p className="care-block-reason">{issue(c, action) || "仅修改本地合成状态，不发真实请求。"}</p><button type="button" className="button primary wide" disabled={Boolean(issue(c, action))} onClick={() => {
    dispatch({ type: action });
    close();
  }}>模拟{actions[action].label}</button><button type="button" className="button wide" onClick={() => setPanel("evidence")}>返回本动作原资料</button></>}</>}
 {panel === "schema" && <><h3>能力保留，当前原契约闭合性待核</h3><p>准确equipment484 publishCapacity原payload同时required capacity，exclusive分支又not required capacity；正文要求exclusive显式NULL，两者需协调者实际复核。</p><p>publishCalendar非working/hold空值与部分oneOf required/not结构也存在疑点。本页只做shared_quantity+working+holdAllowed=true、shift来源的可表达代表；exclusive、维护/休息等输入可查看但阻断正式模拟，未删能力、未改原Schema。</p><p>准确原JSON路径、pointer、required/not节点和selected身份在本包独立《原契约分支待核.json》，由协调者裁定是否方案差异及最小修正。</p></>}
 {panel === "unknown" && <><div className="inline-note care-warn"><Warning size={19} />原日历提交结果未知，不换key再次发布。</div><dl className="facts"><dt>原key / 输入</dt><dd>{c.unknown?.key}<br />{c.unknown?.input}</dd><dt>原资源 / 容量 / 窗</dt><dd>{c.unknown?.resource} / {c.unknown?.capacity}<br />{c.unknown?.window}</dd><dt>当前效力</dt><dd>待原回执核对，不补成功或impactCount=0。</dd></dl><button type="button" className="button primary wide" onClick={() => dispatch({ type: "query" })}><MagnifyingGlass size={17} />模拟查同一原日历回执</button>{c.queried && <p role="status">仍未确认，保原key/resource/capacity/window，无第二次发布。</p>}</>}
 {panel === "boundary" && <><p>EQ01 actualActions∩当前516为9：设备主数据3、生产资源/池登记2、容量/日历2、投用/限制2。不是报障维修工单或独立验收恢复页。</p><p>本包仅新设备、equipment资源、独立池、shared/working日历、新安装投用与当前Scope限制；全部既有amend、其它kind源、exclusive/非working待核、完整影响/治理、其它投用basis/历史观察、EQ02维修/EQ03验收及ENE未实现。</p><p>投用仍待资格，不造fake0/版本/批准或同名泛接口。准确B/R/渠道及未覆盖见独立交付，端可见不授正式许可。</p></>}
 {panel !== "step" && <button type="button" className="button wide" onClick={close}><ArrowLeft size={16} />保留原记录，返回任务</button>}
 </Detail>}</div>;
}

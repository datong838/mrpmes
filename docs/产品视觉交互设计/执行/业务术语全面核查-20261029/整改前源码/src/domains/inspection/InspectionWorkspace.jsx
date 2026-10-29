import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Info, Warning, X, Flask, ListChecks, ShieldCheck, Clock, Check, MagnifyingGlass } from "@phosphor-icons/react";
import { useWorkspaceReducer, useWorkspaceState } from "../../shared/WorkspaceSession";
import { taskDefinitions, roles, workflow, initialInspectionState, inspectionReducer, currentCase, queueStatus, blocked, statusNames, physicalNames, custodyNames } from "./inspectionModel";
import "./inspection.css";
import PhysicalMeasurementWorkspace from './PhysicalMeasurementWorkspace';
let closeInspectionTip = null;
function Hint({ text, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const show = () => {
    closeInspectionTip?.();
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    closeInspectionTip = close;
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
      if (closeInspectionTip === close) closeInspectionTip = null;
    };
  }, [open]);
  return <span ref={ref} className={`inspection-hint ${className}`} tabIndex={children.props.disabled ? 0 : void 0} aria-describedby={open ? id : void 0} onMouseEnter={show} onFocus={show} onMouseLeave={() => {
    if (!ref.current?.contains(document.activeElement)) setOpen(false);
  }} onBlur={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>{React.cloneElement(children, { "aria-describedby": open ? id : void 0 })}{open && <span id={id} role="tooltip" className="inspection-tooltip">{text}</span>}</span>;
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
  return <div className="inspection-detail-layer"><div className="inspection-scrim" aria-hidden="true" onClick={close} /><section className="inspection-detail" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}><header><div><small>检验任务 · 合成资料</small><h2 id={id}>{title}</h2></div><Hint text="保留当前任务与记录，关闭详情返回原位置。"><button type="button" className="inspection-close" aria-label="关闭检验详情" onClick={close}><X size={22} /></button></Hint></header><div className="inspection-detail-body">{children}</div></section></div>;
}
function Fact({ label, children }) {
  return <div className="inspection-fact"><small>{label}</small><strong>{children}</strong></div>;
}
const tabs = [["sample", "样件与保管"], ["attempt", "实际尝试"], ["values", "原观察与选择"], ["history", "结果与历史"]];
const panels = { source: "任务与固定来源", journey: "办理前，先看完整路线", step: "步骤责任与完成证据", collect: "登记实物采样", reserve: "准备一次测量尝试", start: "记录原尝试实际开始", cancel: "确证未开始后取消", outcome: "逐件记录实际物理效果", unknown: "只核原未知尝试", transfer: "按收据移交保管", retention: "延长留样，不恢复实物", dispose: "记录已批准范围的样件销毁", availability: "采样集合可用性", amend: "追加采样说明", submit: "核对本集选择后提交记录", sourceMap: "设计依据与未覆盖范围" };
export default function InspectionWorkspace() {
  const [state, dispatch] = useWorkspaceReducer("quality.inspection.workspace.v1", inspectionReducer, initialInspectionState);
  useLayoutEffect(() => {
    dispatch({ type: "begin_review_session" });
  }, [dispatch]);
  const [tab, setTab] = useWorkspaceState("quality.inspection.tab.v1", "sample");
  const [surface,setSurface]=useWorkspaceState('quality.inspection.surface.v2','physical');
  const [panel, setPanel] = useState(null), [step, setStep] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  const c = currentCase(state), task = taskDefinitions.find((t) => t.id === state.selected), latest = c.versions.at(-1);
  const draft = (patch) => dispatch({ type: "draft", patch });
  const commit = (type) => {
    dispatch({ type });
    close();
  };
  const showStep = (i) => {
    setStep(i);
    setPanel("step");
  };
  const actButton = (action, label, hint, primary = false) => {
    const reason = blocked(c, action);
    return <Hint className="inspection-action-hint" text={reason || hint}><button type="button" className={`button ${primary ? "primary" : ""}`} disabled={Boolean(reason)} onClick={() => commit(action)}>{label}</button></Hint>;
  };
  const openButton = (name, label, hint) => <Hint text={hint}><button type="button" className="link" onClick={() => setPanel(name)}>{label}<ArrowRight size={15} /></button></Hint>;
  const active = !c.sourceRead ? 0 : !c.collection ? 1 : !c.attempt || ["reserved", "started", "unknown"].includes(c.attempt.status) ? 2 : !latest ? 3 : 4;
  if(surface==='physical')return <div className="inspection-workspace"><header className="inspection-heading"><div><small>质量工作区 / QLT-02</small><h1>采样与实际测量</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>先核实际实样与逐件效果，再交接原观察和本集结果。</p></div></details></div><span className="inspection-demo">交互原型 · 合成资料</span></header><PhysicalMeasurementWorkspace/><button type="button" className="button" onClick={()=>setSurface('legacy')}>查看既有原值选择与保管代表工作面</button></div>;
  return <div className="inspection-workspace">
 <div className="inspection-main" inert={Boolean(panel)}>
  <button type="button" className="button" onClick={()=>setSurface('physical')}>返回完整采样与测量原包</button>
  <header className="inspection-heading"><div><small>质量工作区 / QLT-02</small><h1>采样、实际尝试与原值选择</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>先认清真实样件，再看实际发生了什么，最后明确本结果集采用哪条观察。</p></div></details></div><span className="inspection-demo">交互原型 · 合成资料</span></header>
  <div className="inspection-toolbar"><label>演示责任视图<select value={c.role} onChange={(e) => dispatch({ type: "role", id: e.target.value })}>{roles.map((r) => <option value={r.id} key={r.id}>{r.name}</option>)}</select></label><span><Info size={16} />切换视图不授权限；全程不发仪器指令或真实业务。</span></div>
  <section className="surface inspection-route"><Hint text="办理前了解全程各岗职责、所需资料和完成结果；未知分支不会跳过原尝试取证。"><button type="button" className="inspection-route-title" onClick={() => setPanel("journey")}><ListChecks size={21} /><span><strong>这次检验怎么办</strong><small>先看路线，再按任务办理</small></span></button></Hint><div className="inspection-steps">{workflow.map((w, i) => <Hint key={w.title} text={`${w.before} 由${w.who}负责。`}><button type="button" className={`inspection-step ${active === i ? "inspection-current" : ""}`} aria-current={active === i ? "step" : void 0} onClick={() => showStep(i)}><span>{i + 1}</span><strong>{w.title}</strong></button></Hint>)}</div></section>
  <div className="inspection-layout"><aside className="surface inspection-queue"><header><h2>检验任务</h2><small>5 个独立合成案例</small></header>{taskDefinitions.map((t) => <Hint className="inspection-task-hint" key={t.id} text={`${t.note} 打开该独立任务，原任务本地进度保留。`}><button type="button" className={`inspection-task ${t.id === state.selected ? "inspection-selected" : ""}`} aria-pressed={t.id === state.selected} onClick={() => {
    dispatch({ type: "select", id: t.id });
    setTab(t.id === "unknown" ? "attempt" : t.id === "retest" ? "values" : "sample");
  }}><span>{t.lot}</span><strong>{t.title}</strong><small>{queueStatus(state.cases[t.id])}</small></button></Hint>)}</aside>
  <div className="inspection-center"><section className="surface inspection-object"><header><Hint text="展开当前任务、固定标准、采样义务、方法校准及当前来源缺项。"><button type="button" className="inspection-object-link" onClick={() => setPanel("source")}><Flask size={23} /><span>{task.lot}<small>尺寸检验 · DEMO-INSP-{state.selected} · 固定计划 v3</small></span><ArrowRight size={18} /></button></Hint><span className={`inspection-tag ${c.attempt?.status === "unknown" || c.id === "changed" ? "inspection-tag-warn" : ""}`}>{c.attempt ? statusNames[c.attempt.status] : "待采样 / 准备"}</span></header><p>{task.note}</p><div className="inspection-facts"><Fact label="实样 / 采样用途">{c.collection ? "S-01 / USE-01" : "待登记，不造占位实样"}</Fact><Fact label="采样集合状态">{c.collection ? c.collectionStatus : "尚未登记"}</Fact><Fact label="原值与结果集">{c.observations.length} 条原观察 / {c.versions.length} 版</Fact></div></section>
  <div className="inspection-tabs" role="tablist" aria-label="检验任务工作面">{tabs.map(([id, title]) => <button type="button" role="tab" key={id} id={`inspection-tab-${id}`} aria-controls={`inspection-panel-${id}`} aria-selected={tab === id} onClick={() => setTab(id)}>{title}</button>)}</div>
  <section className="surface inspection-work-panel" role="tabpanel" id={`inspection-panel-${tab}`} aria-labelledby={`inspection-tab-${tab}`}>
  {tab === "sample" && <><header className="inspection-section-heading"><div><h2>一件实样，分清物理与保管</h2><p>同件复测不增加样本数；延期不让已消耗的样件再生。</p></div>{openButton("collect", c.collection ? "看原采样" : "登记实物采样", "按真实采样事实形成collection、piece与use；扫描不是凭空补样。")}</header>{!c.collection ? <div className="inspection-empty"><Flask size={33} /><h3>还没有登记本任务的实样</h3><p>先核固定标准与真实采样凭据，再登记 S-01。计划要求不是实际已有样件。</p><button type="button" className="button" onClick={() => setPanel("source")}>先看任务来源</button></div> : <><div className="inspection-sample-card"><div><strong>S-01</strong><span>DEMO-COLLECTION-01 / REQUIREMENT-01 / USE-01</span></div><div className="inspection-facts"><Fact label="物理状态">{physicalNames[c.piece.physical]}</Fact><Fact label="保管状态">{custodyNames[c.piece.custody]}</Fact><Fact label="保管责任">{c.piece.keeper} · {c.piece.location}</Fact><Fact label="留样截止（真实时区）">{c.piece.retention}</Fact></div></div><div className="inspection-secondary-actions">{openButton("transfer", "保管移交", "核同一piece、交接发生时间和已确认收据；不改变物理状态。")}{openButton("retention", "延长留样", "引用既有延期批准，仅延长留样，不恢复consumed/unusable。")}{openButton("dispose", "实际处置", "核既有处置批准和影响快照，保留原事实；过期不自动销毁。")}{openButton("availability", "集合可用性", "隔离与解除隔离只改变collection状态，不释放unknown样件。")}{openButton("amend", "追加说明", "只追加description_supplement，不换原批次、方法或实样。")}</div></>}</>}
  {tab === "attempt" && <><header className="inspection-section-heading"><div><h2>原尝试有自己的时间与效果</h2><p>准备、实际开始、物理效果和原观察分别记录。</p></div>{c.attempt?.status === "unknown" && openButton("unknown", "核原未知尝试", "固定原attempt和execution key，查证与追加原效果，不重新执行设备。")}</header><div className="inspection-attempt-summary"><Fact label="原尝试身份">{c.attempt?.id || "尚无尝试"}</Fact><Fact label="原执行 key">{c.attempt?.key || "未出生，不预填成功"}</Fact><Fact label="尝试状态">{statusNames[c.attempt?.status || "none"]}</Fact><Fact label="逐件效果 / 实际人">{c.attempt?.effect || "待记录"} / {c.attempt?.operator || "未知或尚未发生"}</Fact></div><div className="inspection-attempt-flow">{[["reserve", "准备一次尝试", "锁定真实piece/use和责任人；尚未启动"], ["start", "记录实际开始", "核实际开始事实与受控人工派工证据"], ["outcome", "记录逐件效果", "none/consumed/damaged/unknown，操作人和报告人分列"]].map(([id, title, summary]) => <Hint key={id} text={summary}><button type="button" className="inspection-attempt-node" onClick={() => setPanel(id)}><span><strong>{title}</strong><small>{summary}</small></span><ArrowRight size={17} /></button></Hint>)}</div><div className="inspection-alternative"><span>没有开始？只有确证未开始且阻止后续派发，才走另一分支。</span>{openButton("cancel", "核未开始取消", "不是超时取消；已开测/失败/unknown不能转成未开始。")}</div>{c.attempt?.status === "unknown" && <div className="inline-note inspection-warn"><Warning size={20} />当前未知件不能释放或补测。原查询未查到不等未发生。</div>}</>}
  {tab === "values" && <><header className="inspection-section-heading"><div><h2>保留全部原观察，再选择本集采用值</h2><p>本演示壁厚标准 ≥ 0.90 mm；不是企业固定阈值。</p></div>{openButton("source", "查看全部来源", "并排核原标准、当时校准、真实测量人、attempt/outcome和全部候选。")}</header><div className="inspection-table-scroll"><table className="inspection-table"><thead><tr><th>原观察</th><th>原值</th><th>物理来源</th><th>本集选择</th></tr></thead><tbody>{c.observations.map((o) => <tr key={o.id}><td><strong>{o.id}</strong><small>{o.measurer} · {o.valueOrigin}</small></td><td><strong>{o.value} mm</strong><small>{Number(o.value) < 0.9 ? "未满足演示判据" : "满足演示判据"}</small></td><td><small>{o.attempt}<br />{o.physicalOrigin}</small></td><td><label className="inspection-radio"><input type="radio" name="inspection-choice" checked={c.choice === o.id} onChange={() => draft({ choice: o.id, choiceApproval: false, selectionReason: o.id === "DEMO-OBS-02" ? "按既有结果选择批准采用此复测观察；原失败观察仍保留。" : "保留原观察，不按时间或合格程度择优。" })} /><span>{c.choice === o.id ? "拟采用" : "未采用"}</span></label></td></tr>)}</tbody></table>{!c.observations.length && <p className="inspection-table-empty">尚无可展示的原观察。unknown、未开始和失败不制造实测值。</p>}</div>{!c.observations.length && <div className="inspection-value-entry"><label>实际壁厚原值（mm）<input value={c.draftValue} inputMode="decimal" onChange={(e) => draft({ draftValue: e.target.value })} /></label><Hint text={blocked(c, "observe") || "只追加原观察，保留原物理来源；没有新测量或结果集效力。"}><button type="button" className="button" disabled={Boolean(blocked(c, "observe"))} onClick={() => dispatch({ type: "observe" })}>记录原观察</button></Hint><small>{blocked(c, "observe") || "本案例为manual_entry；人工原值不强制每值先上传文件。"}</small></div>}{c.id === "missing" && <div className="inline-note inspection-warn"><Warning size={19} /><span>硬度：缺测 / instrument_unavailable / whole_characteristic。无物理样件的来源明确 no_physical_sample，不伪造 use；不填 0 或 NA。</span></div>}{c.id === "retest" && <div className="inspection-evidence-box"><strong>两份批准，两件不同的责任</strong><p>DEMO-RETEST-APPROVAL-08 仅支持已发生的复测尝试；DEMO-SELECTION-APPROVAL-09 才支持本次结果选择。两份都是预置合成已有证据，勾选不签发批准。</p><label className="inspection-checkbox"><input type="checkbox" checked={c.choiceApproval} onChange={(e) => draft({ choiceApproval: e.target.checked })} />已核本次独立结果选择批准及其对象/版本/用途</label></div>}<label className="inspection-wide-input">本次选择理由<textarea value={c.selectionReason} maxLength={2e3} rows={3} onChange={(e) => draft({ selectionReason: e.target.value })} /></label><p className="inspection-footnote">initial / retain_original / replace_with_retest 属于结果选择；correction 是新记录版本，都不会启动仪器。未选原观察保留。</p></>}
  {tab === "history" && <><header className="inspection-section-heading"><div><h2>结果集与原事件分别留存</h2><p>下方为本地合成记录，不是完整服务响应序列化。</p></div></header>{c.versions.length ? <div className="inspection-version-list">{c.versions.map((v) => <article className="inspection-version" key={v.id}><strong>{v.id} · {v.mode}</strong><p>本集采用 {v.chosen}；前版 {v.previous || "无（initial）"}</p><span>消费解释：{v.state} {v.state === "accepted" ? "· 有真实判据且本集齐备；仍非放行" : v.state === "rejected" ? "· 本集齐备且存在失败" : "· 资料未齐，保持 hold"}</span><small>已知失败历史：{v.knownFailure ? "保留，不删除" : "本例未发现"}{v.missing && ` / ${v.missing}`}</small></article>)}</div> : <div className="inspection-empty"><Clock size={30} /><h3>尚无本次提交结果</h3><p>物理尝试和本地原观察不等于已提交结果集。</p></div>}<h3 className="inspection-history-heading">追加事件</h3>{c.history.length || c.amendments.length ? <ol className="inspection-history">{c.history.map((h, i) => <li key={`event-${i}`}><strong>{h.kind}</strong><small>{h.key || h.receipt || h.approval || h.impact || `逐件效果 ${h.effect}`} {h.previousRevision ? `/ 原效果版 ${h.previousRevision}` : ""}</small></li>)}{c.amendments.map((a) => <li key={a.id}><strong>{a.id} · 追加说明</strong><small>前项 {a.previous || "NULL"} / {a.text}</small></li>)}</ol> : <p className="inspection-footnote">暂无新追加事件；原来源及预置观察仍保留。</p>}</>}
  </section>
  {(c.notice || c.error) && <div className={`inspection-feedback ${c.error ? "inspection-feedback-error" : ""}`} role={c.error ? "alert" : "status"}>{c.error ? <Warning size={18} /> : <Check size={18} />}<span>{c.error || c.notice}</span></div>}
  </div><aside className="surface inspection-context"><header><ShieldCheck size={23} /><h2>这一步的责任</h2></header><p>{workflow[active].done}</p><div className="inspection-context-facts"><Fact label="当前演示责任">{roles.find((r) => r.id === c.role).name}</Fact><Fact label="物理 × 保管">{c.collection ? `${physicalNames[c.piece.physical]} / ${custodyNames[c.piece.custody]}` : "尚未采样"}</Fact><Fact label="原判定与用途">{latest ? `${latest.state}（消费解释）` : "尚无本次结果集"}</Fact></div><Hint className="inspection-action-hint" text="核固定计划、逐来源义务、当时仪器与人员、缺测及当前变化。"><button type="button" className="button inspection-full" onClick={() => setPanel("source")}>{c.sourceRead ? "重新核任务依据" : "查看办理前依据"}</button></Hint><Hint className="inspection-action-hint" text={blocked(c, "submit") || "另行确认本集选择、原值、缺测、模式与前版；只模拟记录，不放行。"}><button type="button" className="button primary inspection-full" disabled={Boolean(blocked(c, "submit"))} onClick={() => setPanel("submit")}>核对并提交结果记录</button></Hint><p className="inspection-block-reason">{blocked(c, "submit") || "资料记录与判定解释仍分层；本页不办理用途放行。"}</p>{c.attempt?.status === "unknown" && openButton("unknown", "转原尝试取证", "保原key和旧outcome，必要批准及实际证据齐后另追加归约。")}<div className="inspection-boundary"><h3>不是一键“通过”</h3><ul><li>原测值、逐件效果和本集选择分开。</li><li>missing、unknown、NA 不补成 0。</li><li>不齐且有 fail：incomplete，保失败证据。</li><li>accepted 也不自动产生库存放行。</li></ul></div>{openButton("sourceMap", "依据与覆盖范围", "查看12准确动作的局部实现与未覆盖分支，不宣称全域或六端完成。")}</aside></div>
  <footer className="inspection-footer">本地演示状态仅本次应用会话保留，切路由不清原任务；刷新/重启不代表真实业务恢复。无网络、无真实采集或审批。</footer>
 </div>
 {panel && <Detail title={panel === "step" ? `${step + 1}. ${workflow[step].title}` : panels[panel]} close={close}>
  {panel === "source" && <><p>办理前先看完整输入；今天可用不覆盖测量当时事实。</p><dl className="facts"><dt>对象 / 固定版</dt><dd>{task.lot} / DEMO-INSP-{c.id} / PLAN-v3</dd><dt>采样义务</dt><dd>壁厚：来源 DEMO-SOURCE-A、METHOD-08、1件；同件复测仍是同一USE-01。缺测案例另有硬度来源B，明确尚未测。</dd><dt>方法与校准</dt><dd>无损尺寸测量；仪器 DEMO-GAUGE-08，测量当时校准 CAL-v4；真实资格与适用窗另核。</dd><dt>实际人 / 账号</dt><dd>采样林工、测量陈工、效果报告林工；created_by/代理账号与实际人员独立。</dd><dt>当前来源</dt><dd>{c.id === "changed" ? "采用依据版本已变化，必须回完整准备，不能借旧批准提交。" : c.id === "missing" ? "壁厚原值已齐，硬度缺测。允许记录缺测，不伪齐全。" : c.id === "unknown" ? "原物理效果未知，固定同一执行key取证。" : "本合成案例来源资料预置完整；非运行核验成功。"}</dd></dl><div className="inline-note"><Info size={19} />本包无正式端准入授予；设备绑定、当前IAM及实际人员资格不因桌面/触摸页面可见而免核。</div><button type="button" className="button primary wide" onClick={() => commit("read")}>已查看依据，返回任务</button></>}
  {panel === "journey" && <>{workflow.map((w, i) => <Hint className="inspection-route-detail-hint" text={`${w.before} 完成时应有：${w.done}`} key={w.title}><button type="button" className="inspection-route-detail" onClick={() => showStep(i)}><span>{i + 1}</span><div><strong>{w.title}</strong><small>{w.who} · {w.before}</small></div><ArrowRight size={18} /></button></Hint>)}<div className="inline-note">取消未开始、未知取证与缺测分别分支，不能直连成一条默认成功进度。</div></>}
  {panel === "step" && <><h3>谁负责</h3><p>{workflow[step].who}</p><h3>办理前与实际步骤</h3><p>{workflow[step].before}</p><h3>什么才算完成</h3><p>{workflow[step].done}</p><div className="inline-note"><Info size={20} />{workflow[step].boundary}</div><button type="button" className="button primary wide" onClick={() => {
    setTab(step < 2 ? "sample" : step === 2 ? "attempt" : step === 3 ? "values" : "history");
    close();
  }}>返回对应工作面</button><button type="button" className="button wide" onClick={() => setPanel("journey")}><ArrowLeft size={17} />回完整路线</button></>}
  {panel === "collect" && <><p>登记已经真实采得的实物；本地模拟不凭空采样。</p><dl className="facts"><dt>原采样事实</dt><dd>2026-10-26T09:00:00+08:00 / 林工 / sourceSystem DEMO-LAB、sourceKey DEMO-COLLECT-01</dd><dt>原对象与义务</dt><dd>当前检验、PLAN-v3、SOURCE-A / METHOD-08 → clientPieceKey S-01</dd><dt>实样 / 处理政策</dt><dd>S-01 / HANDLING-v2；confirmed_storage：林工、留样柜A-02、既有交接输入 DEMO-HANDOVER-01</dd><dt>独立出生身份</dt><dd>collection/control、requirement/group、piece/control、sampleUse；本包使用DEMO显示码而非可发请求UUID。</dd></dl>{actButton("collect", "模拟登记已有实样", "只登记采样事实，未准备/启动任何尝试。", true)}<p className="inspection-block-reason">{blocked(c, "collect")}</p></>}
  {panel === "reserve" && <><p>准备只保留本次真实piece/use，不表示仪器已经开始。</p><dl className="facts"><dt>对象 / 范围</dt><dd>当前inspection、collectionControl、GROUP-01、pieceControls S-01 与 sampleUse USE-01</dd><dt>责任 / 来源</dt><dd>陈工 / DEMO-ATTEMPT-INPUT-01</dd><dt>尝试类型</dt><dd>initial，retestOfAttemptId=NULL，retestApproval=NULL。预置复测任务已另有原attempt与执行批准，本包不新造复测权限。</dd></dl>{actButton("reserve", "模拟准备原尝试", "本地reserved，不启动设备。", true)}<p className="inspection-block-reason">{blocked(c, "reserve")}</p></>}
  {panel === "start" && <><p>记录已经发生的实际开始；本按钮不发送测量指令。</p><dl className="facts"><dt>原尝试</dt><dd>{c.attempt?.id || "尚无"} / {c.attempt?.key || "尚无"}</dd><dt>实际开始</dt><dd>2026-10-26T09:10:00+08:00 / ATTEMPT-PIECE-01</dd><dt>已有启动依据</dt><dd>controlled_manual / DEMO-MANUAL-ASSIGNMENT-08；陈工为实际开始操作者。</dd></dl>{actButton("start", "模拟记录实际开始", "只记录原startAuthority，不新增native执行或设备授权。", true)}<p className="inspection-block-reason">{blocked(c, "start")}</p></>}
  {panel === "cancel" && <><div className="inline-note inspection-warn"><Warning size={20} />仅reserved且确证未开始时可走本分支；超时、不出值、失败和unknown都不是未开始证明。</div><dl className="facts"><dt>未开始原证据</dt><dd>DEMO-NOT-STARTED-08（合成既有证据）</dd><dt>封派发原证据</dt><dd>DEMO-DISPATCH-FENCE-08（合成既有证据）</dd></dl><label className="inspection-checkbox"><input type="checkbox" checked={c.cancelProof} onChange={(e) => draft({ cancelProof: e.target.checked })} />已核上述两份预置原证据；勾选不生成证明</label>{actButton("cancel", "模拟确证未开始取消", "保原attempt和key，不能抹成失败或已开测。", true)}<p className="inspection-block-reason">{blocked(c, "cancel")}</p></>}
  {panel === "outcome" && <><p>尝试是否完成、逐件物理效果、实际操作者与报告人是不同事实；失败也可能损坏或消耗样件。</p><dl className="facts"><dt>原逐件身份</dt><dd>{c.attempt?.id || "尚无"} / ATTEMPT-PIECE-01 / S-01 / COVERAGE-01</dd><dt>时点 / 原来源</dt><dd>开始09:10、完成09:12、观察09:13（2026-10-26，+08:00）；DEMO-OUTCOME-INPUT-08</dd><dt>报告 / 状态人</dt><dd>报告林工；状态记录账号与实际操作者分开核。measurementInputRevisionIds 引用 DEMO-MEASUREMENT-INPUT-08，结果状态由实际来源解释，不是客户端提交一个 status 字段。</dd></dl><label className="inspection-wide-input">逐件实际物理效果<select value={c.draftEffect} onChange={(e) => draft({ draftEffect: e.target.value })}><option value="none">none · 没有消耗/损坏</option><option value="consumed">consumed · 已消耗</option><option value="damaged">damaged · 已损坏</option><option value="unknown">unknown · 效果未知</option></select></label><label className="inspection-wide-input">实际操作者身份<select value={c.draftOperator} onChange={(e) => draft({ draftOperator: e.target.value })}><option value="confirmed">confirmed · 陈工</option><option value="unknown">unknown · actualOperatorId=NULL</option></select></label><label className="inspection-checkbox"><input type="checkbox" checked={c.draftFailed} onChange={(e) => draft({ draftFailed: e.target.checked })} />原测量输入报告失败（与物理效果独立，不是新增业务字段）</label>{actButton("outcome", "模拟追加逐件实际效果", "只保存合成实际效果，不自动制造原值或结果集。", true)}<p className="inspection-block-reason">{blocked(c, "outcome")}</p></>}
  {panel === "unknown" && <><div className="inline-note inspection-warn"><Warning size={19} />固定同一原attempt / execution key；未查到不发另一条测量。旧unknown不删除。</div><dl className="facts"><dt>原尝试 / key</dt><dd>{c.attempt?.id}<br />{c.attempt?.key}</dd><dt>原效果版本</dt><dd>{c.attempt?.outcomeRevision} / {c.attempt?.effect}；实际人 {c.attempt?.operator || "NULL（未知）"}</dd><dt>取证与批准</dt><dd>DEMO-ORIGINAL-EVENT-08（原key实际消耗，陈工） / DEMO-RECONCILIATION-APPROVAL-08 / validationReport。均为预置合成证据。</dd></dl><button type="button" className="button wide" disabled={Boolean(blocked(c, "query"))} onClick={() => dispatch({ type: "query" })}><MagnifyingGlass size={17} />模拟查同一原事件</button>{c.queried && <p role="status">本次查询仍未确认，保未知；如有新增证据，另按原尝试追加核对。</p>}<label className="inspection-wide-input">独立取证材料<select value={c.evidence} onChange={(e) => draft({ evidence: e.target.value })}><option value="absent">尚无原效果证据及批准</option><option value="complete">已取得上述预置原事件与核对批准</option></select></label>{actButton("reconcile", "按原证据模拟追加核对", "原attempt不变，引用previousOutcome追加已消耗实际效果；不重发仪器。", true)}<p className="inspection-block-reason">{blocked(c, "reconcile")}</p></>}
  {["transfer", "retention", "dispose", "availability", "amend"].includes(panel) && <><p>本动作独立于结果提交，不删除原样件、尝试或原观察。</p><dl className="facts"><dt>原样件 / 集合</dt><dd>S-01 / DEMO-COLLECTION-01；同真实control与当前版本另核。</dd><dt>当前物理 / 保管</dt><dd>{physicalNames[c.piece.physical]} / {custodyNames[c.piece.custody]}</dd><dt>本动作原证据</dt><dd>{panel === "transfer" ? "confirmed_storage：王工、中心留样柜B-01、DEMO-HANDOVER-08；2026-10-26T10:30:00+08:00" : panel === "retention" ? "延期至2026-11-09T18:00:00+08:00；DEMO-RETENTION-APPROVAL-08及validationReport" : panel === "dispose" ? "destroyed：DEMO-DISPOSAL-APPROVAL-08、DEMO-IMPACT-08及validationReport；2026-10-26T11:00:00+08:00" : panel === "availability" ? "quarantine/unquarantine；DEMO-AVAILABILITY-APPROVAL-08、DEMO-IMPACT-08及发生时点；不解除样件未知" : "description_supplement；DEMO-AMENDMENT-APPROVAL-08、DEMO-IMPACT-08及来源输入；previousAmendment独立链"}</dd></dl>{panel === "amend" && <label className="inspection-wide-input">追加说明<textarea rows={3} value={c.amendment} maxLength={2e3} onChange={(e) => draft({ amendment: e.target.value })} /></label>}<label className="inspection-checkbox"><input type="checkbox" checked={c.managementProof === panel} onChange={(e) => draft({ managementProof: e.target.checked ? panel : "" })} />已核本动作上列既有合成证据、必要批准与影响；不签发新批准</label>{actButton(panel, panel === "transfer" ? "模拟确认保管移交" : panel === "retention" ? "模拟登记延期" : panel === "dispose" ? "模拟记录实际销毁" : panel === "availability" ? `模拟${c.collectionStatus === "active" ? "隔离集合" : "解除集合隔离"}` : "模拟追加说明", "仅处理本动作，物理事实与其它职责独立。", true)}<p className="inspection-block-reason">{blocked(c, panel)}</p></>}
  {panel === "submit" && <><p>提交保存结果集、原观察与选择映射。下方判定是消费语义解释，不能冒充 submitResult 新返回字段。</p><dl className="facts"><dt>记录模式 / 前版</dt><dd>{c.versions.length ? "correction" : "initial"} / {latest?.id || "NULL"}；更正影响快照DEMO-RESULT-IMPACT-08（预置合成）</dd><dt>原观察 / 本集采用</dt><dd>{c.observations.map((o) => `${o.id}=${o.value} mm`).join("；")}<br />本集 {c.choice}，其余仍保留</dd><dt>选择依据</dt><dd>{c.selectionReason}<br />{c.choice === "DEMO-OBS-02" ? "replace_with_retest / 独立选择批准DEMO-SELECTION-APPROVAL-09" : "本例 initial 或 retain_original，previousChoice与前结果集保持原关系"}</dd><dt>缺测 / NA</dt><dd>{c.id === "missing" ? "硬度缺测；原因instrument_unavailable，scope whole_characteristic；no_physical_sample，不补零" : "本例无缺测与NA；不是删掉必检项"}</dd><dt>实际检验 / 测量责任</dt><dd>actualInspectorId=陈工（演示）；原观察actualMeasurerId仍为陈工。周工只核本次选择责任，切视图不改写实际检验/测量人。</dd><dt>真实结果字段</dt><dd>inspectionVersion、resultSetRevisionId、submissionInputRevisionId、resultIds、observationMappings、choiceMappings、sourceDeclarationState、measurementEligibility。</dd><dt>效力边界</dt><dd>声明complete不等合格。资料未齐保incomplete和knownFailure；QLT-03处置与放行另办。</dd></dl>{actButton("submit", "模拟提交新结果记录", "不执行测量，不自动放行库存。", true)}<p className="inspection-block-reason">{blocked(c, "submit")}</p></>}
  {panel === "sourceMap" && <><h3>准确范围</h3><p>依据MEM-0518现行516/517及operations437原B、boundary509原R。12项仅覆盖有限分支，逐项Unit/AV、来源指针及未覆盖见独立交付文档。</p><ul><li>采样record；attempt reserve/start/cancel/outcome/reconcileUnknown分别办理。</li><li>样件transferCustody/extendRetention/dispose、集合resolveAvailability/appendAmendment分别办理。</li><li>submitResult保原观察、复测选择和更正，不制造judge命令。</li><li>未覆盖完整多样件相容共享、全部typed原值/NA、pending交接、controlled_loss、invalidate、采样人/时间纠正、复测新开及真实准入。</li></ul><p>本页为专业工作区交互，不授予任何Web、触摸、移动或AI正式调用权限。全部资料合成，AI不能制造物理效果或挑最合格结果。</p></>}
  {panel !== "step" && <button type="button" className="button wide" onClick={close}><ArrowLeft size={16} />保留当前记录，返回任务</button>}
 </Detail>}
 </div>;
}

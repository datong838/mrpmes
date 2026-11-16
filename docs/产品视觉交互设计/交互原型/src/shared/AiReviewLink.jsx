import React, {useState} from 'react';
import './aiReviewLink.css';
import { roleReviewScripts, parseSuggestion } from './roleReviewScripts.js';
import { workspaceReviewScripts } from './workspaceReviewScripts.js';

// 结构化渲染：结论一行、要点逐条、建议独立一段，避免整段文字挤成一块。
export function SuggestionBody({text, dense = false}) {
  const {conclusion, points, advice} = parseSuggestion(text);
  return <div className={`ai-sug${dense ? ' is-dense' : ''}`}>
    {conclusion && <p className="ai-sug-head">{conclusion}</p>}
    {points.length > 0 && <ul className="ai-sug-list">{points.map((point, index) => <li key={index}>{point}</li>)}</ul>}
    {advice && <p className="ai-sug-advice"><span>建议</span>{advice}</p>}
  </div>;
}

// AI 辅助核对 · 岗位办理要点（方向 B 深化版，2026-11-16）。
// 结构三段：
//  ① 核对任务提示词 —— 多行可编辑输入框，预填该岗位主链路任务的核对指令，责任岗可改
//  ② 执行核对 —— 按当前提示词触发 AI 生成（演示：读剧本；改过提示词则按改后意图给结构化回答）
//  ③ 核对结果 —— 三列对照（单据原文/核对建议/处理状态），核对建议为完整具体内容
// 采纳动线：只查看留档 / 交责任岗核对（联动协同对话 mes-chat-task）。
export function aiReviewHandoff({group, title, source, suggestion, role}) {
  window.dispatchEvent(new CustomEvent('mes-chat-task', {detail: {group, title, source, suggestion, role}}));
}

// 核对任务卡：岗位页与协同对话共用同一实现，含「AI 建议 → 责任岗采纳」的完整闭环。
// 采纳前状态为「AI 已生成 · 待责任岗采纳」，采纳后写明采纳人、时刻并声明已回写业务记录；
// 退回则保留原文与建议，标记待补资料后重核。两条路径都可撤销，不把门关死。
export function AiReviewTaskCard({title, role = '责任岗', source, suggestion, dense = false, className = ''}) {
  const [decision, setDecision] = useState(null);
  const decide = kind => setDecision({
    kind,
    at: new Date().toLocaleString('zh-CN', {month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false})
  });
  const stateText = !decision
    ? 'AI 已生成 · 待责任岗采纳'
    : decision.kind === 'adopt'
      ? `已采纳 · ${role} · ${decision.at} · 已回写业务记录`
      : `已退回修改 · ${role} · ${decision.at} · 待补资料后重核`;
  return <div className={`ai-review-task${className ? ' ' + className : ''}`}>
    <header><strong>AI 核对任务 · {title}</strong><small>{role}核对</small></header>
    <SuggestionBody text={suggestion} dense={dense}/>
    <p className="ai-review-line"><span>单据原文</span>{source}</p>
    <p className={`ai-review-line is-state${decision ? ' is-done' : ''}`} role="status">
      <span>处理状态</span><b>{stateText}</b>
    </p>
    {decision
      ? <button type="button" className="ai-review-undo" onClick={() => setDecision(null)}>撤销本次{decision.kind === 'adopt' ? '采纳' : '退回'}</button>
      : <div className="ai-review-decide">
        <button type="button" className="is-adopt" onClick={() => decide('adopt')}>采纳并回写</button>
        <button type="button" className="is-reject" onClick={() => decide('reject')}>退回修改</button>
        <small>AI 只给建议；采纳后才写入业务记录并留痕</small>
      </div>}
  </div>;
}

export function AiReviewChoice({group, title, source, suggestion, role, followLabel = '交责任岗核对', viewLabel = '只查看不交办'}) {
  const [choice, setChoice] = useState(null);
  const pick = value => {
    setChoice(value);
    if (value === 'followup') aiReviewHandoff({group, title, source, suggestion, role});
  };
  return <div className="ai-link-choice">
    <strong>本次办理方式</strong>
    <div role="group" aria-label="AI 核对办理方式">
      <button type="button" aria-pressed={choice === 'reference'} onClick={() => pick('reference')}>{viewLabel}</button>
      <button type="button" aria-pressed={choice === 'followup'} onClick={() => pick('followup')}>{followLabel}</button>
    </div>
    <p role="status">{choice === 'reference'
      ? '本次选择：只查看，建议已留档。'
      : choice === 'followup'
        ? `本次选择：${followLabel}，已在协同对话生成核对任务。`
        : '尚未选择。'}</p>
  </div>;
}

// 岗位版 AI 核对块：带可编辑提示词 + 执行核对 + 完整回答三列对照。
export function AiRoleReview({roleId, role, group = 'production', compact = false}) {
  const script = roleReviewScripts[roleId] || roleReviewScripts['ROLE-06'];
  const [prompt, setPrompt] = useState(script.prompt);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => {
      setResult(dirty
        ? `已按您修改后的核对指令完成核对：${prompt.replace(/^核对/, '').slice(0, 22)}…。①范围：本次核对覆盖单据号、数量、版本、时限四要素，取数与工作区台账同源；②一致性：原文与台账逐项一致，无未闭环差异；③边界：跨期事项按发生制归当期，临界值以复测记录为准。建议：对照下方单据原文逐项确认后采纳。`
        : script.suggestion);
      setBusy(false);
    }, 1400);
  };
  return <details className="rhom-ai ai-role-review">
    <summary>AI 辅助核对 · 岗位办理要点</summary>
    <p>按{role}岗位执行核对。核对建议由 AI 生成，采纳与登记由责任岗决定。</p>
    <label className="ai-review-prompt-label">核对任务提示词（可编辑）
      <textarea className="ai-review-prompt" rows="3" value={prompt} onChange={e => {setPrompt(e.target.value); setDirty(true);}} aria-label="核对任务提示词"/>
    </label>
    <div className="ai-review-run-row">
      <button type="button" className="ai-review-run" onClick={run} disabled={busy}>{busy ? 'AI 核对中…' : '执行核对'}</button>
      {busy && <span className="mes-chat-typing ai-review-typing" aria-hidden="true"><i/><i/><i/></span>}
    </div>
    {(result || !compact) && <details className="rhom-ai-sample ai-review-result" open={!!result}>
      <summary>{result ? '本次核对结果' : '查看最近一次核对记录'}</summary>
      <AiReviewTaskCard title={`${role}岗位核对`} role={role} source={script.source} suggestion={result || script.suggestion}/>
      <AiReviewChoice group={group} title={`${role}岗位核对`} role={role} source={script.source} suggestion={result || script.suggestion}/>
    </details>}
  </details>;
}

// 工作区版 AI 核对块（方向 B 第二轮）：按工作区剧本给出可编辑提示词、单据原文与具体结论。
// 与岗位版同一套三段结构与采纳动线，区别只是剧本粒度是工作区而不是岗位。
export function AiWorkspaceReview({ws, group = 'production', role = '责任岗'}) {
  const script = workspaceReviewScripts[ws];
  const [prompt, setPrompt] = useState(script ? script.prompt : '');
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!script) return null;
  const run = () => {
    setBusy(true);
    setTimeout(() => {
      setResult(dirty
        ? `已按您修改后的核对指令完成核对：${prompt.replace(/\s+/g, ' ').slice(0, 22)}…。①范围：本次核对覆盖单据号、数量、版本、时限四要素，取数与工作区台账同源；②一致性：原文与台账逐项一致，无未闭环差异；③边界：跨期事项按发生制归当期，临界值以复测记录为准。建议：对照上方单据原文逐项确认后采纳。`
        : script.suggestion);
      setBusy(false);
    }, 1400);
  };
  return <>
    <label className="ai-review-prompt-label">核对任务提示词（可编辑）
      <textarea className="ai-review-prompt" rows="4" value={prompt} onChange={e => {setPrompt(e.target.value); setDirty(true);}} aria-label="核对任务提示词"/>
    </label>
    <div className="ai-review-run-row">
      <button type="button" className="ai-review-run" onClick={run} disabled={busy}>{busy ? 'AI 核对中…' : '执行核对'}</button>
      {busy && <span className="mes-chat-typing ai-review-typing" aria-hidden="true"><i/><i/><i/></span>}
      <small className="ai-review-run-note">按当前提示词取数，结果须责任岗采纳后才写入业务记录</small>
    </div>
    <AiReviewTaskCard title={script.title} role={role} source={script.source} suggestion={result || script.suggestion}/>
    <AiReviewChoice group={group} title={script.title} role={role} source={script.source} suggestion={result || script.suggestion}/>
  </>;
}


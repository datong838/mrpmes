// 旅程页的页内 AI 核对（G1 试点）：回答「这条链卡在哪、下一步找谁、还差什么」。
// 与工作台的 AiRoleReview 同一套语言：给建议 → 本岗采纳 → 回写；不替代办理、不授予执行权。
import React, {useState} from 'react';
import './journeyReview.css';

export default function JourneyReview({chain, stuck, next, role = '责任岗', scope = ''}) {
  const [prompt, setPrompt] = useState(
    `核对${chain}：${stuck.name}当前「${stuck.state}」${scope ? '（' + scope + '）' : ''}，下一步由「${next.name}·${next.owner}」接手。请按本岗边界核单据号、数量、时限、依据四要素，并指出还差哪一项才能往下走。`
  );
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [adopted, setAdopted] = useState(false);

  const run = () => {
    setBusy(true);
    setTimeout(() => {
      // 有些链的下一环还是同一岗位（如人事办完仍由人事草算），不能写成「不替代他自己的判定」
      const sameRole = role && next.owner.includes(role);
      setResult({
        scope: `${chain}共 4 个环节，本次核对只看「${stuck.name}」这一段，取数与上面的流程条同源。`,
        stuck: `当前卡在「${stuck.state}」：${stuck.name}由「${stuck.owner}」办理，还没转入「${next.name}」。具体卡点是${stuck.blocker || '放行依据还没出'}。`,
        gap: `要往下走还差：${stuck.missing || '上一环的放行结论与本次核对记录'}。补齐后由「${next.owner}」接单，这一步不需要你代办。`,
        edge: `核对不等于放行；${sameRole ? '这份建议只说明还差什么，不代表该项已办完、也不代表单据已变更。' : `这份建议不替代${next.owner}的判定，也不代表单据已变更。`}`,
      });
      setBusy(false);
    }, 900);
  };
  const undo = () => { setAdopted(false); setResult(null); };

  return <details className="jr-block" aria-label={`${chain}的 AI 核对`}>
    <summary>AI 核对 · 这条链卡在哪{stuck ? `（${stuck.name} · ${stuck.state}）` : ''}</summary>
    <p className="jr-intro">核对建议由 AI 生成，采纳与办理由责任岗决定。核对不替代下一环的判定。</p>
    <label className="jr-prompt">核对指令
      <textarea value={prompt} rows={3} onChange={event => { setPrompt(event.target.value); setDirty(true); }} aria-label="核对指令，可修改"/>
    </label>
    {!result
      ? <button type="button" className="jr-run" disabled={busy} onClick={run}>{busy ? '核对着…' : '执行核对'}</button>
      : <>
        <div className="jr-result" aria-live="polite">
          <div><h4>范围</h4><p>{result.scope}</p></div>
          <div><h4>卡在哪</h4><p>{result.stuck}</p></div>
          <div><h4>还差什么</h4><p>{result.gap}</p></div>
          <div className="is-edge"><h4>边界</h4><p>{result.edge}</p></div>
          <p className="jr-source">{dirty ? '按你改过的指令核对' : '按默认指令核对'} · 取数与页面流程条同源</p>
        </div>
        {!adopted
          ? <div className="jr-actions">
            <button type="button" className="jr-adopt" onClick={() => setAdopted(true)}>采纳这条核对记录</button>
            <button type="button" className="jr-again" onClick={run}>按修改后的指令重核</button>
          </div>
          : <p className="jr-adopted" role="status">已采纳为本次核对记录（只记在核对台账，不改单据、不下指令）。<button type="button" className="jr-undo" onClick={undo}>撤销</button></p>}
      </>}
  </details>;
}

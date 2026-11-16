import React, {useState} from 'react';
import './aiReviewLink.css';

// AI 辅助核对 · 与 MES 助理打通的公共交互件（Q12 波）。
// 页面内 AI 核对块的「交责任岗核对」不再只是本地状态回显：
// 点击即派发 mes-chat-task 事件，由协同对话（MesAssistantChat）在对应协作群
// 生成一条核对任务消息（单据原文 / 核对建议 / 处理状态 三列对照），
// 与页面上的 AI 核对块共用同一份建议内容——上线后的交互形态。
export function aiReviewHandoff({group, title, source, suggestion, role}) {
  window.dispatchEvent(new CustomEvent('mes-chat-task', {detail: {group, title, source, suggestion, role}}));
}

// 页面内 AI 核对块的「本次办理方式」选择：只查看 / 交责任岗核对。
// 选择「交责任岗核对」时联动协同对话；两个按钮的选择状态本地回显。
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

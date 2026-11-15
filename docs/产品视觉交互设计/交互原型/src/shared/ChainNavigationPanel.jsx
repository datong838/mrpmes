import React, { useEffect, useMemo, useRef, useState } from 'react';
import { buildChainNavigation } from './businessChainNavigation.js';
import './businessChainNavigation.css';

// 视觉交互稿：长职责说明只作悬浮提示与「当前办理」一行，导航条本身保持紧凑、可点击演示。
const clip = (text, max = 20) => {
  const first = (text || '').split(/[；。]/)[0].trim();
  return first.length > max ? `${first.slice(0, max)}…` : first;
};

function ChainTrack({ nodes, currentAnchor }) {
  const trackRef = useRef(null);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia('(max-width:980px)').matches) return;
    const own = track.querySelector('.bcn-chain-node.is-current');
    track.scrollLeft = own ? Math.max(0, own.offsetLeft - track.offsetLeft - 20) : 0;
  }, [nodes, currentAnchor]);
  return <div className="bcn-chain-track" ref={trackRef} role="list">
    {nodes.map((node, index) => <a key={`${node.pageId}-${index}`}
      className={`bcn-chain-node ${node.pageId === currentAnchor ? 'is-current' : ''} ${node.relation === '前序' ? 'is-before' : ''}`}
      href={node.href} title={`${node.title} · ${node.handoff || node.relation}`} role="listitem">
      <span className="bcn-chain-index">{node.position}</span>
      <span className="bcn-chain-title">{node.title}</span>
    </a>)}
  </div>;
}

export function BusinessChainNavigation({ route, parentRoute }) {
  const nav = useMemo(() => buildChainNavigation(route, parentRoute), [route, parentRoute]);
  const [trackView, setTrackView] = useState('chain');
  const stepsRef = useRef(null);

  // 宽屏把横向步骤条定位到本页，进入即见「自己这一步」。
  useEffect(() => {
    const track = stepsRef.current;
    if (!track) return;
    if (window.matchMedia('(max-width:980px)').matches) { track.scrollLeft = 0; return; }
    const own = track.querySelector('.bcn-step.is-own');
    track.scrollLeft = own ? Math.max(0, own.offsetLeft - track.offsetLeft - 16) : 0;
  }, [route, parentRoute]);

  const { locator, triplet, steps, currentIndex } = nav;
  const current = steps[currentIndex] || null;
  const prev = currentIndex > 0 ? steps[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < steps.length - 1 ? steps[currentIndex + 1] : null;
  const shownNodes = trackView === 'trunk' ? locator.trunk.nodes : locator.nodes;
  const shownAnchor = trackView === 'trunk' ? (locator.trunk.inTrunk ? locator.anchor : null) : locator.anchor;

  return <section className="bcn" aria-label="业务链路导航">
    <div className="bcn-bar">
      <div className="bcn-bar-title">
        <span className="bcn-bar-eyebrow">业务链路导航</span>
        <strong>{locator.chain.name}</strong>
        <span className="bcn-bar-meta">本域第 {locator.position} 段 · {locator.trunk.inTrunk ? `主干第 ${locator.trunk.position} 段` : '横向衔接主干'}</span>
      </div>
      <div className="bcn-bar-actions">
        {prev ? <a className="bcn-nav-btn" href={prev.href} title={`上一步：${prev.title}`}>← 上一步</a> : <span className="bcn-nav-btn is-disabled">← 上一步</span>}
        <span className="bcn-progress">{currentIndex + 1} / {steps.length}</span>
        {next ? <a className="bcn-nav-btn is-primary" href={next.href} title={`下一步：${next.title}`}>下一步 →</a> : <span className="bcn-nav-btn is-disabled">下一步 →</span>}
      </div>
    </div>

    <div className="bcn-steps" ref={stepsRef} role="list" aria-label={`${nav.sourceLabel} 办理步骤`}>
      {steps.map((step, index) => <a key={`${step.route}-${index}`} href={step.href}
        className={`bcn-step ${step.isOwn ? 'is-own' : ''} ${step.state === '前序已办' ? 'is-before' : ''} ${step.state === '后续待办' ? 'is-after' : ''}`}
        role="listitem" title={`${step.title}\n${step.detail}\n${step.boundary || ''}`}>
        <span className="bcn-step-top">
          <span className="bcn-step-index">{step.position}</span>
          <span className={`bcn-step-state ${step.isOwn ? 'is-own' : ''}`}>{step.state}</span>
        </span>
        <strong className="bcn-step-title">{step.title}</strong>
        <span className="bcn-step-detail">{clip(step.detail)}</span>
        {index < steps.length - 1 && <span className="bcn-step-arrow" aria-hidden="true">→</span>}
      </a>)}
    </div>

    <div className="bcn-current">
      <span className="bcn-current-tag">当前办理</span>
      <strong>{current?.title || nav.domain.name}</strong>
      <span className="bcn-current-detail">{current?.detail || ''}</span>
      <span className="bcn-current-boundary">{current?.boundary || ''}</span>
    </div>

    <div className="bcn-triplet" role="group" aria-label="事件到业务三段式">
      {[
        { key: 'trigger', tag: '事件', label: '触发事件', value: triplet.trigger, href: prev?.href || locator.previous?.href || current?.href },
        { key: 'action', tag: '业务', label: '业务办理', value: triplet.action, href: current?.href },
        { key: 'outcome', tag: '结果', label: '达成结果', value: triplet.outcome, href: next?.href || locator.next?.href || current?.href }
      ].map(item => <a className={`bcn-triplet-card is-${item.key}`} key={item.key} href={item.href || '#'}
        title={`${item.value.title}\n${item.value.detail}\n${item.value.boundary || ''}`}>
        <span className="bcn-triplet-tag">{item.tag}</span>
        <span className="bcn-triplet-label">{item.label}</span>
        <strong>{clip(item.value.title.replace(/^(前序|上游|下一环节|交出) · /, ''), 16)}</strong>
        <span className="bcn-triplet-detail">{clip(item.value.detail, 26)}</span>
        <span className="bcn-triplet-go" aria-hidden="true">→</span>
      </a>)}
    </div>

    <div className="bcn-locator">
      <div className="bcn-locator-bar">
        <span className="bcn-locator-title">链路定位</span>
        <div className="bcn-view-switch" role="tablist" aria-label="链路视图">
          <button type="button" role="tab" aria-selected={trackView === 'trunk'} className={trackView === 'trunk' ? 'is-active' : ''} onClick={() => setTrackView('trunk')}>全局主干</button>
          <button type="button" role="tab" aria-selected={trackView === 'chain'} className={trackView === 'chain' ? 'is-active' : ''} onClick={() => setTrackView('chain')}>{locator.chain.name}</button>
        </div>
        <span className="bcn-locator-hint">{locator.previous ? `上游 ${locator.previous.title}` : '本链起点'} → {locator.next ? `下游 ${locator.next.title}` : '本链终点'}</span>
      </div>
      <ChainTrack nodes={shownNodes} currentAnchor={shownAnchor} />
    </div>
  </section>;
}

export default BusinessChainNavigation;

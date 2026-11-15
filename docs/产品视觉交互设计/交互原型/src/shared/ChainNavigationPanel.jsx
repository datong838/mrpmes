import React, { useEffect, useMemo, useRef, useState } from 'react';
import { buildChainNavigation } from './businessChainNavigation.js';
import './businessChainNavigation.css';

// 视觉交互稿：两组组件各自独立成卡，靠标题、外框、底色与节点形状区分，不靠说明文字教学。
// A 本域办理流程：标题 + 步骤条同一行，当前办理与三段式同属本卡片；数据来自本域页签与职责摘要。
// B 跨域链路定位：独立卡片，面包屑式节点按左侧菜单工作区跳岗；数据来自全局业务链与主干链。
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
    {nodes.map((node, index) => <React.Fragment key={`${node.pageId}-${index}`}>
      <a
        className={`bcn-chain-node ${node.pageId === currentAnchor ? 'is-current' : ''} ${node.relation === '前序' ? 'is-before' : ''}`}
        href={node.href} title={`${node.pageId === currentAnchor ? '本域所在段 · ' : ''}${node.title} · ${node.handoff || node.relation}`} role="listitem">
        <span className="bcn-chain-index">{node.position}</span>
        <span className="bcn-chain-title">{node.title}</span>
        {node.pageId === currentAnchor && <span className="bcn-chain-flag">本域</span>}
      </a>
      {index < nodes.length - 1 && <span className="bcn-chain-sep" aria-hidden="true">›</span>}
    </React.Fragment>)}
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
  // 位置文字按「左侧菜单的域」表述，明确 B 的定位粒度是本域而不是本页。
  const positionText = trackView === 'trunk'
    ? (locator.trunk.inTrunk ? `左侧「${nav.domain.name}」域 · 主干第 ${locator.trunk.position} 段` : `左侧「${nav.domain.name}」域 · 横向衔接主干`)
    : `左侧「${nav.domain.name}」域 · 业务链第 ${locator.position} 段`;
  // 上下游随视角一起切换：全局主干视图就读主干的上下游，本域链视图就读本域链的上下游。
  const anchorAt = shownNodes.findIndex(node => node.pageId === shownAnchor);
  const anchorTitle = anchorAt >= 0 ? shownNodes[anchorAt].title : locator.chain.name;
  const upTitle = anchorAt > 0 ? shownNodes[anchorAt - 1].title : '本链起点';
  const downTitle = anchorAt >= 0 && anchorAt < shownNodes.length - 1 ? shownNodes[anchorAt + 1].title : '本链终点';

  return <div className="bcn-groups">
    <section className="bcn-flow bcn" aria-label="业务链路导航 · 本域办理流程">
      <div className="bcn-flow-row">
        <div className="bcn-flow-label">
          <span className="bcn-group-tag">本域办理流程</span>
          <strong title={nav.domain.name}>{nav.domain.name}</strong>
          <span className="bcn-flow-meta">{nav.sourceLabel} · 第 {currentIndex + 1} / {steps.length} 步</span>
          <div className="bcn-flow-actions">
            {prev ? <a className="bcn-nav-btn" href={prev.href} title={`上一步：${prev.title}`}>← 上一步</a> : <span className="bcn-nav-btn is-disabled">← 上一步</span>}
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
      </div>

      <div className="bcn-flow-detail">
        <div className="bcn-current">
          <span className="bcn-current-tag">当前办理</span>
          <strong>{current?.title || nav.domain.name}</strong>
          <span className="bcn-current-detail">{current?.detail || ''}</span>
          <span className="bcn-current-boundary">{current?.boundary || ''}</span>
        </div>
        <div className="bcn-triplet" role="group" aria-label="事件到业务三段式">
          {[
            { key: 'trigger', tag: '事件', label: '触发事件', value: triplet.trigger, href: prev?.href || current?.href, navText: prev ? '← 上一步' : '本域起点' },
            { key: 'action', tag: '业务', label: '业务办理', value: triplet.action, href: current?.href, navText: '本步办理' },
            { key: 'outcome', tag: '结果', label: '达成结果', value: triplet.outcome, href: next?.href || current?.href, navText: next ? '下一步 →' : '本链末' }
          ].map(item => <a className={`bcn-triplet-card is-${item.key}`} key={item.key} href={item.href || '#'}
            title={`${item.value.title}\n${item.value.detail}\n${item.value.boundary || ''}`}>
            <span className="bcn-triplet-tag">{item.tag}</span>
            <span className="bcn-triplet-label">{item.label}</span>
            <strong>{clip(item.value.title.replace(/^(前序|上游|下一环节|交出) · /, ''), 16)}</strong>
            <span className="bcn-triplet-detail">{clip(item.value.detail, 26)}</span>
            <span className="bcn-triplet-action">{item.navText}</span>
          </a>)}
        </div>
      </div>
    </section>

    <section className="bcn-locator-card" aria-label="跨域链路定位">
      <div className="bcn-locator-bar">
        <div className="bcn-locator-heading">
          <span className="bcn-group-tag is-plain">跨域链路定位</span>
          <span className="bcn-locator-sub">对应左侧菜单工作区 · 点节点跳岗</span>
        </div>
        <div className="bcn-view-switch" role="tablist" aria-label="链路视图">
          <button type="button" role="tab" aria-selected={trackView === 'trunk'} className={trackView === 'trunk' ? 'is-active' : ''} onClick={() => setTrackView('trunk')}>全局主干</button>
          <button type="button" role="tab" aria-selected={trackView === 'chain'} className={trackView === 'chain' ? 'is-active' : ''} onClick={() => setTrackView('chain')}>{locator.chain.name}</button>
        </div>
        <span className="bcn-locator-position">{positionText}</span>
      </div>
      <ChainTrack nodes={shownNodes} currentAnchor={shownAnchor} />
      <div className="bcn-locator-foot">本域所在段 {anchorTitle} ｜ 上游 {upTitle} ｜ 下游 {downTitle}</div>
    </section>
  </div>;
}

export default BusinessChainNavigation;

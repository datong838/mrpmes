// 工作区顶部的业务链路导航：进入即见，不折叠。
// 全局链路定位 → 触发 / 办理 / 结果三段式 → 域内 SOP 流程条（阶段 / 工作区 / 准确动作 / 读取根四层）。
// 文案全部来自现行链路、路径正文、页面职责与阶段刻度，这里只负责编排与导航。
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from './router';
import { workspaceFlowNavigation, buildTriplet } from './workspace-flow-navigation';
import './workspace-flow-navigation.css';

function ChainTrack({ label, hint, nodes, currentId, tone }) {
  return <div className="wfn-chain-row">
    <div className="wfn-row-label"><b>{label}</b><small>{hint}</small></div>
    <div className={`wfn-chain-track ${tone || ''}`} role="list" aria-label={label}>
      {nodes.map((node, index) => <React.Fragment key={`${node.pageId}-${index}`}>
        <button
          type="button"
          role="listitem"
          className={`wfn-chain-node ${node.pageId === currentId ? 'is-current' : ''} ${node.relation === '前序' ? 'is-before' : ''}`}
          onClick={() => navigate('workspace', node.pageId)}
          data-drilldown-kind="navigation"
          aria-current={node.pageId === currentId ? 'page' : undefined}
        >
          <small>{node.pageId} · 第 {node.position} 段</small>
          <span>{node.title}</span>
        </button>
        {index < nodes.length - 1 && <span className="wfn-chain-edge" aria-hidden="true"><i>→</i>{node.handoff && <small>{node.handoff}</small>}</span>}
      </React.Fragment>)}
    </div>
  </div>;
}

function TripletCard({ label, title, detail, boundary, tone, arrow }) {
  return <div className={`wfn-triplet-card ${tone}`}>
    <small className="wfn-triplet-label">{label}</small>
    <h3>{title}</h3>
    <p>{detail}</p>
    {boundary && <div className="wfn-triplet-boundary">{boundary}</div>}
    {arrow && <span className="wfn-triplet-arrow" aria-hidden="true">→</span>}
  </div>;
}

export function WorkspaceFlowNavigation({ page, product, client, currentStage, onSource }) {
  const pageId = page?.pageId;
  const nav = useMemo(() => workspaceFlowNavigation(pageId, product), [pageId, product]);
  const [sceneIndex, setSceneIndex] = useState(0);
  const stepsRef = useRef(null);
  useEffect(() => { setSceneIndex(0); }, [pageId]);
  const scene = nav.scenes[Math.min(sceneIndex, nav.scenes.length - 1)] || nav.scenes[0];
  const triplet = buildTriplet(nav, scene);
  const ownCount = scene.steps.filter(step => step.isOwn).length;
  // 长路径默认停在第一个本岗步骤，前一步作为上游交接留在视野里；窄屏纵向排列时不需要滚动。
  useEffect(() => {
    const track = stepsRef.current;
    if (!track || getComputedStyle(track).flexDirection === 'column') return;
    const own = track.querySelector('.wfn-step.is-own');
    if (!own) return;
    const before = own.previousElementSibling?.previousElementSibling;
    const anchor = before?.classList.contains('wfn-step') ? before : own;
    track.scrollLeft = Math.max(0, anchor.offsetLeft - track.offsetLeft - 8);
  }, [pageId, sceneIndex]);

  return <section className="wfn" data-client={client || 'desktop'} aria-label="业务链路与办理顺序">
    <div className="wfn-block wfn-sop">
      <div className="wfn-head">
        <div>
          <span className="wfn-eyebrow">本域 SOP · {nav.locator.chain.name} · {nav.locator.supportOnly ? '横向衔接' : `第 ${nav.locator.chainPosition} 段`} · 全局主干 {nav.trunk.position}</span>
          <h2>{scene.name}</h2>
          <p>共 {scene.steps.length} 步，其中本岗 {ownCount} 步；按阶段、工作区、准确动作、读取根四层阅读。已定位到本岗步骤，横向可查看上下游交接。</p>
        </div>
        <div className="wfn-head-meta">
          <span className="wfn-chip is-strong">本岗办理 {ownCount} 步</span>
          <span className="wfn-chip">上游 {scene.steps.filter(s => s.state === '上游').length} 步</span>
          <span className="wfn-chip">下游 {scene.steps.filter(s => s.state === '下游').length} 步</span>
        </div>
      </div>
      {nav.scenes.length > 1 && <div className="wfn-scenes" role="group" aria-label="切换本工作区的实际业务路径">
        {nav.scenes.map((item, index) => <button
          type="button"
          key={item.key}
          className={index === sceneIndex ? 'active' : ''}
          onClick={() => setSceneIndex(index)}
        >{item.name}</button>)}
      </div>}
      <div className="wfn-steps" ref={stepsRef} role="list" aria-label={scene.name + ' 办理步骤'}>
        {scene.steps.map((step, index) => <React.Fragment key={`${step.pageId}-${step.index}-${step.stage}`}>
          <div className={`wfn-step ${step.isOwn ? 'is-own' : ''} is-${step.state === '本岗办理' ? 'own' : step.state === '上游' ? 'before' : 'after'}`} role="listitem">
            <div className="wfn-step-top"><span className="wfn-step-index">{step.index}</span><span className="wfn-step-state">{step.state}</span></div>
            <h3>{step.stage}</h3>
            <div className="wfn-layers">
              <div><b>工作区</b><span>{step.pageId} · {step.pageName}</span><small>{step.domain.name}</small></div>
              <div><b>准确动作</b><span>{step.code || '按本工作区已登记职责阅读'}</span><small>{step.av || '不单列准确 AV'}</small></div>
              <div><b>读取根</b><span>{step.roots || '按本页字段与关系核对'}</span></div>
            </div>
            <button type="button" className="wfn-step-link" onClick={() => navigate('workspace', step.pageId)} data-drilldown-kind="navigation">进入 {step.pageId}</button>
          </div>
          {index < scene.steps.length - 1 && <div className="wfn-step-edge" aria-hidden="true"><i>→</i><small>{step.handoffAfter || '按本域职责交接'}</small></div>}
        </React.Fragment>)}
      </div>
      <div className="wfn-stages" aria-label="本工作区当前阶段刻度">
        <b>本岗阶段刻度</b>
        {nav.stages.map(stage => <span key={stage} className={`wfn-stage ${stage === currentStage ? 'is-current' : ''}`}>{stage}</span>)}
        <small>高亮为当前评审对象所处阶段，按阶段刻度逐步推进</small>
      </div>
      <div className="wfn-notes">
        <div><b>分支与阻断</b><p>{scene.branch || nav.duty['未齐依赖及禁止推断'] || nav.domain.desc}</p></div>
        <div><b>回路与下一责任</b><p>{scene.back || nav.locator.chain.desc}</p></div>
      </div>
      {scene.reference && onSource && <button type="button" className="wfn-source" onClick={() => onSource({
        title: scene.name + ' · 路径正文依据',
        reference: scene.reference,
        content: { 说明: scene.referenceNote, 分支与阻断: scene.branch, 回路与下一责任: scene.back }
      })} data-drilldown-kind="source">本路径正文与公式依据</button>}
      <p className="wfn-footnote">箭头表示已登记的业务交接含义，不表示一次事务内全部必经；上游、本岗、下游是阅读定位，不代表上游业务已完成或下游已获批准。准确动作与读取根按现行字段合同核对，切换工作区后重新核当前对象与任务。</p>
    </div>
    <div className="wfn-triplet" aria-label="触发条件、办理内容与达成结果">
      <TripletCard label="触发条件 · 为什么启动" title={triplet.trigger.title} detail={triplet.trigger.detail} boundary={triplet.trigger.boundary} tone="is-trigger" arrow />
      <TripletCard label="业务办理 · 办什么" title={triplet.action.title} detail={triplet.action.detail} boundary={triplet.action.boundary} tone="is-action" arrow />
      <TripletCard label="达成结果 · 交给谁" title={triplet.outcome.title} detail={triplet.outcome.detail} boundary={triplet.outcome.boundary} tone="is-outcome" />
    </div>

    <div className="wfn-block wfn-locator">
      <div className="wfn-head">
        <div>
          <span className="wfn-eyebrow">全局链路定位 · {nav.domain.name}</span>
          <h2>{nav.locator.chain.name}</h2>
          <p>{nav.locator.chain.desc}</p>
        </div>
        <div className="wfn-head-meta">
          <span className="wfn-chip is-strong">{nav.locator.supportOnly ? '本工作区 · 横向衔接' : `本工作区第 ${nav.locator.chainPosition} 段`}</span>
          <span className="wfn-chip">全局主干 {nav.trunk.position}</span>
          <span className="wfn-chip">{nav.trunk.inTrunk ? '主干顺序内' : '横向衔接主干'}</span>
        </div>
      </div>
      <ChainTrack
        label="全局主干"
        hint="订单兑现与生产经营主干，按交接顺序阅读"
        nodes={nav.trunk.nodes}
        currentId={pageId}
        tone="is-trunk"
      />
      <ChainTrack
        label="本域业务链"
        hint={`${nav.locator.chain.name} · 点节点进入对应工作区`}
        nodes={nav.locator.nodes}
        currentId={pageId}
      />
      <div className="wfn-locator-foot">
        <span><b>前岗交接</b>{nav.locator.previous ? `${nav.locator.previous.pageId} · ${nav.locator.previous.title}` : '本链起点，按域职责与来源核对'}</span>
        <span><b>交给后岗</b>{nav.locator.next ? `${nav.locator.next.pageId} · ${nav.locator.next.title}` : '本链末端，按状态与交接条款核对'}</span>
        {nav.relatedChainNames.length > 0 && <span><b>并行关联链</b>{nav.relatedChainNames.join(' / ')}</span>}
      </div>
    </div>

  </section>;
}

export default WorkspaceFlowNavigation;

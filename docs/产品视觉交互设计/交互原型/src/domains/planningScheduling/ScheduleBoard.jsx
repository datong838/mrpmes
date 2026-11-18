import React,{useEffect,useRef} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import {useDurableState} from '../../shared/durableState';
import {readLogin, staffLabel} from '../../shared/loginSession.js';
import {scheduleLines,scheduleScenarios,scheduleCrews,crewLoad,crewState,SHIFT,stateLabel,blockGeometry} from './scheduleScenarios';
import MiniGantt from './MiniGantt.jsx';
import {loadScheduleDrafts,saveScheduleDrafts,makeDraftId} from '../../shared/scheduleStore.js';
import './scheduleBoard.css';

// 排程台：先看今天的实际安排（总览 / 按车间两种看法），
// 再选一张场景模板，AI 把提示词填好（方括号处自己补），执行后给方案，人点采纳才写草案。
// 边界：采纳只写「排程草案」，不下派工、不动正式工单——派工仍在 #dispatch-commitments 办理。

const views=[['day','今日总览'],['line','按车间看'],['crew','按班组师傅']];
// 草案时间按本机时区显示：ISO 字符串直接 slice 会得到 UTC（差 8 小时，显示成 00:00）。
const formatAt=iso=>{
  const date=new Date(iso||Date.now());
  if(Number.isNaN(date.getTime()))return '—';
  const pad=value=>String(value).padStart(2,'0');
  return `${pad(date.getMonth()+1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const groups=['正常','预先','实时','异常'];
const hours=[8,10,12,14,16,18,20,22,24];

// 结果里的对比甘特：一根 08:00–24:00 的轴，一资源一行。
// 只画块和订单短号，完整信息在 title 里——结果区是给人快速看「哪里动了」，不是替代总览。
export default function ScheduleBoard(){
  // 采纳/退回的人取当前登录人：原来写死「张工(计划)」，换成李伟登录仍显示张工，属于信息不自洽。
  const operator=staffLabel(readLogin()?.person)||'计划员';
  const [view,setView]=useWorkspaceState('sb-view','day');
  const [lineId,setLine]=useWorkspaceState('sb-line','EX-01');
  const [crewId,setCrew]=useWorkspaceState('sb-crew','day-a');
  const [templateId,setTemplateId]=useDurableState('sb-template','');
  // 场景分类只管「展开哪一组卡片」，是界面筛选态，跟着会话走，不进持久化账本。
  const [scenarioGroup,setScenarioGroup]=useWorkspaceState('sb-scenario-group','正常');
  const [prompt,setPrompt]=useDurableState('sb-prompt','');
  const [result,setResult]=useDurableState('sb-result',null);
  // 进度不单独落盘：「有没有结果」就是完成态，刷新后不会卡在「正在排…」也不会丢结果卡
  const [phase,setPhase]=useWorkspaceState('sb-phase','idle');
  const [adoption,setAdoption]=useDurableState('sb-adoption',null);
  const [draftId,setDraftId]=useDurableState('sb-draft-id','');
  const [notified,setNotified]=useDurableState('sb-notified',false);
  const [drafts,setDrafts]=useWorkspaceState('sb-drafts',[]);
  const [draftsSource,setDraftsSource]=useWorkspaceState('sb-drafts-source','');
  // 挂载时把上次的草案读回来：sqlite 有就用 sqlite，没有就用本地存的。
  useEffect(()=>{
    let alive=true;
    loadScheduleDrafts().then(data=>{
      if(!alive)return;
      setDrafts(data.list||[]);
      setDraftsSource(data.source||'');
    }).catch(()=>{});
    return ()=>{alive=false};
  },[]);
  const inputRef=useRef(null);
  const current=scheduleLines.find(item=>item.id===lineId)||scheduleLines[0];
  const template=scheduleScenarios.find(item=>item.id===templateId)||null;
  const totalLoad=scheduleLines.reduce((sum,item)=>sum+item.load,0);
  const crew=scheduleCrews.find(item=>item.id===crewId)||scheduleCrews[0];
  const crewHours=crew.members.reduce((sum,member)=>sum+crewLoad(member),0);

  const pickTemplate=item=>{
    setTemplateId(item.id);
    setScenarioGroup(item.group);
    setPrompt(item.prompt);
    setPhase('idle');
    setResult(null);
    setAdoption(null);
    setNotified(false);
    requestAnimationFrame(()=>inputRef.current?.focus());
  };
  const run=()=>{
    if(!templateId||!prompt.trim()||phase==='thinking')return;
    setPhase('thinking');
    setResult(null);
    setAdoption(null);
    setTimeout(()=>{
      const found=scheduleScenarios.find(item=>item.id===templateId);
      setResult(found?found.result:null);
      setPhase('done');
    },2200);
  };
  // 采纳即落盘：草案写进 sqlite（拿不到接口就写浏览器本地），刷新后还能在下面列表里看到。
  const adopt=()=>{
    const stamp=new Date();
    const id=makeDraftId(drafts);
    const record={
      id, at:stamp.toISOString(),
      templateId:template?template.id:'',
      title:template?template.title:'排程方案',
      headline:result?result.headline:'',
      owner:result?result.owner:'',
      status:'draft'
    };
    const next=[...drafts,record];
    setDrafts(next);
    saveScheduleDrafts(next);
    setDraftId(id);
    setAdoption({state:'adopted',time:'刚刚',by:operator});
  };
  const returnIt=()=>setAdoption({state:'returned',time:'刚刚',by:operator});
  const undo=()=>{setAdoption(null);setDraftId('');setNotified(false);};
  // 采纳后才通报：执行过程的探索不发群，避免刷屏；通报同时定向交接给班组长（复用三向交接）。
  const notify=()=>{
    if(!result)return;
    window.dispatchEvent(new CustomEvent('mes-chat-schedule',{detail:{
      group:'production',
      title:template?template.title:'排程方案',
      summary:result.headline,
      draftId,
      toRole:'ROLE-08'
    }}));
    setNotified(true);
  };

  return <section className="sb" aria-label="排程台">
    <header className="sb-head">
      <div>
        <p className="sb-eyebrow">计划与排程 · 排程台</p>
        <h2>今天怎么排，先看再让 AI 排</h2>
        <p className="sb-sub">两班制，白班 08:00–16:00、中班 16:00–24:00，没有夜班。以下是 11 月 18 日的实际安排。</p>
      </div>
      <div className="sb-summary">
        <div><span>三条线今日负荷</span><strong>{totalLoad} 小时</strong></div>
        <div><span>逾期风险</span><strong className="is-warn">1 单</strong></div>
        <div><span>等料</span><strong className="is-warn">1 单</strong></div>
      </div>
    </header>

    <div className="sb-views" role="tablist" aria-label="排程看法">
      {views.map(([id,name])=><button type="button" key={id} role="tab" aria-selected={view===id} onClick={()=>setView(id)}>{name}</button>)}
      <span className="sb-now-hint">现在 14:00 · 竖线是当前时刻</span>
    </div>

    {view==='day'&&<div className="sb-scroll">
      <div className="sb-gantt">
        <div className="sb-hours" aria-hidden="true">{hours.map(hour=><span key={hour}>{hour}:00</span>)}</div>
        {scheduleLines.map(item=><div className="sb-grow" key={item.id}>
          <div className="sb-gname"><strong>{item.name}</strong><small>{item.workshop} · {item.crew} · {item.load} 小时</small></div>
          <div className="sb-gtrack">
            {item.blocks.map(block=>{
              const geo=blockGeometry(block);
              // 块窄于 14%（约 2 小时）时，完整订单号会被截成「XS-2026-0…」，
              // 改成「026 · 2h」这种短标，完整信息仍在 title 里。
              const narrow=geo.width<18;
              const span=`${block.end-block.start}h`;
              return <div key={block.id} className={`sb-block is-${block.state}`} style={{left:`${geo.left}%`,width:`${geo.width}%`}} title={`${block.order} · ${block.task} · ${block.start}:00–${block.end}:00 · ${block.note}`}>
                <b>{narrow?block.order.replace('XS-2026-',''):block.order}</b>
                {!narrow&&<small>{block.start}:00–{block.end}:00</small>}
              </div>;
            })}
            <span className="sb-nowline" aria-hidden="true"/>
          </div>
        </div>)}
      </div>
      <p className="sb-legend">{Object.entries(stateLabel).map(([key,label])=><span key={key} className={`sb-dot is-${key}`}>{label}</span>)}</p>
    </div>}

    {view==='line'&&<div className="sb-line-view">
      <div className="sb-line-pick" role="tablist" aria-label="选择产线">
        {scheduleLines.map(item=><button type="button" key={item.id} role="tab" aria-selected={lineId===item.id} onClick={()=>setLine(item.id)}>{item.name}</button>)}
      </div>
      <div className="sb-line-body">
        <div className="sb-line-facts">
          <div><span>车间 / 班组</span><strong>{current.workshop} · {current.crew}</strong></div>
          <div><span>今日负荷</span><strong>{current.load} 小时 / 两班 16 小时</strong></div>
          <div><span>可用余量</span><strong>{Math.max(0,16-current.load)} 小时</strong></div>
        </div>
        <div className="sb-table-scroll">
          <table>
            <thead><tr><th>时间</th><th>订单</th><th>任务</th><th>状态</th><th>说明</th></tr></thead>
            <tbody>{current.blocks.map(block=><tr key={block.id}>
              <td>{block.start}:00–{block.end}:00</td>
              <td>{block.order}</td>
              <td>{block.task}</td>
              <td><span className={`sb-tag is-${block.state}`}>{stateLabel[block.state]}</span></td>
              <td>{block.note}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="sb-hint">这里只显示安排，改安排要点下面的场景让 AI 排；AI 排完由你采纳，采纳也只是写草案。</p>
      </div>
    </div>}

    {view==='crew'&&<div className="sb-crew-view">
      <div className="sb-line-pick" role="tablist" aria-label="选择班组">
        {scheduleCrews.map(item=><button type="button" key={item.id} role="tab" aria-selected={crewId===item.id} onClick={()=>setCrew(item.id)}>{item.name}</button>)}
      </div>
      <p className="sb-crew-window">当班窗口 {crew.window} · 每人可用 {crew.capability} 小时 · 当班合计 {crewHours} 小时</p>
      <div className="sb-crew-list">
        {crew.members.map(member=>{
          const state=crewState(member,crew.capability);
          return <div className="sb-crew-row" key={member.id}>
            <div className="sb-crew-name"><strong>{member.name}</strong><small>{member.role}</small></div>
            <div className="sb-crew-track">
              {member.tasks.map((task,index)=>{
                const geo=blockGeometry({start:task.s,end:task.e});
                const narrow=geo.width<18;
                return <div key={`${member.id}-${index}`} className={`sb-block is-${task.k||'planned'}`} style={{left:`${geo.left}%`,width:`${geo.width}%`}} title={`${task.r} · ${task.o} · ${task.s}:00–${task.e}:00`}>
                  <b>{narrow?`${task.o} · ${task.e-task.s}h`:task.o}</b>
                  {!narrow&&<small>{task.s}:00–{task.e}:00 · {task.r}</small>}
                </div>;
              })}
              <span className="sb-nowline" aria-hidden="true"/>
            </div>
            <div className={`sb-crew-load is-${state.tone}`}>
              <strong>{state.load} / {crew.capability} 小时</strong>
              <small>{state.label}</small>
            </div>
          </div>;
        })}
      </div>
      <div className="sb-skill">
        <p className="sb-chart-title"><strong>技能矩阵</strong><span>谁能开哪台机；「需带教」等于不能独立顶岗</span></p>
        <div className="sb-table-scroll">
          <table>
            <thead><tr><th>人员</th>{['EX-01','EX-02','EX-03'].map(id=><th key={id}>{id}</th>)}</tr></thead>
            <tbody>{crew.members.map(member=><tr key={member.id}>
              <td>{member.name} · {member.role}</td>
              {['EX-01','EX-02','EX-03'].map(id=><td key={id}><span className={`sb-skill-tag is-${member.skills[id]==='会'?'yes':member.skills[id]==='需带教'?'assist':'no'}`}>{member.skills[id]}</span></td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </div>
      <p className="sb-crew-hint"><strong>顶岗提示：</strong>{crew.hint}</p>
    </div>}

    <section className="sb-scenarios" aria-label="排程场景模板">
      <div className="sb-section-head">
        <h3>选一个场景，AI 帮你排</h3>
        <span>共 {scheduleScenarios.length} 张 · 按分类选一张，提示词填到下面，方括号处你自己补</span>
      </div>
      <div className="sb-scenario-picker">
        <label className="sb-scenario-select">按分类 / 场景选
          <select aria-label="排程场景" value={templateId} onChange={event=>{const item=scheduleScenarios.find(x=>x.id===event.target.value);if(item)pickTemplate(item);}}>
            <option value="">展开一类，或选一张直接填入提示词</option>
            {groups.map(group=>{const list=scheduleScenarios.filter(item=>item.group===group);return <optgroup key={group} label={`${group} · ${list.length} 张`}>{list.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>;})}
          </select>
        </label>
        <div className="sb-group-tabs" role="tablist" aria-label="场景分类">
          {groups.map(group=><button type="button" role="tab" aria-selected={scenarioGroup===group} key={group} className={'sb-group-tab is-'+group+(scenarioGroup===group?' is-on':'')} onClick={()=>setScenarioGroup(group)}>{group} · {scheduleScenarios.filter(item=>item.group===group).length} 张</button>)}
        </div>
      </div>
      {groups.map(group=>{
        const list=scheduleScenarios.filter(item=>item.group===group);
        if(!list.length)return null;
        return <div className={'sb-group'+(scenarioGroup===group?'':' is-collapsed')} key={group}>
          <div className="sb-cards">{list.map(item=><button type="button" key={item.id} className={`sb-card${templateId===item.id?' is-on':''}`} aria-pressed={templateId===item.id} onClick={()=>pickTemplate(item)}>
            <strong>{item.title}</strong>
            <small>{item.when}</small>
            <em>{item.id}</em>
          </button>)}</div>
        </div>;
      })}
      <p className="sb-hint">「预先」类只出草案、不动正式排程；「异常」类信息不全会先问你一句再排。</p>
    </section>

    <section className="sb-compose" aria-label="排程要求">
      <div className="sb-section-head">
        <h3>排程要求</h3>
        <span>{template?`当前模板 ${template.id} · ${template.title}`:'先在上面选一张，或自己写'}</span>
      </div>
      <label htmlFor="schedule-prompt">告诉 AI 这次要排什么（可改）</label>
      <textarea id="schedule-prompt" ref={inputRef} rows={5} value={prompt} onChange={event=>setPrompt(event.target.value)} placeholder="例如：EX-01 今天停 4 小时，帮我把受影响的任务改到其他线，优先保 XS-2026-018 第二批。"/>
      <div className="sb-compose-foot">
        <small>方括号 [ ] 是需要你补的信息；花括号 { } 是自动带出的当前设备。</small>
        <button type="button" className="sb-run" disabled={!prompt.trim()||phase==='thinking'} onClick={run}>{phase==='thinking'?'正在排…':'执行排程'}</button>
      </div>

      {phase==='thinking'&&<div className="sb-thinking" role="status">
        <p><i/><span>正在核对三台线的任务池和剩余窗口…</span></p>
        <p><i/><span>正在按交期排顺序，检查换模次数…</span></p>
        <p><i/><span>正在算交期影响和缺口…</span></p>
      </div>}

      {result&&<div className="sb-result" aria-live="polite">
        <div className="sb-result-head">
          <h4>{template?template.title:'排程方案'} · 方案</h4>
          <span>草案排程 · 未下正式工单</span>
        </div>
        <p className="sb-headline">{result.headline}</p>

        {result.intent&&<div className="sb-intent" aria-label="排程意图">
          <div className="sb-intent-head">
            <strong>这一版按什么排</strong>
            <span className="sb-intent-tag">{result.intent.label}</span>
          </div>
          <div className="sb-intent-cols">
            <div><h5>为什么这样排</h5><ul>{result.intent.why.map(line=><li key={line}>{line}</li>)}</ul></div>
            <div className="is-gain"><h5>好处</h5><ul>{result.intent.gain.map(line=><li key={line}>{line}</li>)}</ul></div>
            <div className="is-cost"><h5>让了什么</h5><ul>{result.intent.cost.map(line=><li key={line}>{line}</li>)}</ul></div>
          </div>
        </div>}

        {result.metrics&&<div className="sb-metrics" aria-label="关键指标">
          {result.metrics.map(item=><div key={item.label} className={item.tone==='warn'?'is-warn':''}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>)}
        </div>}

        {result.chart&&<div className="sb-chart" aria-label="调整前后对比">
          <div className="sb-chart-block">
            <p className="sb-chart-title"><strong>{result.chart.beforeLabel||'调整前'}</strong><span>{result.chart.beforeHint||'今天现有安排'}</span></p>
            <MiniGantt resources={result.chart.resources} data={result.chart.before}/>
          </div>
          <div className="sb-chart-block">
            <p className="sb-chart-title"><strong>{result.chart.afterLabel||'调整后'}</strong><span>{result.chart.afterHint||'AI 排的方案'}</span></p>
            <MiniGantt resources={result.chart.resources} data={result.chart.after}/>
          </div>
          {result.chart.caption&&<p className="sb-chart-caption">{result.chart.caption}</p>}
          <p className="sb-chart-legend"><span className="sb-dot is-changed">本次调整</span><span className="sb-dot is-blocked">停机 / 点检</span><span className="sb-dot is-late">逾期</span><span className="sb-dot is-waiting">等料</span></p>
        </div>}

        <div className="sb-table-scroll">
          <table>
            <thead><tr>{result.detail.columns.map((name,index)=><th key={name+index}>{name}</th>)}</tr></thead>
            <tbody>{result.detail.rows.map((row,index)=><tr key={`${row[0]}-${index}`}>{result.detail.columns.map((_,cellIndex)=><td key={cellIndex}>{row[cellIndex]??'—'}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="sb-impact"><strong>影响面：</strong>{result.impact}</p>

        {result.alternatives&&<div className="sb-alts" aria-label="其他可选排法">
          <p className="sb-chart-title"><strong>还可以这样排</strong><span>同一批活的不同侧重，代价不一样；上面这套是当前推荐</span></p>
          <div className="sb-alt-grid">{result.alternatives.map(alt=><div key={alt.name} className={`sb-alt${alt.recommended?' is-on':''}`}>
            <div className="sb-alt-head">
              <strong>{alt.name}</strong>
              <em>{alt.tag}</em>
              {alt.recommended&&<span className="sb-alt-badge">上面这套</span>}
            </div>
            <ul>{alt.points.map(point=><li key={point}>{point}</li>)}</ul>
            <p className="sb-alt-cost">代价：{alt.cost}</p>
            <p className="sb-alt-best">{alt.best}</p>
          </div>)}</div>
        </div>}
        <p className="sb-based">{result.based}</p>
        {result.owner&&<p className="sb-owner"><strong>责任岗：</strong>{result.owner}</p>}
        {!adoption&&<div className="sb-actions">
          <button type="button" className="sb-adopt" onClick={adopt}>采纳为排程草案</button>
          <button type="button" onClick={()=>{setPhase('idle');setResult(null);inputRef.current?.focus();}}>换个目标重排</button>
          <button type="button" onClick={returnIt}>退回（说明原因）</button>
          {templateId==='P3'&&<a className="sb-compare-link" href="#planning-comparison">在方案比较页展开 →</a>}
        </div>}
        {adoption&&adoption.state==='adopted'&&<div className="sb-adoption is-adopted" role="status">
          <strong>已采纳 · {adoption.by} · {adoption.time}</strong>
          <p>已写入排程草案 {draftId}，没有下派工、没有改动正式工单。派工仍到「派工交接」办理。</p>
          <div className="sb-adoption-actions">
            {!notified
              ? <button type="button" className="sb-notify" onClick={notify}>通报到生产协作群</button>
              : <span className="sb-notified">已通报 · 班组岗会收到「@ 你的交接」提醒</span>}
            <a className="sb-next-step" href="#dispatch-commitments">下一步：去派工交接逐条确认 →</a>
            <button type="button" onClick={undo}>撤销采纳</button>
          </div>
        </div>}
        {adoption&&adoption.state==='returned'&&<div className="sb-adoption is-returned" role="status">
          <strong>已退回 · {adoption.by} · {adoption.time}</strong>
          <p>方案没有写入任何记录。可以在上面改提示词，补上缺的条件再排一次。</p>
          <button type="button" onClick={undo}>重新考虑</button>
        </div>}
      </div>}

      {drafts.length>0&&<section className="sb-drafts" aria-label="本机排程草案">
        <div className="sb-section-head">
          <h3>本机排程草案</h3>
          <span>共 {drafts.length} 条 · {draftsSource==='sqlite'?'存于本机 sqlite，刷新不丢':'存于浏览器本地'} · 只到草案，没下派工</span>
        </div>
        <div className="sb-table-scroll">
          <table>
            <thead><tr><th>草案号</th><th>场景</th><th>结论</th><th>责任岗</th><th>采纳时间</th></tr></thead>
            <tbody>{[...drafts].reverse().slice(0,6).map(item=><tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.headline}</td>
              <td>{item.owner}</td>
              <td>{formatAt(item.at)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>}
    </section>
  </section>;
}

import React,{useState} from 'react';
import {systemCompositionStages as stages,systemCompositionGroups as groups} from './system-composition-journey';
import pins from './system-composition-journey-sources.json';
import './system-composition-journey.css';
export function SystemCompositionJourneyReview({source,onNavigate}){
 const [selected,setSelected]=useState(stages[0].id);
 const node=stages.find(x=>x.id===selected)||stages[0];
 return <section className="system-composition" aria-label="全系统业务主干与独立链">
  <header><p className="eyebrow">先看全局，再进入职责</p><h2>从客户需求读到交付，独立链按需衔接</h2><p>下方是业务阅读顺序。各岗核真实来源、权限、版本与独立批准后，才形成自己的事实；箭头不表示自动执行或一笔事务。</p></header>
  <ol className="system-composition-stages" aria-label="八段业务阅读主干">{stages.map((n,i)=><li key={n.id} data-system-composition-stage={n.id}><button type="button" data-node-help-title={n.title} data-node-help={n.handoff+'。'+n.boundary} aria-pressed={selected===n.id} onClick={()=>setSelected(n.id)}><small>{String(i+1).padStart(2,'0')} · {n.role}</small><strong>{n.title}</strong><span>{n.handoff}</span></button>{i<stages.length-1&&<p className="system-composition-arrow" aria-label={'下一阅读职责：'+stages[i+1].title}><span aria-hidden="true">→</span> 接续阅读：{stages[i+1].title}</p>}</li>)}</ol>
  <aside className="system-composition-selected" data-system-composition-selected={selected}><small>当前职责边界</small><h3>{node.title}</h3><p>{node.boundary}</p><button type="button" onClick={()=>onNavigate?.('flows',node.flow)} data-drilldown-kind="navigation">展开本领域完整链路 →</button></aside>
  <div className="system-composition-groups">{groups.map(g=><section key={g.id}><h3>{g.title}</h3><p>{g.description}</p><div>{g.flows.map(([id,title,text])=><button type="button" data-node-help-title={title} data-node-help={text+'。点开可看本领域职责链及相关工作区。'} data-system-composition-flow={id} key={id} onClick={()=>onNavigate?.('flows',id)}><strong>{title}</strong><span>{text}</span><small>阅读独立链 →</small></button>)}</div></section>)}</div>
  <details className="system-composition-authority"><summary>全局图依据与进一步阅读</summary><p>本图只组织现有领域的职责阅读，不新增人工命令，不代表全部对象已验收。销售在需求与承诺两处出现，是同一领域的不同职责。下方原教学例与逐工作区主干保留，可继续展开。</p>{pins.references.map((ref,i)=><button key={ref.path} type="button" onClick={()=>source?.({title:i?'端到端交接与事实边界':'现行总体设计与范围',reference:ref,content:{scope:ref.scope,definitionOnly:true}})} data-drilldown-kind="source">{i?'阅读端到端职责依据':'阅读现行总体依据'}</button>)}</details>
 </section>;
}

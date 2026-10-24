import React,{useState} from 'react';
import {energyExampleScenes,energySourceExample,energyExampleSources} from './energy-source-review';
export function EnergySourceReview({source,onSelectSection,initialOpen=false,initialScene='segments',initialVariant}){
 const [scene,setScene]=useState(initialScene),[variant,setVariant]=useState(initialVariant||energyExampleScenes.find(s=>s.id===initialScene)?.variants[0][0]||''),[selected,setSelected]=useState('');
 const spec=energyExampleScenes.find(s=>s.id===scene),example=energySourceExample(scene,variant),current=example.nodes.find(n=>n.id===selected)||example.nodes[0];
 function choose(s){setScene(s.id);setVariant(s.variants[0][0]);setSelected('')}
 return <details className="energy-source-review" open={initialOpen||undefined}><summary>图解读数、标准用量与分摊来源</summary>
  <p className="muted">原设计算例与明确标注的合成例，可切换分支、点节点查看依据。图中箭头表示计算或来源核对，不代表自动确认、分摊、付款或仪器执行；没有真实业务行。</p>
  <div className="segmented" aria-label="能源来源算例">{energyExampleScenes.map(s=><button aria-pressed={scene===s.id} className={scene===s.id?'active':''} key={s.id} onClick={()=>choose(s)}>{s.label}</button>)}</div>
  <div className="filterbar"><label>算例情境<select value={variant} onChange={e=>{setVariant(e.target.value);setSelected('')}}>{spec?.variants.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><span className="pill">{example.known?'本例条件已明确':'本例仍有缺项或限制'}</span></div>
  <h3>{example.title}</h3>
  <ol className={'energy-example-nodes '+(scene==='boundary'?'energy-boundary-tree':example.nodes.length===3?'energy-three-nodes':'')} aria-label="能源来源关系节点">{example.nodes.map((n,i)=><li key={n.id}><button aria-pressed={current?.id===n.id} onClick={()=>setSelected(n.id)}><small>{n.label}</small><strong>{n.value}</strong><span>查看依据</span></button>{scene!=='boundary'&&i<example.nodes.length-1&&<i aria-hidden="true">→</i>}</li>)}</ol>
  {scene==='boundary'&&<p className="footnote">下方三项为同一边界的并列分量；连线只说明父总量与子量/排除残差的关系，未还原实际设备拓扑。</p>}
  <div className={'energy-example-result '+(!example.known?'energy-example-unresolved':'')} role="status"><strong>{example.formula}</strong><p>{example.summary}</p></div>
  {current&&<article className="energy-node-detail"><h4>{current.label} · 来源说明</h4><p>{current.detail}</p><div className="chips"><button className="text-button" onClick={()=>source({title:'能源来源算例 / '+current.label,reference:energyExampleSources[current.source],content:{本地阅读分支:example.variant,节点:current.label,依据说明:current.detail,范围:'设计语义说明与明确合成值，不是实际读取、授权、规范wire输出或执行结果。'}})} data-drilldown-kind="source">阅读节点原方案</button>{current.sections?.map(id=><button key={id} className="text-button" onClick={()=>onSelectSection?.(id)}>查看{({meter_reading:'读数',meter_event:'表计事件',usage_revision_source:'用量修订',energy_allocation:'分摊'})[id]}结构</button>)}</div></article>}
  <details><summary>本例数值、原量与正式边界</summary><dl className="energy-example-facts">{example.facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>
 </details>;
}

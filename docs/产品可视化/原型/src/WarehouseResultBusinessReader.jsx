import React from 'react';
import {warehouseResultPlan,warehouseResultLabel} from './warehouse-result-presentation';
import './warehouse-result-business.css';
function DefinitionButton({field,source}){
 const label=warehouseResultLabel(field)||field.name;
 return <button type="button" onClick={()=>source?.({title:'准确仓储结果：'+label,reference:field.source,content:{definitionOnly:true,field}})} data-drilldown-kind="source">{label}</button>;
}
export function WarehouseResultBusinessReader({guide,source}){
 const plan=warehouseResultPlan(guide);if(!plan)return null;
 return <section className="warehouse-result-business-reader" data-warehouse-result-business={guide.code} aria-label="仓储结果效力与后续责任">
  <header><span className="warehouse-result-kicker">仓储物流 · 结果定义阅读</span><h3>{plan.title}</h3><p className="warehouse-result-chain">{plan.chain}</p><p className="warehouse-result-unread">实际结果尚未读取。以下是应核对的结果及业务效力，不是已保存、已放行、已发货或已收货的证明。</p></header>
  <ol className="warehouse-result-stages">{plan.groups.map((g,i)=><li key={g.title}>
   <span className="warehouse-result-number" aria-hidden="true">{i+1}</span><div><h4>{g.title}</h4><p>{g.text}</p>
   <details><summary>核对本组结果字段（{g.fields.length}）</summary><div className="warehouse-result-fields">{g.fields.map(f=><article key={f.name}><DefinitionButton field={f} source={source}/>{Object.hasOwn(f.constraints,'const')&&<small>定义常量：{f.constraints.const===false?'否':f.constraints.const===true?'是':String(f.constraints.const)}</small>}{f.type==='null'&&<small>本定义明确为空；不补未来对象</small>}</article>)}</div></details>
   </div></li>)}</ol>
  {!!plan.collections.length&&<details className="warehouse-result-mappings"><summary>逐行与内层结果如何对应（{plan.collections.length}组定义）</summary><p>以下展示每行或内层结果应包含的字段，不是实际返回行；不得用已加载片段或第一条代表完整结果。</p>{plan.collections.map(c=><section key={c.at}><h4>{warehouseResultLabel(guide.fields.find(f=>f.name===c.name))||c.name}</h4><div className="warehouse-result-mapping-grid">{c.fields.map(f=><article key={f.name}><strong>{warehouseResultLabel(f)}</strong><small>{f.type==='union'?'分支按原Schema核；明确NULL与未知分开':f.required?'原定义每行必需':'原适用条件另核'}</small><DefinitionButton field={f} source={source}/></article>)}</div></section>)}</details>}
  <details className="warehouse-result-prose"><summary>查看本页业务说明的详细正文依据</summary>{plan.proseAuthorities.map(a=><article key={a.reference.path}><p>{a.scope}</p><button type="button" onClick={()=>source?.({title:a.title,reference:a.reference,content:{definitionOnly:true,readingKind:"prose_semantics_only",scope:a.scope}})} data-drilldown-kind="source">阅读详细正文：{a.title}</button></article>)}</details>
  <aside className="warehouse-result-boundaries"><strong>继续交接的责任</strong><p>{plan.foot}</p><p>{plan.unknown}</p><p>实际写入清单只列本次真实效力，允许对象词汇不表示每次全部写入；来源原件、业务结果和外层命令回执各按用途核。</p></aside>
 </section>;
}

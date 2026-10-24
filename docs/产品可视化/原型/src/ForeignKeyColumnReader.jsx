import React,{useState} from 'react';
import {foreignKeyColumnDetail,foreignKeyPolicy,columnDefaultText} from './foreign-key-detail';
export function ForeignKeyColumnReader({links,model,source}){
 const [selected,setSelected]=useState(0),link=links[Math.min(selected,Math.max(0,links.length-1))],d=foreignKeyColumnDetail(model,link);
 if(!links.length)return null;
 if(!d)return <p className="notice">本组关系与原模型位置不能准确对应，先核原定义，不按相似列名配对。</p>;
 const open=(reference,content,title)=>source?.({reference,content:{definitionOnly:true,...content},title});
 const field=(column,name,reference,side)=><div className="fk-column-side"><small>{side}</small><h4>{column?.description||'原模型未单列含义'}</h4><code>{name||'原列位置缺失'}</code>{column?<><p>{column.type} · {column.nullable?'允许NULL':'非空'}</p><details><summary>默认值与字段原位置</summary><p>默认值：<code>{columnDefaultText(column)}</code></p>{reference&&<button type="button" onClick={()=>open(reference,column,'外键'+side+'字段原定义：'+name)}>查看本列原定义</button>}</details></>:<p className="notice">该列尚未在对应表定位，不能补造字段。</p>}</div>;
 return <section className="fk-column-reader" aria-label="本组外键逐列阅读"><div className="section-head"><h3>选一条关系，逐列对照</h3><span className="pill">本组{links.length}条 · 不省略复合列</span></div><label className="stack-label">选择本组外键<select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{links.map((f,i)=><option key={i} value={i}>{i+1}. {model.tables.find(t=>t.name===f.owner)?.title||f.owner} → {model.tables.find(t=>t.name===f.target)?.title||f.target} · {f.columns.length}列</option>)}</select></label>
  <div className="fk-endpoint-head"><div><small>拥有外键的一方</small><strong>{d.owner.title}</strong><code>{d.owner.name}</code><p>{d.owner.grain}</p></div><span aria-hidden="true">→</span><div><small>被引用的一方</small><strong>{d.target?.title||'目标表未定位'}</strong><code>{d.fk.target}</code><p>{d.target?.grain||'粒度待原文核对'}</p></div></div>
  <p className="notice">{d.fk.meaning||d.fk.design_reason||'原模型没有为本条FK单列业务含义；先按两表职责和列对照理解，不补造业务关系。'}</p>
  {(!d.arityMatches||d.missingColumns)&&<p className="notice">原列数或字段定位有缺项，当前仅展示原声明；不能据此判关系有效。</p>}
  <ol className="fk-column-pairs">{d.pairs.map(pair=><li key={pair.ordinal}><div className="fk-pair-title">第{pair.ordinal}列配对</div><div className="fk-pair-columns">{field(pair.sourceColumn,pair.sourceName,pair.sourceReference,'来源列')}<span aria-hidden="true">→</span>{field(pair.targetColumn,pair.targetName,pair.targetReference,'目标列')}</div></li>)}</ol>
  <div className="fk-policy-grid">{[['删除规则',d.fk.on_delete],['更新规则',d.fk.on_update]].map(([title,value])=><div key={title}><small>{title}</small><strong>{value||'未单列'}</strong><p>{foreignKeyPolicy(value)}</p></div>)}<div><small>约束检查时机</small><strong>{d.fk.deferrable===true?'可延迟':d.fk.deferrable===false?'不可延迟':'原模型未单列'}</strong><p>{d.fk.initially_deferred===true?'声明初始延迟':d.fk.initially_deferred===false?'声明初始立即':'初始检查模式未单列，不自行补值'}</p></div></div>
  <p className="footnote">按原FK声明的列序一对一配对，不按名称猜关系。可空列不等于本业务用途可省；类型声明及规则只是设计定义，不证明运行已验证。外键引用不等于业务一对一，也不自动完成放行、删除或财务反向。</p><button type="button" onClick={()=>open(d.source,d.fk,'本条外键准确原定义')}>查看本条FK原位置</button>
 </section>;
}

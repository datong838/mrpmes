import React,{useState} from 'react';
import {domains} from './design';
import {navigate} from './router';
export function workspaceTableMap(page,model){
 if(!page)return {rows:[],unresolved:[]};
 const roots=new Set(page.roots||[]),fields=page.fields||[];
 const names=new Set([...roots,...fields.map(f=>f.table).filter(Boolean)]);
 const byName=new Map(model.tables.map(t=>[t.name,t]));
 const rows=[],unresolved=[];
 for(const name of names){
  const table=byName.get(name);if(!table){unresolved.push(name);continue}
  const mappedFields=fields.filter(f=>f.table===name);
  rows.push({table,root:roots.has(name),mappedFields,fieldCount:new Set(mappedFields.map(f=>f.fieldId)).size});
 }
 return {rows,unresolved};
}
export function DatabaseWorkspaceMap({product,model,source}){
 const [pageId,setPageId]=useState('');
 const page=product.pages.find(p=>p.pageId===pageId),mapping=workspaceTableMap(page,model);
 return <section className="card"><div className="section-heading"><h2>从工作区找数据</h2><span className="pill">已登记读取映射</span></div>
 <p className="muted">选择熟悉的工作区，查看它已登记的读取根和字段来源，再进入表详情。</p>
 <label className="stack-label">业务工作区<select aria-label="从工作区选择数据映射" value={pageId} onChange={e=>setPageId(e.target.value)}><option value="">请选择工作区</option>{domains.map(d=><optgroup key={d[0]} label={d[1]}>{product.pages.filter(p=>p.pageId.startsWith(d[0]+'-')).map(p=><option key={p.pageId} value={p.pageId}>{p.pageId} · {p.name}</option>)}</optgroup>)}</select></label>
 {page&&<><div className="filterbar"><strong>{page.name} · 已登记{mapping.rows.length}张表</strong><button onClick={()=>navigate('workspace',pageId,{client:'desktop',panel:'fields'})} data-drilldown-kind="navigation">进入工作区字段与关系</button><button onClick={()=>source({title:page.name+'到表的读取依据',reference:product.source.product.readBinding,content:{工作区:pageId,读取根:{reference:page.pageSource,roots:page.roots},现行字段:page.fields,边界:'这里只展示主读取根与准确字段直接映射，不是工作区完整用表、可任意JOIN或当前权限证明。'}})} data-drilldown-kind="source">查看映射依据</button></div>
 <div className="db-workspace-map">{mapping.rows.map(({table,root,fieldCount})=><article key={table.name}><div><h3>{table.title}</h3><code>{table.name}</code></div><p>{table.grain||'原表未单列记录粒度'}</p><div className="chips">{root&&<span className="pill">主读取根</span>}{fieldCount>0&&<span className="pill">{fieldCount}个已登记字段</span>}</div><button onClick={()=>navigate('database',table.name)} data-drilldown-kind="navigation">查看此表字段与关系</button></article>)}</div>
 {mapping.unresolved.length>0&&<p className="notice">以下映射未在本模型找到，保持待核：{mapping.unresolved.join('、')}。</p>}
 <p className="footnote">这是目录已登记的直接映射，未列子任务、背景写者及全部历史/控制表。未显示不代表无业务使用；卡片相邻不表示外键或允许自由关联。</p></>}
 </section>;
}

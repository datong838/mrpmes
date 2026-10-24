import React,{useState} from 'react';
import {actionName} from './design';

const categories={RULE_AUTHOR:'企业规则编制',RULE_LIFECYCLE:'规则治理与发布',SIMULATION:'仿真能力治理',DRAFT:'草稿校验与审批',MASTER:'主数据编制与发布',RETIRE:'主数据退役',IMPORT:'受控导入',IDENTITY:'终端与来源身份',NOTICE:'通知发布',OPENING:'期初批次批准'};
export function actionDirectoryEntry(action,rules=[]){
 const code=action.code||'';
 const matches=rules.filter(r=>Array.isArray(r.authorEntries)&&r.authorEntries.some(e=>e&&typeof e==='object'&&e.unitKey===action.unit&&e.actionVariantKey===action.av));
 // Names come from the exact unit + AV author selection, never a guessed family alias.
 const rule=matches.length===1?matches[0]:null;
 const author=action.detail?.family==='RULE_AUTHOR'||!!rule;
 const family=author?(rule?.parameterFamily||'unresolved_author'):'';
 const category=author?'RULE_AUTHOR':(categories[action.detail?.family]?action.detail.family:'OTHER');
 const base=actionName(action),label=rule?`${rule.businessName} · ${base}`:base;
 const description=action.detail?.businessReview||action.detail?.transactionAndEffect||action.detail?.roleOutput||rule?.configurable||'查看该准确动作的业务、来源和结果职责';
 return {action,category,categoryLabel:categories[category]||'其他准确任务',family,familyLabel:rule?.businessName||family,label,description,
  search:[label,description,code,action.unit,action.av,family].join(' ').toLowerCase()};
}
export function actionDirectoryWindow(entries,{category='all',family='all',query='',page=0,pageSize=12}={}){
 const search=query.trim().toLowerCase();
 const filtered=entries.filter(e=>(category==='all'||e.category===category)&&(family==='all'||e.family===family)&&(!search||e.search.includes(search)));
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize)),current=Math.min(Math.max(0,page),pages-1);
 return {filtered,total:filtered.length,pages,page:current,visible:filtered.slice(current*pageSize,(current+1)*pageSize)};
}
export function ActionDirectory({actions,rules=[],openAction,initialUnit='',storyTitle='',onReturnToStory}){
 const [activeLocation,setActiveLocation]=useState(initialUnit);
 const [category,setCategory]=useState('all'),[family,setFamily]=useState('all'),[query,setQuery]=useState(''),[page,setPage]=useState(0);
 const entries=actions.map(a=>actionDirectoryEntry(a,rules));
 const groups=[...new Set(entries.map(e=>e.category))];
 const families=[...new Map(entries.filter(e=>e.category==='RULE_AUTHOR').map(e=>[e.family,e.familyLabel])).entries()];
 const origin=entries.find(e=>e.action.unit===initialUnit),located=entries.find(e=>e.action.unit===activeLocation);
 const result=actionDirectoryWindow(located?[located]:entries,{category,family,query,page});
 const changeCategory=value=>{setCategory(value);setFamily('all');setPage(0)};
 const reset=()=>{changeCategory('all');setQuery('');setActiveLocation('')};
 return <div className="action-directory">
  {(located||origin&&onReturnToStory)&&<aside className="notice" aria-label="业务链路任务定位"><strong>{located?'已定位：'+located.label:'已展开本工作区全部任务'}</strong><p>{storyTitle} 这里只定位相关办理任务，未打开表单，也不携带教学订单、金额、原件或批准。工作区仍使用自身评审对象；原未知尝试继续核原键。</p><button type="button" onClick={located?reset:()=>{changeCategory('all');setQuery('');setActiveLocation(initialUnit)}}>{located?'查看本工作区全部任务':'仅看本步准确任务'}</button>{onReturnToStory&&<button type="button" onClick={onReturnToStory}>返回原教学截点</button>}</aside>}
  <p className="section-intro">按任务类别查找，再进入准确办理表单。类别用于阅读；保存、批准、发布与业务实际采用仍分别核验。</p>
  <div className="action-category-list" role="group" aria-label="办理任务类别">
   <button aria-pressed={category==='all'} onClick={()=>changeCategory('all')}>全部任务 <b>{entries.length}</b></button>
   {groups.map(k=><button key={k} aria-pressed={category===k} onClick={()=>changeCategory(k)}>{entries.find(e=>e.category===k).categoryLabel} <b>{entries.filter(e=>e.category===k).length}</b></button>)}
  </div>
  <div className="filterbar"><input aria-label="搜索准确办理任务" value={query} placeholder="搜索业务名称、任务、命令或准确身份…" onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
   {category==='RULE_AUTHOR'&&<label>规则业务<select aria-label="筛选规则编制业务" value={family} onChange={e=>{setFamily(e.target.value);setPage(0)}}><option value="all">全部已选编制入口</option>{families.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}
   <button onClick={reset}>重置任务筛选</button>
  </div>
  <p role="status">匹配 {result.total} / {entries.length} 项 · 第 {result.page+1} / {result.pages} 页 · 每页最多12项</p>
  <div className="action-grid">{result.visible.map(e=><button key={e.action.unit} className="action-card" onClick={()=>openAction(e.action)} data-drilldown-kind="task">
   <small>{e.categoryLabel}</small><strong>{e.label}</strong><span>{e.description}</span><small>{e.action.code}</small><small>准确变体 {e.action.av} · 单元 {e.action.unit}</small>
  </button>)}</div>
  {!result.total&&<div className="empty-state">当前条件没有匹配任务；可重置筛选查看本工作区全部入口。</div>}
  <div className="action-directory-pages"><button disabled={result.page===0} onClick={()=>setPage(result.page-1)}>上一页任务</button><span>{result.total?result.page*12+1:0}–{Math.min((result.page+1)*12,result.total)} / {result.total}</span><button disabled={result.page+1>=result.pages} onClick={()=>setPage(result.page+1)}>下一页任务</button></div>
  {!entries.length&&<div className="empty-state">本工作区承担读取与交接；请跳转到相应责任域办理。</div>}
 </div>;
}

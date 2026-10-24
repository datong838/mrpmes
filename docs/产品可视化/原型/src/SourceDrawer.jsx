import React,{useState,useEffect} from 'react';
import {useModalFocus} from './useModalFocus';
import readingIndex from './workspace-reading-index.json';
import {EvidenceView} from './EvidenceView';
import {SchemaDefinitionSummary} from './SchemaDefinitionSummary';
import {lookupJourneySourceDefinition} from './journey-source-definitions';
export function SourceDrawer({data,onClose,product}){
 const [tab,setTab]=useState('readable');
 const dialogRef=useModalFocus(onClose);
 const ref=data.reference,docId=product?.documentIds?.[ref?.path];
 const explicitSchema=data.content?.schema!==undefined;
 const definitionKey=JSON.stringify([ref?.path,ref?.sha256,ref&&Object.hasOwn(ref,'pointer'),ref?.pointer,product?.model?.path,product?.model?.sha256]);
 const [definition,setDefinition]=useState(null);
 useEffect(()=>{let current=true;
  if(explicitSchema){setDefinition(null);return()=>{current=false};}
  setDefinition({key:definitionKey,status:'loading'});
  lookupJourneySourceDefinition(ref,product?.model).then(schema=>{if(current)setDefinition({key:definitionKey,status:'ready',schema});}).catch(()=>{if(current)setDefinition({key:definitionKey,status:'unavailable'});});
  return()=>{current=false};
 },[definitionKey,explicitSchema]);
 const currentDefinition=definition?.key===definitionKey?definition:null;
 const content=!explicitSchema&&currentDefinition?.schema!==undefined&&currentDefinition.schema!==null?{...data.content,schema:currentDefinition.schema}:data.content;
 const readings=data.pageId?readingIndex.pages[data.pageId]:Object.values(readingIndex.pages).find(p=>p.referencePath===ref?.path&&p.referencePointer===ref?.pointer);
 const matchingReadings=readings?.referencePath===ref?.path&&readings?.referencePointer===ref?.pointer?readings:null;
 return <div className="modal-backdrop" onClick={onClose}><aside ref={dialogRef} tabIndex={-1} className="source-drawer" role="dialog" aria-modal="true" aria-label="方案依据" onClick={e=>e.stopPropagation()}>
  <header><div><p className="eyebrow">SOURCE & EVIDENCE</p><h2>{data.title}</h2></div><button onClick={onClose}>关闭</button></header>
  {ref&&<div className="source-toolbar">
   {docId&&<a className="primary-link" href={'/新MES方案导航.html#doc='+encodeURIComponent(docId)} target="_blank" rel="noreferrer">在排版导航中阅读正文 ↗</a>}
   <details><summary>准确引用位置与指纹</summary>{ref.path&&<a className="source-link" href={'/'+ref.path.replace(/^docs\//,'')+(ref.pointer?'#'+ref.pointer:'')} target="_blank" rel="noreferrer">打开原始文件</a>}<p className="reference-path">{ref.path||ref.uri}</p><p className="reference-path">{ref.pointer||'文件完整范围'}</p><p className="reference-path">SHA256：{ref.sha256||'见现行来源记录'}</p></details>
  </div>}
  {matchingReadings&&<section className="source-reading-links" aria-label="相关正文阅读"><h3>从业务说明继续读正文</h3><p className="muted">先读本页可视化说明；同目录设计正文供追溯，具体采用仍核准确单元与版本。</p>{matchingReadings.links.map(link=><a key={link.path} className="source-link" href={'/新MES方案导航.html#doc='+encodeURIComponent(link.docId)} target="_blank" rel="noreferrer"><strong>{link.title}</strong><small>{link.kind} · {link.scope}</small></a>)}</section>}
  <p className="source-intro">候选设计依据 · 业务说明优先展示，深层结构按需展开。历史段落按原截点与当前采用选择一起核对。</p>
  <div className="segmented"><button className={tab==='readable'?'active':''} onClick={()=>setTab('readable')}>分层阅读</button><button className={tab==='raw'?'active':''} onClick={()=>setTab('raw')}>原始JSON</button></div>
  {!explicitSchema&&currentDefinition?.status==='loading'&&<p role="status">正在读取这一准确位置的原结构定义……</p>}
  {!explicitSchema&&currentDefinition?.status==='unavailable'&&<p role="status">本次原结构定义暂不可读，可沿上方准确出处继续查阅。</p>}
  {tab==='readable'&&<SchemaDefinitionSummary schema={content?.schema}/>}
  {tab==='readable'?<EvidenceView data={content}/>:<pre>{JSON.stringify(content,null,2)}</pre>}
  {data.fields&&<><h3>当前字段来源</h3><EvidenceView data={{fields:data.fields}}/></>}
 </aside></div>;
}

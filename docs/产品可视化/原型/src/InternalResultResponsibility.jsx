import './internal-result-responsibility.css';
import React,{lazy,Suspense,useState} from 'react';
const Reader=lazy(()=>import('./ResultDefinitionReader').then(m=>({default:m.ResultDefinitionReader})));
export function InternalResultResponsibility({action,source}){
 const [opened,setOpened]=useState(false);
 return <details className="internal-result-responsibility" data-internal-result-unit={action.unit} onToggle={e=>setOpened(e.currentTarget.open)}><summary>只读结果职责 · {action.code} · {action.av}</summary><p>此处阅读后台、自动或内部转交的结果定义，沿准确入口和原回执解释。不打开业务表单、不创建请求键，也不发送命令。</p><p className="muted">准确单元 {action.unit} · 原调用身份 {action.caller}</p>{opened&&<Suspense fallback={<p>正在装载此内部职责的结果阅读……</p>}><Reader action={action} evidenceSource={action.source} source={source}/></Suspense>}</details>;
}

import React,{useState} from 'react';

// 展开后先给中文摘要（children），技术原文再折一层：
// 客户不需要读英文键值，开发与审计仍能下钻到完整原值。
// 父级保留原有读取边界与原值，这里只改呈现。
export default function OnDemandOriginal({label,value,children}){
 const[open,setOpen]=useState(false);
 const keys=value&&typeof value==='object'?Object.keys(value).length:0;
 return <details className="sources-original" open={open} onToggle={e=>setOpen(e.currentTarget.open)}>
   <summary>{label}</summary>
   {open&&<>
     {children}
     {!children&&<p className="sources-raw-note">这是一份原记录，含 {keys} 项技术字段；业务上的时间、动作和结果，以页面上的中文说明和原编号为准。</p>}
     <details className="sources-raw"><summary>技术原文（开发与审计核对用）</summary><pre tabIndex={0}>{JSON.stringify(value,null,2)}</pre></details>
   </>}
 </details>;
}

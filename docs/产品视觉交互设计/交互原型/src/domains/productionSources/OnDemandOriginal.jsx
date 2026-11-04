import React,{useState} from 'react';

// Presentation state only; the parent retains the existing read boundary and original value.
export default function OnDemandOriginal({label,value,children}){
 const[open,setOpen]=useState(false);
 return <details className="sources-original" open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>{label}</summary>{open&&<>{children}<pre tabIndex={0}>{JSON.stringify(value,null,2)}</pre></>}</details>;
}

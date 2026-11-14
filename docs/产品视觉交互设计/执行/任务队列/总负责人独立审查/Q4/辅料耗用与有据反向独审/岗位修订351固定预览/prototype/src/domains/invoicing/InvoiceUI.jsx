import React, { useId, useState } from 'react';
export function InvoiceHint({text,children}){const id=useId();const[off,setOff]=useState(false);return <span className="invoice-hint" data-dismissed={off||undefined} onBlur={()=>setOff(false)} onMouseLeave={()=>setOff(false)} onKeyDown={e=>{if(e.key==='Escape'&&!off){setOff(true);e.stopPropagation();}}}>{React.cloneElement(children,{'aria-describedby':id})}<span id={id} role="tooltip">{text}</span></span>;}
export const InvoiceField=({label,children})=><label className="invoice-field"><span>{label}</span>{children}</label>;
export function decimal(s,d=4){if(!new RegExp('^(?:0|[1-9][0-9]{0,'+(d===6?13:15)+'})(?:\\.[0-9]{1,'+d+'})?$').test(s))return null;const[a,b='']=s.split('.');return BigInt(a)*10n**BigInt(d)+BigInt(b.padEnd(d,'0'));}
export function money(n,d=4){const k=10n**BigInt(d);const a=n<0n?-n:n;return `${n<0n?'-':''}${(a/k).toLocaleString('en-US')}.${String(a%k).padStart(d,'0')}`;}
export const rounded=(n,d)=>(n+d/2n)/d;

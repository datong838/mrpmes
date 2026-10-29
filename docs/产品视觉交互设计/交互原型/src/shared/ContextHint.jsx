import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {hintPlacement} from './hintPlacement';
// Explanations accompany the parent control; they do not replace its visible label.
export default function ContextHint({text,children,className,tabIndex}){
 const id=useId(),[open,setOpen]=useState(false),anchor=useRef(null),tip=useRef(null),[position,setPosition]=useState({left:12,top:12});
 useLayoutEffect(()=>{if(!open)return;const a=anchor.current?.getBoundingClientRect(),t=tip.current?.getBoundingClientRect();if(a&&t)setPosition(hintPlacement(a,t,{width:innerWidth,height:innerHeight}));},[open,text]);
 useEffect(()=>{if(!open)return;const hide=()=>setOpen(false),key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hide();}};document.addEventListener('keydown',key,true);document.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);return()=>{document.removeEventListener('keydown',key,true);document.removeEventListener('scroll',hide,true);window.removeEventListener('resize',hide);};},[open]);
 return <span ref={anchor} className={className} tabIndex={tabIndex} aria-label={tabIndex!==undefined?text:undefined} aria-describedby={tabIndex!==undefined&&open?id:undefined} style={{display:'inline-flex',minWidth:0}} onMouseEnter={()=>setOpen(true)} onMouseLeave={()=>setOpen(false)} onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)}>{React.cloneElement(children,{'aria-describedby':open?id:undefined})}{open&&createPortal(<span ref={tip} role="tooltip" id={id} style={{position:'fixed',left:position.left,top:position.top,pointerEvents:position.overlapsAnchor?'none':'auto',zIndex:900,width:'min(330px, calc(100vw - 24px))',boxSizing:'border-box',padding:12,borderRadius:8,background:'#233b50',color:'#fff',fontSize:13,lineHeight:1.7,boxShadow:'0 8px 24px #172d4026'}}>{text}</span>,document.body)}</span>;
}

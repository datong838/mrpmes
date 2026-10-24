import {useEffect,useRef} from 'react';
export function modalBoundaryTarget(index,count,shift=false){
 if(count===0)return -1;
 if(shift&&(index<=0))return count-1;
 if(!shift&&(index<0||index===count-1))return 0;
 return null;
}
export function useModalFocus(onClose){
 const root=useRef(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  const dialog=root.current;if(!dialog)return;
  const previous=document.activeElement;
  const targets=()=>Array.from(dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]'))
   .filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length>0);
  (targets()[0]||dialog).focus({preventScroll:true});
  function keydown(event){
   const dialogs=Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]'));
   if(dialogs.at(-1)!==dialog)return;
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close.current?.();return}
   if(event.key!=='Tab')return;
   const items=targets(),index=items.indexOf(document.activeElement);
   const target=modalBoundaryTarget(index,items.length,event.shiftKey);
   if(target===null)return;
   event.preventDefault();(items[target]||dialog).focus({preventScroll:true});
  }
  document.addEventListener('keydown',keydown,true);
  return ()=>{document.removeEventListener('keydown',keydown,true);if(previous?.isConnected)previous.focus({preventScroll:true})};
 },[]);
 return root;
}

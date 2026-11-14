// A deadline notification is a prompt to invalidate, never proof of authority.
export function watchDeadline(deadline,notify,{now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout,visibility=typeof document==='undefined'?null:document}={}){
 if(!Number.isFinite(deadline)||typeof notify!=='function')return null;
 let active=true,timer=null,fired=false;
 const check=()=>{if(!active||fired)return;if(timer!==null){clearTimer(timer);timer=null;}const remaining=deadline-now();if(remaining<=0){fired=true;notify();return;}timer=setTimer(check,Math.min(remaining,2147483647));timer?.unref?.();};
 const onVisibility=()=>check();visibility?.addEventListener('visibilitychange',onVisibility);check();
 return ()=>{if(!active)return;active=false;if(timer!==null)clearTimer(timer);visibility?.removeEventListener('visibilitychange',onVisibility);};
}

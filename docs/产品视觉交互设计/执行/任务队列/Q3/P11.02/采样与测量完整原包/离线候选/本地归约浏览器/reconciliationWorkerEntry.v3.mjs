import {createReconciliationBrowserController} from './reconciliationBrowserRuntime.v3.mjs';
let controller;
controller=createReconciliationBrowserController({onProgress:p=>globalThis.postMessage({type:'progress',...p,...(p.snapshot&&controller?{view:controller.read()}:{} )})});
globalThis.onmessage=async event=>{
 const message=event.data;
 if(!message||typeof message.id!=='string'||!message.command)return;
 try{const value=await controller.dispatch(message.command);globalThis.postMessage({type:'result',id:message.id,value,view:controller.read()});}
 catch(error){globalThis.postMessage({type:'result',id:message.id,error:error?.message??String(error),view:controller.read()});}
};

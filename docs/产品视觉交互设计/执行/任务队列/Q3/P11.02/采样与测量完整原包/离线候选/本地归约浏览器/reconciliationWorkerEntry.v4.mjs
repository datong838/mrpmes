import {createReconciliationBrowserController} from './证据接续修复候选/reconciliationBrowserRuntime.evidence-resume.mjs';
let controller;
controller=createReconciliationBrowserController({onProgress:p=>globalThis.postMessage({type:'progress',...p,...(p.snapshot&&controller?{view:controller.read()}:{} )})});
globalThis.onmessage=async event=>{
 const message=event.data;
 if(!message||typeof message.id!=='string'||!message.command)return;
 try{const value=await controller.dispatch(message.command);globalThis.postMessage({type:'result',id:message.id,value,view:controller.read()});}
 catch(error){globalThis.postMessage({type:'result',id:message.id,error:error?.message??String(error),view:controller.read()});}
};

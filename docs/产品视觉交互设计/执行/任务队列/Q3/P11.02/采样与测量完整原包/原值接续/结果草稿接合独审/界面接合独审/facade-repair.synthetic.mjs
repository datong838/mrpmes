import {types} from 'node:util';
import * as Unit from './syntheticUnit02.mjs';
import {encodeBirthJSON,parseBirthJSON,deepFreeze} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthCodec.mjs';

function exact(value,keys){
  if(!value||types.isProxy(value)||Object.getPrototypeOf(value)!==Object.prototype)return false;
  const own=Reflect.ownKeys(value);
  return own.length===keys.length&&keys.every(k=>own.includes(k))&&own.every(k=>{
    const d=Object.getOwnPropertyDescriptor(value,k);
    return typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value');
  });
}

// Server-side composition only. The browser cannot supply B, source frames,
// validators, world candidates or allocated IDs. Unit owns final admission.
export function createInitialResultPublicationPreviewFacade({controller,logicalRequest}){
  Unit.readInitialResultPublicationWorld(controller); // real brand + historical field gate
  const B=deepFreeze(parseBirthJSON(encodeBirthJSON(logicalRequest).canonicalText));
  const key=B.idempotencyKey;
  if(typeof key!=='string'||[...key].length<1||[...key].length>128)throw Error('original admitted key required');
  let phase='ready',busy=false;
  const boundary=deepFreeze({LOCAL:true,formalMES:false,qualityRelease:false,
    serverRetainsLogicalRequest:true,browserCanReplaceKey:false,archivedOwnerRestoration:false});
  function read(){
    try{
      const world=Unit.readInitialResultPublicationWorld(controller);
      // Never cache protected result data across a later read denial.
      const result=phase==='ready'||phase==='not_dispatched'?null:Unit.readInitialResultPublicationByKey(controller,key);
      if(result?.status==='completed')phase='completed';
      return deepFreeze({readable:true,key,phase,busy,world,result,
        expectedWorldRevision:String(world.worldRevision),
        canSubmit:!busy&&['ready','not_dispatched'].includes(phase)&&world.commandCount===0&&world.worldRevision===0,
        canQuery:!busy&&phase!=='ready',acknowledged:false,boundary});
    }catch{
      return deepFreeze({readable:false,key,canSubmit:false,canQuery:true,
        acknowledged:false,notice:'当前来源不可读，请保留原任务键；恢复读取资格后查询。',boundary});
    }
  }
  function reply(payload){
    const view=read();
    if(!view.readable)return {ok:false,error:'publication_read_unavailable',view};
    return {...payload,view};
  }
  async function dispatch(command){
    // Check own descriptors before reading any untrusted field/getter.
    if(!exact(command,['type','key','expectedWorldRevision','acknowledged'])||
      !['submit','query','sync'].includes(command.type)||command.key!==key||
      typeof command.expectedWorldRevision!=='string'||typeof command.acknowledged!=='boolean')
      return {ok:false,error:'invalid_publication_command',view:read()};
    if(busy)return {ok:false,error:'handling_original_key',view:read()};
    if(command.type==='query'){
      try{
        const result=Unit.readInitialResultPublicationByKey(controller,key);
        if(result.status==='completed')phase='completed';
        // not_found after dispatch never authorizes another write or key.
        return reply({ok:true,result});
      }catch{return {ok:false,error:'original_key_read_unavailable',view:read()};}
    }
    if(command.type==='sync'){
      try{return reply({ok:true,result:Unit.retryInitialResultPhysicalObservationSync(controller)});}
      catch{return {ok:false,error:'observation_sync_pending',view:read()};}
    }
    const before=read();
    if(!before.readable||!before.canSubmit||command.acknowledged!==true||
      command.expectedWorldRevision!==before.expectedWorldRevision)
      return {ok:false,error:'current_explicit_confirmation_required',view:before};
    // Lock before awaiting. Any thrown/lost response remains query-only until
    // authoritative evidence resolves it; no automatic resend after reload.
    busy=true;phase='unknown';let result,error;
    try{
      result=await Unit.executeInitialResultPublication(controller,{logicalRequest:B,
        expectedWorldRevision:command.expectedWorldRevision,acknowledged:true});
      if(result.status==='completed')phase='completed';
      else if(result.status==='not_dispatched')phase='not_dispatched';
    }catch{error='publication_outcome_unconfirmed';}
    finally{busy=false;}
    return reply({ok:!error,...(error?{error}:{result})});
  }
  return Object.freeze({read,dispatch,boundary});
}

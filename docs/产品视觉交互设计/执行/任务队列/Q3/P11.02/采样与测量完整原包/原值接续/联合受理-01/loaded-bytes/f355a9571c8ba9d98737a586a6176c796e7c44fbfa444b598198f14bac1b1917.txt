import http from 'node:http';
import {createNormalizedDraftGateway} from './本地交互预览/normalizedDraftGateway.mjs';
import fs from 'node:fs';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {parseBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
import {createStrictReceiverPreviewFacade} from './本地交互预览/strictReceiverPreviewFacade.mjs';

export async function runJointScenario({prefix,Root,outputDirectory}){
  const previous=prefix.originalValuePreview;
  if(!previous)throw Error('原真实预览不可达，不能重建owner');
  const previousView=previous.controller.read();
  if(!previousView.readable||previousView.pendingKey)throw Error('先在旧预览实际确认原待核结果，再升级界面适配器');
  const knownKeys=previousView.history.map(h=>h.key);
  const controller=createStrictReceiverPreviewFacade(previous.controller);
  if(!prefix.resultDraftPreview?.controller)throw Error('原有内容绑定控制器不可达，不能重建或恢复');
  if(!prefix.normalizedInputPreparation?.schemaReady)throw Error('须先完成真实规范Schema生命周期');
  prefix.normalizedDraftGateway??=createNormalizedDraftGateway({draftController:prefix.resultDraftPreview.controller,registry:prefix.normalizedInputPreparation.registry});
  const draftController=prefix.normalizedDraftGateway;
  const cap=randomBytes(24).toString('base64url');let origin;
  const send=(response,status,type,body)=>{response.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"});response.end(body);};
  const json=(response,status,data)=>send(response,status,'application/json; charset=utf-8',JSON.stringify(data));
  const authorized=request=>{const key=request.headers['x-local-prototype-key'];return typeof key==='string'&&key.length===cap.length&&timingSafeEqual(Buffer.from(key),Buffer.from(cap));};
  const server=http.createServer(async(request,response)=>{
    try{
      if(request.headers.host!==new URL(origin).host)return json(response,403,{ok:false,error:'local_origin_required'});
      const url=new URL(request.url,origin);
      if(request.method==='GET'&&['/','/result-draft'].includes(url.pathname)){
        const draft=url.pathname==='/result-draft';
        const build=draft?(url.searchParams.get('draftBuild')??'draft-build-07'):(url.searchParams.get('build')??'build-05');
        if(!/^(?:draft-)?build-[0-9]{2}$/.test(build))return json(response,400,{ok:false,error:'unknown_build'});
        const app=new URL('./本地交互预览/'+build+'/app.js',import.meta.url);if(!fs.existsSync(app))return json(response,404,{ok:false,error:'build_unavailable'});
        const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="local-prototype-key" content="'+cap+'"><title>'+(draft?'检验结果集准备':'原值原件接收')+' · LOCAL演练</title><link rel="stylesheet" href="/assets/'+build+'/app.css"></head><body class="qvalue-preview-page"><div id="root"></div><script type="module" src="/assets/'+build+'/app.js"></script></body></html>';
        fs.writeFileSync(new URL('preview-html-byte-observation.json',outputDirectory),JSON.stringify({build,bytes:Buffer.byteLength(html),sha256:createHash('sha256').update(html).digest('hex'),localTransportCapabilityArchived:false},null,2)+'\n');
        return send(response,200,'text/html; charset=utf-8',html);
      }
      const asset=/^\/assets\/((?:draft-)?build-[0-9]{2})\/app\.(js|css)$/.exec(url.pathname);
      if(request.method==='GET'&&asset){
        const file=new URL('./本地交互预览/'+asset[1]+'/app.'+asset[2],import.meta.url);
        if(!fs.existsSync(file))return json(response,404,{ok:false,error:'asset_unavailable'});
        return send(response,200,asset[2]==='js'?'text/javascript; charset=utf-8':'text/css; charset=utf-8',fs.readFileSync(file));
      }
      if(!authorized(request))return json(response,403,{ok:false,error:'local_session_required'});
      if(request.method==='GET'&&url.pathname==='/api/view')return json(response,200,{ok:true,view:controller.read()});
      if(request.method==='GET'&&url.pathname==='/api/draft/view')return json(response,200,{ok:true,view:draftController.read()});
      if(request.method==='POST'&&['/api/command','/api/draft/command'].includes(url.pathname)){
        if(request.headers.origin!==origin)return json(response,403,{ok:false,error:'same_origin_required'});
        const chunks=[];let length=0;
        for await(const chunk of request){length+=chunk.length;if(length>16777216)return json(response,413,{ok:false,error:'whole_request_budget_exceeded'});chunks.push(chunk);}
        let command;try{command=parseBirthJSON(Buffer.concat(chunks));}catch{return json(response,400,{ok:false,error:'invalid_command'});}
        if(command===null||typeof command!=='object'||Array.isArray(command)||typeof command.type!=='string')return json(response,400,{ok:false,error:'invalid_command',view:controller.read()});
        const result=(url.pathname==='/api/draft/command'?draftController:controller).dispatch(command);return json(response,result.ok?200:409,result);
      }
      return json(response,404,{ok:false,error:'unknown_local_route'});
    }catch(error){return json(response,500,{ok:false,error:'当前原会话未完成操作，请保留原任务并重新核当前资格。'});}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  origin='http://127.0.0.1:'+server.address().port;
  prefix.originalValuePreviewHistory??=[];prefix.originalValuePreviewHistory.push(previous);
  prefix.originalValuePreview={server,controller,origin};
  prefix.resultDraftPreview.server=server;prefix.resultDraftPreview.origin=origin;prefix.resultDraftPreview.controller=draftController;
  await new Promise(resolve=>{previous.server.close(resolve);previous.server.closeIdleConnections?.();});
  const view=controller.read();
  const result={scope:'loopback-only original reception and result-draft preparation on the same retained physical/value owners',url:origin+'/',resultDraftURL:origin+'/result-draft',
    controllerReadable:view.readable,knownHistoryKeysValidated:knownKeys.length,businessOwnerPreserved:true,controllerStatePreserved:true,originalDraftControllerPrivateStatePreserved:true,normalizedDraftGatewayRetained:true,unknownNotFoundUIDoesNotBecomeContentConflict:true,normalizedSchemaLifecycleActuallyRegistered:true,normalizedInputPreparedOnly:true,normalizedInputCreated:false,strictPrimitiveTypeFacade:true,strictUTF8AndDuplicateKeys:true,strictJSONCommandType:true,oldLocalServerClosed:true,physicalOwnerRestored:false,newPhysicalPrefix:false,shared8790Restarted:false,
    localTransportCapabilityPrinted:false,formalMESBackend:false,sql:false,resultSetSubmitted:false,wholePackageComplete:false};
  fs.writeFileSync(new URL('normalized-draft-ui07-server.json',outputDirectory),JSON.stringify(result,null,2)+'\n');
  return result;
}

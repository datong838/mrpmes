import {http} from './listener-model.mjs';
import {fs} from './listener-model.mjs';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {Unit} from './listener-model.mjs';
import {createInitialResultPublicationPreviewFacade} from './listener-model.mjs';
import {parseBirthJSON} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthCodec.mjs';

// Load only after the actual same-process closed source cycle completes.
// Never reads an archived frame to create a controller or reconstruct a lease.
export async function runJointScenario({prefix,outputDirectory}){
  const closed=prefix.initialResultClosedSources;
  if(!closed?.complete||closed.status!=='ready')throw Error('actual completed closed source cycle required');
  const retained=prefix.initialResultPublicationWorkUnit??={status:'creating'};
  if(retained.server)throw Error('retain the already running publication server');
  if(!retained.unit){
    retained.unit=Unit.createInitialResultPublicationUnit({prefix,lease:closed.lease,sourceReady:closed.sourceReady});
    retained.status='quality-world-created-empty';
  }
  // One facade per controller, kept across HTTP reads, errors and reloads.
  retained.facade??=createInitialResultPublicationPreviewFacade({controller:retained.unit.controller,
    logicalRequest:prefix.initialResultPublication.logicalRequest});
  if(!prefix.normalizedDraftGateway)throw Error('retain the actual prepared draft gateway for the preparation route');
  if(!prefix.originalValuePreview?.controller)throw Error('retain the actual new-epoch raw original controller');
  const cap=randomBytes(24).toString('base64url');let origin;
  function send(res,status,type,body){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"});res.end(body);}
  const json=(res,status,data)=>send(res,status,'application/json; charset=utf-8',JSON.stringify(data));
  const authorized=req=>{const key=req.headers['x-local-prototype-key'];return typeof key==='string'&&
    Buffer.byteLength(key)===Buffer.byteLength(cap)&&timingSafeEqual(Buffer.from(key),Buffer.from(cap));};
  const server=http.createServer(async(req,res)=>{
    try{
      if(req.headers.host!==new URL(origin).host)return json(res,403,{ok:false,error:'local_origin_required'});
      const url=new URL(req.url,origin);
      if(req.method==='GET'&&url.pathname==='/original-values')return send(res,200,'text/html; charset=utf-8',
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="local-prototype-key" content="'+cap+'"><title>原值原件 · LOCAL</title><link rel="stylesheet" href="/raw-assets/app.css"></head><body class="qvalue-preview-page"><a href="/result-publication">返回结果登记</a><div id="root"></div><script type="module" src="/raw-assets/app.js"></script></body></html>');
      const rawAsset=/^\/raw-assets\/app\.(js|css)$/.exec(url.pathname);
      if(req.method==='GET'&&rawAsset)return send(res,200,rawAsset[1]==='js'?'text/javascript; charset=utf-8':'text/css; charset=utf-8',
        fs.readFileSync(new URL('./本地交互预览/build-05/app.'+rawAsset[1],import.meta.url)));
      if(req.method==='GET'&&url.pathname==='/result-draft')return send(res,200,'text/html; charset=utf-8',
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="local-prototype-key" content="'+cap+'"><title>原结果准备稿 · LOCAL</title><link rel="stylesheet" href="/draft-assets/app.css"></head><body class="qvalue-preview-page"><a href="/result-publication">返回结果登记</a><div id="root"></div><script type="module" src="/draft-assets/app.js"></script></body></html>');
      const draftAsset=/^\/draft-assets\/app\.(js|css)$/.exec(url.pathname);
      if(req.method==='GET'&&draftAsset)return send(res,200,draftAsset[1]==='js'?'text/javascript; charset=utf-8':'text/css; charset=utf-8',
        fs.readFileSync(new URL('./本地交互预览/draft-build-07/app.'+draftAsset[1],import.meta.url)));
      if(req.method==='GET'&&['/','/result-publication'].includes(url.pathname))return send(res,200,'text/html; charset=utf-8',
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="local-prototype-key" content="'+cap+'"><title>检验结果登记 · LOCAL演练</title><link rel="stylesheet" href="/assets/app.css"></head><body class="qvalue-preview-page"><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>');
      const asset=/^\/assets\/app\.(js|css)$/.exec(url.pathname);
      if(req.method==='GET'&&asset)return send(res,200,asset[1]==='js'?'text/javascript; charset=utf-8':'text/css; charset=utf-8',
        fs.readFileSync(new URL('./本地交互预览/publication-build-02/app.'+asset[1],import.meta.url)));
      if(!authorized(req))return json(res,403,{ok:false,error:'local_session_required'});
      if(req.method==='GET'&&url.pathname==='/api/view')return json(res,200,{ok:true,view:prefix.originalValuePreview.controller.read()});
      if(req.method==='GET'&&url.pathname==='/api/draft/view')return json(res,200,{ok:true,view:prefix.normalizedDraftGateway.read()});
      if(req.method==='GET'&&url.pathname==='/api/publication/view')return json(res,200,{ok:true,view:retained.facade.read()});
      if(req.method==='POST'&&['/api/publication/command','/api/draft/command','/api/command'].includes(url.pathname)){
        if(req.headers.origin!==origin)return json(res,403,{ok:false,error:'same_origin_required'});
        const chunks=[];let bytes=0;
        for await(const chunk of req){bytes+=chunk.length;if(bytes>16777216)return json(res,413,{ok:false,error:'command_budget_exceeded'});chunks.push(chunk);}
        let command;try{command=parseBirthJSON(Buffer.concat(chunks));}catch{return json(res,400,{ok:false,error:'invalid_command'});}
        const target=url.pathname==='/api/command'?prefix.originalValuePreview.controller:
          url.pathname==='/api/draft/command'?prefix.normalizedDraftGateway:retained.facade;
        const result=await target.dispatch(command);
        return json(res,result.ok?200:409,result);
      }
      return json(res,404,{ok:false,error:'unknown_local_route'});
    }catch{return json(res,500,{ok:false,error:'当前操作未完成，请保留原任务并重新读取。'});}
  });
  // Retain the listener before the first await: a second invocation cannot
  // start a parallel listener with a different transport capability.
  retained.server=server;retained.status='server-starting';
  try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});}
  catch(error){server.close(()=>{});if(retained.server===server)retained.server=null;retained.status='server-start-failed';throw error;}
  retained.server=server;retained.origin=origin='http://127.0.0.1:'+server.address().port;retained.status='server-ready';
  const result={url:origin+'/result-publication',unit:Unit.inspectInitialResultPublicationUnit(retained.unit.controller),
    actualEmptyQualityWorldCreated:true,controllerRetained:true,singleFacadeRetained:true,browserVerified:false,
    nativeInvoked:false,normalizedInputCreated:false,resultSetSubmitted:false,formalMES:false,wholePackageComplete:false};
  fs.writeFileSync(new URL('initial-result-publication-server.json',outputDirectory),JSON.stringify(result,null,2)+'\n');
  return result;
}

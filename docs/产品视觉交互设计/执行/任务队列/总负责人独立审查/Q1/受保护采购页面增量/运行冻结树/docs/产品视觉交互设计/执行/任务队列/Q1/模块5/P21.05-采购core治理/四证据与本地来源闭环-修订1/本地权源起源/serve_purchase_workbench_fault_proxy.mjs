// Isolated wire-fault test only: corrupt one POST before the actual host parses
// it. Every response and business effect comes from the real protected host.
import { createServer,request } from 'node:http';
import { writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bootstrapWorkbench,htmlPath } from './serve_purchase_workbench.mjs';
import { startPurchaseWorkbenchHost } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseWorkbenchHost.mjs';
const host=await startPurchaseWorkbenchHost({bootstrap:bootstrapWorkbench,htmlPath,port:0});
const target=new URL(host.url),traces=[];let corruptOnce=true;
const here=dirname(fileURLToPath(import.meta.url)),output=resolve(here,'purchase-browser-wire-fault-'+randomUUID()+'.json');
function seal(){writeFileSync(output,JSON.stringify({scope:'one invalid UTF8 wire delivery; real protected backend responses and effects; proxy is a test fixture, not final runtime',sourcePins:host.audit().loadedPins,traces},null,2)+'\n');}
const proxy=createServer(async(req,res)=>{
 if(req.headers.host!=='127.0.0.1:8801'){res.writeHead(403);res.end();return;}
 const chunks=[];for await(const b of req)chunks.push(b);let body=Buffer.concat(chunks),injected=false;
 if(req.method==='POST'&&req.url==='/api/operate'&&corruptOnce){corruptOnce=false;injected=true;body=Buffer.from([0xff]);}
 const headers={...req.headers,host:target.host};if(headers.origin)headers.origin=target.origin;headers['content-length']=String(body.length);delete headers['transfer-encoding'];
 const upstream=request({hostname:'127.0.0.1',port:target.port,path:req.url,method:req.method,headers},r=>{
  const pieces=[];res.writeHead(r.statusCode,r.headers);r.on('data',b=>{pieces.push(b);res.write(b)});r.on('end',()=>{let value={};try{value=JSON.parse(Buffer.concat(pieces).toString())}catch{}
   traces.push({path:req.url,method:req.method,injectedInvalidUTF8:injected,status:r.statusCode,outcome:value.outcome,code:value.code,requestAdmission:value.requestAdmission,key:value.key,operations:value.operations,stateEpoch:host.audit().writer.stateEpoch});seal();res.end();});
 });upstream.on('error',()=>{res.writeHead(502);res.end();});upstream.end(body);
});
await new Promise(r=>proxy.listen(8801,'127.0.0.1',r));console.log(JSON.stringify({url:'http://127.0.0.1:8801',output,actualHost:host.url,instanceId:host.instanceId}));
process.once('SIGTERM',()=>proxy.close(()=>host.close().then(()=>process.exit(0))));

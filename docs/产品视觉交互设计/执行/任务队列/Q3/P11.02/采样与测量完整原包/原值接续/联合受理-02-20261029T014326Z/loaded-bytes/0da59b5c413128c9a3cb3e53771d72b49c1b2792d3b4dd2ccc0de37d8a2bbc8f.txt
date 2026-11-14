import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import readline from 'node:readline';

const here=new URL('./',import.meta.url),out=new URL('./联合受理-02-20261029T014326Z/',here);
if(fs.existsSync(out))throw Error('保留既有联合运行，不重复启动');
fs.mkdirSync(out);fs.mkdirSync(new URL('loaded-bytes/',out));
fs.writeFileSync(new URL('runtime-epoch-initial.json',out),JSON.stringify({epoch:'联合受理-02-20261029T014326Z',pid:process.pid,startedAt:new Date().toISOString(),phase:'before-new-actual-factory',oldOwnersImported:false,oldNamespaceInherited:false,oldCASInherited:false,archivedBrandsRestored:false,formalMES:false},null,2)+'\n');
const read=fs.readFileSync.bind(fs),hash=b=>createHash('sha256').update(b).digest('hex');
let project=fileURLToPath(here);
while(!fs.existsSync(path.join(project,'AGENTS.md'))){const parent=path.dirname(project);if(parent===project)throw Error('工程根不可达');project=parent;}
const modules=new Map(),fileReads=new Map(),edges=[],errors=[];
const inProject=p=>p.startsWith(project+path.sep);
const outputPath=fileURLToPath(out);
function capture(map,p,bytes){
  if(!inProject(p)||p.startsWith(outputPath))return;
  const sha=hash(bytes),old=map.get(p);
  if(old){old.observations++;if(old.sha256!==sha){errors.push({path:p,before:old.sha256,after:sha});old.alternates??=[];old.alternates.push(sha);}return;}
  const file='loaded-bytes/'+sha+'.txt';fs.writeFileSync(new URL(file,out),bytes);
  map.set(p,{path:p,sha256:sha,byteLength:bytes.length,observations:1,bytes:file});
}
capture(modules,fileURLToPath(import.meta.url),read(fileURLToPath(import.meta.url)));
fs.readFileSync=function(...args){
  const value=read(...args);let p=null;
  if(args[0] instanceof URL)p=fileURLToPath(args[0]);else if(typeof args[0]==='string')p=path.resolve(args[0]);
  if(p&&inProject(p)&&!p.startsWith(outputPath)){
    const encoding=typeof args[1]==='string'?args[1]:args[1]?.encoding;
    const bytes=typeof value==='string'?Buffer.from(value,encoding??'utf8'):Buffer.from(value);
    capture(fileReads,p,bytes);
  }
  return value;
};
registerHooks({
  resolve(specifier,context,next){const result=next(specifier,context);edges.push({specifier,parent:context.parentURL??null,resolved:result.url});return result;},
  load(url,context,next){
    const result=next(url,context);
    if(url.startsWith('file:')){
      const p=fileURLToPath(url),source=result.source;
      if(inProject(p)){
        if(source===null||source===undefined)throw Error('实际加载字节不可观察 '+p);
        capture(modules,p,typeof source==='string'?Buffer.from(source):Buffer.from(source));
      }
    }
    return result;
  }
});
function snapshot(name){
  const disk=[...new Set([...modules.keys(),...fileReads.keys()])].map(p=>{
    const sha256=hash(read(p)),records=[modules.get(p),fileReads.get(p)].filter(Boolean);
    return{path:p,sha256,matches:records.every(r=>r.sha256===sha256)};
  });
  const value={modules:[...modules.values()],fileReads:[...fileReads.values()],edges,disk,
    errors,stable:errors.length===0&&disk.every(d=>d.matches),aliases:[],originalValuesReturnedUnchanged:true};
  fs.writeFileSync(new URL(name,out),JSON.stringify(value,null,2)+'\n');return value;
}

const Root=await import('../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs');
const {actualUnknownOutcomePrefix}=await import('../离线候选/独立测量事务角色复核/actual-reconcile历史原件接合/actualUnknownOutcomePrefix.mjs');
snapshot('prefix-start-source-graph.json');
const prefix=await actualUnknownOutcomePrefix({onProgress:progress=>{
  fs.writeFileSync(new URL('progress.json',out),JSON.stringify(progress,null,2)+'\n');console.log(JSON.stringify(progress));
}});
const view=Root.localPhysicalBirthView(prefix.state);
fs.writeFileSync(new URL('runtime-epoch-ready.json',out),JSON.stringify({epoch:'联合受理-02-20261029T014326Z',pid:process.pid,readyAt:new Date().toISOString(),phase:'new-real-factory-prefix-ready',birthKey:prefix.birthKey,world:Root.inspectLocalPhysicalBirthUnit(prefix.controller).worldRevision,oldOwnersImported:false,oldNamespaceInherited:false,oldCASInherited:false},null,2)+'\n');
fs.writeFileSync(new URL('actual-root-source-observation.json',out),JSON.stringify(view.source,null,2)+'\n');
snapshot('prefix-ready-source-graph.json');
console.log(JSON.stringify({phase:'ready-retained-private-owner',world:Root.inspectLocalPhysicalBirthUnit(prefix.controller).worldRevision}));

// The genuine owner stays in this one process. Commands load a reviewable local
// scenario, never accept an archived owner, JavaScript code or replacement Root.
const input=readline.createInterface({input:process.stdin});let queue=Promise.resolve(),sequence=0;
input.on('line',line=>{queue=queue.then(async()=>{
  try{
    const command=JSON.parse(line);
    if(command.action==='status'){console.log(JSON.stringify({phase:'live',world:Root.inspectLocalPhysicalBirthUnit(prefix.controller)}));return;}
    if(command.action==='close'){snapshot('final-source-graph.json');input.close();return;}
    if(command.action!=='run'||!/^joint-scenario[.a-zA-Z0-9_-]*\.mjs$/.test(command.module))throw Error('仅接受具名本地联合scenario');
    sequence++;snapshot('scenario-'+sequence+'-start-source-graph.json');
    const scenario=await import(new URL(command.module,here));
    const result=await scenario.runJointScenario({prefix,Root,outputDirectory:out});
    const graph=snapshot('scenario-'+sequence+'-end-source-graph.json');
    fs.writeFileSync(new URL('scenario-'+sequence+'-result.json',out),JSON.stringify({result,sourceGraphStable:graph.stable},null,2)+'\n');
    console.log(JSON.stringify({phase:'scenario-finished',sequence,result,sourceGraphStable:graph.stable}));
  }catch(error){fs.writeFileSync(new URL('scenario-error-'+sequence+'.json',out),JSON.stringify({message:String(error),stack:error.stack},null,2)+'\n');console.log(JSON.stringify({phase:'scenario-failed-owner-retained',sequence,error:String(error)}));}
});});

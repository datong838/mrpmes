import esbuild from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=fileURLToPath(new URL('./',import.meta.url));
const buildName=process.argv[2]??'build-01';if(!/^build-[0-9]{2}$/.test(buildName))throw Error('具名独立build编号必需');
const destination=path.join(here,buildName);if(fs.existsSync(destination))throw Error('保留旧build，不能覆盖');
const result=await esbuild.build({entryPoints:{app:path.join(here,'clientEntry.jsx')},bundle:true,format:'esm',platform:'browser',
  target:['es2022'],jsx:'automatic',outdir:destination,write:false,metafile:true,
  nodePaths:['/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules']});
fs.mkdirSync(destination);
const hash=b=>createHash('sha256').update(b).digest('hex');
const outputs=[];for(const output of result.outputFiles){fs.writeFileSync(output.path,output.contents);outputs.push({path:output.path,sha256:hash(output.contents),bytes:output.contents.length});}
const sources=Object.keys(result.metafile.inputs).map(p=>{const absolute=path.resolve(p),bytes=fs.readFileSync(absolute);return{path:absolute,sha256:hash(bytes),bytes:bytes.length};});
fs.writeFileSync(path.join(destination,'build-point.json'),JSON.stringify({scope:'standalone own inspection preview only; no shared App or dist output',outputs,sources},null,2)+'\n');
console.log(JSON.stringify({buildName,outputs,sources:sources.length}));

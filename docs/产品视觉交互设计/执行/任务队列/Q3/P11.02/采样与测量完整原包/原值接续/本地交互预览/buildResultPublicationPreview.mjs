import esbuild from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=fileURLToPath(new URL('./',import.meta.url));
const name=process.argv[2]??'publication-build-01';
if(!/^publication-build-[0-9]{2}$/.test(name))throw Error('独立具名draft build必需');
const destination=path.join(here,name);if(fs.existsSync(destination))throw Error('保留既有draft build，不覆盖');
const hash=b=>createHash('sha256').update(b).digest('hex'),loaded=new Map();
const result=await esbuild.build({entryPoints:{app:path.join(here,'resultPublicationEntry.jsx')},bundle:true,format:'esm',platform:'browser',target:['es2022'],jsx:'automatic',outdir:destination,write:false,metafile:true,
  nodePaths:['/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules'],
  plugins:[{name:'exact-draft-source-bytes',setup(build){build.onLoad({filter:/\.(?:mjs|cjs|js|jsx|json|css)$/,namespace:'file'},args=>{
    const bytes=fs.readFileSync(args.path),ext=path.extname(args.path),loader=ext==='.jsx'?'jsx':ext==='.css'?'css':ext==='.json'?'json':'js';
    const old=loaded.get(args.path);if(old&&old.sha256!==hash(bytes))throw Error('构建期间同一source变化');
    loaded.set(args.path,{bytes,sha256:hash(bytes)});return{contents:bytes,loader,resolveDir:path.dirname(args.path)};
  });}}]});
for(const file of Object.keys(result.metafile.inputs))if(!loaded.has(path.resolve(file)))throw Error('缺实际loaded source字节: '+file);
for(const[file,v]of loaded)if(hash(fs.readFileSync(file))!==v.sha256)throw Error('构建期间原source漂移: '+file);
fs.mkdirSync(destination);fs.mkdirSync(path.join(destination,'source-bytes'));
const outputs=result.outputFiles.map(o=>{fs.writeFileSync(o.path,o.contents);return{path:o.path,sha256:hash(o.contents),bytes:o.contents.length};});
const sources=[...loaded].map(([file,v])=>{const copy=path.join(destination,'source-bytes',v.sha256+'.txt');fs.writeFileSync(copy,v.bytes);return{path:file,sha256:v.sha256,bytes:v.bytes.length,byteCopy:copy};});
fs.writeFileSync(path.join(destination,'esbuild-metafile.json'),JSON.stringify(result.metafile,null,2)+'\n');
fs.writeFileSync(path.join(destination,'build-point.json'),JSON.stringify({scope:'standalone dynamic LOCAL result-publication UI; only API view/explicit commands, no domain owner or shared App import mounting',sources,outputs,loadedSourceStable:true,sourceCopiesExact:true,originalValuePageOrCSSModified:false,serverStarted:false,ownerCreated:false,browserVerified:false,resultSubmitted:false},null,2)+'\n');
console.log(JSON.stringify({build:name,outputs,sourceCount:sources.length,sourceStable:true,browserVerified:false}));

import {fileURLToPath} from 'node:url';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import * as esbuild from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js';
const root='/Users/ddt/work/projects/aiagent/mrpmes',domain=root+'/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement',here=path.dirname(fileURLToPath(import.meta.url)),entry=domain+'/payrollReportDefinitionCandidateCase.mjs',sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const result=await esbuild.build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',write:false,metafile:true});
fs.writeFileSync(here+'/current-fixed.mjs',result.outputFiles[0].contents);const pins=[];
for(const name of Object.keys(result.metafile.inputs)){const f=path.resolve(name),raw=fs.readFileSync(f),target=path.relative(root,f);fs.mkdirSync(here+'/原源码/'+path.dirname(target),{recursive:true});fs.writeFileSync(here+'/原源码/'+target,raw);pins.push({path:target,sha256:sha(raw)});}
const old=fs.readFileSync(path.dirname(here)+'/独立审查/首探针前-payrollReportDefinitionCandidateCase.mjs','utf8');
const red=await esbuild.build({stdin:{contents:old,resolveDir:domain,sourcefile:entry},bundle:true,platform:'node',format:'esm',write:false});fs.writeFileSync(here+'/old61b-fixed.mjs',red.outputFiles[0].contents);
fs.writeFileSync(here+'/00-固定图.json',JSON.stringify({scope:'new private LOCAL candidate source/case only; not the old UI19 graph',pins,bundleSha:sha(result.outputFiles[0].contents),oldEntrySha:sha(old),oldBundleSha:sha(red.outputFiles[0].contents)},null,2));console.log(JSON.stringify({inputs:pins.length,entry:pins.find(x=>x.path.endsWith('CandidateCase.mjs'))}));

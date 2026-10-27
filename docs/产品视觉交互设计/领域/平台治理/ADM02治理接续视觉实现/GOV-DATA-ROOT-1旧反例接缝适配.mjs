import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';import{spawnSync}from'node:child_process';import assert from'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url)),dir='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance',results=[];
// Original scripts and assertions remain byte-for-byte on disk. Change only the
// esbuild injection boundary in an in-memory copy: fixtures.json -> dataSources.js.
const dataModule=fixture=>"import dictionary from'./dataDictionary.json';import{decodeDictionary}from'../../shared/dataDictionary.js';const source=decodeDictionary(dictionary);export const fixtures="+JSON.stringify(fixture)+";export const{contracts,lifecycleFixtures,signedOriginals,sourceBodies,lifecycleSchemaPool}=source;";
for(const name of['verify-binding-io.mjs','verify-quality-source-repair.mjs']){
 let text=fs.readFileSync(path.join(dir,name),'utf8');text=text.replace('const here=path.dirname(fileURLToPath(import.meta.url))','const here='+JSON.stringify(dir));
 const old=name==='verify-binding-io.mjs'?"b.onLoad({filter:/configurationGovernance\\/fixtures\\.json$/},args=>{const d=JSON.parse(fs.readFileSync(args.path,'utf8'));edit(d);return{contents:JSON.stringify(d),loader:'json'};});":"b.onLoad({filter:/configurationGovernance\\/fixtures\\.json$/},()=>({contents:JSON.stringify(archive),loader:'json'}));";
 const replacement=name==='verify-binding-io.mjs'?"b.onLoad({filter:/configurationGovernance\\/dataSources\\.js$/},args=>{const d=JSON.parse(fs.readFileSync(path.join(here,'fixtures.json'),'utf8'));edit(d);return{contents:("+dataModule.toString()+")(d),loader:'js',resolveDir:here};});":"b.onLoad({filter:/configurationGovernance\\/dataSources\\.js$/},()=>({contents:("+dataModule.toString()+")(archive),loader:'js',resolveDir:here}));";
 assert(text.includes(old),'Original injection seam changed: '+name);text=text.replace(old,replacement);
 const run=spawnSync(process.execPath,['--input-type=module'],{input:text,encoding:'utf8',maxBuffer:20e6});results.push({name,originalAssertionsUnchanged:true,onlyInMemorySeamMigrated:true,exitCode:run.status,stdout:run.stdout,stderr:run.stderr});
}
fs.writeFileSync(path.join(here,'GOV-DATA-ROOT-1原反例断言原样接缝迁移结果.json'),JSON.stringify({kind:'旧反例脚本仅在内存改数据注入边界；原文件不改，expected不改',results},null,2)+'\n');for(const r of results)console.log(r.name,r.exitCode,r.stdout.trim());assert(results.every(r=>r.exitCode===0));

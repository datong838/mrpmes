import fs from 'node:fs';import path from 'node:path';import{fileURLToPath,pathToFileURL}from'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=process.cwd(),src=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityMaterials.js');
const {inspectLocalAuthorityMaterialRows}=await import(pathToFileURL(src));const {coreCanonical}=await import(pathToFileURL(path.join(path.dirname(src),'corePurchaseCodec.js')));const {sha256}=await import(pathToFileURL(path.join(path.dirname(src),'localDigest.js')));
const report=JSON.parse(fs.readFileSync(path.join(dir,'严格native材料器-保留/finite-materials-result.json'))),original=report.actualFiniteResult.rows;
const roleCatalog=JSON.parse(fs.readFileSync(path.join(path.dirname(src),'corePurchaseRoleCatalog.json')));
const code=roleCatalog.commands.find(x=>x.action==='create').roles.logical;
const cases=[];
function run(name,mutate){const rows=JSON.parse(JSON.stringify(original));mutate(rows);let error=null;try{inspectLocalAuthorityMaterialRows(rows,'2026-10-28T06:00:00.000001Z');}catch(e){error=e.message;}if(!error)throw Error('native incorrectly accepted '+name);cases.push({name,error,inputRows:rows});}
run('LOCAL route UUID has no native154 row and cannot satisfy107 FK',rows=>{const route=rows.find(x=>x.table==='business_rule_revision');rows.splice(rows.indexOf(route),1);});
run('exact real R2 logical source bytes cannot become264 JSONB parent',rows=>{const s=rows.find(x=>x.table==='contract_schema_revision');s.row.schema_document=roleCatalog.resources[code];s.row.schema_code=code;s.row.schema_digest=sha256(coreCanonical(s.row.schema_document));});
const out={sourceSHA256:sha256(fs.readFileSync(src,'utf8')),scope:'strict original native material decoder; explicit LOCAL namespace remains inadmissible as native parent',cases,nativeBindingSatisfied:false};fs.writeFileSync(path.join(dir,'严格native拒LOCAL父原证.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({rejected:cases.map(x=>({name:x.name,error:x.error}))}));

import fs from'node:fs';import assert from'node:assert/strict';import{createHash}from'node:crypto';import{decodeDictionary}from'../src/shared/dataDictionary.js';
const sets={accountAccess:['actions.json','fixtures.json'],correctionRecovery:['fixtures.json','sources.json'],ruleDrafts:['schemaCatalog.json'],configurationGovernance:['contracts.json','fixtures.json','lifecycleFixtures.json','signedOriginals.json','sourceBodies.json','lifecycleSchemaPool.json']},results=[];
for(const[domain,files]of Object.entries(sets)){
 const read=name=>JSON.parse(fs.readFileSync(new URL('../src/domains/'+domain+'/'+name,import.meta.url))),source=Object.fromEntries(files.map(file=>[file.slice(0,-5),read(file)])),pack=read('dataDictionary.json'),decoded=decodeDictionary(pack),bytes=JSON.stringify(source),actual=JSON.stringify(decoded),hash=x=>createHash('sha256').update(x).digest('hex');
 assert.deepStrictEqual(decoded,source);assert.equal(actual,bytes);results.push({domain,sourceSha256:hash(bytes),decodedSha256:hash(actual),exactValueAndOrder:true,originalFiles:files});
}
console.log(JSON.stringify({status:'LOSSLESS_DATA_ENCODING_ONLY',results,scope:'local bundle encoding; source contracts/fixtures unchanged, not service or six-client acceptance'},null,2));

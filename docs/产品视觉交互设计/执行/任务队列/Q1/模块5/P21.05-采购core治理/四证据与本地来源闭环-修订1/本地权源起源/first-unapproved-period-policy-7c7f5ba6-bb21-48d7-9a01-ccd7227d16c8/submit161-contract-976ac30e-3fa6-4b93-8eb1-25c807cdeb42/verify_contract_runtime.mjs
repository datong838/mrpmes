import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const n=process.argv[2],s='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/';
const {inspectPurchaseSubmit161Schema,inspectPurchaseSubmit161Role,readPurchaseSubmit161Schema,PURCHASE_SUBMIT161_CONTRACT_DESCRIPTOR:d}=await import(pathToFileURL(s+'corePurchaseSubmit161Contracts.js'));
const vectors=JSON.parse(fs.readFileSync(n+'/contract-shape-vectors.json','utf8')),checks=[];
for(const v of vectors){const r=inspectPurchaseSubmit161Schema(v.uri,v.value),valid=r.status==='shape_valid';if(valid!==v.expected)throw Error(JSON.stringify({name:v.name,expected:v.expected,result:r}));checks.push({name:v.name,uri:v.uri,valid,status:r.status});}
if(inspectPurchaseSubmit161Schema('urn:mrpmes:sourcePhase485:source',{}).status!=='unavailable')throw Error('old_uri_accepted');
if(inspectPurchaseSubmit161Role('unregistered',{}).status!=='unavailable')throw Error('unknown_role_accepted');
const schema=readPurchaseSubmit161Schema(d.roles.business);if(!Object.isFrozen(schema))throw Error('schema_not_frozen');
console.log(JSON.stringify({checks,oldURIDenied:true,unknownRoleDenied:true,schemaCopyFrozen:true,registrationPending:d.registrationPending,producerAccepted:d.producerAccepted},null,2));

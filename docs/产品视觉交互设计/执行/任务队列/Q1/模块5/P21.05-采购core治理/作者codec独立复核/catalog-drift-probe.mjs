import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));let ROOT=HERE;while(!fs.existsSync(path.join(ROOT,'HANDOFF.md')))ROOT=path.dirname(ROOT);
const DOMAIN=path.join(ROOT,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');
const mutableCatalog=(await import(pathToFileURL(path.join(DOMAIN,'corePurchaseAuthorCatalog.json')),{with:{type:'json'}})).default;
const mutation=process.argv[2];
if(mutation==='bodyDigest')mutableCatalog.schemaPins.bodyDigest='0'.repeat(64);
else if(mutation==='referenceKind')mutableCatalog.referenceRules.item.targetKind='production_order';
else throw Error('named isolated drift probe required');
const {createPurchaseAuthorCodec,PURCHASE_AUTHOR_PROFILE}=await import(pathToFileURL(path.join(DOMAIN,'corePurchaseAuthorCodec.js')));

const catalog=JSON.parse(fs.readFileSync(path.join(DOMAIN,'corePurchaseAuthorCatalog.json'),'utf8'));
const rows=JSON.parse(fs.readFileSync(path.join(DOMAIN,'corePurchaseSourceRowCatalog.json'),'utf8'));
// Independent implementation, never importing the author's canonical/hash helpers.
function canonical(x){if(x===null)return'null';if(typeof x==='string')return JSON.stringify(x);if(typeof x==='boolean')return x?'true':'false';if(typeof x==='number'){assert(Number.isSafeInteger(x)&&!Object.is(x,-0));return String(x);}if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';assert(x&&typeof x==='object');return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';}
const copy=x=>JSON.parse(JSON.stringify(x)),sha=x=>createHash('sha256').update(x,'utf8').digest('hex');
const coreHash=(role,projection)=>sha(canonical({codec:'q1.purchase.core.canonical.1',role,projection}));
const expectedHash=(role,value)=>coreHash(role,{profile:PURCHASE_AUTHOR_PROFILE,value});
const id=n=>`b7200000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const stamp='2026-10-27T14:00:00.123456+08:00',h='a'.repeat(64);
const wrap=(table,row)=>({table,modelPointer:rows.tables[table].pointer,canonicalRowBytes:canonical(row),rowDigest:coreHash('input',{profile:'q1.purchase.source-row.candidate.1',table,modelPointer:rows.tables[table].pointer,row})});
const reference=n=>({id:id(n),expectedVersion:'9007199254740995'});
function fixture(){
 const B={businessDate:'2026-10-27',reason:'independent teaching only',payload:{site:reference(3),requestedOn:'2026-10-27',draftPolicyRevisionId:id(11),lines:[
 {clientLineKey:'A',item:reference(2),purpose:'production',quantity:{value:'60.000001',uomId:id(4)},neededOn:'2026-10-30',productionOrder:reference(12),requestedSupplier:reference(9),requestedUnitPrice:'18.500000',currencyCode:'CNY',requestedPriceUomId:id(4)},
 {clientLineKey:'B',item:reference(2),purpose:'production',quantity:{value:'40.000002',uomId:id(4)},neededOn:'2026-10-30',productionOrder:reference(13),currencyCode:'CNY',requestedPriceUomId:null},
 {clientLineKey:'C',item:reference(7),purpose:'maintenance',quantity:{value:'2',uomId:id(5)},neededOn:'2026-10-30',currencyCode:'CNY',requestedPriceUomId:null}]}};
 const uom=(n,dimension,scale)=>wrap('uom',{id:id(n),tenant_id:id(1),created_at:stamp,updated_at:stamp,row_version:'9007199254740997',code:n===4?'kg':'ea',name:n===4?'kg':'ea',dimension,scale_digits:scale});
 return {B,frame:{tenantId:id(1),legalEntityId:id(6),currentHead:null,currentRevision:null,scopeObservation:null,uomRows:[uom(4,'mass',6),uom(5,'count',0)]}};
}
function revise(f=fixture()){
 f.B.payload.draft=reference(20);f.B.payload.contentDigest=h;
 f.frame.currentHead=wrap('domain_draft',{id:id(20),tenant_id:id(1),created_at:stamp,created_by:id(30),draft_kind:'purchase.request',create_key:'OLD-TEACHING-KEY',creator_id:id(30),current_revision_id:id(21),version:'9007199254740995',state:'draft',converted_receipt_id:null});
 f.frame.currentRevision=wrap('domain_draft_revision',{id:id(21),tenant_id:id(1),created_at:stamp,created_by:id(30),draft_id:id(20),revision_no:2,command_revision_id:id(31),schema_revision_id:id(32),previous_revision_id:null,payload:{legacyBody:'not interpreted under new codec'},content_digest:h,legal_entity_id:id(6),business_date:'2026-10-26'});return f;
}
const run=(f,action='create',key='INDEPENDENT-1')=>createPurchaseAuthorCodec({readSourceFrame:()=>f.frame}).prepare(action,f.B,key);
const checks=[],counterexamples=[];
const check=(name,fn)=>{fn();checks.push({name,passed:true});};
const boundary=r=>{for(const k of ['adopted','runtimeRegistered','authorSourcesComplete','reportAuthorized','typedTargetsVerified'])assert.equal(r[k],false);assert.equal(r.actualFixedContentDigest,null);assert.equal(r.scopeDigest,null);};
function expectedRefs(T){const a=[];const put=(path,role,kind,mode,object,version,lineKey=null)=>a.push({path,lineKey,role,targetKind:kind,referenceMode:mode,objectId:object,expectedVersion:version});
 put('/site','site','site','cas',T.site.id,T.site.expectedVersion);put('/draftPolicyRevisionId','draftPolicyRevision','business_rule_revision','immutable_identity',T.draftPolicyRevisionId,null);
 T.lines.forEach((l,i)=>{const p='/lines/'+i;put(p+'/item','item','item','cas',l.item.id,l.item.expectedVersion,l.clientLineKey);put(p+'/quantity/uomId','quantityUom','uom','cas',l.quantity.uomId,'9007199254740997',l.clientLineKey);if(l.productionOrder)put(p+'/productionOrder','productionOrder','production_order','cas',l.productionOrder.id,l.productionOrder.expectedVersion,l.clientLineKey);if(l.requestedSupplier)put(p+'/requestedSupplier','requestedSupplier','business_partner','cas',l.requestedSupplier.id,l.requestedSupplier.expectedVersion,l.clientLineKey);if(l.requestedPriceUomId!==null)put(p+'/requestedPriceUomId','requestedPriceUom','uom','cas',l.requestedPriceUomId,'9007199254740997',l.clientLineKey);});return a;}

const f=fixture(),r=run(f);
const output={scope:'memory-only imported catalog drift before codec initialization; not a normal B parameter or file edit',mutation,status:r.status,issues:r.issues,catalogBodySchemaDigest:catalog.entries['body.local.schema.json'].pin.schemaDigest,declaredContentBodySchemaDigest:r.projections?.content?.schemaPins.bodyDigest,actualItemReference:r.projections?.references?.find(x=>x.role==='item'),sourceQualified:r.authorSourcesComplete,actualFixedContentDigest:r.actualFixedContentDigest,reportAuthorized:r.reportAuthorized,sourceFileSha256:sha(fs.readFileSync(path.join(DOMAIN,'corePurchaseAuthorCatalog.json'))),observedRed:mutation==='bodyDigest'?r.status==='candidate-preimages-computed'&&r.projections.content.schemaPins.bodyDigest!==catalog.entries['body.local.schema.json'].pin.schemaDigest:r.status==='candidate-preimages-computed'&&r.projections.references.some(x=>x.role==='item'&&x.targetKind!=='item')};
fs.writeFileSync(path.join(HERE,'目录漂移-'+mutation+'-首轮.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output));

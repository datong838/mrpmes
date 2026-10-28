// Independent LOCAL fixtures: fresh in-memory keys only. No key file reads/writes/exports.
import fs from 'node:fs';import crypto from 'node:crypto';
const R='/Users/ddt/work/projects/aiagent/mrpmes/';const D=R+'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/';
const {coreCanonical:canonical}=await import(D+'corePurchaseCodec.js');
const {openLocalAuthorityIdentitySource,readLocalAuthorityIdentityWitness}=await import(D+'coreLocalAuthorityIdentitySource.js');
const {openLocalAuthorityGenesisRoute,localGenesisRouteIntent,LOCAL_GENESIS_ROUTE_SCHEMAS,LOCAL_GENESIS_ROUTE_RUNNERS}=await import(D+'coreLocalAuthorityGenesisRoute.js');
const {createPurchaseRoleRegistry}=await import(D+'corePurchaseRoleRegistry.js');
const {createLocalAuthorityTargetMaterials}=await import(D+'coreLocalAuthorityTargetMaterials.js');
const B=R+'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/';
const {createLocalTargetInputCase}=await import(B+'安装材料与父图/显式LOCAL目标材料/create-local-target-input-case.mjs');
const original=JSON.parse(fs.readFileSync(B+'actual-route-targets-a20a93ad-36af-4e8e-96c7-ef1a1428f054.json','utf8'));
const catalog=JSON.parse(fs.readFileSync(D+'coreLocalAuthorityIdentityCatalog.json','utf8'));
export const clone=structuredClone,hash=x=>crypto.createHash('sha256').update(canonical(x)).digest('hex'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function fixture(mutate=(c,p)=>{}, {routeClockHook=()=>{}}={}) {
 const root=crypto.generateKeyPairSync('ed25519'), keys=original.routePublication.identitySource.owners.map(()=>crypto.generateKeyPairSync('ed25519'));
 const pub=k=>k.publicKey.export({format:'der',type:'spki'}).toString('base64');
 const sig=(key,v)=>crypto.sign(null,Buffer.from(canonical(v)),key.privateKey).toString('base64');
 const rows=clone(original.routePublication.identitySource.rows),at='2026-10-28T05:00:00.000001Z',until='2026-10-28T05:10:00.000001Z';
 const owners=original.routePublication.identitySource.owners.map((o,i)=>({...o,publicKeySpkiBase64:pub(keys[i])}));
 const identityPlan={tenantId:original.routePublication.route.tenantId,provisionerId:original.routePublication.identitySource.provisionerId,rows};
 const ic={configurationVersion:'LOCAL-AUTHORITY-IDENTITY-SETUP.1',profile:catalog.profile,stage:'identity_setup_only',modelSha256:Object.values(catalog.sourcePins)[0],catalogCanonicalSha256:hash(catalog),implementationSha256:sha(fs.readFileSync(D+'coreLocalAuthorityIdentity.js')),validFrom:at,validUntil:until,nonce:crypto.randomUUID(),intentDigest:hash(identityPlan),identityPlan,owners,localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
 const signed=v=>({configuration:v,signatureBase64:sig(root,v)});
 let time=at;const source=await openLocalAuthorityIdentitySource({signedConfiguration:signed(ic),trustedRootPublicKeySpkiBase64:pub(root),expectedImplementationSHA256:ic.implementationSha256,now:()=>time});
 const plane=source.host.identityControlPlane;plane.host.installIdentity(plane.host.installationCapability);const witness=source.host.mintWitness(plane.host.installationCapability).witness;
 const identity=readLocalAuthorityIdentityWitness(witness,'bounded_genesis_identity_source');
 const c=clone(original.rootRouteConfiguration.configuration);c.identityIntentDigest=identity.identityIntentDigest;c.identityReadViewId=identity.readViewId;c.nonce=crypto.randomUUID();c.implementationSHA256=sha(fs.readFileSync(D+'coreLocalAuthorityGenesisRoute.js'));c.routeBody.nodes=owners.map((o,i)=>({stepNo:i+1,approverRoleId:null,principalId:o.principalId,requiredApprovals:1,condition:{kind:'always'}}));c.schemaDigests=Object.fromEntries(Object.values(LOCAL_GENESIS_ROUTE_SCHEMAS).map(x=>[x.$id,hash(x)]));c.runnerAdoptions=clone(LOCAL_GENESIS_ROUTE_RUNNERS);
 c.intentDigest=localGenesisRouteIntent(c);
 const plan=clone(original.actualInputPlan);plan.nonce=c.nonce;plan.intentDigest=c.intentDigest;c.planDigest=hash(plan);mutate(c,plan);
 const route=await openLocalAuthorityGenesisRoute({signedConfiguration:signed(c),trustedRootPublicKeySpkiBase64:pub(root),expectedImplementationSHA256:c.implementationSHA256,identityWitness:witness,boundedPlan:plan,now:()=>{routeClockHook();return time;}});
 const signOwner=(principalId,v)=>sig(keys[owners.findIndex(o=>o.principalId===principalId)],v);
 return {route,c,plan,identity,owners,source,signOwner,signed,pubRoot:pub(root),setTime:x=>time=x,at,until,
 async publishRoute(){const cap=route.host.sessionCapability,p=route.host.prepare(cap);for(const o of owners)await route.host.decide(cap,p.token,o.principalId,signOwner(o.principalId,{...clone(p.challenge),principalId:o.principalId,decision:'approved'}));return route.host.publish(cap,p.token).publication;},
 // Build actual input documents in a separate private producer and re-open full exact plan.
 async fullTargets({adaptGate=g=>g,clockHook=()=>{},portHook=()=>{}}={}){
  const reg=createPurchaseRoleRegistry();let controller=route;
  const oldc=original.rootRouteConfiguration.configuration;
  const replace=v=>typeof v==='string'?(v===oldc.nonce?c.nonce:v===oldc.intentDigest?c.intentDigest:v===oldc.identityIntentDigest?c.identityIntentDigest:v===oldc.identityReadViewId?identity.readViewId:v):Array.isArray(v)?v.map(replace):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,replace(x)])):v;
  const schemas=original.actualInputObjects.schemaRegistrations;
  const evidenceDocuments={};
  for(const doc of original.actualInputObjects.documents){let body=JSON.parse(doc.bytes);if(body.schemaVersion!=='LOCAL-GENESIS-ORIGIN-DOCUMENT.1')continue;
   let payload=replace(JSON.parse(body.payloadBytes));
   if(body.kind==='publisherTrustDescriptor')payload.publicRootKeySpkiBase64=pub(root);
   if(body.kind==='absenceOrCurrentAuthority')payload.actualPrivateRepositoryObservation=route.host.observeOrigin(route.host.sessionCapability);
   if(body.kind==='tenantProof'){payload.identityReadViewId=identity.readViewId;payload.identityIntentDigest=identity.identityIntentDigest;payload.actualTenantRoots=identity.rows.filter(x=>['tenant','platform_tenant'].includes(x.table));}
   if(body.kind==='organizationOwnershipEvidence'){payload.actualSourceRows=identity.rows;payload.owners=identity.owners;}
   if(body.kind==='resolverProfile')payload.sourceReadViewId=identity.readViewId;
   if(body.kind==='independentOwnerSignature'){
    payload.statement=replace(payload.statement);payload.statement.identityRowsDigest=identity.rowsDigest;payload.signatureBase64=signOwner(payload.statement.principalId,payload.statement);payload.publicKeySpkiBase64=owners.find(o=>o.principalId===payload.statement.principalId).publicKeySpkiBase64;
   }
   body=replace(body);body.payloadBytes=canonical(payload);body.payloadSHA256=hash(payload);
   const schema=JSON.parse(schemas.find(s=>s.id===doc.schemaRevisionId).schemaDocumentBytes);const item={schema,body};
   if(body.kind==='independentOwnerSignature')(evidenceDocuments.independentSignatures??=[]).push(item);else evidenceDocuments[body.kind]=item;
  }
  // Module admission is intentionally independent of the circular intent. Preserve actual admission body/digest.
  c.moduleContractAdmissionDigest=hash(evidenceDocuments.moduleContractAdmission.body);c.intentDigest=localGenesisRouteIntent(c);
  // Update only explicit intent fields of local evidence; signatures are made over final statements.
  for(const item of Object.values(evidenceDocuments).flat())if(item.body.intentDigest){item.body.intentDigest=c.intentDigest;const payload=JSON.parse(item.body.payloadBytes);if(payload.statement){payload.statement.intentDigest=c.intentDigest;payload.statement.moduleContractAdmissionDigest=c.moduleContractAdmissionDigest;payload.signatureBase64=signOwner(payload.statement.principalId,payload.statement);}item.body.payloadBytes=canonical(payload);item.body.payloadSHA256=hash(payload);}
  const auth=h=>h===controller.host.collectorCapability?controller.gate.requireSourceSession(h):controller.gate.requireSession(h);
  const inputs=createLocalTargetInputCase({identityRows:identity.rows,roleRegistry:reg,nonce:c.nonce,intentDigest:c.intentDigest,observedAt:at,validUntil:until,evidenceDocuments,authorizeCreate:()=>route.gate.requireSession(route.host.sessionCapability),authorizeRead:auth,allocateId:()=>{portHook('allocator');return crypto.randomUUID();}});
  c.planDigest=inputs.planDigest;controller=await openLocalAuthorityGenesisRoute({signedConfiguration:signed(c),trustedRootPublicKeySpkiBase64:pub(root),expectedImplementationSHA256:c.implementationSHA256,identityWitness:witness,boundedPlan:inputs.plan,now:()=>{routeClockHook();return time;}});
  const cap=controller.host.sessionCapability,p=controller.host.prepare(cap);for(const o of owners)await controller.host.decide(cap,p.token,o.principalId,signOwner(o.principalId,{...clone(p.challenge),principalId:o.principalId,decision:'approved'}));controller.host.publish(cap,p.token);
  const materials=createLocalAuthorityTargetMaterials({gate:adaptGate(controller.gate),clock:()=>{clockHook();return time;},allocateId:()=>{portHook('allocator');return crypto.randomUUID();},readIdentityRows(h){portHook('identity');auth(h);const current=readLocalAuthorityIdentityWitness(witness,'bounded_genesis_identity_source');return{rows:current.rows,readView:{id:current.readViewId,rowsDigest:current.rowsDigest},liveness:{identityIntentDigest:current.identityIntentDigest,validFrom:current.validFrom,validUntil:current.validUntil}};},roleRegistry:reg,readPublishedRoute:(...args)=>{portHook('route');return controller.reader.readPublishedRoute(...args);},readDocument:(...args)=>{portHook('document');return inputs.readDocument(...args);}});
  return {controller,cap,materials,inputs};
 }};
}

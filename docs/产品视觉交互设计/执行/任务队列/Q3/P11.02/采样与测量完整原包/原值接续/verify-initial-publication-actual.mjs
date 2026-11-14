import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import catalog from './结果集接续读核/初次结果发布权源/publicationCatalog.json' with {type:'json'};
import supports from './结果集接续读核/初次结果发布权源/publicationSupportSchemas.json' with {type:'json'};
import {validateSchema,inspectPublicationSchema,readFixedPublicationSchema} from './结果集接续读核/初次结果发布权源/publicationSchema.mjs';
import {encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';

// Archive evidence checks only. This never imports the authority, creates an
// owner or treats a serialized frame as a currently usable capability.
const dir=new URL('./联合受理-01/',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,dir),'utf8'));
const actual=read('initial-publication-actual-bootstrap.json');
const source=read('initial-result-qualified-source-actual-read.json').frame;
const run=read('scenario-36-result.json');
const canonical=x=>encodeBirthJSON(x).canonicalText;
const equal=(a,b)=>canonical(a)===canonical(b),checks=[];
function check(name,condition){assert.ok(condition,name);checks.push({name,passed:true});}
function doc(d){const e=encodeBirthJSON(d.body);assert.equal(d.bodyBytes,e.canonicalText);assert.equal(d.bodyDigest,e.digest);
  assert.equal(d.byteLength,e.byteLength);assert.equal(d.codec,e.codec);const s=supports[d.role];assert.ok(s,'fixed support role');
  assert.equal(d.schemaURI,s.$id);const v=validateSchema(s,d.body,{base:s.$id});assert.equal(v.valid,true,JSON.stringify(v));}
check('actual run36 finished with stable loaded source graph',run.sourceGraphStable===true&&run.result.status==='ready');
const bundle=actual.bundle;
check('actual bundle active at version3',bundle.state==='active_LOCAL'&&bundle.bundleVersion==='3');
check('exact catalog plus support definition set',equal(Object.keys(bundle.records).sort(),
  [...Object.keys(catalog.nodes).map(k=>'original:'+k),...Object.keys(supports)].sort()));
for(const [role,r]of Object.entries(bundle.records)){
  const e=encodeBirthJSON(r.schema);assert.equal(r.schemaBytes,e.canonicalText);assert.equal(r.schemaDigest,e.digest);
  assert.equal(r.byteLength,e.byteLength);assert.equal(r.localRegistration,true);assert.equal(r.global139Issued,false);
  const expected=role.startsWith('original:')?catalog.nodes[role.slice(9)].schema:supports[role];
  assert.ok(equal(r.schema,expected));assert.equal(inspectPublicationSchema(r.schema,{base:r.baseURI}).valid,true);
}
check('all registered Schema bodies/bytes/digests equal exact catalog nodes',true);
for(const [role,uri]of Object.entries(catalog.selectedRoles)){
  const a=catalog.aliases[uri],r=bundle.records['original:'+a.sourceSHA256+'#'+a.entryPointer];
  assert.ok(equal(bundle.selectedRoleRecords[role],r));assert.equal(r.schemaURI,uri);
  assert.equal(bundle.roleContractMapping[role].selectedContractURI,uri);
  assert.equal(bundle.roleContractMapping[role].registeredSchemaURI,uri);
}
check('original role URIs and actual LOCAL registration IDs remain mapped',true);
for(const p of catalog.sourceFiles)assert.equal(createHash('sha256').update(fs.readFileSync(p.path)).digest('hex'),p.sha256);
check('selected original source-file bytes match catalog pins now',true);
check('finite check does not claim official meta or actual command instances',
  bundle.finiteReport.standardEngine===false&&bundle.finiteReport.officialSchemaMetaValidated===false&&
  bundle.finiteReport.actualBodiesChecked===false&&bundle.finiteReport.bodyValidationDeferredToWriterCandidate===true);
const docs=[actual.policy,actual.policyReview,...Object.values(actual.purposeGrants),...actual.schemaEvents];
docs.forEach(doc);check('policy/review/four grants/three lifecycle originals have complete bytes and support schemas',docs.length===9);
check('three original Schema lifecycle actions and versions',equal(actual.schemaEvents.map(d=>[d.body.action,d.body.version]),
  [['declare','1'],['check','2'],['activate','3']]));
const policy=actual.policy.body,review=actual.policyReview.body,directory=source.material;
check('new policy actual namespace and five-parent scope match qualified source',policy.namespace===directory.namespace&&
  equal(policy.scope,{tenantId:directory.tenantId,siteId:directory.siteId,inspectionId:directory.inspectionId,
    attemptId:directory.attemptId,collectionId:directory.collectionId}));
check('new reviewer differs in observed natural person and binds exact policy',policy.author.personId!==policy.reviewer.personId&&
  equal(review.reviewer,policy.reviewer)&&review.policyOriginalId===actual.policy.id&&review.policyDigest===actual.policy.bodyDigest);
check('publisher account and employee stay separate and match actual D material',
  policy.publisher.accountId===directory.materialActor.body.accountId&&
  policy.publisher.employeeId===directory.materialActor.body.employeeId&&
  policy.publisher.employeeId===source.prepared.body.actualInspectorId);
const expected=[['author','initial_publication.schema_author'],['review','initial_publication.schema_review'],
  ['publish','initial_result.publish_local'],['history','initial_result.read_published_history']];
for(const [key,purpose]of expected){const d=actual.purposeGrants[key];assert.equal(d.body.purpose,purpose);
  assert.equal(d.body.namespace,policy.namespace);assert.equal(d.body.policyOriginalId,actual.policy.id);
  assert.equal(d.body.policyReviewId,actual.policyReview.id);assert.equal(d.body.formalInspectionSubmit,false);}
check('four genuinely new LOCAL purpose originals bind one new reviewed policy',true);
check('NULL approval binding explicitly belongs to reviewed LOCAL initial policy',policy.transportApprovalBindingRef===null&&
  policy.localInitialOnly===true&&policy.globalApprovalExemption===false&&policy.formalInspectionSubmit===false);
const B=actual.logicalRequest,n=source.prepared.nativeRequest,x=readFixedPublicationSchema('logicalRequest');
check('actual complete logical request satisfies exact finite original role',validateSchema(x.schema,B,{base:x.base}).valid===true);
check('complete logical request preserves prepared key/business/payload/account and required false',
  B.idempotencyKey===n.idempotencyKey&&B.business.actorId===policy.publisher.accountId&&
  B.business.captureDependentProofsAllowed===false&&equal(B.business.business,{businessDate:n.businessDate,reason:n.reason,payload:n.payload}));
check('logical canonical bytes and full digest recompute',equal(actual.logicalEncoding,encodeBirthJSON(B)));
check('admission binds actual source, prepared bytes and exact full B',
  actual.admission.materialDigest===encodeBirthJSON(directory).digest&&
  actual.admission.preparedBodyDigest===source.prepared.encoding.digest&&
  actual.admission.logicalRequestDigest===encodeBirthJSON(B).digest&&
  actual.admission.bundleVersion==='3'&&actual.admission.publishLocalPurposeVerified===true&&
  actual.admission.qualityCASAuthority===false);
check('physical complete inspection counts unchanged from35 and across36',equal(actual.physicalBefore,actual.physicalAfter)&&
  equal(actual.physicalBefore,read('initial-result-qualified-source-actual-read.json').physicalAfter));
check('no result-domain input, result submission or command instance registered',actual.normalizedInputCreated===false&&
  actual.resultSetSubmitted===false&&actual.instanceDocumentsRegistered===false&&actual.wholePackageComplete===false);
const file=new URL('initial-publication-actual-bootstrap-independent-check.json',dir);
fs.writeFileSync(file,JSON.stringify({scope:'actual36 archived policy/Schema/source correspondence; no capability restoration or result transaction proof',
  actualFileSHA256:createHash('sha256').update(fs.readFileSync(new URL('initial-publication-actual-bootstrap.json',dir))).digest('hex'),
  checks,passed:checks.length,currentOwnerCapabilityRestored:false,resultSetSubmitted:false},null,2)+'\n');
console.log(JSON.stringify({passed:checks.length,file:file.pathname}));

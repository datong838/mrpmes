// Explicit synthetic call-order fixtures. No real Root/method credentials exist.
let epoch=0,issueAllowed=true;
export function revokeAll(){epoch++;}
export function setIssueAllowed(value){issueAllowed=value;epoch++;}
const creds=new WeakMap(),contexts=new WeakMap(),admissions=new WeakSet(),bindings=new WeakSet();
export const log=[];export const physicalReader={};let failAt=0,admitCount=0;
export function credential(tenantId,siteId,purpose,policy='policy-A'){const token={};creds.set(token,{tenantId,siteId,purpose,policy,epoch});return token;}
export function faultAdmission(n){failAt=n;admitCount=0;}
let historicalAllowed=true;const proofSet=new WeakSet();
export function setHistoricalRead(value){historicalAllowed=value;}
export function captureMeasurementPhysicalHistoricalProof(r,c){const p={};proofSet.add(p);log.push('capture-historical');return p;}
export function verifyMeasurementPhysicalHistoricalAccess(r,proof=null){if(proof!==null&&(!proofSet.has(proof)||!historicalAllowed))throw Error('synthetic relevant outcome history gate denied');if(r!==physicalReader)throw Error('fake physical reader');log.push('historical-birth-only');}
export function readMeasurementPhysicalContext(){log.push('physical-current');return {tenantId:'11111111-1111-4111-8111-111111111111',siteId:'11111111-1111-4111-8111-111111111111'};}
export function readMeasurementReceiverContext(token,purpose){const c=creds.get(token);if(!c||c.purpose!==purpose||c.epoch!==epoch||purpose==='receive_original_value'&&!issueAllowed)throw Error('exact purpose mismatch');const out={...c,grant:{body:{policyOriginalId:c.policy}},observedAt:'2026-10-28T04:00:02.000000Z',accountId:'11111111-1111-4111-8111-111111111111',employeeId:'11111111-1111-4111-8111-111111111111',personId:'11111111-1111-4111-8111-111111111111'};contexts.set(out,token);log.push('read-context:'+purpose+':'+c.tenantId);return out;}
export function verifyMeasurementReceiverContext(token,c){if(contexts.get(c)!==token)throw Error('foreign context');log.push('verify-context:'+c.purpose);}
export function bindPhysicalObservation(r,c,json){const b={methodRevisionId:'11111111-1111-4111-8111-111111111111',characteristicRevisionId:'11111111-1111-4111-8111-111111111111',observation:JSON.parse(json)};bindings.add(b);log.push('bind');return b;}
export function verifyPhysicalObservationBinding(r,b){if(!bindings.has(b))throw Error('fake binding');log.push('verify-binding');}
export function readMeasurementMethodAdmission(token,r){admitCount++;if(failAt===admitCount)throw Error('synthetic member admission failure');const a={request:r};admissions.add(a);log.push('method-admit');return a;}
export function verifyMeasurementMethodAdmission(token,a){if(!admissions.has(a))throw Error('fake admission');log.push('method-verify');}

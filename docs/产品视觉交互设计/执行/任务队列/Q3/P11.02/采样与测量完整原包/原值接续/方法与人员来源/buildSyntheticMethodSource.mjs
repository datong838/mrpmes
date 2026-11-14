// Executable LOCAL evidence lifecycle only. Never reconstructs a physical owner.
import {randomUUID} from 'node:crypto';
import * as M from './measurementMethodSource.mjs';
export function buildSyntheticMethodSource(options={}) {
  if(Object.hasOwn(options,'scope'))return buildObservedMethodSource(options);
  const {numberDomain='nonnegative',valueKind='numeric',requiresInstrument=valueKind==='numeric'}=options;
  const id=()=>randomUUID(),tenantId=id(),siteId=id(),at='2026-10-29T04:00:00.000000Z',until='2026-10-30T00:00:00.000000Z';
  const {authority}=M.createMeasurementMethodAuthority({tenantId,siteId,observedAt:at});
  const scope={tenantId,siteId},supports={};
  for(const purpose of ['identity_evidence','sop','characteristic_basis','instrument_basis','calibration_certificate'])supports[purpose]=M.registerMeasurementSupport(authority,{key:'support/'+purpose,body:{...scope,purpose,statement:'EXPLICIT SYNTHETIC LOCAL supporting evidence; no enterprise issuer assertion: '+purpose,observedAt:at}});
  const people={};
  for(const name of ['author','reviewer','receiver','measurer'])people[name]=M.registerMeasurementIdentity(authority,{key:'identity/'+name,body:{...scope,accountId:id(),employeeId:id(),personId:id(),validFrom:at,validUntil:until,identityEvidenceOriginalId:supports.identity_evidence.id}});
  const policy=M.declareMeasurementSourcePolicy(authority,{key:'new-local-policy',authorIdentityId:people.author.id,reviewerIdentityId:people.reviewer.id,receiverIdentityIds:[people.receiver.id],readerIdentityIds:[people.receiver.id],measurerIdentityIds:[people.measurer.id],expiresAt:until});
  const issue=(name,purpose,actor=false)=>M[actor?'issueMeasurementMethodActor':'issueMeasurementMethodReader'](authority,{identityOriginalId:people[name].id,purpose,expiresAt:until})[actor?'actor':'reader'];
  const author=issue('author','author_method_material',true),reviewer=issue('reviewer','review_method_material',true),receiveReader=issue('receiver','receive_original_value'),readReader=issue('receiver','read_original');
  for(const role of ['characteristic','instrument','method','calibration']){
    M.transitionMeasurementMethodSchema(author,{key:role+'/declare',role,action:'declare',expectedVersion:'0'});
    M.transitionMeasurementMethodSchema(reviewer,{key:role+'/check',role,action:'check',expectedVersion:'1'});
    M.transitionMeasurementMethodSchema(reviewer,{key:role+'/activate',role,action:'activate',expectedVersion:'2'});
  }
  const ids={methodRevisionId:id(),characteristicRevisionId:id(),characteristicId:id(),instrumentId:id(),calibrationRevisionId:id(),uomId:id(),samplePieceUomId:id()};
  const bodies={
    characteristic:{...scope,characteristicRevisionId:ids.characteristicRevisionId,characteristicId:ids.characteristicId,valueKind,numberDomain:valueKind==='numeric'?numberDomain:null,uomId:valueKind==='numeric'?ids.uomId:null,basisOriginalId:supports.characteristic_basis.id},
    instrument:{...scope,instrumentId:ids.instrumentId,instrumentCode:'LOCAL-INSTRUMENT-1',instrumentName:'Synthetic registered instrument',basisOriginalId:supports.instrument_basis.id},
    method:{...scope,methodRevisionId:ids.methodRevisionId,methodCode:'LOCAL-METHOD-1',revisionNo:1,methodName:'Synthetic independently reviewed method',destructive:false,sharingAllowed:true,samplePieceUomId:ids.samplePieceUomId,applicableValueKinds:[valueKind],windowPolicyCode:'LOCAL-MEASURED-AT-1',requiresInstrument,sopOriginalId:supports.sop.id,characteristicRevisionIds:[ids.characteristicRevisionId],instrumentIds:requiresInstrument?[ids.instrumentId]:[]},
    calibration:{...scope,calibrationRevisionId:ids.calibrationRevisionId,instrumentId:ids.instrumentId,revisionNo:1,validFrom:at,validUntil:until,unitRanges:[{uomId:ids.uomId,lowerLimit:numberDomain==='signed'?'-10.000001':'0',upperLimit:'100.000001'}],certificateOriginalId:supports.calibration_certificate.id}
  },originals={};
  for(const role of ['characteristic','instrument','method','calibration']){
    originals[role]=M.registerMeasurementMethodMaterial(author,{key:'material/'+role,role,body:bodies[role]});
    const referenceId={characteristic:ids.characteristicRevisionId,instrument:ids.instrumentId,method:ids.methodRevisionId,calibration:ids.calibrationRevisionId}[role];
    M.reviewMeasurementMethodMaterial(reviewer,{key:'review/'+role,role,referenceId,action:'approved',reason:'Actual independent LOCAL synthetic review; no formal161 approval claim'});
  }
  const request={methodRevisionId:ids.methodRevisionId,characteristicRevisionId:ids.characteristicRevisionId,actualMeasurerId:people.measurer.body.employeeId,measuredAt:at,valueKind,purpose:'receive_original_value',...(requiresInstrument?{instrumentId:ids.instrumentId,calibrationRevisionId:ids.calibrationRevisionId}:{}),...(valueKind==='numeric'?{uomId:ids.uomId,numericValue:'1.000001',numericDomain:numberDomain}:{})};
  return {authority,author,reviewer,receiveReader,readReader,issue,people,supports,policy,ids,bodies,originals,request,scope,at,until,boundary:M.measurementMethodSourceBoundary};
}

// Uses explicit observed root/material values; never imports or mutates a Root
// owner. All new records are LOCAL, even when references match a physical frame.
export function buildObservedMethodSource(o){
  const required=['scope','clock','identities','characteristic','instrument','method','calibration','supportStatements'];
  for(const k of required)if(!Object.hasOwn(o,k))throw Error('external observation requires explicit '+k);
  const {scope,clock}=o;
  for(const k of ['authoredAt','observedAt','measuredAt','validUntil'])if(!Object.hasOwn(clock,k))throw Error('explicit clock.'+k+' required');
  const {authority}=M.createMeasurementMethodAuthority({...scope,observedAt:clock.authoredAt}),supports={},people={};
  for(const purpose of ['identity_evidence','sop','characteristic_basis',...(o.instrument===null?[]:['instrument_basis']),...(o.calibration===null?[]:['calibration_certificate'])]){
    if(!Object.hasOwn(o.supportStatements,purpose))throw Error('complete explicit supporting statement required: '+purpose);
    supports[purpose]=M.registerMeasurementSupport(authority,{key:'observed/support/'+purpose,body:{...scope,purpose,statement:o.supportStatements[purpose],observedAt:clock.authoredAt}});
  }
  for(const name of ['author','reviewer','receiver','measurer']){
    const b=o.identities[name];if(!b)throw Error('explicit identity observation required: '+name);
    const fields=['accountId','employeeId','personId','validFrom','validUntil'];
    if(Object.keys(b).length!==fields.length||!fields.every(k=>Object.hasOwn(b,k)))throw Error('exact identity declared fields required');
    const existing=Object.values(people).find(p=>fields.every(k=>p.body[k]===b[k]));
    people[name]=existing??M.registerMeasurementIdentity(authority,{key:'observed/identity/'+name,body:{...scope,...b,identityEvidenceOriginalId:supports.identity_evidence.id}});
  }
  const policy=M.declareMeasurementSourcePolicy(authority,{key:'observed/new-local-policy',authorIdentityId:people.author.id,reviewerIdentityId:people.reviewer.id,receiverIdentityIds:[people.receiver.id],readerIdentityIds:[people.receiver.id],measurerIdentityIds:[people.measurer.id],expiresAt:clock.validUntil});
  const issue=(name,purpose,actor=false)=>M[actor?'issueMeasurementMethodActor':'issueMeasurementMethodReader'](authority,{identityOriginalId:people[name].id,purpose,expiresAt:clock.validUntil})[actor?'actor':'reader'];
  const author=issue('author','author_method_material',true),reviewer=issue('reviewer','review_method_material',true),receiveReader=issue('receiver','receive_original_value'),readReader=issue('receiver','read_original');
  for(const role of ['characteristic','instrument','method','calibration']){
    M.transitionMeasurementMethodSchema(author,{key:'observed/'+role+'/declare',role,action:'declare',expectedVersion:'0'});
    M.transitionMeasurementMethodSchema(reviewer,{key:'observed/'+role+'/check',role,action:'check',expectedVersion:'1'});
    M.transitionMeasurementMethodSchema(reviewer,{key:'observed/'+role+'/activate',role,action:'activate',expectedVersion:'2'});
  }
  const bodies={
    characteristic:{...scope,...o.characteristic,basisOriginalId:supports.characteristic_basis.id},
    instrument:o.instrument===null?null:{...scope,...o.instrument,basisOriginalId:supports.instrument_basis.id},
    method:{...scope,...o.method,sopOriginalId:supports.sop.id},
    calibration:o.calibration===null?null:{...scope,...o.calibration,certificateOriginalId:supports.calibration_certificate.id}
  },originals={};
  const refs={characteristic:bodies.characteristic.characteristicRevisionId,instrument:bodies.instrument?.instrumentId,method:bodies.method.methodRevisionId,calibration:bodies.calibration?.calibrationRevisionId};
  for(const role of ['characteristic','instrument','method','calibration']){
    if(bodies[role]===null)continue;
    originals[role]=M.registerMeasurementMethodMaterial(author,{key:'observed/material/'+role,role,body:bodies[role]});
    M.reviewMeasurementMethodMaterial(reviewer,{key:'observed/review/'+role,role,referenceId:refs[role],action:'approved',reason:'New LOCAL review of explicit observed material metadata; no re-signing of Root/formal published roles'});
  }
  M.advanceMeasurementSourceTime(authority,clock.observedAt);
  const c=bodies.characteristic,m=bodies.method,request={methodRevisionId:m.methodRevisionId,characteristicRevisionId:c.characteristicRevisionId,actualMeasurerId:people.measurer.body.employeeId,measuredAt:clock.measuredAt,valueKind:c.valueKind,purpose:'receive_original_value',...(m.requiresInstrument?{instrumentId:bodies.instrument.instrumentId,calibrationRevisionId:bodies.calibration.calibrationRevisionId}:{}),...(c.valueKind==='numeric'?{uomId:c.uomId,numericDomain:c.numberDomain,...(Object.hasOwn(o,'numericValue')?{numericValue:o.numericValue}:{})}:{})};
  return {authority,author,reviewer,receiveReader,readReader,issue,people,supports,policy,bodies,originals,request,scope,clock,externalObservation:true,rootOwnerAccepted:false,rootBindingsVerified:false,boundary:M.measurementMethodSourceBoundary};
}

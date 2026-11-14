import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import * as P from './measurementPhysicalReader.v3.mjs';
import * as R from './receivedMeasurementOriginals.mjs';
import * as M from './方法与人员来源/measurementMethodSource.mjs';
import {buildObservedMethodSource} from './方法与人员来源/buildSyntheticMethodSource.mjs';
import * as O from '../离线候选/本地测量工作单元3/actualOutcomeOriginalRegistry.mjs';
import {addPhysicalMicros} from '../离线候选/physicalClock.mjs';

export async function runJointScenario({prefix,Root,outputDirectory}){
  outputDirectory=new URL('retained-reception-02/',outputDirectory);
  if(fs.existsSync(outputDirectory))throw Error('保留已有受理子会话运行，不重复出生');
  fs.mkdirSync(outputDirectory);
  const report={scope:'same genuine Root read-only physical joins + explicitly new LOCAL material authority + received original ledger; not formal161 method adoption or result submission',checks:[],passed:false};
  const save=()=>fs.writeFileSync(new URL('joint-reception-progress.json',outputDirectory),JSON.stringify(report,null,2)+'\n');
  const check=(name,fn)=>{fn();report.checks.push(name);save();console.log(JSON.stringify({jointCheck:name}));};
  const reader=P.createMeasurementPhysicalReader(prefix.state,prefix.birthKey);
  const physical=P.readMeasurementPhysicalContext(reader);
  const rootView=Root.localPhysicalBirthView(prefix.state),source=rootView.source;
  const fixed=source.method.body.method,instrument=source.method.body.instrument;
  const criterion=source.plan.body.sources.find(s=>s.characteristicRevisionId===physical.facts[0].coverage[0].requirement.characteristicRevisionId);
  const actors=source.identity.body.actors;
  const person=a=>Object.fromEntries(['accountId','employeeId','personId','validFrom','validUntil'].map(k=>[k,a[k]]));
  const first=physical.facts.find(f=>f.physicalSourceEligible),measuredAt=addPhysicalMicros(first.startedAt,1000n);
  const authoredAt=addPhysicalMicros(first.startedAt,-1000000n),observedAt=addPhysicalMicros(first.startedAt,10000n);
  const newCalibrationId=randomUUID();
  const localDefinition={
    scope:{tenantId:physical.tenantId,siteId:physical.siteId},
    clock:{authoredAt,observedAt,measuredAt,validUntil:fixed.window.to},
    identities:{author:person(actors.reporter),reviewer:person(actors.reviewer),receiver:person(actors.collector),measurer:person(actors.operator)},
    characteristic:{characteristicRevisionId:criterion.characteristicRevisionId,characteristicId:criterion.characteristicId,
      valueKind:criterion.valueKind,numberDomain:criterion.numberDomain,uomId:criterion.uomId},
    instrument:{instrumentId:instrument.id,instrumentCode:'LOCAL-RECEIVE-INSTRUMENT-REFERENCE',instrumentName:'新LOCAL材料引用的原物理器具'},
    method:{methodRevisionId:fixed.id,methodCode:'LOCAL-RECEIVE-METHOD-REFERENCE',revisionNo:1,
      methodName:'新LOCAL接收材料；固定SOP引用，非原582全文或历史发布证明',
      destructive:fixed.destructive,sharingAllowed:fixed.sharingAllowed,samplePieceUomId:fixed.samplePieceUomId,
      applicableValueKinds:fixed.valueKinds,windowPolicyCode:'LOCAL-RECEIVE-MEASURED-AT',requiresInstrument:fixed.requiresInstrument,
      characteristicRevisionIds:[criterion.characteristicRevisionId],instrumentIds:fixed.instrumentIds},
    calibration:{calibrationRevisionId:newCalibrationId,instrumentId:instrument.id,revisionNo:1,
      validFrom:authoredAt,validUntil:fixed.window.to,unitRanges:[{uomId:criterion.uomId,lowerLimit:'0',upperLimit:'10.000000'}]},
    supportStatements:{identity_evidence:JSON.stringify({kind:'explicit LOCAL identity observations and new purpose policy; old physical duties not reused',actors:source.identity.body.actors}),
      sop:fixed.sop.body,characteristic_basis:JSON.stringify(source.plan.body),instrument_basis:JSON.stringify(source.method.body.instrument),
      calibration_certificate:'EXPLICIT NEW LOCAL synthetic calibration definition [0,10.000000]; new reference, not original Root certificate or inferred NULL limits'},
    numericValue:'1.250000'
  };
  report.materialBoundary={rootFixedMethodReference:fixed.id,newCalibrationId,
    rootOriginalCalibrationId:instrument.calibration.id,
    extraMethodCodeNameRevisionAreNewLocalDefinitions:true,originalRootMetadataOverwritten:false,
    fullFixedMethodOriginalAdopted:false,formal161MethodSourceVerified:false};save();
  const method=buildObservedMethodSource(localDefinition);
  const runtime=R.createReceivedMeasurementRuntime({physicalReader:reader,receiveMethodReader:method.receiveReader,readMethodReader:method.readReader});
  const owner=runtime.owner,authority=runtime.authority;
  prefix.retainedValueReception={physicalReader:reader,methodSource:method,runtime,localDefinition};
  for(const [action,expectedVersion]of [['declare','0'],['check','1'],['activate','2']])R.transitionReceivedMeasurementSchema(owner,{action,expectedVersion});
  const beforeWorld=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const measurement=(fact,i)=>({characteristicId:criterion.characteristicId,sampleNo:i+1,valueKind:'numeric',numericValue:'1.250000',
    uomId:criterion.uomId,measuredAt:addPhysicalMicros(fact.startedAt,1000n),instrumentId:instrument.id,calibrationRevisionId:newCalibrationId,
    actualMeasurerId:actors.operator.employeeId,clientObservationKey:'local-received-'+(i+1),valueOrigin:{kind:'manual_entry'},
    physicalOrigin:{attemptPieceId:fact.attemptPieceId,pieceOutcomeId:fact.pieceOutcomeId,attemptCoverageIds:fact.coverage.map(c=>c.attemptCoverageId)}});
  const batch=(items,key)=>({schemaVersion:R.receivedMeasurementBoundary.version,tenantId:physical.tenantId,
    sourceSystem:'LOCAL-EXPLICIT-MANUAL-ORIGINALS-RETAINED-02',sourceKey:key,reason:'新LOCAL原值原件；物理已知成员，未提交结果或判定',items});
  const known=physical.facts.filter(f=>f.physicalSourceEligible),unknown=physical.facts.find(f=>!f.physicalSourceEligible);
  check('whole batch with one unknown member publishes no input or receipt',()=>{
    assert.throws(()=>R.receiveMeasurementOriginal(owner,{key:'blocked-whole',json:JSON.stringify(batch([
      {recordKey:'known',measurement:measurement(known[0],0)},{recordKey:'unknown',measurement:measurement(unknown,1)}],'blocked-source'))}));
    assert.equal(R.inspectReceivedMeasurementRuntime(authority).inputCount,0);
  });
  const body=batch(known.map((fact,i)=>({recordKey:'record-'+(i+1),measurement:measurement(fact,i)})),'actual-local-source-1');
  R.setReceivedMeasurementTransport(authority,'lost');
  const lost=R.receiveMeasurementOriginal(owner,{key:'receive/original-1',json:JSON.stringify(body)});
  check('actual original committed once despite lost response',()=>{assert.equal(lost.status,'unknown');assert.equal(R.inspectReceivedMeasurementRuntime(authority).inputCount,1);});
  R.setReceivedMeasurementTransport(authority,'notfound');
  check('notfound retains same original key and pending',()=>{const r=R.readReceivedMeasurementByKey(owner,lost.key);assert.equal(r.status,'unknown');assert.equal(R.inspectReceivedMeasurementRuntime(authority).pending,true);});
  M.setMeasurementSourceAccess(method.authority,{readAllowed:false});
  check('withdrawn purpose denies original query without consuming pending',()=>{assert.throws(()=>R.readReceivedMeasurementByKey(owner,lost.key));assert.equal(R.inspectReceivedMeasurementRuntime(authority).pending,true);});
  M.setMeasurementSourceAccess(method.authority,{readAllowed:true});
  check('restoration does not revive old reader grants',()=>assert.throws(()=>R.readReceivedMeasurementByKey(owner,lost.key)));
  R.renewReceivedMeasurementReaders(owner,{receiveMethodReader:method.issue('receiver','receive_original_value'),readMethodReader:method.issue('receiver','read_original')});
  R.setReceivedMeasurementTransport(authority,'normal');
  const original=R.readReceivedMeasurementByKey(owner,lost.key);
  check('new genuine credentials recover first same-key receipt',()=>{assert.equal(original.status,'completed');assert.equal(original.original.body.items.length,3);assert.equal(R.inspectReceivedMeasurementRuntime(authority).inputCount,1);});
  const item=R.readReceivedMeasurementItem(owner,original.original.id,'record-1');
  check('exact registered input and recordKey produce branded original item',()=>{R.verifyReceivedMeasurementItem(owner,item);assert.equal(item.measurement.numericValue,'1.250000');assert.throws(()=>R.verifyReceivedMeasurementItem(owner,JSON.parse(JSON.stringify(item))));});
  check('stable original source key cannot be duplicated with another command key',()=>assert.throws(()=>R.receiveMeasurementOriginal(owner,{key:'duplicate-source',json:JSON.stringify(body)})));
  const reused=JSON.parse(JSON.stringify(body.items[0].measurement));
  reused.clientObservationKey='new-submission-key';reused.sampleNo=20;
  reused.valueOrigin={kind:'received_input',inputRevisionId:original.original.id,recordKey:'record-1'};
  check('received input preserves facts while submission keys may change',()=>{
    const r=R.receiveMeasurementOriginal(owner,{key:'receive/reuse',json:JSON.stringify(batch([{recordKey:'reused',measurement:reused}],'explicit-reused-source-2'))});assert.equal(r.status,'completed');
  });
  const altered=JSON.parse(JSON.stringify(reused));altered.numericValue='1.250001';
  check('changed received value is refused without a partial original',()=>{assert.throws(()=>R.receiveMeasurementOriginal(owner,{key:'changed-received',json:JSON.stringify(batch([{recordKey:'changed',measurement:altered}],'changed-source'))}));assert.equal(R.inspectReceivedMeasurementRuntime(authority).inputCount,2);});
  O.setActualOutcomeCurrent(prefix.outcomeAuthority,{readAllowed:false});
  check('birth remains readable while exact outcome source withdrawal hides received originals',()=>{assert.equal(Root.readLocalPhysicalBirthOriginal(prefix.state,prefix.birthKey).status,'completed');assert.throws(()=>R.readReceivedMeasurementByKey(owner,lost.key));assert.throws(()=>R.verifyReceivedMeasurementItem(owner,item));});
  O.setActualOutcomeCurrent(prefix.outcomeAuthority,{readAllowed:true});
  check('restored outcome history rereads original bytes',()=>assert.deepEqual(R.readReceivedMeasurementByKey(owner,lost.key),original));
  M.setMeasurementSourceAccess(method.authority,{issueAllowed:false});
  R.renewReceivedMeasurementReadAccess(owner,method.issue('receiver','read_original'));
  check('lost write with genuine read-only renewal can read originals',()=>{assert.equal(R.readReceivedMeasurementByKey(owner,lost.key).status,'completed');assert.throws(()=>R.receiveMeasurementOriginal(owner,{key:'no-write',json:JSON.stringify(batch(body.items,'new-no-write'))}));});
  check('received original ledger never mutates the physical world',()=>assert.deepEqual(Root.inspectLocalPhysicalBirthUnit(prefix.controller),beforeWorld));
  fs.writeFileSync(new URL('actual-received-original-and-receipt.json',outputDirectory),JSON.stringify(original,null,2)+'\n');
  fs.writeFileSync(new URL('actual-received-schemas.json',outputDirectory),JSON.stringify(R.readReceivedMeasurementSchemas(owner),null,2)+'\n');
  prefix.retainedValueReception.confirmedOriginal=original;
  report.receivedOwnerRetainedInSameProcess=true;
  report.previousRunOwnerNotRestored=true;
  report.passed=true;report.receivedOriginalCount=R.inspectReceivedMeasurementRuntime(authority).inputCount;
  report.physicalWorldUnchanged=true;report.physicalUnknownMembersRemain=2;report.resultSetSubmitted=false;
  report.global139=false;report.full161MethodSourceVerified=false;report.wholePackageComplete=false;save();return report;
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as F from './fixedMethodOriginalBridge.mjs';
import * as M from './方法与人员来源/measurementMethodSource.mjs';
import {buildObservedMethodSource} from './方法与人员来源/buildSyntheticMethodSource.mjs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
import * as Old from './receivedMeasurementOriginals.mjs';

export async function runJointScenario({prefix,Root,outputDirectory}){
  const out=new URL('fixed-method-bridge-04/',outputDirectory);
  if(fs.existsSync(out))throw Error('保留既有固定方法接合结果');fs.mkdirSync(out);
  const retained=prefix.retainedValueReception;
  assert.ok(retained,'必须沿真实保留受理子会话继续，不能导入归档');
  const {physicalReader,methodSource:method,localDefinition}=retained;
  const result={scope:'same retained Root and registered LOCAL method source; exact fixed-original/SOP bridge and guarded new LOCAL reception',checks:[],passed:false};
  const save=()=>fs.writeFileSync(new URL('result.json',out),JSON.stringify(result,null,2)+'\n');
  const check=(name,run)=>{run();result.checks.push(name);save();console.log(JSON.stringify({fixedMethodCheck:name}));};
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const reader=F.createFixedMethodOriginalReader(prefix.state,prefix.birthKey);
  const readToken=method.issue('receiver','read_original');
  const request={...method.request,purpose:'read_original'};
  const admission=M.readMeasurementMethodAdmission(readToken,request);
  const binding=F.bindFixedMethodOriginal(reader,readToken,admission);
  check('exact source/SOP ids and full original digests are kept separately from LOCAL identities',()=>{
    assert.equal(binding.fixedMethodOriginal.methodRevisionId,request.methodRevisionId);
    assert.notEqual(binding.fixedMethodOriginal.id,binding.localMethodOriginal.id);
    assert.notEqual(binding.fixedSOPOriginal.id,binding.localSOPSupport.id);
    assert.equal(binding.fixedKnownMethodProjectionVerified,true);assert.equal(binding.sopOriginalBridgeVerified,true);
    assert.equal(binding.fullFixedMethodOriginalAdopted,false);
  });
  check('cloned bridge cannot verify as a current private binding',()=>assert.throws(()=>F.verifyFixedMethodOriginalBinding(reader,readToken,JSON.parse(JSON.stringify(binding)))));
  const altered=(change)=>{
    const definition=JSON.parse(JSON.stringify(localDefinition));change(definition);
    const other=buildObservedMethodSource(definition);
    const a=M.readMeasurementMethodAdmission(other.readReader,{...other.request,purpose:'read_original'});
    return()=>F.bindFixedMethodOriginal(reader,other.readReader,a);
  };
  check('a genuinely approved LOCAL material cannot change destructive semantics under the same method UUID',()=>assert.throws(altered(d=>{d.method.destructive=true;d.method.sharingAllowed=false;})));
  check('a genuinely approved LOCAL material cannot change sharing policy under the same UUID',()=>assert.throws(altered(d=>d.method.sharingAllowed=!d.method.sharingAllowed)));
  check('different SOP text with the same method reference is rejected',()=>assert.throws(altered(d=>d.supportStatements.sop+=' 非原SOP附加内容')));
  check('signed characteristic cannot replace the fixed nonnegative domain',()=>assert.throws(altered(d=>d.characteristic.numberDomain='signed')));
  const originalCalibration=Root.localPhysicalBirthView(prefix.state).source.method.body.instrument.calibration.id;
  check('missing original calibration limits cannot be filled by a LOCAL same-id definition',()=>assert.throws(altered(d=>d.calibration.calibrationRevisionId=originalCalibration)));
  M.setMeasurementSourceAccess(method.authority,{issueAllowed:true});
  const receiveToken=method.issue('receiver','receive_original_value'),newReadToken=method.issue('receiver','read_original');
  Old.renewReceivedMeasurementReaders(retained.runtime.owner,{receiveMethodReader:receiveToken,readMethodReader:newReadToken});
  const receiver=R.createReceivedMeasurementRuntime({physicalReader,fixedMethodReader:reader,receiveMethodReader:receiveToken,readMethodReader:newReadToken});
  for(const [action,expectedVersion]of [['declare','0'],['check','1'],['activate','2']])R.transitionReceivedMeasurementSchema(receiver.owner,{action,expectedVersion});
  const liveOriginal=Old.readReceivedMeasurementByKey(retained.runtime.owner,'receive/original-1');
  const body=JSON.parse(JSON.stringify(liveOriginal.original.body));
  body.sourceSystem='LOCAL-FIXED-METHOD-BRIDGE-03';body.sourceKey='new-local-declaration-03';
  body.reason='新LOCAL原值声明；沿现有真实Root并增加固定方法/SOP父桥，不重签先前受理回执';
  const received=R.receiveMeasurementOriginal(receiver.owner,{key:'receive/fixed-method-03',json:JSON.stringify(body)});
  check('new original receipt includes a branded fixed-method bridge for every item',()=>{
    assert.equal(received.status,'completed');assert.equal(received.original.sourceChecks.length,3);
    for(const item of received.original.sourceChecks){assert.equal(item.fixedMethodOriginalBridge.fixedKnownMethodProjectionVerified,true);assert.equal(item.fixedMethodOriginalBridge.sopOriginalBridgeVerified,true);}
  });
  check('fixed-method bridge and reception leave actual physical world unchanged',()=>assert.deepEqual(Root.inspectLocalPhysicalBirthUnit(prefix.controller),before));
  prefix.retainedFixedMethodReception={reader,receiver,method,physicalReader,received};
  fs.writeFileSync(new URL('actual-received-original.json',out),JSON.stringify(received,null,2)+'\n');
  fs.writeFileSync(new URL('actual-fixed-method-binding.json',out),JSON.stringify(binding,null,2)+'\n');
  result.passed=true;result.receivedChildRetained=true;result.full161MethodSourceVerified=false;
  result.resultSetSubmitted=false;result.wholePackageComplete=false;save();return result;
}

import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {decodeOriginalValueDraft as decode,encodeOriginalValueDraft as encode} from './originalValueDraftCodec.mjs';
const u='11111111-1111-4111-8111-111111111111';
const base={characteristicId:u,sampleNo:1,valueKind:'numeric',numericValue:'1.250000',uomId:u,
  measuredAt:'2026-10-28T04:00:01.001001Z',instrumentId:u,calibrationRevisionId:u,
  actualMeasurerId:u,clientObservationKey:'local-structure-only',valueOrigin:{kind:'manual_entry'},
  physicalOrigin:{attemptPieceId:u,pieceOutcomeId:u,attemptCoverageIds:[u]}};
const clone=x=>JSON.parse(JSON.stringify(x));
const checks=[];
function yes(name,run){run();checks.push({name,passed:true});}
function reject(name,mutate){yes(name,()=>{const value=clone(base);mutate(value);assert.throws(()=>decode('measurement',JSON.stringify(value)));});}
yes('exact decimal text retained without floating conversion',()=>assert.equal(encode('measurement',base).body.numericValue,'1.250000'));
yes('negative signed value accepted in exact dedicated branch',()=>{const v=clone(base);delete v.numericValue;v.signedNumericValue='-0.125000';assert.equal(encode('measurement',v).body.signedNumericValue,'-0.125000');});
reject('excess decimal scale rejected',v=>v.numericValue='1.0000001');
reject('excess integer precision rejected',v=>v.numericValue='100000000000000');
reject('numeric JSON number cannot replace decimal string',v=>v.numericValue=1.25);
reject('negative value not allowed in nonnegative branch',v=>v.numericValue='-1');
reject('signed and nonnegative branches cannot both be present',v=>v.signedNumericValue='1');
reject('numeric cannot carry a boolean value',v=>v.booleanValue=false);
reject('measurement missing actual measurer rejected',v=>delete v.actualMeasurerId);
reject('future measurement id is an extra field',v=>v.measurementId=u);
reject('duplicate coverage rejected',v=>v.physicalOrigin.attemptCoverageIds.push(u));
reject('physical source requires actual outcome id',v=>delete v.physicalOrigin.pieceOutcomeId);
reject('received origin cannot omit recordKey',v=>v.valueOrigin={kind:'received_input',inputRevisionId:u});
yes('received origin exact input and record key retained structurally only',()=>{const v=clone(base);v.valueOrigin={kind:'received_input',inputRevisionId:u,recordKey:'record-2'};assert.deepEqual(encode('measurement',v).body.valueOrigin,v.valueOrigin);});
reject('manual origin cannot fabricate receipt fields',v=>v.valueOrigin.receiptId=u);
reject('invalid calendar day rejected',v=>v.measuredAt='2026-02-30T04:00:01.001001Z');
reject('sample number is not a string',v=>v.sampleNo='1');
reject('calibration cannot occur without paired instrument',v=>delete v.instrumentId);
yes('boolean false retained with no numeric unit',()=>{const v=clone(base);v.valueKind='boolean';delete v.numericValue;delete v.uomId;v.booleanValue=false;assert.equal(encode('measurement',v).body.booleanValue,false);});
reject('non numeric unit rejected',v=>{v.valueKind='boolean';delete v.numericValue;v.booleanValue=false;});
yes('duplicate JSON keys refused before validation',()=>assert.throws(()=>decode('measurement','{"sampleNo":1,"sampleNo":2}')));
yes('caller data object cannot bypass text admission',()=>assert.throws(()=>decode('measurement',base)));
yes('prototype keys are not declared roles',()=>{for(const role of ['__proto__','constructor','toString','valueOf'])assert.throws(()=>decode(role,'{"notASixRole":true}'));});
yes('role coercion and string wrapper are refused',()=>{assert.throws(()=>decode(new String('measurement'),JSON.stringify(base)));assert.throws(()=>decode({toString(){throw Error('must not run');}},JSON.stringify(base)));});
yes('no source admission fabricated by successful structure',()=>{const b=encode('measurement',base).boundary;assert.equal(b.sourceVerified,false);assert.equal(b.producerIssued,false);assert.equal(b.resultSetSubmitted,false);});
const files=['originalValueDraftCodec.mjs','originalValueSchema.mjs','准确合同读核/原值接续六角色全文.json'];
const result={scope:'modern measured draft original-shape precision/origin/exclusivity checks; other five role instances not yet covered',passed:true,checks,
  sourcePins:files.map(file=>({file,sha256:createHash('sha256').update(fs.readFileSync(new URL(file,import.meta.url))).digest('hex')})),
  standardEngine:false,sourceAdmission:false,resultSetSubmitted:false,wholePackageComplete:false};
fs.writeFileSync(new URL('draft-codec-checks-02.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:true,checks:checks.length}));

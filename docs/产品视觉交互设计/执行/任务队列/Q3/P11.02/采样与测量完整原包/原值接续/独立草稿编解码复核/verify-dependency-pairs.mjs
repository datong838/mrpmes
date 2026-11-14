import fs from 'node:fs';
import {encodeOriginalValueDraft as encode} from '../originalValueDraftCodec.mjs';
const u='11111111-1111-4111-8111-111111111111',checks=[];
for(const kind of ['text','boolean','evidence'])for(const pair of ['none','instrument','calibration','both']){
 const v={characteristicId:u,sampleNo:1,valueKind:kind,measuredAt:'2026-10-28T04:00:01.001001Z',actualMeasurerId:u,clientObservationKey:'dependency-only',valueOrigin:{kind:'manual_entry'},physicalOrigin:{attemptPieceId:u,pieceOutcomeId:u,attemptCoverageIds:[u]}};
 if(kind==='text')v.textValue='observed';if(kind==='boolean')v.booleanValue=false;if(kind==='evidence')v.evidenceRevisionIds=[u];
 if(['instrument','both'].includes(pair))v.instrumentId=u;if(['calibration','both'].includes(pair))v.calibrationRevisionId=u;
 let result,error;try{result=encode('measurement',v);}catch(e){error={message:e.message,validation:e.validation};}
 const expected=pair==='none'||pair==='both';checks.push({kind,pair,expectedAccept:expected,accepted:!!result,passed:!!result===expected,...(error?{error}:{}),...(result?{pairedValuesPreserved:result.body.instrumentId===v.instrumentId&&result.body.calibrationRevisionId===v.calibrationRevisionId}: {})});
}
fs.writeFileSync(new URL('dependency-pair-results.json',import.meta.url),JSON.stringify({scope:'non-numeric conditional independence: optional pair, not numeric required rejection',passed:checks.every(c=>c.passed),checks},null,2)+'\n');console.log(JSON.stringify({passed:checks.every(c=>c.passed),checks:checks.length}));

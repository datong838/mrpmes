import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import {executeLocalEngineeringMethodChecker} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodValidation.js';
const d='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/同父检验标准实际接续-20261031';
const original=JSON.parse(zlib.gunzipSync(fs.readFileSync(d+'/方法第1修订实际签发原件.json.gz')).toString());
const at=performance.now();const actual=executeLocalEngineeringMethodChecker(original.checker,original.head.validation.capture.capture_body);assert.deepEqual(actual,original.head.validation.diagnostic);assert.equal(actual.outcome,'passed');assert.equal(actual.checks.length,5);assert(actual.checks.every(x=>x.outcome==='passed'));
fs.writeFileSync(d+'/方法原采集离线复算.json',JSON.stringify({passed:true,scope:'pure checker re-execution using actual page-exported capture and checker schemas; no owner/permission restoration, no rerun of business publish, no enterprise qualification',elapsedMs:performance.now()-at,methodId:original.head.formal.method.id,reportId:original.head.validation.report.id,checks:actual.checks.map(x=>({code:x.code,outcome:x.outcome})),sourceNodes:original.head.validation.capture.capture_body.sourceArchive.nodes.length},null,2)+'\n');console.log('actual captured method checker replay passed');

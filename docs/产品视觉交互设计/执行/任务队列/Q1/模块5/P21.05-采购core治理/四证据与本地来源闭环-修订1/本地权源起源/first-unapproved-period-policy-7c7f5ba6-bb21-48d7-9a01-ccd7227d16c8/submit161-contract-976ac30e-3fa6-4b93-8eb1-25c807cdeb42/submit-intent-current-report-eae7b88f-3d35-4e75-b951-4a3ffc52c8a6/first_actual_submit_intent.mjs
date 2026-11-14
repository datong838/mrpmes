import fs from 'node:fs';
import {createActualSubmit161TargetReportFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/first-unapproved-period-policy-7c7f5ba6-bb21-48d7-9a01-ccd7227d16c8/submit161-contract-976ac30e-3fa6-4b93-8eb1-25c807cdeb42/target-L%E7%9C%9F%E5%AE%9Efixture-21f626bf-0dd9-422f-85fc-d64515bd627c/create_submit161_target_report_fixture.mjs";
const out="/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u6267\u884c/\u4efb\u52a1\u961f\u5217/Q1/\u6a21\u57575/P21.05-\u91c7\u8d2dcore\u6cbb\u7406/\u56db\u8bc1\u636e\u4e0e\u672c\u5730\u6765\u6e90\u95ed\u73af-\u4fee\u8ba21/\u672c\u5730\u6743\u6e90\u8d77\u6e90/first-unapproved-period-policy-7c7f5ba6-bb21-48d7-9a01-ccd7227d16c8/submit161-contract-976ac30e-3fa6-4b93-8eb1-25c807cdeb42/submit-intent-current-report-eae7b88f-3d35-4e75-b951-4a3ffc52c8a6";
console.log('fixture-start',new Date().toISOString());
try {
 const f=await createActualSubmit161TargetReportFixture(); console.log('fixture-ready',new Date().toISOString());
 const r=f.reports.writer.execute(f.owner,f.request,f.captured.frame,f.readProof); console.log('report-executed',r.status);
 const report=f.reports.host.inspect().rows.draft_validation_report[0]; f.actualReportId=report.id;
 const fact=f.reports.reader.captureCurrentFact(f.owner,f.request.idempotencyKey,report.id,f.readProof);
 fs.writeFileSync(out+'/first-current-report-fact.json',JSON.stringify({status:'passed',reportId:report.id,fact},null,2));
 console.log('fact-captured',fact.observationDigest);
 const {createSubmitAuthorityFixture}=await import("file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/first-unapproved-period-policy-7c7f5ba6-bb21-48d7-9a01-ccd7227d16c8/submit161-contract-976ac30e-3fa6-4b93-8eb1-25c807cdeb42/submit-authority-fixture-37e730c2-9d6b-48c8-9018-2e5e482e9d60/create_submit_authority_fixture.mjs");
 const authority=await createSubmitAuthorityFixture({f}); console.log('authority-ready');
 const {createSubmitIntentFixture}=await import(new URL('./create_submit_intent_fixture.mjs',import.meta.url));
 const fixture=await createSubmitIntentFixture({f,authorityFixture:authority});
 console.log('intent-helper-ready');
 const intent=fixture.source.writer.freeze(fixture.owner,fixture.input);
 fs.writeFileSync(out+'/first-actual-submit-intent.json',JSON.stringify({status:'passed',intent,inspection:fixture.source.host.inspect()},null,2)); console.log('intent-frozen',intent.status);
} catch(error) {fs.writeFileSync(out+'/first-actual-failure.json',JSON.stringify({error:String(error),stack:error.stack},null,2));console.error(error);process.exitCode=1;}

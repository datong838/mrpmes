import fs from 'node:fs/promises';
const domain=new URL('../../../../../../交互原型/src/domains/',import.meta.url);
const payroll=await import(new URL('payrollCalculation/payrollCase.mjs',domain));
const pub=await import(new URL('payrollSettlement/publicationCase.mjs',domain));
const {localPublicationSchemas}=await import(new URL('payrollSettlement/publicationLocalSchemas.mjs',domain));
let parent=payroll.createPayrollCase();parent=payroll.transitionPayrollCase(parent,'dispute');parent=await payroll.executePayrollCase(parent,await payroll.preparePayrollCase(parent,payroll.initialPayrollCaseInput(parent)));
let s=await pub.createPublicationCase(()=>parent);s=await pub.submitPublicationReview(s,{businessDate:'2026-10-28',reason:'本地完整工资发布原件核验'});
function actor(role){return pub.publicationView(s).accounts.find(a=>a.role===role&&!a.name.includes('同自然人'));}
s=pub.transitionPublicationCase(s,'actor',actor('validator').id);s=await pub.validatePublicationReview(s,{reason:'逐行独立核完当前全部争议及责任来源',exceptionLineIds:pub.publicationReviewOriginal(s).snapshot.original.run.lines.map(l=>l.id)});s=pub.transitionPublicationCase(s,'actor',actor('approver').id);s=await pub.approvePublicationReview(s,'第三自然人批准本地完整责任');s=pub.transitionPublicationCase(s,'actor',actor('author').id);s=await pub.executePublication(s,{loseResponse:true});const key=pub.publicationView(s).attempts[0].key;s=pub.lookupPublication(s,key);
const original=pub.publicationOriginal(s,key,true),review=pub.publicationReviewOriginal(s),verification=await pub.verifyFrozenPublicationOriginal(original),out=new URL('./',import.meta.url);
for(const[name,body]of Object.entries({'Node独立新会话完整发布原件.json':{evidenceScope:'Node fresh synthetic owner; NOT live IAB12 owner or browser validation',original,review,verification},'LOCAL发布codec.schema.json':localPublicationSchemas}))await fs.writeFile(new URL(name,out),JSON.stringify(body,null,2));
console.log(JSON.stringify(verification));

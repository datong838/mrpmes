// No real source token, business owner, Root, or HTTP. Archived ordinary data only.
import fs from 'node:fs';const root=new URL('../../联合受理-01/',import.meta.url);const archived=JSON.parse(fs.readFileSync(new URL('result-candidate-bridge-actual-read.json',root))),boot=JSON.parse(fs.readFileSync(new URL('result-declaration-source-actual-bootstrap.json',root)));
let physical=structuredClone(archived.physical),originals=[];export let reads=0;let deny=false;
export const physicalReader={syntheticOnly:true},source={readers:{declare_missing:{},read_result_declarations:{}}};
export function configure({p=physical,items=originals,denied=false}={}){physical=structuredClone(p);originals=items;deny=denied;}
export function currentPhysical(){return structuredClone(physical);}
export function readMeasurementPhysicalContext(){if(deny)throw Error('synthetic denied');reads++;return structuredClone(physical);}
export function verifyMeasurementPhysicalContext(){if(deny)throw Error('synthetic denied');}
export function readResultDeclarationContext(){if(deny)throw Error('synthetic denied');return{tenantId:physical.tenantId,siteId:physical.siteId,inspectionId:physical.inspectionId,attemptId:physical.attemptId,identity:boot.people.responsible,role:boot.role,policy:boot.policy};}
export function verifyResultDeclarationContext(){if(deny)throw Error('synthetic denied');}
export function readResultDeclarationDirectory(){if(deny)throw Error('synthetic denied');return{missingOriginals:originals};}
export function project(json){const i=JSON.parse(json),p=physical,c=readResultDeclarationContext(),f=p.facts.find(f=>f.pieceId===i.pieceId);const item={characteristicId:f.coverage[0].requirement.characteristicId,reasonCode:i.reasonCode,reason:i.reason,attemptedAt:i.attemptedAt,scope:'sample',sampleNo:i.sampleNo,clientObservationKey:i.clientObservationKey,valueOrigin:{kind:'manual_entry'},actualResponsibleEmployeeId:c.identity.body.employeeId,responsibleRoleId:c.role.id,unmeasuredOrigins:f.coverage.map(o=>({kind:'linked',criterionSourceId:o.criterionSourceId,sampleUseId:o.sampleUseId,attemptCoverageId:o.attemptCoverageId,pieceOutcomeId:f.pieceOutcomeId}))};return{tenantId:p.tenantId,siteId:p.siteId,inspectionId:p.inspectionId,attemptId:p.attemptId,policyOriginalId:c.policy.id,declaredByIdentityId:c.identity.id,roleOriginalId:c.role.id,item};}

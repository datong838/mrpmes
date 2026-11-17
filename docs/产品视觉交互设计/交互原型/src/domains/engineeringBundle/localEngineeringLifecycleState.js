// 工程包生命周期的共享状态与纯工具：写侧（发布/提交/评审/撤回）与读侧（接收岗位读取）
// 必须共用同一份 owners / observe，否则读取拿到的不是同一个 owner 观察结果。
// 单独成文件的目的：让「接收岗位读取」这条链不再把校验器实现（约 1.8MB JSON）打进包。
import {readLocalEngineeringCohortSource,readLocalEngineeringCohortDraftHeads,readLocalEngineeringCohortQualityPublicationInput} from './localEngineeringCohortSource.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';

export const owners=new WeakMap();
const frozenValues=new WeakSet();
export const uid=()=>crypto.randomUUID();
export const copy=x=>structuredClone(x);
export const same=(a,b)=>canonical(a)===canonical(b);
export const freeze=x=>{if(x&&typeof x==='object'&&!frozenValues.has(x)){Object.values(x).forEach(freeze);Object.freeze(x);frozenValues.add(x);}return x;},fail=(state,issues=[])=>({ok:false,state,issues});
export const workflowFrame=heads=>heads?digest({cohortId:heads.cohortId,workflowEpoch:heads.workflowEpoch,rows:heads.rows}):null;
export function observe(p){if(!p.reader)return {readable:false,current:false};const source=readLocalEngineeringCohortSource(p.sourceReader);if(!source)return {readable:false,current:false};const heads=readLocalEngineeringCohortDraftHeads(p.sourceReader),workflowCurrent=!!heads&&workflowFrame(heads)===p.acceptedWorkflowFrame,qualityInput=p.snapshot?.qualityPublicationInput,currentQualityInput=qualityInput?readLocalEngineeringCohortQualityPublicationInput(p.sourceReader,qualityInput.originalQualityInput.applicabilityPolicy.revisionId):null,qualityInputCurrent=!qualityInput||currentQualityInput===qualityInput||same(currentQualityInput,qualityInput);return {readable:true,workflowCurrent,current:qualityInputCurrent&&source.current===true&&source.state==='current_received'&&!!source.currentSourceFrameDigest&&workflowCurrent,source,frame:{cohortId:source.record.response.result.cohortId,cohortRequestDigest:source.record.requestDigest,sourceEpoch:source.sourceEpoch,currentSourceFrameDigest:source.currentSourceFrameDigest}};}

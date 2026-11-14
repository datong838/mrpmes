import assert from 'node:assert/strict';
import fs from 'node:fs';import crypto from 'node:crypto';
import {createActualCurrentActorFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/create_actual_current_actor_fixture.mjs";
import {createSharedGenericAuthorityFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/shared-origin-generic-fixture-7cec52e7-2246-45a6-9171-dee2a71d2de8/create_shared_generic_authority_fixture.mjs";
import {assertActualGenericDraftAuthorityCurrentFrameAt as pure} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreGenericDraftAuthorityCurrentFrame.js";
import {qualifyActualLocalAuthorityCurrentFrame as oldQualify} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js";
const product="/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u4ea4\u4e92\u539f\u578b/src/domains/configurationGovernance", names=['coreGenericDraftAuthorityGenesisRoute.js','coreGenericDraftAuthorityTargetMaterials.js','coreGenericDraftAuthoritySemanticSource.js','coreGenericDraftAuthorityCurrentFrame.js','coreGenericDraftAuthorityPermissionSource.js'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),pins=()=>Object.fromEntries(names.map(n=>[n,sha(fs.readFileSync(product+'/'+n))]));
const before=pins(),checks=[],evidence=[];let error=null;
function check(name,fn){const detail=fn();checks.push({name,pass:true,...(detail?{detail}:{})});return detail;}
async function realm(){const actor=await createActualCurrentActorFixture();return {actor,s:await createSharedGenericAuthorityFixture({actorFixture:actor})};}
function reject(fn,regex){let caught;try{fn();}catch(e){caught=e.message;}assert(caught,'unexpected acceptance');if(regex)assert.match(caught,regex);return caught;}
function oldFinal(a,s,frame){return oldQualify(s.oldCommon,frame);}
try{
 const {actor,s}=await realm(),g=s.collectGeneric(),old=oldFinal(actor,s,s.oldBefore.frame);let callbacks=0;
 s.setTargetClockHook(()=>callbacks++);s.setSemanticClockHook(()=>callbacks++);s.setSemanticAllocationHook(()=>callbacks++);s.targetFixture.setClockHook(()=>callbacks++);actor.f.setReaderHook(()=>callbacks++);actor.f.setClockHook(()=>callbacks++);
 const q=check('baseline_same_origin_final_then_pure_zero_callbacks',()=>{const q=pure(s.commonFrame,g.frame,old.evaluatedAt);assert.equal(callbacks,0);return q;});
 check('clone_actual_frame_rejected_zero_callbacks',()=>{const reason=reject(()=>pure(s.commonFrame,{...g.frame},old.evaluatedAt));assert.equal(callbacks,0);return reason;});
 check('facade_actual_service_rejected_zero_callbacks',()=>{const reason=reject(()=>pure({...s.commonFrame},g.frame,old.evaluatedAt));assert.equal(callbacks,0);return reason;});
 check('before_capture_and_exact_expiry_rejected',()=>{reject(()=>pure(s.commonFrame,g.frame,'2026-10-28T04:59:59.000000Z'));reject(()=>pure(s.commonFrame,g.frame,q.validUntil));assert.equal(callbacks,0);});
 actor.f.setReaderHook(null);actor.f.setClockHook(null);s.setTargetClockHook(null);s.setSemanticClockHook(null);s.targetFixture.setClockHook(null);
 let total=0;actor.f.setReaderHook(()=>total++);oldFinal(actor,s,s.oldBefore.frame);actor.f.setReaderHook(null);assert(total>0);
 let hits=0;const id=s.targetFixture.inputs.localPermissions.at(-1).id,cap=s.permissionSource.host.managementCapability;
 actor.f.setReaderHook(()=>{if(++hits===total)s.permissionSource.host.withdraw(cap,id);});
 const after=oldFinal(actor,s,s.oldBefore.frame);actor.f.setReaderHook(null);assert.equal(hits,total);
 check('provider_withdraw_at_calibrated_last_old_reader_same_call_rejected',()=>({lastReader:total,oldFinalAt:after.evaluatedAt,reason:reject(()=>pure(s.commonFrame,g.frame,after.evaluatedAt))}));
 s.permissionSource.host.restore(cap,id);
 check('provider_ABA_old_frame_remains_rejected',()=>reject(()=>pure(s.commonFrame,g.frame,after.evaluatedAt)));
 const fresh=s.collectGeneric(),later=oldFinal(actor,s,s.oldBefore.frame);
 check('provider_restore_fresh_frame_works',()=>{pure(s.commonFrame,fresh.frame,later.evaluatedAt);});
 for(const kind of ['root','registry','semantic']){
   const {actor:a,s:r}=await realm(),c=r.collectGeneric();let count=0;a.f.setReaderHook(()=>count++);oldFinal(a,r,r.oldBefore.frame);a.f.setReaderHook(null);assert(count>0);let at=0;
   a.f.setReaderHook(()=>{if(++at===count){if(kind==='root')r.targetFixture.controller.host.revoke();if(kind==='registry')r.registry.close();if(kind==='semantic')r.semanticSource.host.close(r.semanticSource.host.managementCapability);}});
   const last=oldFinal(a,r,r.oldBefore.frame);a.f.setReaderHook(null);assert.equal(at,count);let ports=0;r.setTargetClockHook(()=>ports++);r.setSemanticClockHook(()=>ports++);a.f.setReaderHook(()=>ports++);
   check(kind+'_withdraw_at_last_old_reader_rejected_pure_zero_callbacks',()=>{const reason=reject(()=>pure(r.commonFrame,c.frame,last.evaluatedAt));assert.equal(ports,0);return {lastReader:count,reason};});
   evidence.push({kind,sameIdentity:r.inspectPublicSetup().actualIdentityOriginReused,oldFinalAt:last.evaluatedAt});
 }
 check('cross_realm_frame_rejected',()=>reject(()=>pure(s.commonFrame,Object.freeze({}),later.evaluatedAt)));
}catch(e){error={message:e.message,stack:e.stack};}
const after=pins();const out=new URL('./independent-'+crypto.randomUUID()+'.json',import.meta.url);fs.writeFileSync(out,JSON.stringify({scope:'conditional same-origin observation; no standalone fresh identity, IAM allow, checker/report or joint resource composer claim',before,after,sourceStable:JSON.stringify(before)===JSON.stringify(after),checks,evidence,error},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({output:out.href,total:checks.length,error}));

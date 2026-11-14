// Isolated test double only: no production authority or source claim.
const handles=new WeakMap();
export function newTestFence(){const h=Object.freeze({kind:'test-only'});handles.set(h,{allowed:true,epoch:0});return h;}
export function setTestProductIdentity(h,value){handles.get(h).productIdentity=value;}
export function setTestFence(h,allowed){const s=handles.get(h);s.allowed=allowed;s.epoch++;}
export function readPlanningEngineeringHandoff(h){const s=handles.get(h);return !s||!s.allowed?{ok:false}:{ok:true,identity:{tenantId:'00000000-0000-4000-8000-000000000001',conversionId:'00000000-0000-4000-8000-000000000002',productIdentity:s.productIdentity,roots:{spec:{id:'00000000-0000-4000-8000-000000000003',expectedVersion:'1'}}},recipientEpoch:s.epoch,sourceFrameDigest:'test-frame'};}

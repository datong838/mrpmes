export let p={allowed:true,committed:false,reads:0,exec:0,resolve:null};
export function reset(){p={allowed:true,committed:false,reads:0,exec:0,resolve:null};}
export function readInitialResultPublicationWorld(){p.reads++;if(!p.allowed)throw Error('synthetic current history revoked');return {worldRevision:p.committed?1:0,commandCount:p.committed?1:0};}
export function readInitialResultPublicationByKey(c,key){if(!p.allowed)throw Error('synthetic revoked');return p.committed?{status:'completed',key,record:{protectedOriginal:'SECRET'},installed:{documents:['SECRET']}}:{status:'not_found',key};}
export function executeInitialResultPublication(c,req){p.exec++;p.request=req;return new Promise(r=>p.resolve=r);}
export function retryInitialResultPhysicalObservationSync(){if(!p.allowed)throw Error('revoked');return {status:'complete'};}

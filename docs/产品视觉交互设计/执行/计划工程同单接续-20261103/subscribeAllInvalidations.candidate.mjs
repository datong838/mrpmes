// Only composes supplied subscriptions. It cannot attest that the list covers
// all relevant owners, authority changes, or time boundaries.
export function subscribeAllInvalidations(subscribeSources,onInvalidation){
 if(!Array.isArray(subscribeSources)||!subscribeSources.length||typeof onInvalidation!=='function'||subscribeSources.some(x=>typeof x!=='function'))return null;
 let active=true,registering=true,invalidated=false;const stops=[];
 const cleanup=()=>{while(stops.length){try{stops.pop()();}catch{/* Other subscriptions still need cleanup. */}}};
 const invalidate=()=>{if(!active||invalidated)return;invalidated=true;if(!registering)cleanup();try{onInvalidation();}catch{/* Source authority is independent of a view callback. */}};
 try{
  for(const subscribe of subscribeSources){if(invalidated)break;const stop=subscribe(invalidate);if(typeof stop!=='function'){active=false;cleanup();return null;}stops.push(stop);}
 }catch{active=false;cleanup();return null;}
 registering=false;
 if(invalidated){active=false;cleanup();return null;}
 return ()=>{if(!active)return;active=false;cleanup();};
}

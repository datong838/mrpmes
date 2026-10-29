const clone=x=>JSON.parse(JSON.stringify(x));
const units=x=>{if(typeof x!=='string'||!/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(x))throw Error('原材料数量无效');return BigInt(x.split('.')[0])*1000000n+BigInt((x.split('.')[1]||'').padEnd(6,'0'));};
const decimal=x=>{const f=(x%1000000n).toString().padStart(6,'0').replace(/0+$/,'');return (x/1000000n).toString()+(f?'.'+f:'');};
export function applyProductionReleaseFacts(body,ledger){
 if(!body||!ledger?.releases?.length)return body;
 const x=clone(body),releases=ledger.releases.filter(r=>r.productionOrderId===body.productionOrderId);
 for(const release of releases){
  for(const assignment of release.assignments){const op=x.operations.find(o=>o.id===assignment.workOperationId);if(op){op.state='scheduled';op.scheduleAssignmentId=assignment.id;}}
  for(const booking of release.bookings){const resource=x.resources.find(r=>r.id===booking.resourceId);if(resource){resource.bookings.push(clone(booking));resource.constraintsEpoch=(BigInt(resource.constraintsEpoch)+1n).toString();}}
  for(const reservation of release.reservations){if(reservation.balanceId===x.material.balanceId){x.material.reservationPredicate.rows.push({id:reservation.id,quantity:reservation.reservedQuantity});x.material.otherReserved=decimal(units(x.material.otherReserved)+units(reservation.reservedQuantity));}}
 }
 x.material.available=decimal(units(x.material.quantity)-units(x.material.otherReserved));x.localReleaseVersion=ledger.version;if(units(x.material.available)<units(x.material.recipe.requiredQuantity)){x.complete=false;x.issues=[...x.issues,'本单已安排并预留材料，当前剩余量不足以再次按原整量冻结；请核原安排，不重新派工。'];}return x;
}

export function productionReleaseTotals(release){const m=release.currentRead.current.material,reserved=release.reservations.reduce((n,x)=>n+units(x.reservedQuantity),0n),total=units(m.otherReserved)+reserved;return {reserved:decimal(reserved),otherReserved:m.otherReserved,totalReserved:decimal(total),stock:m.quantity,available:decimal(units(m.quantity)-total)};}

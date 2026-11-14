import {isOwnedMeasurementRoot,localPhysicalBirthView} from '../本地测量工作单元3/physicalMeasurementUnit.mjs';
import {clone,same} from '../physicalCodec.mjs';
const must=(v,m)=>{if(!v)throw Error(m);};

/** Prepare the established Root3 public representation without changing that
 * pinned reader's source. Current authorization comes from its genuine reader,
 * including every successor gate in the proposed world. No call remains after
 * publication; fields and the already materialized public response are data.
 */
export function prepareReconciliationPublication(s,v,next,record,mode){
 must(isOwnedMeasurementRoot(s,v)&&next!==v.world&&next.revision===v.world.revision+1,'actual private Root and one next world required');
 must(record.kind==='reconcile'&&next.commands.get(record.key)===record&&same(next.aggregate,record.aggregate)&&mode===v.mode,'exact installed reconciliation proposal required');
 const before=localPhysicalBirthView(s);must(before.owner===v.owner&&before.rawReadable===true&&before.generation===v.generation,'genuine current Root3 read authority required');
 for(const gate of next.commandReadGates.values())gate();
 const history=[...v.history],lost=mode==='lost',pending=lost?{kind:'reconcile',key:record.key,requestDigest:record.requestDigest}:null;
 if(!lost&&!history.some(h=>h.key===record.key))history.push({kind:record.kind,key:record.key,receiptId:record.packet.R.receipt.receiptId,at:record.at,localProfile:record.packet.metadata.version});
 const generation=v.generation+1,confirmationEpoch=v.confirmationEpoch+1,confirmedAggregate=clone(lost?v.confirmedAggregate:next.aggregate),notice=lost?'归约原结果待核；保留已确认旧头，只查本次原键。':'同一原包已确认；完整L/T/E/R按原字节保留。';
 const fields={world:next,at:record.at,history,actionConfirmations:new Map(),reserveConfirmation:null,startConfirmation:null,outcomeConfirmation:null,cancelConfirmation:null,reconcileConfirmation:null,inFlight:null,error:'',pending,generation,confirmationEpoch,confirmedDigest:null,confirmedAggregate,notice};
 must(Object.keys(fields).every(name=>{const d=Object.getOwnPropertyDescriptor(v,name);return !d||Object.hasOwn(d,'value')&&d.writable===true;}),'publication targets must be ordinary writable private data fields');
 const publicView={...before,at:record.at,generation,confirmation:false,pending:pending?clone(pending):null,error:'',notice,aggregate:clone(confirmedAggregate),history:clone(history),reserveConfirmation:null,measurementConfirmations:{}};
 return Object.freeze({fields,publicView});
}

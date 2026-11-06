import assert from 'node:assert/strict';
import {collectAuxReturnCoreScope} from './subcontractAuxReturnCoreScope.js';
import {AUX_SUPPLY_CORE_FIELDS,encodeAuxSupplyCore} from './subcontractAuxSupplyCore.js';
import {AUX_CONSUMPTION_CORE_FIELDS,encodeAuxConsumptionCore} from './subcontractAuxConsumptionCore.js';
import {AUX_RETURN_CORE_FIELDS,encodeAuxReturnCore} from './subcontractAuxReturnCore.js';
const copy=x=>structuredClone(x),u=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
function fixture(){
 let sequence=1,current=true;const originals=new Map();
 const row=fields=>Object.fromEntries(fields.map(k=>[k,k==='quantity'?'5.000000':k==='included_in_price'?false:['created_at','effective_at'].includes(k)?'2026-10-29T01:02:03.000004Z':k==='origin_event_key'?'原事件😀完整':u(sequence++)]));
 const supply=row(AUX_SUPPLY_CORE_FIELDS);Object.assign(supply,{native_fact_kind:'supply',ownership_kind:'self',ownership_party_id:null,lot_id:null});
 const second=copy(supply);second.id=u(sequence++);second.origin_event_key='第二供料';
 const fact=row(AUX_CONSUMPTION_CORE_FIELDS);Object.assign(fact,{kind:'consume',original_consumption_id:null,source_supply_id:supply.id});
 const returned=row(AUX_RETURN_CORE_FIELDS);returned.source_supply_id=second.id;
 for(const [r,encode]of [[supply,encodeAuxSupplyCore],[second,encodeAuxSupplyCore],[fact,encodeAuxConsumptionCore],[returned,encodeAuxReturnCore]]){const v=encode(r);originals.set(r.id,{reference:{id:r.id,contentSchemaRevisionId:u(sequence++),contentDigest:v.digest},bytes:v.bytes});}
 const read=id=>copy(originals.get(id)),input={supplies:[second,supply],facts:[fact],returns:[returned],readSupply:read,readFact:read,readReturn:read,isCurrent:()=>current};
 return{input,originals,setCurrent:value=>current=value};
}
const checks=[];function check(name,run){run();checks.push({name,result:'pass'});}
check('all two supplies, consumption and return use actual canonical original bytes and exact candidate wrappers',()=>{const f=fixture(),r=collectAuxReturnCoreScope(f.input);assert.equal(r.state,'complete_core_set');assert.equal(r.supplyCores.length,2);assert.equal(r.factCores.length,1);assert.equal(r.returnCores.length,1);for(const v of [...r.supplyCores,...r.factCores,...r.returnCores]){assert.equal(v.bytes,f.originals.get(v.reference.id).bytes);assert.deepEqual(Object.keys(v),['reference','codec','bytes','body']);}assert.equal(r.supplyCores[0].body.included_in_price,false);});
check('missing any supplier supply core refuses the complete set',()=>{const f=fixture();f.originals.delete(f.input.supplies[1].id);assert.equal(collectAuxReturnCoreScope(f.input).state,'incomplete');});
check('existing return without real return core reader is incomplete, never freshly encoded',()=>{const f=fixture();f.input.readReturn=()=>null;assert.equal(collectAuxReturnCoreScope(f.input).reason,'actual_original_missing');});
check('core digest tampering and current fixed-column drift are refused',()=>{for(const mutate of [f=>{f.originals.get(f.input.facts[0].id).bytes+='x';},f=>{f.input.facts[0].quantity='4.000000';}]){const f=fixture();mutate(f);assert.equal(collectAuxReturnCoreScope(f.input).state,'incomplete');}});
check('duplicate entity and wrong core entity cannot be hidden by a Map overwrite',()=>{const f=fixture();f.input.supplies.push(copy(f.input.supplies[0]));assert.equal(collectAuxReturnCoreScope(f.input).reason,'duplicate_entity');const g=fixture();g.input.readFact=()=>copy(g.originals.get(g.input.supplies[0].id));assert.equal(collectAuxReturnCoreScope(g.input).state,'incomplete');});
check('current owner lost during last return original read refuses the entire assembled set',()=>{const f=fixture(),read=f.input.readReturn;f.input.readReturn=id=>{const r=read(id);f.setCurrent(false);return r;};const r=collectAuxReturnCoreScope(f.input);assert.equal(r.reason,'current_owner_changed');assert.deepEqual(r.supplyCores,[]);});
check('no-fact no-return scope requires no fabricated original; output copy cannot change saved bytes',()=>{const f=fixture();f.input.facts=[];f.input.returns=[];const r=collectAuxReturnCoreScope(f.input);assert.equal(r.state,'complete_core_set');assert.deepEqual(r.factCores,[]);r.supplyCores[0].reference.contentDigest='x';assert.notEqual(collectAuxReturnCoreScope(f.input).supplyCores[0].reference.contentDigest,'x');});
console.log(JSON.stringify({result:'pass',scope:'pure actual-core collection contract fixture only; no SourceSnapshot, ReturnDomain, M1 qualification, posting or UI acceptance',checks,boundaries:{writeAdmission:false,nativeAdmission:false,fullTaskAccepted:false}}));

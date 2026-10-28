import {sha256} from '../../shared/localDigest.js';
import {decimal,display} from '../materialConversion/conversionLedgerModel.js';
const books=new WeakMap(),id=()=>crypto.randomUUID(),copy=x=>structuredClone(x),version=()=>({id:id(),expectedVersion:'9007199254741003'});
export const receiveTargetPatterns=Object.freeze({parent_child_availability_create:'新父余额、子余额与可用行',child_availability_create:'已有父余额，新子余额与可用行',availability_create:'已有父子余额，新可用行',all_existing:'已有父子余额与可用行'});
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===[...keys].sort().join(',');
const piece=s=>typeof s==='string'&&/^[1-9][0-9]*$/.test(s)&&BigInt(s)<=9223372036854775807n?BigInt(s):null;
const measured=ref=>({documentRevisionId:ref.id,contentDigest:ref.contentDigest});
export function openReceiveDimensions({unit,rawLot,outputLot,custodyBalance,source}){
 const token=Object.freeze({}),o={unit,rawLot,outputLot,raw:{parent:copy(custodyBalance),balance:version(),availability:version(),groupId:id(),reservation:{parent:version(),dimension:version()},physical:'40',unreserved:'30',reserved:'10',pieces:'20'},processed:{parent:version(),balance:version(),availability:version(),groupId:id(),attributable:'8',originalNegative:'20',currentPhysical:'0'},outputGroupId:id(),recognitionPolicyId:id(),targets:{}};
 o.raw.ref=source('raw_dimension_observation',{lotId:rawLot,uomId:unit,parentBalance:o.raw.parent,dimensionBalance:o.raw.balance,dimensionBalanceParentId:o.raw.parent.id,availability:o.raw.availability,availabilityDimensionBalanceId:o.raw.balance.id,groupId:o.raw.groupId,physicalNative:'40',pieceCount:'20',lengthMm:'2000',unreservedNative:'30',ownerReservedNative:'10',ownerReservation:o.raw.reservation,meaning:'具名量测2kg/根，仅本原群组；原料实返保原群组和限制'});
 o.processed.ref=source('original_processed_dimension_mapping',{lotId:rawLot,uomId:unit,originalParent:o.processed.parent,originalDimensionBalance:o.processed.balance,originalAvailability:o.processed.availability,groupId:o.processed.groupId,originalNegativeNative:'20',originalNegativePieces:'10',unattributedNative:'8',unattributedPieces:'4',currentPhysicalNative:'0',meaning:'原投入维度映射；待归属8不是当前库存8，不再负库存或重用旧预约'});
 o.outputRef=source('processed_output_dimension_measurement',{lotId:outputLot,uomId:unit,nativeQuantity:'9',pieceCount:'3',lengthMm:'3000',existingMeasuredGroupId:o.outputGroupId,recognitionPolicyRevisionId:o.recognitionPolicyId,meaning:'独立产出量测9kg/3根，不套原料2kg/根，也不自动把差额造损耗'});
 for(const mode of ['processed','unprocessed'])for(const pattern of Object.keys(receiveTargetPatterns)){
  const target={pattern,destination:id(),bucketIdentityDigest:null,parent:version(),balance:version(),availability:version()};
  const identity={destinationLocationId:target.destination,lotId:mode==='unprocessed'?rawLot:outputLot,uomId:unit,quality:mode==='unprocessed'?'preserve_original_restrictions':'hold'};target.bucketIdentityDigest=sha256(JSON.stringify(identity));const ref=source('target_bucket_observation',{mode,pattern,localBucketIdentity:identity,localBucketDigest:target.bucketIdentityDigest,digestScope:'具名local JSON身份；非原后端canonical准入',destinationLocationId:target.destination,lotId:mode==='unprocessed'?rawLot:outputLot,uomId:unit,parent:pattern==='parent_child_availability_create'?null:target.parent,child:['availability_create','all_existing'].includes(pattern)?target.balance:null,availability:pattern==='all_existing'?target.availability:null,meaning:'各pattern为不同具名目标位置，分别核已有行/缺行；不是同一bucket四种相矛盾现状'});target.ref=ref;o.targets[mode+':'+pattern]=target;
 }
 books.set(token,o);return token;
}
export function receiveDimensionView(token){const o=books.get(token);return o?{raw:copy(o.raw),processed:copy(o.processed),outputGroupId:o.outputGroupId,outputMeasurement:copy(o.outputRef),targets:copy(o.targets),meaning:'私有具名维度原观察；不是正式库存行、目录、预约或质量批准'}:null;}
export function inspectReceiveDimensions(token,input){
 const o=books.get(token),errors=[],dimensions=[],used={reserved:0n,unreserved:0n,processed:0n};if(!o)return{errors:['维度原owner不可核'],dimensions:null,outputDimension:null};
 if(input.dimensionMode==='native_only')return{errors:[],dimensions:input.allocations.map(()=>({dimensionMode:'native_only'})),outputDimension:null};
 if(input.dimensionMode!=='group_managed'||!exact(input.groupTarget,['pattern','choice','pieceCount','clientTargetKey','clientGroupKey']))return{errors:['群组模式或目标字段不完整'],dimensions:null,outputDimension:null};
 const sourceKeys=new Set();
 for(const a of input.allocations){
  if(!a||typeof a!=='object'||Array.isArray(a)){errors.push('维度来源分配不完整');continue;}
  const n=decimal(a.quantity),pc=piece(a.pieceCount),processed=a.physicalEffect==='bind_processed',s=processed?o.processed:o.raw;
  if(n===null||pc===null||n!==pc*decimal('2'))errors.push('原群组须按实际2kg/根量测，根数是正BIGINT字符串；不能套到产出');
  if(typeof a.sourceClientKey!=='string'||[...a.sourceClientKey].length<1||[...a.sourceClientKey].length>128||sourceKeys.has(a.sourceClientKey))errors.push('维度来源原key须1—128字符且逐分配唯一');sourceKeys.add(a.sourceClientKey);
  if(!['reserved','unreserved'].includes(a.reservationKind)||processed&&a.reservationKind!=='unreserved')errors.push('旧加工归属不重新占用/消耗旧预约；新加工或原料实返须核本次实际预约身份');
  if(n!==null){if(processed)used.processed+=n;else if(a.reservationKind==='reserved')used.reserved+=n;else used.unreserved+=n;}
  const reservationBinding=a.reservationKind==='reserved'?{kind:'reserved',parentReservation:copy(o.raw.reservation.parent),dimensionReservation:copy(o.raw.reservation.dimension)}:{kind:'unreserved'};
  dimensions.push({dimensionMode:'group_managed',sourcePicks:[{clientSourceKey:a.sourceClientKey,dimensionBalance:copy(s.balance),availability:copy(s.availability),dimensionGroup:{id:s.groupId,sourceEvidenceDigest:s.ref.contentDigest},nativeQuantity:{value:a.quantity,uomId:o.unit},pieceCount:a.pieceCount,measurementEvidence:measured(s.ref),reservationBinding}]});
 }
 if(used.reserved>decimal(o.raw.reserved)||used.unreserved>decimal(o.raw.unreserved))errors.push('跨分配合计超本owner预约10kg或真实未预约30kg，不拿其它份额替代');
 if(used.processed>decimal(o.processed.attributable))errors.push('旧加工原负投入可新增归属仅8kg/4根，不拿currentPhysical=0补库存或重耗');
 const g=input.groupTarget;if(typeof input.mode!=='string'||!['processed','unprocessed'].includes(input.mode)||typeof g.pattern!=='string'||!Object.hasOwn(receiveTargetPatterns,g.pattern))return{errors:[...errors,'目标模式须准确四枚举字符串，物理模式须原登记值'],dimensions:null,outputDimension:null};
 const target=o.targets[input.mode+':'+g.pattern],pc=piece(g.pieceCount),q=decimal(input.outputQuantity);
 for(const key of ['clientTargetKey','clientGroupKey'])if(typeof g[key]!=='string'||[...g[key]].length<1||[...g[key]].length>128)errors.push('目标/新群组原key须1—128字符');
 if(!target||!['existing_group','new_measured_group'].includes(g.choice))errors.push('目标现状或群组选择未登记');
 if(pc===null||q===null||input.mode==='processed'&&(q!==decimal('9')||pc!==3n)||input.mode==='unprocessed'&&(q!==pc*decimal('2')))errors.push('产出群组量测不配：加工9kg/3根，原料实返保原2kg/根');
 if(input.mode==='unprocessed'&&g.choice!=='existing_group')errors.push('原未加工返还必须保原群组，不创建加工后新群组');
 if(g.choice==='new_measured_group'&&!['parent_child_availability_create','child_availability_create'].includes(g.pattern))errors.push('新增群组不能引用已存在的该群组子余额/可用行');
 if(errors.length)return{errors,dimensions:null,outputDimension:null};
 const state={clientTargetKey:g.clientTargetKey,destinationLocationId:target.destination,bucketIdentityDigest:target.bucketIdentityDigest,targetPattern:g.pattern};
 if(g.pattern!=='parent_child_availability_create')state.parentBalance=copy(target.parent);
 if(['availability_create','all_existing'].includes(g.pattern))state.dimensionBalance=copy(target.balance);
 if(g.pattern==='all_existing')state.availability=copy(target.availability);
 const groupChoice=g.choice==='existing_group'?{kind:'existing_group',group:{id:input.mode==='unprocessed'?o.raw.groupId:o.outputGroupId,sourceEvidenceDigest:input.mode==='unprocessed'?o.raw.ref.contentDigest:o.outputRef.contentDigest}}:{kind:'new_measured_group',clientGroupKey:g.clientGroupKey,lengthMm:'3000',measurementEvidence:measured(o.outputRef),recognitionPolicyRevisionId:o.recognitionPolicyId};
 return{errors:[],dimensions,outputDimension:{dimensionMode:'group_managed',groupTargets:[{clientTargetKey:g.clientTargetKey,targetState:state,groupChoice,nativeQuantity:{value:input.outputQuantity,uomId:o.unit},pieceCount:g.pieceCount}]},summary:{reservedNative:display(used.reserved),unreservedNative:display(used.unreserved),previouslyProcessedAttributionNative:display(used.processed),newInventoryEffect:false}};
}
export function localReturnStockView(token){const o=books.get(token),t=o?.targets['unprocessed:all_existing'];return o&&t?{sourceNative:o.raw.physical,sourcePieces:o.raw.pieces,unreservedNative:o.raw.unreserved,reservedNative:o.raw.reserved,targetNative:t.localNative??'10',targetPieces:t.localPieces??'5',rawGroupId:o.raw.groupId,sourceParent:copy(o.raw.parent),sourceChild:copy(o.raw.balance),sourceAvailability:copy(o.raw.availability),targetParent:copy(t.parent),targetChild:copy(t.balance),targetAvailability:copy(t.availability),targetLocationId:t.destination}:null;}
export function applyLocalUnprocessedDimensions(token,input){
 const o=books.get(token),t=o?.targets['unprocessed:all_existing'],check=o?inspectReceiveDimensions(token,input):null;
 if(!o||!t||check.errors.length||input.mode!=='unprocessed'||input.dimensionMode!=='group_managed'||input.groupTarget.pattern!=='all_existing'||input.groupTarget.choice!=='existing_group'||input.allocations.some(a=>a.physicalEffect!=='return_unprocessed'||a.reservationKind!=='unreserved'))return null;
 const quantity=decimal(input.outputQuantity),pieces=piece(input.groupTarget.pieceCount);if(quantity===null||pieces===null||quantity>decimal(o.raw.unreserved)||quantity>decimal(o.raw.physical)||pieces>BigInt(o.raw.pieces))return null;
 const before=localReturnStockView(token),after={sourceNative:display(decimal(o.raw.physical)-quantity),sourcePieces:String(BigInt(o.raw.pieces)-pieces),unreservedNative:display(decimal(o.raw.unreserved)-quantity),targetNative:display(decimal(t.localNative??'10')+quantity),targetPieces:String(BigInt(t.localPieces??'5')+pieces)};
 const bump=v=>({...v,expectedVersion:String(BigInt(v.expectedVersion)+1n)});o.raw.physical=after.sourceNative;o.raw.pieces=after.sourcePieces;o.raw.unreserved=after.unreservedNative;o.raw.parent=bump(o.raw.parent);o.raw.balance=bump(o.raw.balance);o.raw.availability=bump(o.raw.availability);t.parent=bump(t.parent);t.balance=bump(t.balance);t.availability=bump(t.availability);t.localNative=after.targetNative;t.localPieces=after.targetPieces;
 return{before,after:localReturnStockView(token),quantity:input.outputQuantity,pieces:input.groupTarget.pieceCount};
}
const returnCheckpoints=new WeakMap();
export function captureLocalReturnDimensions(token){const o=books.get(token);if(!o)return null;const checkpoint=Object.freeze({});returnCheckpoints.set(checkpoint,{owner:token,state:copy(o)});return checkpoint;}
export function rollbackLocalReturnDimensions(token,checkpoint){const saved=returnCheckpoints.get(checkpoint);if(saved?.owner!==token)return false;books.set(token,saved.state);returnCheckpoints.delete(checkpoint);return true;}
export function commitLocalReturnDimensions(token,checkpoint){const saved=returnCheckpoints.get(checkpoint);if(saved?.owner!==token)return false;returnCheckpoints.delete(checkpoint);return true;}

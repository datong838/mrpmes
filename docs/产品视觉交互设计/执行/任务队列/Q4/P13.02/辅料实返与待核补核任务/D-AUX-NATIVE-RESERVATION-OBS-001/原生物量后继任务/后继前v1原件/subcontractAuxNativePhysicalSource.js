import {sha256} from '../../shared/localDigest.js';
import {directLocalDigest as digest} from './subcontractDirectCreditLedger.js';
import {auxNative,auxNativeText,auxUtc} from './subcontractAuxSupplyCore.js';

const V='aux-native-physical-source.local.1',MAX=9223372036854775807n,copy=x=>structuredClone(x);
const uuid={type:'string',format:'uuid'},hash={type:'string',pattern:'^[0-9a-f]{64}$'},decimal={type:'string',pattern:'^(?:0|[1-9][0-9]{0,13})\\.[0-9]{6}$'},integer={type:'integer',minimum:0,maximum:Number.MAX_SAFE_INTEGER};
const object=properties=>({type:'object',additionalProperties:false,required:Object.keys(properties),properties}),nullable=x=>({anyOf:[x,{type:'null'}]});
const ref=object({id:uuid,contentSchemaRevisionId:uuid,contentDigest:hash});
const environmentShape=object({ownerId:uuid,tenantId:uuid,actorId:uuid,epoch:integer,readAllowed:{const:true}});
// Selected161 inventory_balance columns, preserved as a complete raw original.
const parentShape=object({id:uuid,tenant_id:uuid,created_at:{type:'string'},updated_at:{type:'string'},row_version:{type:'string',pattern:'^[1-9][0-9]{0,18}$'},location_id:uuid,lot_id:uuid,owner_partner_id:nullable(uuid),operation_type_id:{type:'null'},stock_status:{const:'available'},uom_id:uuid,quantity:{type:'string',pattern:'^(?:0|[1-9][0-9]{0,13})(?:\\.[0-9]{1,6})?$'},piece_count:{type:'null'},weight_kg:{type:'null'},last_txn_line_id:nullable(uuid),legal_entity_id:uuid});
const boundaryValues={writeAdmission:false,nativeAdmission:false,normalCaptureVerified:false,enterpriseSQLVerified:false,formalIAMVerified:false,reportGrantsAuthority:false};
const bounds=object(Object.fromEntries(Object.entries(boundaryValues).map(([key,value])=>[key,{const:value}])));
const shapes={
 program:object({ownerId:uuid,tenantId:uuid,role:{enum:['producer','query','observer']},name:{type:'string'},sourceRevisionDigest:hash}),
 rawBalance:object({ownerId:uuid,tenantId:uuid,row:parentShape}),
 query:object({ownerId:uuid,tenantId:uuid,program:ref,environment:environmentShape,balanceId:uuid,uomId:uuid,rawBalance:ref,rowDigest:hash,rowCount:{const:1},complete:{const:true},predicate:object({tenantId:uuid,balanceId:uuid,nativeOnly:{const:true},stockStatus:{const:'available'}}),observedAt:{type:'string'}}),
 opening:object({ownerId:uuid,tenantId:uuid,producer:ref,observer:ref,query:ref,rawBalance:ref,balanceId:uuid,uomId:uuid,initialNative:decimal,interval:object({start:decimal,end:decimal}),basis:{const:'initial_owner_inventory_balance'},observedAt:{type:'string'}})
};
const uris=Object.fromEntries(Object.keys(shapes).map(kind=>[kind,'urn:mrpmes:local:aux-native-physical-source:'+kind+'.1']));
const schemas=Object.fromEntries(Object.entries(shapes).map(([kind,payload])=>[uris[kind],{$schema:'https://json-schema.org/draft/2020-12/schema',$id:uris[kind],...object({schemaVersion:{const:V},documentKind:{const:kind},payload,boundaries:bounds})}]));
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const AUX_NATIVE_PHYSICAL_URIS=freeze(uris);
export const AUX_NATIVE_PHYSICAL_SCHEMAS=freeze(schemas);
function need(value,message){if(!value)throw Error('原生物量LOCAL源：'+message);}
function valid(schema,value){
 if(schema.anyOf)return schema.anyOf.some(s=>valid(s,value));
 if(Object.hasOwn(schema,'const'))return digest(value)===digest(schema.const);
 if(schema.enum)return schema.enum.includes(value);
 if(schema.type==='null')return value===null;
 if(schema.type==='integer')return Number.isSafeInteger(value)&&value>=schema.minimum&&value<=schema.maximum;
 if(schema.type==='string')return typeof value==='string'&&!value.includes('\0')&&!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value)&&(!schema.pattern||new RegExp(schema.pattern).test(value))&&(!schema.format||/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));
 if(schema.type==='object')return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===schema.required.length&&schema.required.every(k=>Object.hasOwn(value,k))&&Object.keys(value).every(k=>Object.hasOwn(schema.properties,k)&&valid(schema.properties[k],value[k]));
 return false;
}

// Call only while constructing a new private LOCAL owner. readInitialParent is
// sampled exactly once and is never exposed/recalled. No archive/bootstrap/reset
// or public quantity initializer exists. Owner ports, not IDs or this factory,
// establish that this is the new owner's actual initial inventory row.
export function createAuxNativePhysicalSource({ownerId,tenantId,allocate,readEnvironment,readInitialParent,readCurrentParent,now=()=>new Date().toISOString()}){
 need(valid(uuid,ownerId)&&valid(uuid,tenantId)&&[allocate,readEnvironment,readInitialParent,readCurrentParent,now].every(fn=>typeof fn==='function'),'固定私有owner/真实原行及权限端口欠缺');
 const docs=new Map(),revisions=new Map(),programs=new Map(),identities=new Set();
 function environment(){const e=copy(readEnvironment());need(valid(environmentShape,e)&&e.ownerId===ownerId&&e.tenantId===tenantId,'当前owner/tenant/actor/读取权限或epoch欠缺');return e;}
 function parent(raw){need(valid(parentShape,raw)&&raw.tenant_id===tenantId&&BigInt(raw.row_version)<=MAX,'完整选定161 available原生父不符');auxUtc(raw.created_at);auxUtc(raw.updated_at);need(auxUtc(raw.updated_at)>=auxUtc(raw.created_at),'原行时间倒流');auxNative(raw.quantity);return raw;}
 function protect(value){if(valid(uuid,value))identities.add(value.toLowerCase());else if(value&&typeof value==='object')Object.values(value).forEach(protect);}
 function id(){const value=allocate();need(valid(uuid,value)&&!identities.has(value.toLowerCase()),'新来源/Schema身份碰撞');identities.add(value.toLowerCase());return value;}
 function queryInitial(){const before=environment(),row=parent(copy(readInitialParent()));need(digest(before)===digest(environment()),'初始原行读取期间actor/epoch变化');return{environment:before,row};}
 const captured=queryInitial(),baseline=copy(captured.row);need(auxNative(baseline.quantity)>0n,'独立opening必须真实正物量');protect(baseline);protect(captured.environment);
 const epochFloor=captured.environment.epoch,observedAt=auxUtc(now());
 for(const [uri,schema] of Object.entries(schemas)){const bytes=JSON.stringify(schema);revisions.set(uri,{id:id(),schemaUri:uri,bytes,contentDigest:sha256(bytes)});}
 function issue(kind,payload){const uri=uris[kind],body={schemaVersion:V,documentKind:kind,payload:copy(payload),boundaries:copy(boundaryValues)};need(valid(schemas[uri],body),'来源发行Schema不符 '+kind);const bytes=JSON.stringify(body),reference={id:id(),contentSchemaRevisionId:revisions.get(uri).id,contentDigest:sha256(bytes)};docs.set(reference.id,{reference,registeredSchemaUri:uri,bytes});return copy(reference);}
 function register(role,name,fn){const reference=issue('program',{ownerId,tenantId,role,name,sourceRevisionDigest:sha256(fn.toString())});programs.set(reference.id,{role,fn});return reference;}
 function read(reference,uri){try{const before=environment(),stored=reference&&docs.get(reference.id);need(valid(ref,reference)&&stored&&stored.registeredSchemaUri===uri&&digest(stored.reference)===digest(reference)&&revisions.get(uri)?.id===reference.contentSchemaRevisionId&&sha256(stored.bytes)===reference.contentDigest,'缺原件/错Schema/错摘要');const body=JSON.parse(stored.bytes);need(valid(schemas[uri],body),'原件解码Schema不符');if(uri===uris.program){const program=programs.get(reference.id);need(program&&program.role===body.payload.role&&sha256(program.fn.toString())===body.payload.sourceRevisionDigest,'程序原件与实际私有callable不符');}need(digest(before)===digest(environment()),'原件读取中actor/epoch变化');return{...copy(stored),body:copy(body)};}catch{return null;}}
 function evidence(reference,kind){const d=read(reference,uris[kind]);need(d,'真实已登记来源原件不可读取 '+kind);return d;}
 function openingProducer(){return issue('opening',{ownerId,tenantId,producer,observer,query:queryRef,rawBalance:rawReference,balanceId:baseline.id,uomId:baseline.uom_id,initialNative:auxNativeText(auxNative(baseline.quantity)),interval:{start:'0.000000',end:auxNativeText(auxNative(baseline.quantity))},basis:'initial_owner_inventory_balance',observedAt});}
 function currentSample(balanceId){const e=environment();need(e.epoch>=epochFloor,'当前epoch早于独立opening');need(balanceId===baseline.id,'非本源实际父');const row=parent(copy(readCurrentParent(balanceId)));need(digest(row)===digest(baseline),'当前父原行/数量/CAS已漂移；缺完整实际物量后继，不能猜来源份额');need(digest(e)===digest(environment()),'当前父读取中actor/epoch变化');return{environment:e,row};}
 function observeCurrent(balanceId){const first=currentSample(balanceId),second=currentSample(balanceId);need(digest(first)===digest(second),'当前物量头/权限复读不一致');const raw=evidence(rawReference,'rawBalance'),q=evidence(queryRef,'query'),opening=evidence(openingReference,'opening');evidence(producer,'program');evidence(queryProgram,'program');evidence(observer,'program');need(digest(raw.body.payload.row)===digest(baseline)&&q.body.payload.rawBalance.id===rawReference.id&&q.body.payload.rowDigest===digest(baseline)&&q.body.payload.complete===true&&opening.body.payload.rawBalance.id===rawReference.id&&digest(opening.body.payload.query)===digest(queryRef),'原opening/raw/query实际链不符');need(digest(first.environment)===digest(environment()),'当前物量观察末闸actor/epoch变化');return{complete:true,state:'complete_local_opening_origins',ownerId,tenantId,balanceId:baseline.id,uomId:baseline.uom_id,epoch:first.environment.epoch,quantity:auxNativeText(auxNative(baseline.quantity)),slices:[{origin:copy(openingReference),start:'0.000000',end:auxNativeText(auxNative(baseline.quantity))}],currentParent:copy(first.row),currentEnvironment:copy(first.environment),currentHeadDigest:digest(first),historicalOpening:{rawBalance:raw,query:q,opening},journal:{startSequence:'0',endSequence:'0',entryCount:0,complete:true,successorsSupported:false},externalParentState:'unknown',...copy(boundaryValues)};}
 const producer=register('producer','actual-owner-initial-native-opening',openingProducer),queryProgram=register('query','actual-owner-initial-inventory-balance',queryInitial),observer=register('observer','current-parent-exact-opening-origin-read',observeCurrent);
 const rawReference=issue('rawBalance',{ownerId,tenantId,row:baseline}),queryRef=issue('query',{ownerId,tenantId,program:queryProgram,environment:captured.environment,balanceId:baseline.id,uomId:baseline.uom_id,rawBalance:rawReference,rowDigest:digest(baseline),rowCount:1,complete:true,predicate:{tenantId,balanceId:baseline.id,nativeOnly:true,stockStatus:'available'},observedAt}),openingReference=openingProducer();
 need(digest(environment())===digest(captured.environment),'初始化发行中actor/epoch变化');need(digest(parent(copy(readCurrentParent(baseline.id))))===digest(baseline),'初始化当前父与实际initial原行不符');need(digest(environment())===digest(captured.environment),'初始化当前父读取中actor/epoch变化');
 function readPhysicalOrigins(balanceId){try{return copy(observeCurrent(balanceId));}catch(error){return{complete:false,state:'unknown',source:null,quantity:null,slices:null,errors:[error instanceof Error?error.message:String(error)],...copy(boundaryValues)};}}
 // All documents are issued during construction. Reads do not allocate IDs,
 // advance any ledger/watermark or issue observations, so no read checkpoint is
 // required. A changed physical row remains unknown until a future version adds
 // actual typed movements and exact interval witnesses, never total subtraction.
 return Object.freeze({readPhysicalOrigins,readOriginal:read,registry:()=>{try{environment();return copy([...revisions.values()]);}catch{return[];}},currentEpoch:()=>{try{return environment().epoch;}catch{return null;}}});
}

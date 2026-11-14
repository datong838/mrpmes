// Pure LOCAL structure/relational candidate. No provider, owner, grants or domain writes.
const MAX=9223372036854775807n;
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const fail=(code,message)=>{const e=new Error(message);e.code=code;throw e;};
const must=(x,code,message)=>{if(!x)fail(code,message);};
function closed(x,keys,label){
 must(x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x)),'DATA_OBJECT_REQUIRED',label+' must be a plain data object');
 const own=Reflect.ownKeys(x);must(own.every(k=>typeof k==='string')&&own.length===keys.length&&keys.every(k=>Object.hasOwn(x,k)),'EXACT_COLUMNS_REQUIRED',label+' must have exactly the declared columns');
 for(const k of own)must(Object.hasOwn(Object.getOwnPropertyDescriptor(x,k),'value'),'ACCESSOR_REJECTED',label+'.'+k+' must be an own data value');
}
function date(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const[y,m,d]=s.split('-').map(Number),leap=y%4===0&&(y%100!==0||y%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];return m>=1&&m<=12&&d>=1&&d<=days[m-1];
}
function timestamp(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(s)&&date(s.slice(0,10))&&Number.isFinite(Date.parse(s))&&Number(s.slice(11,13))<24&&Number(s.slice(14,16))<60&&Number(s.slice(17,19))<60;}
function positiveVersion(s){return typeof s==='string'&&/^[1-9][0-9]{0,18}$/.test(s)&&BigInt(s)<=MAX;}
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export const moldDirectoryReferenceBoundary=freeze({version:'LOCAL.P15.02.mold-directory-reference.1',fixedRepo:'mold',fixedKind:'mold',selectorCode:'LOCAL.P15.02.mold-by-tenant-object.1',formal493Compatible:false,global139:false,SQL:false,protectedProviderInstalled:false,currentQualificationGranted:false});
export function checkMoldDirectoryReference(subject,context,observation=undefined){
 closed(context,['tenantId','moldId'],'context');must(uuid(context.tenantId)&&uuid(context.moldId),'CONTEXT_ID_INVALID','actual tenant/mold locator UUIDs required');
 closed(subject,['id','tenant_id','created_at','row_version','subject_kind','object_id'],'business_subject');
 must(uuid(subject.id)&&uuid(subject.tenant_id)&&uuid(subject.object_id),'DIRECTORY_ID_INVALID','exact directory UUID values required');
 must(timestamp(subject.created_at),'DIRECTORY_CREATED_AT_INVALID','actual created_at with timezone and supported original precision required');
 must(positiveVersion(subject.row_version),'DIRECTORY_VERSION_INVALID','positive int64 directory registration version string required; not a business CAS');
 must(subject.subject_kind==='mold','UNSUPPORTED_KIND','only fixed mold kind resolves to fixed mold repository');
 must(subject.tenant_id===context.tenantId&&subject.object_id===context.moldId,'DIRECTORY_LOCATOR_MISMATCH','directory tenant/kind/object must match requested real mold');
 const base={profile:moldDirectoryReferenceBoundary.version,directoryIdentity:{id:subject.id,tenantId:subject.tenant_id,kind:'mold',objectId:subject.object_id,directoryRowVersion:subject.row_version},directoryVersionIsBusinessCAS:false,protectedProviderVerified:false,currentQualificationGranted:false,formal493Compatible:false,global139:false,SQL:false};
 if(observation===undefined)return freeze({...base,status:'structure_only',targetExistenceChecked:false,requiredObligations:['genuine protected same-root mold query observation','current read purpose/fields/scope/time/epoch','fixed repository existence and actual parent/world verification']});
 closed(observation,['selector','retrievalState','fieldAccess','hasMore','terminal','rows'],'observation');
 closed(observation.selector,['code','repo','tenantId','objectId'],'selector');const q=observation.selector;
 must(q.code===moldDirectoryReferenceBoundary.selectorCode&&q.repo==='mold'&&q.tenantId===context.tenantId&&q.objectId===context.moldId,'SELECTOR_MISMATCH','fixed actual tenant/object mold selector required; arbitrary repo/SQL forbidden');
 must(observation.retrievalState==='complete'&&observation.fieldAccess==='complete'&&observation.hasMore===false&&observation.terminal===true,'INCOMPLETE_OBSERVATION','NULL/unqueried/partial/forbidden/remaining page is not absence or current existence');
 must(Array.isArray(observation.rows),'ROWS_REQUIRED','actual rows array required');
 must(observation.rows.length===1,observation.rows.length===0?'REGISTERED_TARGET_ABSENT':'TARGET_NOT_UNIQUE','a registered directory identity must resolve to exactly one actual mold row');
 const row=observation.rows[0];closed(row,['id','tenant_id','created_at','updated_at','row_version','site_id','code','item_id','owner_partner_id','cavity_count','received_on','status'],'mold');
 must(row.tenant_id===subject.tenant_id&&row.id===subject.object_id,'TARGET_PARENT_MISMATCH','target real row tenant/id differs from directory');
 must(uuid(row.site_id)&&[row.item_id,row.owner_partner_id].every(x=>x===null||uuid(x)),'TARGET_PARENT_INVALID','actual mold parent UUIDs or precise NULL required');
 must(timestamp(row.created_at)&&timestamp(row.updated_at)&&positiveVersion(row.row_version),'TARGET_VERSION_TIME_INVALID','actual mold timestamps and independent positive mold business row_version required');
 must(typeof row.code==='string'&&[...row.code].length<=64&&Number.isInteger(row.cavity_count)&&row.cavity_count>0&&row.cavity_count<=2147483647&&(row.received_on===null||date(row.received_on))&&['pending_qualification','ready','in_use','repair','retired'].includes(row.status),'TARGET_TYPED_FIELDS_INVALID','current161 typed mold field constraints failed');
 return freeze({...base,status:'relational_structure_checked',targetExistenceChecked:false,suppliedObservationJoinChecked:true,observedTarget:{repo:'mold',tenantId:row.tenant_id,id:row.id,moldBusinessVersion:row.row_version},qualificationObligation:'Pure data join only. Caller flags are not protected provenance; actual provider/Root/current rights must independently verify before admission.'});
}

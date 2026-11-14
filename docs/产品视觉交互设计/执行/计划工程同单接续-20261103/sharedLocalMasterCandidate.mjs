// Synthetic LOCAL producer candidate. No enterprise registry, IAM or DB write.
const owners=new WeakMap(),readers=new WeakMap(),uid=()=>crypto.randomUUID(),copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const text=(s,n)=>typeof s==='string'&&s.trim().length>0&&[...s].length<=n;
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);
const fail=state=>({ok:false,state});
export function createSharedLocalMaster(input){
 if(!input||!uuid(input.tenantId)||!text(input.itemCode,64)||!text(input.itemName,200)||!text(input.customerCode,64)||!text(input.customerName,200)||!text(input.uomCode,64)||!text(input.uomName,200)||!text(input.currencyCode,3)||!/^[A-Z]{3}$/.test(input.currencyCode)||!Number.isInteger(input.paymentTermsDays)||input.paymentTermsDays<0)return fail('invalid_local_master_input');
 const at=new Date().toISOString(),audit={tenant_id:input.tenantId,created_at:at,updated_at:at,row_version:'1'},uom=freeze({id:uid(),...audit,code:input.uomCode,name:input.uomName,dimension:'count',scale_digits:0}),item=freeze({id:uid(),...audit,code:input.itemCode,name:input.itemName,item_kind:'profile',category_code:null,primary_uom_id:uom.id,tracking_mode:'lot',status:'active'}),customer=freeze({id:uid(),...audit,code:input.customerCode,name:input.customerName,tax_no:null,customer_enabled:true,supplier_enabled:false,subcontractor_enabled:false,currency_code:input.currencyCode,payment_terms_days:input.paymentTermsDays,status:'active'});
 const owner=Object.freeze({kind:'synthetic_local_shared_master'}),record=freeze({id:uid(),command:'local.shared-master.create',tenantId:input.tenantId,input:copy(input),rows:{uom,item,customer},createdAt:at,enterpriseIssued:false,formalAdmission:false});owners.set(owner,{record,reader:true,epoch:0});return {ok:true,owner,record:copy(record)};
}
export function createSharedLocalMasterReader(owner){if(!owners.has(owner))return null;const reader=Object.freeze({kind:'synthetic_local_shared_master_reader'});readers.set(reader,owner);return reader;}
export function setSharedLocalMasterRead(owner,allowed){const p=owners.get(owner);if(!p||typeof allowed!=='boolean')return fail('invalid_owner_or_access');p.reader=allowed;p.epoch++;return {ok:true,epoch:p.epoch};}
export function readSharedLocalMaster(reader){const owner=readers.get(reader),p=owner&&owners.get(owner);if(!p||!p.reader)return fail('master_read_unavailable');return {ok:true,record:copy(p.record),observation:{epoch:p.epoch},enterpriseIssued:false,formalAdmission:false};}

export function orderChangeTrial(value,dependency='current'){
 const raw=value.trim(),shape=/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(raw),newQuantity=shape?Number(raw):null;
 const afterRemaining=newQuantity===null?null:Math.round((newQuantity-80)*1e6)/1e6;
 return {original:100,fulfilled:60,closed:20,beforeRemaining:20,newQuantity,afterRemaining,delta:newQuantity===null?null:Math.round((newQuantity-100)*1e6)/1e6,quantityValid:newQuantity!==null&&newQuantity>=80,canPrepareExample:newQuantity!==null&&newQuantity>=80&&dependency==='current',dependency};
}
export function orderChangeObjectReview(objectKey,{changeQty='70',dependency='current'}={}){
 const trial=orderChangeTrial(changeQty,dependency),record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 return {kind:'order-change-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,trial,
  request:record('order_change_request','REQUEST','原变更申请状态与冻结内容待读取',{}),
  proposedLine:trial.newQuantity!==null&&trial.newQuantity>0?record('order_change_line','PROPOSED','拟数量变更的部分字段示例；尚未提交',{new_quantity:String(trial.newQuantity),new_due_on:null}):null,
  application:record('order_change_application','APPLICATION','真实应用及原回执待读取',{}),
  actualImpactCollection:'not_read',actualApprovedContent:null,actualApproval:null,actualApplication:null,actualApplyEligible:null,
  reopenExample:{originalClose:20,alreadyReopened:5,remaining:15,proposed:16},newApplications:[],newCommitments:[],newClosures:[],restoredReservations:false,inventoryChanged:false};
}

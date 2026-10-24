export function initialEdgeMaterials(){return [
 {key:'DEMO-EVT-001',originSystem:'DEMO-COLLECTOR',device:'演示称重设备',materialState:'local_saved',businessState:'not_evaluated'},
 {key:'DEMO-EVT-003',originSystem:'DEMO-COLLECTOR',device:'演示扫码终端',materialState:'local_saved',businessState:'not_evaluated'}
]}
export function edgeMaterialCounts(materials){return {pending:materials.filter(x=>x.materialState==='local_saved').length,received:materials.filter(x=>x.materialState==='cloud_received').length,total:materials.length}}
export function receiveEdgeMaterials(materials,{online=true,partial=false}={}){
 if(!online)return materials;
 let used=false;
 return materials.map(row=>{
  if(row.materialState!=='local_saved'||(partial&&used))return row;
  used=true;return {...row,materialState:'cloud_received'};
 });
}

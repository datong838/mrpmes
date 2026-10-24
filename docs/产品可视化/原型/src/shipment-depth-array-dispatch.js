import {shipmentDepthInputDefinition,shipmentDepthInputSources} from './shipment-depth-input';
const unit='UNIT515-4ec0d97ae7276c0045ac520e';
const directArrayDescendant=(branch,path)=>branch.at?.startsWith(path+'[].')&&!branch.at.slice((path+'[].').length).includes('[]');
export function shipmentDepthRowBranches(form,modelSource,branches,arrayPath){
 if(form?.unit!==unit)return [];
 return branches.filter(b=>b.kind==='depth-limit'&&directArrayDescendant(b,arrayPath)&&shipmentDepthInputDefinition({form,modelSource,branch:b}));
}
export function shipmentDepthRemainingBranches(form,modelSource,variant){
 if(form?.unit!==unit)return variant.branches;
 const delegated=new Set(variant.fields.filter(f=>f.type==='array').flatMap(f=>shipmentDepthRowBranches(form,modelSource,variant.branches,f.path)));
 return variant.branches.filter(b=>!delegated.has(b));
}
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function shipmentDepthBusinessLabel(form,modelSource,field){
 if(form?.unit!==unit||!field)return null;
 const entry=shipmentDepthInputSources.entries.find(e=>e.fields.some(f=>canonical(f)===canonical(field)));
 if(!entry||!shipmentDepthInputDefinition({form,modelSource,branch:entry.marker}))return null;
 const p=field.path;
 if(p.endsWith('parentReservation.id'))return '父预约身份';if(p.endsWith('parentReservation.expectedVersion'))return '父预约读取版本';
 if(p.endsWith('dimensionReservation.id'))return '维度预约身份';if(p.endsWith('dimensionReservation.expectedVersion'))return '维度预约读取版本';
 if(p.endsWith('.selectedNativeQuantity.value'))return '本实际件所选原量';if(p.endsWith('.selectedNativeQuantity.uomId'))return '本实际件原单位';
 if(p.endsWith('.kind'))return '物理选择方式';if(p.endsWith('.coordinateUomId'))return '真实区段坐标单位';if(p.endsWith('.from'))return '真实区段起点';if(p.endsWith('.before'))return '真实区段终点（不含）';if(p.endsWith('.measurementDocumentRevisionId'))return '区段测量原件修订';return '本件物理选择';
}

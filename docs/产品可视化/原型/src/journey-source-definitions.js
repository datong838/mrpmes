// 按需读取原Schema定义；无动作调用、存储或值生成。大目录不静态进入主包。
const modelPath='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';
const modelSha='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';
let cataloguePromise;
const matchesModel=x=>x?.path===modelPath&&x?.sha256===modelSha;
const hasPointer=x=>Object.prototype.hasOwnProperty.call(x,'pointer');
const validRef=x=>!!x&&typeof x.path==='string'&&typeof x.sha256==='string'&&(!hasPointer(x)||typeof x.pointer==='string');
const same=(a,b)=>a.path===b.path&&a.sha256===b.sha256&&hasPointer(a)===hasPointer(b)&&a.pointer===b.pointer;

/** 精确三元组 + 当前161模型。返回独立原Schema副本或null；不解外部$ref。 */
export async function lookupJourneySourceDefinition(reference,modelSource){
 if(!matchesModel(modelSource)||!validRef(reference))return null;
 cataloguePromise??=import('./journey-source-definitions.json',{with:{type:'json'}}).then(m=>m.default);
 const catalogue=await cataloguePromise;
 if(!matchesModel(catalogue?.modelSource)||!Array.isArray(catalogue.entries))return null;
 const entry=catalogue.entries.find(e=>validRef(e?.reference)&&same(e.reference,reference));
 if(!entry||!(typeof entry.schema==='boolean'||entry.schema&&typeof entry.schema==='object'&&!Array.isArray(entry.schema)))return null;
 return JSON.parse(JSON.stringify(entry.schema));
}

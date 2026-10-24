export const quoteReferenceModel={path:'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',sha256:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',pointer:'/tables/723'};
const schemaPath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json',schemaSha='014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc',ref='/$defs/native.f619278710fb60a4c5c2';
const codes={'supplier.appendQuotationRevision':['UNIT515-15eb174aa436910c86e8735e','AV458-3ec4771a8deb5d90552d'],'supplier.reviewQuotation':['UNIT515-ffdd797c04e40e07f5edfbc1','AV458-7fd35546dcdbb9ec5a61'],'supplier.revokeQuotation':['UNIT515-0eaea418af289d85dfd674b5','AV458-3a8c02200c742c710a6b'],'purchase.adoptSupplierQuotation':['UNIT515-174118f17e7267ad7e1c8708','AV458-f5ab5e4105854436f793']};
export const quoteReferenceExamples=Object.freeze([
 Object.freeze({key:'A',title:'合成供方甲 · 报价系列A',id:'7ae21f04-cc71-4bd0-a111-100000000001',version:'7',quoteNo:'DEMO-QUOTE-A',permission:'本例R1仍获准，R2为新来价',latest:'本例最新来价序号2；不填入许可版本'}),
 Object.freeze({key:'B',title:'合成供方乙 · 初版待审B',id:'7ae21f04-cc71-4bd0-a111-100000000002',version:'1',quoteNo:'DEMO-QUOTE-B',permission:'本例unreviewed，无当前获准修订',latest:'本例初版序号1；不等已批准'}),
 Object.freeze({key:'C',title:'合成供方丙 · 许可已撤C',id:'7ae21f04-cc71-4bd0-a111-100000000003',version:'9',quoteNo:'DEMO-QUOTE-C',permission:'本例revoked，无当前获准修订',latest:'原来价和历史保留；不复活旧许可'}),
]);
export function quoteReferenceFields(form,modelSource,rows,field,prefix=''){
 const c=codes[form?.code],s=form?.rootSource;
 if(prefix||!c||form.unit!==c[0]||form.av!==c[1]||form.selection!=='logicalRequest.business'||modelSource?.path!==quoteReferenceModel.path||modelSource.sha256!==quoteReferenceModel.sha256||s?.path!=='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json'||s.sha256!=='d02d940071ec92d1e31a9a9376a255fe130a6986851ba48a88dd15081a3b37e6'||s.pointer!==`/$defs/logical.${c[1]}/properties/business`||field?.path!=='quote'||field.type!=='object'||!form.fields.includes(field))return null;
 const id=rows.find(f=>f.path==='quote.id'),version=rows.find(f=>f.path==='quote.expectedVersion');
 if(!id||!version||!form.fields.includes(id)||!form.fields.includes(version)||id.type!=='string'||id.constraints?.format!=='uuid'||version.type!=='string')return null;
 for(const [f,p] of [[field,ref],[id,ref+'/properties/id'],[version,ref+'/properties/expectedVersion']])if(f.source?.path!==schemaPath||f.source.sha256!==schemaSha||f.source.pointer!==p)return null;
 return {form,modelSource,field,id,version};
}
function valid(fields){if(!fields)return false;const current=quoteReferenceFields(fields.form,fields.modelSource,fields.form.fields,fields.field);return Boolean(current&&current.id===fields.id&&current.version===fields.version);}
export function quoteReferenceChanges(fields,key){if(!valid(fields))return [];const row=quoteReferenceExamples.find(r=>r.key===key);return row?[{key:fields.id.path,value:row.id},{key:fields.version.path,value:row.version}]:[];}
export function clearQuoteReference(fields){return valid(fields)?[{key:fields.id.path,value:undefined},{key:fields.version.path,value:undefined}]:[];}
export function quoteReferenceReview(fields,values){if(!valid(fields))return null;const id=values[fields.id.path],version=values[fields.version.path];return {id,version,hasStored:id!==undefined||version!==undefined,matched:quoteReferenceExamples.find(r=>r.id===id&&r.version===version)||null,actualCurrentQualified:null};}
export function quoteReferenceValue(value){return value===undefined?'尚未设置':value===null?'明确NULL（不证明本引用可空）':value===''?'空白试填':typeof value==='string'?value:JSON.stringify(value);}

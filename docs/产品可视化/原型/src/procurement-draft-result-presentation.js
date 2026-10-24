const schema='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json',sha='014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc';
const drafts=[
 ['purchase.request.createDraft','AV458-049e95d0a3755c9f0069','UNIT515-f431da9ad1840f6387e1d3bb','采购申请草稿','建立','正式申请须另行提交，提交后的数量/条件核准仍独立办理。'],
 ['purchase.request.reviseDraft','AV458-c02a25b13c904d7efc97','UNIT515-8b90c72aaf382a7fb7512235','采购申请草稿','完整修订','原正式申请量与已核准字段不由草稿改写；提交和数量核准仍另办。'],
 ['purchase.order.createDraft','AV458-412ebe29e53f6764b58c','UNIT515-f118c2ec42ca3e86ed33d1a1','采购单草稿','建立','完整需求分配或有据需求例外、定价选择须共同校验批准，再由准确岗位发布。'],
 ['purchase.order.reviseDraft','AV458-4e53e38a04b72a02dc16','UNIT515-7248a1cc43524de5e696624e','采购单草稿','完整修订','价格选择改变已批价税/范围时须重新校验批准，不能沿旧草稿摘要偷偷发布新价。'],
 ['subcontract.order.createDraft','AV458-eb3096133eeba72d1c09','UNIT515-448dcce82cf39bf6cf40c799','工序委外草稿','建立','保工序协议、原币/价单位/税基/舍入完整商业正文；冻结批准后另行正式发布。'],
 ['subcontract.order.reviseDraft','AV458-9f4b9a0af5ae1eac7749','UNIT515-78b4de82b6df7af000c8600d','工序委外草稿','完整修订','修订工序商业正文不直接改正式委外承诺；冻结校验批准与发布仍独立。'],
 ['subcontract.order.reviseDraft','AV458-c097ad9f656035d0c24b','UNIT515-68d49fd87d4c9290c6806835','独立材料转换草稿','完整修订','保真实平衡量与转换结构化条款，不造假工序；不能因同名命令套工序商业正文。'],
 ['subcontract.order.createDraft','AV458-0767402698c0ae1f8abe','UNIT515-f9cbc83fd6c3b1bcf3778704','独立材料转换草稿','建立','真实平衡量与转换结构化条款按本准确身份保存，不按工序委外创建另一个草稿。'],
].map(([code,av,unit,kind,verb,next])=>({code,av,unit,kind,verb,next,mode:'draft'}));
const release={code:'subcontract.releaseOrder',av:'AV458-32de5f40e1653f0e674d',unit:'UNIT515-a4415fc4050abfad79b97210',mode:'release'};
const configs=[...drafts,release];
const labels={draftId:'本业务草稿身份',draftVersion:'草稿实际读取版本',currentRevisionId:'本次当前草稿修订',contentDigest:'原冻结草稿内容摘要',formalObjectsCreated:'是否已建立正式业务对象',committedBusinessObjects:'本次实际写入对象清单',subcontractOrderId:'实际正式工序委外单',orderVersion:'委外单实际读取版本',commercialRevisionId:'本次委外商业修订',inventoryEffectCreated:'是否产生库存效果',paymentEffectCreated:'是否产生付款效果'};
function matches(field,c){const s=field?.source;return s?.path===schema&&s.sha256===sha&&s.pointer===`/$defs/result.${c.av}/properties/${field.name}`;}
export function procurementDraftResultLabel(field){return configs.some(c=>matches(field,c))?labels[field.name]||'':'';}
export function procurementDraftResultPlan(guide){
 const c=configs.find(c=>c.code===guide?.code&&c.unit===guide.unit&&c.av===guide.av),s=guide?.rootSource;if(!c||guide.selection!=='explicit_native_result_uri'||s?.path!==schema||s.sha256!==sha||s.pointer!==`/$defs/result.${c.av}`||guide.businessSection)return null;
 const groups=c.mode==='draft'?[
  ['草稿保存到哪一个实际修订',['draftId','draftVersion','currentRevisionId'],`${c.verb}${c.kind}保存真实草稿及不可变修订。草稿读取版本与内容修订分别核，不把本地输入当已保存结果。`],
  ['核原冻结内容，保同一业务意图',['contentDigest'],'核实际保存正文的内容摘要；摘要不是CAS读取版本，格式正确也不证明已校验、已批准或适用于本次转换。'],
  ['正式业务仍另行办理',['formalObjectsCreated','committedBusinessObjects'],c.next+' 本响应只保存草稿，不写正式申请量、采购/委外单、库存或付款。'],
 ]:[
  ['正式委外单与商业修订',['subcontractOrderId','orderVersion','commercialRevisionId'],'核实际工序委外单和新商业修订；发布核冻结正文，不再提交另一套商业参数覆盖已批正文。'],
  ['实物流与付款另有责任动作',['inventoryEffectCreated','paymentEffectCreated'],'此响应固定没有库存或付款效果；不直接发料、实收、造生产报工或付款。'],
  ['同事务写入及后续岗位',['committedBusinessObjects'],'委外单、商业修订与草稿转换等实际写入同事务；后续发出/直交/回收沿准确动作及其真实物理来源办理。'],
 ];
 const names=groups.flatMap(g=>g[1]);if(guide.fields?.length!==6||new Set(guide.fields.map(f=>f.name)).size!==6||!guide.fields.every(f=>names.includes(f.name)&&f.required&&matches(f,c)&&procurementDraftResultLabel(f)))return null;
 for(const f of guide.fields){const fixed=['formalObjectsCreated','inventoryEffectCreated','paymentEffectCreated'].includes(f.name);if(fixed&&f.constraints?.const!==false)return null;if(f.type!==(fixed?'unspecified':f.name==='committedBusinessObjects'?'array':'string'))return null;}
 return {title:c.mode==='draft'?`${c.verb}${c.kind}的结果：草稿与正式业务分开`:'工序委外发布的结果：建立承诺，实物流与付款另办',groups:groups.map(([title,names,text])=>({title,text,fields:names.map(n=>guide.fields.find(f=>f.name===n))})),actualResultRead:false,unknown:'结果未知时保原对象、输入和请求键，只查原回执；not_found不授权换键重做。这里的结果定义不能把未知变成成功。'};
}

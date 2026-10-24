const sourcePath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';
const sourceHash='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';
const sourcePointer='/$defs/8e338d4a82047ca645fd4eb3/$defs/n9f52c65bfd5d7909dd6b4c7e';
const pathOf=f=>String(f.path||'').replace(/^(?:row\d+:)*/,'').replace(/^request\./,'');
export const isOrderChangeField=f=>f.source?.path===sourcePath&&f.source?.sha256===sourceHash&&(f.source?.pointer===sourcePointer||f.source?.pointer?.startsWith(sourcePointer+'/'));
const names={
 'payload.order':'原销售订单','payload.order.id':'原订单标识','payload.order.expectedVersion':'原订单读取版本',
 'payload.lineChanges':'订单行变更明细','payload.lineChanges[]':'订单行变更','payload.lineChanges[].orderLine':'本次变更的原订单行','payload.lineChanges[].orderLine.id':'原订单行标识','payload.lineChanges[].orderLine.expectedVersion':'原订单行读取版本',
 'payload.lineChanges[].newQuantity':'拟变更后的订单行总量','payload.lineChanges[].newQuantity.value':'新的绝对总量','payload.lineChanges[].newQuantity.uomId':'原数量单位',
 'payload.lineChanges[].newDueOn':'拟变更后的交付日','payload.lineChanges[].newSpecRevisionId':'拟采用的已发布工程修订','payload.lineChanges[].newPricePolicyRevisionId':'拟采用的批准价政策修订','payload.lineChanges[].changeKind':'本行变更种类',
 'payload.customerEvidenceRevisionIds':'客户变更证据文件修订','payload.customerEvidenceRevisionIds[]':'客户证据文件修订标识','payload.requestedEffectiveAt':'申请生效时刻',
 'payload.impactPreviewRef':'原批准前影响预览标识','payload.commitmentChanges':'交付承诺变更明细','payload.commitmentChanges[]':'交付承诺变更',
 'payload.changePolicyRevision':'本次变更政策固定修订','payload.impactPreviewContent':'原影响预览内容凭据',
 'payload.commitmentChanges[].kind':'交付承诺处理方式','payload.commitmentChanges[].clientBatchKey':'本次新增批次关联键','payload.commitmentChanges[].clientChangeKey':'本次承诺变更关联键',
 'payload.commitmentChanges[].orderLineId':'所属原订单行标识','payload.commitmentChanges[].series':'原交付承诺系列','payload.commitmentChanges[].series.id':'原承诺系列标识','payload.commitmentChanges[].series.expectedVersion':'原承诺系列读取版本',
 'payload.commitmentChanges[].previousCommitment':'原承诺固定内容','payload.commitmentChanges[].quantity':'拟采用的承诺总量','payload.commitmentChanges[].quantity.value':'新的绝对承诺量','payload.commitmentChanges[].quantity.uomId':'承诺数量单位',
 'payload.commitmentChanges[].dueOn':'拟采用的承诺交付日','payload.commitmentChanges[].evidence':'本次承诺变更证据','payload.commitmentChanges[].retirementEvidence':'退休原承诺的证据'
};
export function orderChangeLabel(f){
 if(!isOrderChangeField(f))return '';
 const p=pathOf(f);if(names[p])return names[p];
 for(const [root,label] of [['payload.changePolicyRevision','变更政策'],['payload.commitmentChanges[].previousCommitment','原承诺']]){
  const suffix=p.slice(root.length);if(!p.startsWith(root+'.'))continue;
  const name={'.id':'固定内容标识','.contentSchemaRevisionId':'内容结构修订标识','.contentDigest':'固定内容摘要'}[suffix];if(name)return label+name;
 }
 for(const root of ['payload.impactPreviewContent','payload.commitmentChanges[].evidence','payload.commitmentChanges[].retirementEvidence']){
  if(p===root+'.documentRevisionId')return '证据文件固定修订标识';if(p===root+'.contentDigest')return '证据原内容摘要';
 }
 return '';
}
export function orderChangeHint(f){if(!isOrderChangeField(f))return '';return ({
 'payload.lineChanges':'每行明确一种变更；数量、交期、工程和价格分别核对，不能借另一种字段代填。',
 'payload.lineChanges[].newQuantity':'填写变更后的绝对总量，不是本次增减量。申请只冻结差异，实际应用及原履约/关闭边界另核。',
 'payload.commitmentChanges':'新增、修订和退休沿各自准确字段准备；申请不提前改变现行承诺。',
 'payload.commitmentChanges[].clientBatchKey':'本次新增批次的关联键，用于对应实际应用结果；不是已有承诺系列ID，也不是整条命令的幂等键。',
 'payload.commitmentChanges[].clientChangeKey':'关联本次具名承诺变更与实际应用结果；仍需引用真实原系列及原固定内容。',
 'payload.commitmentChanges[].quantity':'新的绝对承诺量；修订不能小于原净履约与净关闭之和，不能将数量当增量重复累加。',
 'payload.commitmentChanges[].previousCommitment':'核对原固定内容身份和摘要，保留原版本，不以今天的新承诺替换。',
 'payload.commitmentChanges[].retirementEvidence':'退休须原净履约、净关闭均为0且有效分配已处置；不是删除历史，也不自动释放其它责任。',
 'payload.requestedEffectiveAt':'申请的生效时刻；不代表已经批准或应用，原格式和时区要求仍须满足。',
 'payload.impactPreviewContent':'保留本次申请所依据的原预览内容及摘要；来源变化应重新准备，不能沿旧批准暗换新内容。'
 })[pathOf(f)]||'';}
export function orderChangeRequirement(f){
 if(!isOrderChangeField(f))return '';
 const p=pathOf(f);
 for(const [name,kind] of [['newQuantity','数量变更'],['newDueOn','交付日变更'],['newSpecRevisionId','工程修订变更'],['newPricePolicyRevisionId','价格政策变更']]){
  const at='payload.lineChanges[].'+name;if(p===at||p.startsWith(at+'.'))return kind+'时必填；其它种类不填写';
 }
 return '';
}
const commitmentKinds={new:'新增交付承诺',revise:'修订原交付承诺',retire:'退休原交付承诺'};
const lineKinds={quantity:'变更订单行数量',date:'变更订单行交付日',engineering:'变更工程修订',price:'变更价格政策'};
export function orderChangeOption(f,value){if(!isOrderChangeField(f))return '';return pathOf(f)==='payload.commitmentChanges[].kind'?commitmentKinds[value]||'':pathOf(f)==='payload.lineChanges[].changeKind'?lineKinds[value]||'':'';}
export function orderChangeBranchTitle(branch,variant){
 const path=branch.at==='payload.commitmentChanges[]'?'payload.commitmentChanges[].kind':branch.at==='payload.lineChanges[]'?'payload.lineChanges[].changeKind':null;
 const field=path&&variant.fields.find(f=>f.path===path);return field?orderChangeOption(field,field.constraints?.const):'';
}

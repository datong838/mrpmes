const path='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json',sha='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';
export const qualityCaseForms={
 'qualityCase.verifyEffectiveness':{unit:'UNIT515-e98a3b3b9b599d6bbb3233cb',av:'AV460-122b82fd1d8fafa425aa',root:'/$defs/853607967d3c71114f26405d',groups:[
  {title:'1 · 验证哪一项原措施',text:'由原措施反查所属客诉；验证人须真实获权且独立，措施责任人不能自验。',fields:['measure']},
  {title:'2 · 实际验证窗口与范围',text:'核真实开始、结束、样本与复发范围，以及原验证方案修订；时刻不由系统接收时间补齐。',fields:['startsAt','endsAt','sampleScopeDigest','verificationPolicyRevisionId']},
  {title:'3 · 原结论与完整证据',text:'有效、未达效、无法定论均保真实结论；记录验证不自动关闭客诉。',fields:['result','evidenceRevisionIds']},
 ]},
 'qualityCase.close':{unit:'UNIT515-5d9430c9a20e5a76f4c409ce',av:'AV460-7d5c051c82ef476a1e3e',root:'/$defs/2fd8542cf9cbe6fe9ef41c13',groups:[
  {title:'1 · 核对原客诉身份与版本',text:'关闭原案的状态、批准和证据另核；子措施新增不意味着父客诉自动加版。',fields:['case']},
  {title:'2 · 完整措施与独立验证集合',text:'请求中的ID清单不能定义全部关闭义务。仍须在原case范围重查所有必需项，不能漏掉未完成成员。',fields:['measureIds','effectivenessCheckIds']},
  {title:'3 · 客户回应、政策与商业依赖',text:'关闭只产生原case的关闭事实；退货、补发、折让、退款和清账分别办理，不由关闭按钮代办。',fields:['customerResponseRevisionId','closurePolicyRevisionId','closureDigest']},
 ]},
};
function fieldForm(f){const s=f?.source;if(s?.path!==path||s.sha256!==sha)return null;return Object.values(qualityCaseForms).find(x=>s.pointer?.startsWith(x.root+'/properties/payload/'))||null;}
export function qualityCaseLabel(f){if(!fieldForm(f))return '';return ({'payload.measure':'本次验证的既有原措施','payload.measure.id':'原措施身份','payload.measure.expectedVersion':'原措施实际预期版本','payload.startsAt':'实际验证开始时刻','payload.endsAt':'实际验证结束时刻','payload.sampleScopeDigest':'原样本与复发范围摘要','payload.result':'独立效果验证结论','payload.evidenceRevisionIds':'完整验证证据修订集合','payload.evidenceRevisionIds[]':'一份原验证证据修订','payload.verificationPolicyRevisionId':'原效果验证方案修订','payload.case':'待关闭的原客诉','payload.case.id':'原客诉身份','payload.case.expectedVersion':'原客诉实际预期版本','payload.measureIds':'本次引用的必需措施集合','payload.measureIds[]':'一项必需原措施','payload.effectivenessCheckIds':'本次引用的独立有效验证集合','payload.effectivenessCheckIds[]':'一项独立有效验证','payload.customerResponseRevisionId':'原客户回应证据修订','payload.closurePolicyRevisionId':'原关闭条件政策修订','payload.closureDigest':'措施、验证、客户及商业依赖摘要'})[f.path]||'';}
export function qualityCaseOption(f,value){if(!fieldForm(f)||f.path!=='payload.result')return '';return ({effective:'验证有效',ineffective:'未达效（保留原结论）',inconclusive:'无法定论（继续处理）'})[value]||'';}
export function qualityCaseHint(f){if(!fieldForm(f))return '';return ({'payload.measure.expectedVersion':'保真实正BIGINT文本，不能用措施完成前的旧版本或把版本转成浮点数。','payload.sampleScopeDigest':'摘要须对应实际对象、样本和复发范围；64位格式正确不证明范围完整或已验证。','payload.evidenceRevisionIds':'保留全部受准证据修订；每份原件另核当前用途和访问范围，不拿第一份代全部。','payload.result':'不因希望关闭而把未达效或无法定论改为有效；独立授权与真实取证仍须核验。','payload.measureIds':'只填已知ID不表示必需措施全集已读取；关闭时沿原case完整重查，不能用请求子集排除未完成项。','payload.effectivenessCheckIds':'验证须独立、真实有效并对应原措施，不能只按ID形状或条数判断可关闭。','payload.closureDigest':'摘要文字不等于关闭资格；完整措施、验证、客户回应与商业依赖须沿真实来源重新核对。'})[f.path]||'';}
export function qualityCaseInputGroups(form){
 const c=qualityCaseForms[form?.code],s=form?.rootSource;
 if(!c||form.unit!==c.unit||form.av!==c.av||s?.path!==path||s.sha256!==sha||s.pointer!==c.root)return null;
 const rows=form.fields.filter(f=>f.path.startsWith('payload.'));
 if(rows.some(f=>!fieldForm(f)))return null;
 const groups=c.groups.map(g=>({...g,rows:rows.filter(f=>g.fields.some(p=>f.path==='payload.'+p||f.path.startsWith('payload.'+p+'.')||f.path==='payload.'+p+'[]'))}));
 return groups.flatMap(g=>g.rows).length===rows.length&&groups.every(g=>g.rows.length)?groups:null;
}

import sources from './quality-result-sources.json';
const labels={inspectionId:'原检验任务',inspectionVersion:'实际检验读取版本',resultSetRevisionId:'本次固定结果集修订',submissionInputRevisionId:'本次提交原输入修订',resultIds:'实际结果记录集合',observationMappings:'原观察到保存记录的映射',choiceMappings:'样本用途到本集选择的映射',sourceDeclarationState:'来源声明覆盖状态',measurementEligibility:'测量资料完整性',nonconformanceId:'原不合格记录',dispositionDecisionId:'真实处置批准决定',measureId:'同一条原措施',effectivenessCheckId:'独立效果验证事实',caseId:'原客诉身份',clientObservationKey:'本次原观察行键',observationId:'真实保存观察',observationKind:'原观察类别',origins:'全部判据来源与物理关联',sampleUseId:'本次真实样本用途',choiceId:'本结果集实际选择记录'};
const configs={
 'inspection.submitResult':{title:'检验提交：把原观察、结果集与选择对应起来',groups:[['本次记录落在哪个原对象',['inspectionId','inspectionVersion','resultSetRevisionId','submissionInputRevisionId'],'固定原检验、输入和结果集修订；更正记录保留原事实，不启动另一遍测量。'],['原值保存与选择分别核',['resultIds','observationMappings','choiceMappings'],'观察保存和本集选择是两种关联。一个样本用途只选一条真实观察；不能按最新时间或最易合格结果替代有据选择。'],['完整性与质量判定分开',['sourceDeclarationState','measurementEligibility'],'complete只说明来源声明覆盖；measurementEligibility只读测量资料完整性。这些字段都不是“检验合格”或“已经放行”。']],handoff:'交质量判定核全计划、来源、候选与本集选择；后续批准、资格及真实库存处置分别办理。'},
 'quality.approveDisposition':{title:'处置批准：认准负事实与批准，交真实执行',groups:[['批准落在何处',['nonconformanceId','dispositionDecisionId'],'核原不合格记录与实际处置决定；审批不覆盖原测量，也不自动执行返工、报废或返库。']],handoff:'库存与现场按实际批准范围办理；让步仍须核客户、用途、数量和当前限制，不能凭决定ID当所有用途均可用。'},
 'qualityCase.submitMeasure':{title:'措施提交：认准原项，继续独立验证',groups:[['实际保存的原措施',['measureId'],'完成已登记项仍返回原措施ID，不能新造一条completed行，把原planned遗留。共享Schema仍只列此ID。']],handoff:'原措施完成不等独立验证有效，更不等客诉关闭。真实措施版本沿现行正文要求另核，不能补常量1或伪称共享Schema已经物化。'},
 'qualityCase.verifyEffectiveness':{title:'独立验证：有验证记录，也要看真实结论',groups:[['本次独立验证事实',['effectivenessCheckId'],'这只是验证事实身份；实际effective、ineffective、inconclusive结论、范围与完整证据要沿原输入及回执恢复，不能见ID就显示有效。']],handoff:'由真实获权且独立的验证人取证，措施责任人不能自验。未达效或无法定论保留原结论，继续处理，不自动关闭客诉。'},
 'qualityCase.close':{title:'客诉关闭：原案状态与其它商业义务分开',groups:[['真实结果指向哪件原案',['caseId'],'成功结果指向原客诉；当前未读到响应，不从输入或预览推“已关闭”。关闭资格仍须重查原案完整义务集合。']],handoff:'全部必需措施、独立验证、客户回应及商业依赖完整核对。请求中的ID子集不能筛掉未完成项；退货、补发、折让、退款及清账各自办理。'},
};
export function qualityResultLabel(field){return labels[field?.name]||'';}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function qualityResultPlan(guide){
 const pin=sources.find(s=>s.code===guide?.code),c=configs[guide?.code];
 if(!pin||!c||guide.unit!==pin.unit||guide.av!==pin.av||guide.selection!==pin.selection||guide.status!==pin.status||guide.businessSection||!equal(guide.rootSource,pin.rootSource)||!equal(guide.actionSource,pin.actionSource)||!equal(guide.fields,pin.fields))return null;
 return {title:c.title,groups:c.groups.map(([title,keys,text])=>({title,text,fields:keys.map(k=>guide.fields.find(f=>f.name===k))})),collections:pin.collections,responseLayers:pin.responseLayers,proseAuthority:pin.proseAuthority,handoff:c.handoff,actualResultRead:false,actualCurrentState:null,measureVersionMaterialized:false,unknown:'结果未知时保原对象、输入与请求键，只查原回执；未找到不授权换键重做。定义阅读不把未知变成成功，也不能把历史结果当今天的有效许可。'};
}

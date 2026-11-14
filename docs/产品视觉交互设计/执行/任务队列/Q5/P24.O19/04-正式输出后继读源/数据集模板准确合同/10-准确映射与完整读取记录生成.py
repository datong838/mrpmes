# coding: utf-8
import json,hashlib,copy
from pathlib import Path
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');p=Path(__file__).parent
r=json.loads((p/'02-七入口完整B_R_event与五角色节点.json').read_text());extra=json.loads((p/'06-结果及事件effect完整引用节点.json').read_text());sources={}
def source(path,pointers):
 raw=(root/path).read_bytes();entry=sources.setdefault(path,{'sha256':hashlib.sha256(raw).hexdigest(),'readNodes':[]})
 for x in pointers:
  if x not in entry['readNodes']:entry['readNodes'].append(x)
for e in r['entries']:
 for n in e['nodes'].values():source(n['path'],[n['pointer']])
for n in extra.values():source(n['path'],[n['pointer']])
base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/'
source(base+'主代理集中合并/213准确采用及全613身份候选516.json',[f'/entries/{i}' for i in range(341,348)]+[f'/overrides/{i}' for i in range(53,60)])
source(base+'主代理集中合并/三组必要字段来源及协议差异516.json',['/domainProtocolSelections/1','/domainProtocolSelections/2','/domainProtocolSelections/4'])
source(base+'P2-文件知识输出52/52准确入口来源事务岗位与159承载目录516.json',['/familyRules/F09','/familyRules/F10','/minimalProposals/0','/minimalProposals/1','/minimalProposals/3']+[f'/entries/{i}' for i in range(31,38)])
source(base+'P2-文件知识输出52/文件知识输出52入口详细设计收口516.md',['§1 D516-P2-01/02/04及现代B/R与Schema层次','§4 数据集、模板、输出和补打','§5共同根/提交末闸','§6岗位权限消费与边界'])
source(base+'README.md',['本次明确取舍4/7','事务与来源接合','复杂度审查与161六列目录'])
source('docs/project-memory/10-当前设计状态.json',['/revision','/working_model','/candidate_submission_selection516','/candidate_source_column_deltas516'])
modelPath='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
tables=json.loads((p/'03-当前161八表完整字段约束原节点.json').read_text());query=json.loads((p/'09-实际参数query完整161原节点.json').read_text());source(modelPath,[t['pointer'] for t in tables.values()]+[query['pointer'],'/tables/233/columns'])
comm=json.loads((p/'07-bind464相关五表原codec节点.json').read_text());source(comm['sourcePath'],['root oneOf index only']+['/$defs/'+x for x in comm['nodes']])
for n in ['request','response','event']:source('docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/output350/output.createJob.'+n+'.schema.json',['/'])
commands=[]
for e in r['entries'][:6]:
 b=e['nodes']['actualB']['node'];commands.append({'command':e['entry']['commandCode'],'unitKey':e['entry']['unitKey'],'AV':e['entry']['actionVariantKey'],'detailIndex':e['index'],'B':{k:v for k,v in e['nodes']['actualB'].items() if k!='node'},'R':{k:v for k,v in e['nodes']['actualR'].items() if k!='node'},'nativeRequired':b['required'],'nativeOptional':sorted(set(b['properties'])-set(b['required'])),'payloadRequired':b['properties']['payload']['required'],'payloadOptional':sorted(set(b['properties']['payload']['properties'])-set(b['properties']['payload']['required'])),'payloadBranches':b['properties']['payload'].get('oneOf',[]),'RresultExact':e['nodes']['actualR']['node']['properties']['result'],'fiveRoleLocations':e['entry']['fiveRoles'],'eventLocation':e['entry']['actualEvent'],'branchRule':e['entry']['branchRule'],'conditionalWrites':e['entry']['conditionalWritesNotAlwaysAllRows']})
# Explicitly prove the logical body projects native B without expanding caller
# authority fields into business. No runtime B/R or publish object is created.
checks=[]
for e in r['entries']:
 b=e['nodes']['actualB']['node'];l=e['nodes']['logicalRequest']['node'];expected={k:v for k,v in b['properties'].items() if k not in ['idempotencyKey','approvalRef','dependencySnapshotId']}
 assert l['properties']['business']['properties']==expected
 assert set(l['properties']['business']['required'])==set(b['required'])-{'idempotencyKey','approvalRef','dependencySnapshotId'}
 checks.append({'command':e['entry']['commandCode'],'logicalBusinessExactlyNativeMinusKeyApprovalDependency':True,'logicalFields':list(l['properties']),'transportExactRequired':e['nodes']['transport']['node']['required'],'executionExactRequired':e['nodes']['execution']['node']['required'],'responseExactRequired':e['nodes']['response']['node']['required'],'eventExactRequired':e['nodes']['event']['node']['required']})
report={
'范围':'MEM0518所选516 DOC03六个dataset/template入口，加仅output.createJob的D516-P2-01差异边界。只读与内容映射，不是运行资格、发布、批准或Schema修订。',
'来源与完整读取节点':sources,'七入口身份及全B_R_event五角色原节点':'02-七入口完整B_R_event与五角色节点.json','六命令准确字段与分支':commands,'五角色静态完整性核对':checks,
'必要身份映射':[
 'domain_draft.id是草稿头；domain_draft_revision.id是草稿不可变正文版本。Transport intentRef的draftId/revisionId指该草稿及其正文修订，不拿物理报表revision代替。',
 'dataset.create/revise的R.result.draftId仍指草稿，R.result.revisionId只有本类report_dataset_revision(status=draft)真实物化后才能指该物理revision；这两个ID不合并。R.version需解释真实被返回CAS，不以domain_draft_revision.revision_no伪版本。详见entries31 branchRule。',
 'dataset.publish B.datasetRevision.id与R.datasetRevisionId指report_dataset_revision.id，CAS取version。',
 '现代template.create/revise/publish指report_definition_revision.id；physical bytes另指document_revision。templateKind=label现代同用report_definition_revision，既有label_template_revision只旧profile历史，不镜像双写。Native template.publish仍按reportKind分reportRevision或labelRevision互斥分支，现代label分支也不得偷换成旧表或document字节ID。',
 'report_definition_revision的CAS是row_version，revision_no是integer业务修订序号；domain_draft_revision/draft_conversion无独立物理CAS，不填version1。affectedObjects五个准确版本描述符在07原节点。',
 'draft_conversion正式转换另有真实同draft/revision的approval_binding、dependency_snapshot、passed validation_report及永久materialization_claim互指；不能为了列非空生成无来源UUID。其父实体完整合同未在本任务全部读。'
],
'F09必须的内容映射':[
 'resolverKey只是有限注册查询导航，不接SQL/网络/脚本。create/revise必须resolverManifestRevisionId，但publish payload没有该字段；发布须从冻结候选及准确受准manifest加载其固定resolver/算法/源/行Schema/粒度/参数query/field-purpose/单位币种/完整性政策，不扩B字段。',
 'columns1..500；每列恰name/title/valueType/nullable/fieldPurpose，加按需precision/scale/uomId/currencyCode。valueType七枚举；fieldPurpose operations/quality/pricing/payroll/finance/personal。decimal需precision1..38和scale0..18，另服务守scale<=precision、同名拒重、真实原行精度不扩/不舍业务原值。',
 'currencyCode形式为A-Z三字母，实际企业启用/行原币另核，locale不决定币。fieldPurpose不是report_view/export/print等请求purpose；二者与实际用户/源/行列权限取交，元数据发布不授源权或来源完整性。',
 'parameterContractRevisionId不可直接当contract_query_revision.id；parameters_json保存严格参数布局，parameter_query_revision_id另外固定实际contract_query_revision，现代发布必需。resolverManifestRevisionId也不能直接塞resolver_revision_id：后者强父product_algorithm_revision，须加载manifest准确typed父。',
 'schema_json/parameters_json是JSONB完整内容，完整现代nullable父列需按受准profile补齐真实引用，不能据DB nullable自动接受现代缺父或据有ID声称完整。typed JSON内容schema本任务未完整闭包读取。',
 'dataset code在本model只有tenant/id唯一，首次没有待锁definition行，F09要求复用已注册祖先/稳定自然code命名锁覆盖缺行和并发首次；不能假锁不存在行。'
],
'F10必须的内容映射':[
 'templateKind report/label，datasetRevision必须准确id+expectedVersion强父；documentRevisionId固定clean字节，layoutContractRevisionId固定受准布局；create/revise有code/name和可选existingIdentity，revise额外必须draft。',
 'publish必须独立approvalRef和contentDigest；reportKind要求reportRevision且禁止labelRevision，labelKind相反；Dataset及模板字节/layout父仍全部必须。',
 '现代完整模板还须固定renderer_revision_id、template_schema_revision_id、binding_document_revision_id/binding_digest、render_policy_revision_id及locale，加载受准布局/绑定正文推导，不能凭空给窄B加renderer/binding等额外字段。',
 'template.dataSet强父实际用report_definition_revision.dataset_revision_id，不以dataset_code文本或code同名拼关系。列子集/合计/格式绑定须精确父digest，模板有工资列不授用户该列读取权，显示舍入不回写原金额。'
],
'五角色与event关键分层':[
 'Transport七必填：schemaVersion/actionVariantKey/commandCode/commandRevisionId/idempotencyKey/intentRef/approvalBindingRef；intentRef准确四项draftId/revisionId/contentSchemaRevisionId/contentDigest；bindingRef允许null的形状不等publish可无独立批准。',
 'Logical顶层五项schemaVersion/actionVariantKey/commandCode/business/idempotencyKey，business恰NativeB去key/approvalRef/dependencySnapshotId（保内部native schemaVersion）；批准与依赖由私有执行装配，不能把外部authority塞logical business。七入口完整逐字段等价已实际程序核。',
 'Execution全部21字段见静态完整性记录；tenant/actor和selectedCommand等真实上下文私有产生；newPrivateExecutionContextProduced=true、secondNativeEndpointInvoked=false。不跨HTTP串调正式子命令制造第二回执。',
 'Response外五项含一个receipt与domain-response投影；outer receipt记录logical schema/version/uri/id/digest，completedAt六位UTC，key128。domain response内部继承历史bind464 receipt有max2000只读旧语法；D516-P2-02要求现代实际回显同原key128，不能因此放宽新入口。',
 '4个create/revise的actualEvent仍沿native489、外event envelope428，并非强行全部换event502。仅dataset.publish/template.publish（另output.createJob）采用502选定native/event/effect/result；同原receipt的一次提交，不另造event业务效力。',
 '502effect必须精确requestRecord(logical)和nativeResponseRecord(bind464 R)三引用，字段为documentRevisionId/schemaRevisionId/sha256，外event.effectRecord同三项；不能借本LOCAL文档digest字段名或只验字符串不解原body/hash/tenant/role。resultScope=exact_command_result，受众authorized_domain_workers。'
],
'D516-P2-01输出边界':[
 '仅output.createJob替换为350 sealed design2；六个dataset/template命令保持native489 B/原选定R与角色。旧output489/502历史字节不覆盖，现代接合必须准确显式换该unit请求/结果/event绑定，不把new350 B套进旧additionalProperties=false decoder。',
 '新B payload十一必填snapshotId/datasetRevision/templateRevisionId/purpose/outputClass/outputFormat/destination/datasetContractDigest/snapshotContentDigest/templateExpectedVersion/templateBindingDigest；删除parameters/dataSnapshotDigest，参数/asOf沿既有sealed snapshot真实query读取。',
 'R和event result七项outputJobId/snapshotId/jobState=queued/outputClass/snapshotSubjectId/outputJobSubjectId/jobVersion；不可返回未来artifact或把queued当下载资格。',
 'snapshot无独立CAS，不编1；Dataset.version/Template.row_version/Job.version分别解释。350旧19位regex需现代严格整串INT64正范围；日期真实日历、摘要64lowerhex严格终止。',
 '实际job→snapshot复合强父含tenant/dataset/purpose/authorization_scope/actor；job→template强父含tenant/dataset/templateID。完整空快照允许0行，但缺源只受权diagnostic，不能工资正式输出。'
],
'当前161完整物理范围':{'modelSHA':sources[modelPath]['sha256'],'fullTables':{k:{'pointer':v['pointer'],'columns':len(v['node']['columns']),'checks':len(v['node']['check_constraints']),'FKs':len(v['node']['foreign_keys'])} for k,v in tables.items()},'extraQuery':{'pointer':query['pointer'],'columns':len(query['node']['columns'])},'sourceFiles':['03-当前161八表完整字段约束原节点.json','09-实际参数query完整161原节点.json']},
'主作者亲读要求':'本记录是准确阅读/映射交接；主作者实现前须亲读02各选定完整B与五角色、06正式结果/effect引用节点、03/09对应表及516正文§1/§4/§5。原件哈希/提取不代替其亲读关键语义。',
'未验':['没有实例化任何发布B/R、批准/目录/文档发行或新UUID，不授collector/IAM/native139/264/SourceUsed/运行资格。','未执行JSONSchema全闭包引擎或SQL；committed.objects847 union只按5个相关版本描述符读取，不冒全847语义审读。','dataset JSONB/schema_json/parameters_json、模板layout/renderer/binding具体受准正文及policy/algorithm/source manifest完整协议未全部闭包读取；不能把本域LOCAL工资snapshot等同这些正式producer。','draft发布所需审批/依赖/validation/materialization_claim/正式subject详细全协议与当前权源未完整审；business_subject只核当前6列，不猜dataset/template固定kind及存在资格。','未审真实外部clean字节/renderer/对象存储worker/设备/下载/撤权服务、跨分片/负载/恢复。','不读其它21报告，不变冻结RPT15/UI、旧Mixed、Schema、共享、Goal/Git。']}
(p/'11-六命令准确合同与当前161承载有限结论.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'sources':len(sources),'commandCount':len(commands),'rawRoleNodes':sum(len(e['nodes']) for e in r['entries']),'physicalTables':len(tables)+1,'output350Only':True},ensure_ascii=False))

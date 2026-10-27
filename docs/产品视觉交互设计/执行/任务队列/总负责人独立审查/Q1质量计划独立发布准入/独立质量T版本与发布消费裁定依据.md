# 独立质量T的checker版本与发布消费：独立依据

结论：当前准确质量三身份没有直接固定独立T应采用6.5还是mixed7/8。质量正文4有完整6.5兼容方法链；中央登记也保留这五项6.5的准确历史绑定，但明确target_command_code=engineering.publishDraftBundle。mixed7/8则属于formula.1工程新profile，不能因较新而给standalone quality.publishDraftPlan使用。应先给M5制作具名本地consumer/policy及原件材料候选，不允许M2拿任一组名称或planned记录填passed。只阻独立发布成功分支，本域草稿/修订/原键恢复可继续。

## 准确选择及已有源

memory10当前516 entries75/76/77 → base515 overrides147/148/149 → P2目录entries18/19/20。

|动作|准确Unit / AV|本次确证|
|---|---|---|
|quality.plan.createDraft|UNIT515-0a70a1c27001f26e10d73ad5 / AV458-28ff1a9c84af4076562f|operations437封闭正文workflow-set.4，原五角色/输出独立|
|quality.plan.reviseDraft|UNIT515-4d3d8ebee1ba8910eca26590 / AV458-a410fc45646db08d1115|原完整新正文/真实draft CAS及历史原件不改|
|quality.publishDraftPlan|UNIT515-4094b8c8804d62c002bcb202 / AV458-16cf7c47cbdb4035c336|公众payload仅draft/contentDigest/validationReportId/scopePolicyRevisionId/effectiveAt；真实native payload另必dependencySnapshotId，顶层approvalRef必需，不能加进封闭公众B|

native489准确发布入口 /$defs/e8910c60c0c73adc81b94e63 → 原内请求 /$defs/8e338d4a82047ca645fd4eb3/$defs/n78aefdc9b874e804a5ae1323。其外层通用dependencySnapshotId是否必需不能混同payload内必需字段。真实source/guard/批准由服务装配，不是用户上传UUID即可执行。

八Schema和20个6.5角色已逐实际文件SHA、$id及当前登记历史条目比对，M2提取正确。五capture/comparison用v6r5；质量parameter/result用v6r5，另四parameter/result保v6。不能统一拼文件名。本次也逐表核58表/1175列、required集合与原质量capture一致；原CSV仍是全集/阶段谓词，不是58张必须非空。

已有八角色是：quality body4、standard sampling-methods raw行、source2、resolution-input2、sample-plan2、resolution-content2、quality-set3、draft-method-plan1。它们只是字节/内容角色，不等已有租户contract_schema_revision、已采纳policy或真实报告。

## 版本选择的准确强度

259给正文4/Bundle5；260给方法源及6.5五检查；261给workflow.5、checker family6/revision6.5及正式source2/sample-plan2/set3。264的实际方法出生链也明确“6.5同包报告→独立质量批准→publish工作流5”。这些是可复用的版本依据，不是当前standalone T的目标授权。

中央《U21工程五检查器签发与来源登记.json》当前MEM0188-formula-group7，**并未丢掉6.5**：historical_checkers_before_formula7五项都保6.5及20准确角色，且target_command_code固定engineering.publishDraftBundle。profile_selection明文要求按“targetCommandRevision实际发布profile/schema+固定checker版本”，禁止仅code挑最新7。

302明确旧workflow.5/旧checker按原版本解释；309为工程validate/submit/review/publish新profile固定四项7-formula、spec_requirements8-customer及mixed-formula7-customer8。所审三质量身份没有选入该工程新profile，也没有提供独立T的真实governing validation policy/target绑定。所以准确答案不是自动选6.5或自动升级mixed：**6.5是当前方法链的最小兼容材料候选，mixed是另一个有界profile；本T最终选组仍缺真实目标与治理绑定。**

## 现成报告不能跨用途直接使用

260质量capture原authorizationObservation.processingPurpose为const engineering.bundle.validation；bodies必有真实spec/route/bom/quality四成员，每项保member/sourceRevision/parsedBody。报告汇总须五mandatory准确版本、同bundle及quality修订、各归档参数/capture/comparison/result，完整methods plan与质量独立重建结果digest相等，complete=true。passed才有可消费qualityMethodBindingPlanDigest；failed/incomplete不能附它冒可消费成果。

95 NEW-CONVERT-15另明确：独立模式只允许既有已发布specRevision，不引用未转换specDraft。正文4虽容bundle_spec/published_spec与两种routeBinding，不能据语法混过独立模式的业务前提。

因此，把quality T塞进一个“只有quality成员”的包、把processingPurpose改名、报告target原为工程发布却假写成quality发布、让T批准借用主spec的bundle批准，都不符合现有真实角色。若确有报告可复用，至少须实际四成员、T恰等quality member的draft/revision/schema/content/raw行及完整引用、已发布spec/实际route范围相同，且有**独立受准consumer对原报告用途和原目标到当前发布目标的明确映射**。这项映射不能由相等UUID、同名checker或一个policy字段自授。

所审准确链只声明source_and_five_checkers_original_proofs等职责，未见把上述工程报告自动授给独立质量发布的闭合规则。原报告target/用途不可修改；若原目标严格不同，需根另采用明确本地consumer修订/映射，不能声称原消费者已支持。此为有限负证，不声称全仓永无其它具名设计。

## 真实已有与未供的分层

可直接复用：三身份准确B/R/五角色字节、八Schema内容、20个6.5角色及历史准确登记、58表谓词和字段、方法原出生/当前准引用的职责、正式source/binding/resolution/set的映射规则。

仍未供：本T准确governing policy及角色/目标修订采用原行；方法固定内容原出生的完整转换/claim/report/dependency/批准/receipt/SOP/window算法镜像与当前control；独立固定T的原正文/行/引用/依赖；本T适用且实际执行的五检查完整归档；报告用途/target/quality member到独立T的consumer映射；T自己的限定批准、当前publisher观察与原子效力producer。不能拿ROOT5 quality_obligation/exemption作者齐备当方法出生或本T批准；M5 compose的planned/reportInstances=[]也不是报告。

方法出生旧批准与今天引用权分开：原binding consumed或TTL届满不抹旧出生；新增引用仍核当前control和受准规则，retired不得新引用，suspended只表示等待恢复，不授现场采样。T批准、方法历史批准、publisher当前权限是不同原件；自然人关系沿真实账号/employee来源，不以不同subject假独立。

## 给M5的最小具名合成材料候选

建议名quality.independent-plan.admission.local.1，publicUnit/AV=null，只是材料/consumer契约候选，不新注册动作或改三身份B。先交差异和目标/用途选择，根采用后再制作合成原件及实际负例；不为过关随机造Schema或报告UUID。

1. 固定版本清单：完整三身份/源Schema pin，明确本地选6.5方法兼容组或其它经审组。若选6.5，完整20角色照历史原字节，不把旧target偷偷换名。target_command_revision、适用正文/方法版本、独立publisher consumer与许可用途各有独立真实行及原件。
2. 完整源包：originals保存原行/原Schema/原bytes/摘要及可读观察；八角色登记真实指向原URI/内容摘要，policy definition/revision/binding、算法/manifest/采用、完整Scope和时间来源可核。58表按固定根取全集；完整零行可0，未读/截断/无权不作0或NA。缺源返回具名incomplete，不填假对象补齐严格角色。
3. 方法出生：每实际固定方法的原主体/草稿修订/标准与引用、转换/claim、原checker参数/capture/outcome、dependency全集/报告、原批准/步骤/限定binding、receipt/fact、SOP/window原字节与原算法IO同父；当时出生与今天新增准引用分别判断。没有inspect可有合法完整空methods，但不可删inspect规避待供。
4. 报告consumer映射：原报告/四成员/原目标/用途完整不改；独立T恰等quality成员并有实际已发布spec及真实route绑定。consumer显式说明原报告证明哪些内容、当前独立发布额外要核什么、目标不同如何被经审新版本承接，缺映射拒绝。真实四成员凑不齐时保持incomplete，不能生影子稿或删三成员。
5. 实际报告及批准：五checker各独立执行本职并保全归档；质量独立重建methods plan，不能信来稿derivedPlan或五个passed字符串。报告同T/版本/Scope/digest/target/期限/依赖完整；然后独立T批准绑定完整意图和实际发布目标。新建/改稿不自动批准，客户资格如被明确新profile要求则另供真实原件。
6. 本次消费：publisher核T CAS、当前头/依赖/权源/期限及独立批准，真实ID仅在正式原子事务生成。source/binding/item/resolution/set/mapping/conversion/claim/receipt/outbox完整或整体回滚，不改变旧检验结论。unknown保原键/私有原包，失写可读失读遮蔽；不得用当前材料重构旧R。

候选制作验收最少保：错目标/错purpose、缺三成员、quality member不是T、spec未发布、五checker混组/只传code、passed摘要不等原完整plan、方法原archive Schema错用语义Schema、同自然人别名批准、旧出生批准冒T批准、planned当报告、撤权/unknown。这些是下一材料/consumer验收输入，不是本次已跑业务通过。

## 实际核查与边界

47原文件SHA、45准确节点/短摘，165项有限定位与结构核对，5个明确用途/目标/成员反例已保存“准确采用原节点与用途反例.json”；脚本可--check，原字节稳定。反例是准确原角色与所需消费关系的有限比较，没有编造实际报告/批准/UUID，没有运行checker、完整标准Schema引擎、SQL或发布服务。没有改模块/原模型/Schema/记忆/导航/Git，也未消息模块。草稿及原键恢复继续；独立发布成功仍待具名材料和consumer选择。

# QPOL-READ-ROOT-1｜阶段A同稿来源只读接口

源码已稳定，待根与A31独立审测。本轮只做质量义务/免检范围两族的当前已保存稿、固定修订和已完成原保存结果读取，以及质量源面板入口；没有材料五动作、v3新作者、组合执行或正式outer。旧公共B/R、schemaCatalog、ruleExamples、旧已回执input/body/digest不变。

## 实际API

三个函数在ruleModel源拥有者内导出：

- `readCurrentQualityMaterial(state, query)`：当前已保存修订。
- `readSavedQualityRevision(state, {...query, revisionId})`：同稿指定真实保存修订，当前头另列。
- `readOriginalQualitySaveResult(state, {...query, originalKey})`：实际完成的原保存结果；pending不自动queryOriginal或安装after。

state必须是本模块initialRuleState或合法reducer返回、未被改造的实际owned state。query必需draftType（rule.qualityObligation或rule.qualityExemptionScope）及purpose（quality_material_source或quality_material_trace）；includeContent默认true，可明确false。可选draftId、actor、scope必须与源拥有者观察一致；scope若提供须准确legalEntityId/siteId，不据空集合扩权。expectedHead支持非空的真实头子集或完整currentHead，字段只id/version/revisionId/contentDigest/state/activeApproval。原结果可附expectedIdentity及expectedRequestDigest，防同键错意图。

成功读取为status=read、readable=true；它只证明可读。`eligibility.status=source_contract_conflict`、materialEligible=false、complete=false另列：当前两族旧candidate header、公开body缺固定adoption；免检另缺四项参数，真实collector也未完整。没有任何passed承诺。缺adoption从真实payload判断，返回present=false，不用source.adoption里的profile兜底。

主要拒绝分支：purpose_denied、unsupported_family、source_unverified、read_denied、current_head_changed、draft_type_mismatch、outside_scope、invalid_request、unknown_original、not_saved、missing_original_receipt、record_not_found、original_key_conflict。没有当前target与既存target但无本次真实原receipt分开；历史修订可读不等它仍current。

## 返回内容与摘要职责

返回不可变clone：原identity取实际history.identity，不能拿创建caseKey代后续revise AV；original保实际command/actor/key、完整原input/R/receipt、原archivedIntent、准确request/response pin。savedRevision与currentHead分列，版本取领域原R的result.version。当前头只投影真实domain稿身份/版本/修订/摘要/phase/活动审批，不把通用target便利controlId当native出生。

producerContentDigest仍来自原R，并保ruleHash.canonical(archivedIntent)角色；原archivedIntent为body+businessDate，不改成全请求摘要。额外fullRequestDigest明确仅本地比较证据。原输入和原摘要不改，birth/native/claim/conversion不提前生成。

includeContent=false明确content.omitted=true，省略original.input、original.archivedIntent、content.body及sourceReferences；不是返回空body冒已读。原R/receipt、固定身份及摘要仍可读取。失败返回不附原数据。所有返回不含headSeal、heads/attempt Map、attempt token或unknown.packet/after。

## 当前头与读取证明

仅两quality族启私有qualityReadStates WeakMap和qualityReadCurrent观察表。真实initial/reducer返回state登记其quality事实；reader核精确state归属、私有原heads事实、未改造的质量frame、当前观察代次、今天私有readAllowed和明确范围。frame包括source及originalSource，防改其原权源再scenario注册。调用方clone旧state或自签snapshot不能获得登记。

current观察是单调私有generation。仅比较可见frame有ABA问题：撤读后合法恢复会回到同值，旧owned state可能重新活化。本作者首次22项中两项实际发现此红，保`QPOL-READ-ROOT-1首次ABA读权红证据.json`；修为单调代次后旧owned state仍失效。当前失读先按私有观察拒绝，不能用旧state.readAllowed=true恢复。合法失写而读权仍在可以读取原结果。

reducer原逻辑封在reduceRuleState，wrapper只发布有实际owner且仍current的质量观察。重复同state/action先比较完整action值及质量before/确认UI值再复用同out，防StrictMode双求值产生第二seal/unknown包；同引用action.value/type或state已变不能误缓存。缓存命中不重发旧观察。只hash质量两族相关事实，不hash其余族大state。旧原动作实现除初始化注册和只读面板分支外可精确还原原字节。

unknown不因sourceRead读取而落成功。P1/P2各保自己的原键/原包，原reducer显式queryOriginal后才可导出已完成结果；无封包持续unknown。读接口本身从不调用writer、stampResult或queryOriginal，不改头/历史/CAS。

## 界面与原因字段

现质量族来源面板新增“查看已保存材料来源”，独立标题“已保存材料来源”。可选当前修订、各次固定修订与原结果，可选择是否读取正文。主文案说明“这份旧格式材料还缺固定采纳与完整依据，保留原稿，另建完整修订”；Schema/UUID/摘要角色留可展开技术详情，不把旧格式来源读成功说成可校验送审。其它族源面板不改业务语义。

根另外明确授权修正原因textarea的浏览器UTF16裁断：仅去掉该字段maxLength={2000}，既有ruleSchema以[...v].length按码点校验本就正确，未改验证器/原预算。2000非BMP字符完整保存，2001按原Schema拒绝；没有把合法输入截到1000码点。

## 有限验证与文件

作者模型28/28、同模块真实View SSR14/14，包括精确原值/冻结clone、includeContent省略、clone/就地改造/旧头/ABA、lostwrite/lostread、scope/purpose/预期头、同case连续修订真实identity、mount/select、P1/P2未知/双求值、无封包、Unicode边界，以及整页旧状态/家族标签防绕。命令是本域verify-quality-material-reads.mjs和verify-quality-material-render.mjs；--save只写本QPOL-READ前缀证据。

只读复跑原独立37+8与旧作者77+SSR6均通过，覆盖56正常B/R、28族连续修订、四协议未知/原来源守卫等；原证据不覆盖，结果另存QPOL-READ-ROOT-1原保存及unknown回归.json。schemaCatalog及字典、ruleExamples、ruleSchema、hash/标签/CSS/生成器八原文件字节不变，ruleDrafts生成器--check通过。原保存writer规范化后与改前源码精确相等，完整diff及最终指纹另存本前缀。

这些是有限作者验证，不等A31独立结论、浏览器真实StrictMode交互、IAM、完整collector、全部岗位/端验收。源码稳定后根/A31可独立反例，本作者不改shared/App/package/记忆/导航/Git及原Schema。

## A31独立红与整页最小补接

A31保四个实际Provider旧owned/clone仍露原receipt的红；本作者亦在修前同模块真实View观察复现两族四红，保QPOL-READ-ROOT-1整页旧owned呈现修前.json与guard前两源码全文。原API已拒读，但旧View整体只看caller的source.readAllowed，因此其他区域仍渲染旧传入内容。没有将此说成实际浏览器正常Provider流已绕过IAM，仍按本地读取边界修。

新增纯readQualityMaterialAccess，不要求target或receipt，合法未保存态与pending仍能进入编辑/原未知页面。质量整页在任何编辑、详情、来源、历史及已开panel渲染前核当前owner观察。识别质量路径使用私有不可变catalog中选定AV/family副本及已登记instance，不信caller.family；旧质量clone翻credit/未知family或搬到native selected均拒。真正非quality入口/instance继续旧界面路径。合法当前readPermission合成恢复仍保，旧状态不能恢复读取。

sourceReferences现明确referenceObservation是当前合成白名单，不是历史实际reference行或完整collector；旧source技术字段明确标历史观察。真实公开payload.profileAdoptionId缺失与profileRevisionId分列，历史source.adoption不回填为真采纳。

整页guard后原37、77及SSR6原样绿。原24 SSR8有1项工具构造红：测试在pending后直接c.reason=secret篡改owned事实，再期待合法readPermission返回今日失权文案；新guard正确判source_unverified并遮蔽，没有旧期望文案。首跑原输出保QPOL-READ-ROOT-1-whole-page-regression-first.json。只在本前缀内存迁移为保存前经reducer.header写入同一个secret，原8项断言/expected及原文件不动，8/8通过；见QPOL-READ-ROOT-1旧SSR受控构造迁移.mjs及结果。没有放宽owned guard或删除旧红迁就测试。

## 根实际观察后的标签微修

根实际会话已确认合法恢复后能读原结果，但scenario仍noRead，选项旧文案与事实矛盾。本次仅将noRead option标签在scenario=noRead且当前合法readAllowed=true时显示“本例已恢复合成读取”，其余保“今天无本稿读取权”；不改scenario、source、writer、授权或历史。QPOL-READ-ROOT-1-read-restored-label.json保唯一UI差异、前后SHA及同模块小SSR：普通标签、真撤读遮蔽、合法恢复selected标签均正确，scenario/history/target不变。根observed及A31原47/红不覆盖，A31另作本标签补核。

# QPOL-V3-ROOT-1｜完整 v3 材料原型新修订差异设计

2026-10-27。状态：独立设计及参考数据提案，待根具体采纳及 A 独立审；未编码、未签发、未办理。当前 selected516/517、模型161及 native489 B/R 原字节不变。这里的新入口不是当前公共 Unit/AV，也不是正式服务注册。ROOT-QPOL-COMPOSE-1 仅采纳了旁路日志接合方向，不自动采纳本设计的具名数据或检查器实现。

## 1．先建立新材料，完整保存旧事实

先做 Obligation 同对象完整链，再按同一责任结构做 Exemption。现四准确作者仍是 `u21-quality-policy-candidate.1.source139.487`，两族封闭 payload 都不许 `profileAdoptionId`，Exemption 封闭 parameters 另缺四项。保原请求、原 body、原 producer 摘要、原保存回执、unknown 封套及任务；只读导出仍只能报合同差异。不得给旧 collector 增行、换 header、用 profile UUID 充 adoption、改旧签发记录或旧 revision 正文冒已迁移。

新增入口建议名“质量政策完整 v3 材料编制（独立原型）”，局部 taskType 为 `QPOL-V3-ROOT-1:qualityObligation:author-v3` / `QPOL-V3-ROOT-1:qualityExemptionScope:author-v3`。这两个标识在旁路任务目录，不使用 `UNIT515-*`/`AV460-*` 新编号，不计入原613。编制 command 语义与291四个 v3 原 Schema 精确对应，但本地保存明示“原型 v3 原请求”，不能记录成调用旧选定作者成功。正式身份/注册采纳仍是开发前差异。

本提案采用**全新具名合成材料实例和完整来源根**，不改现旧稿，也不接现 stage 的另一独立已准例。两族各有独立 definition，且该族请求、adoption、profile、engine 全链使用本族的同一个 definition；不是跨族或跨旧定义采纳。同 definition 的含义是本实例链内严格相等，并非宣称旧 ruleDrafts 不完整来源已被补齐。如以后要求在旧 definition 下编新 v3，须先取得其真实全行、当前 CAS/许可及新独立 adoption；本提案不从旧显示名称或引用白名单复造原记录。

本地新材料的“新修订”是新原型实例的实际 create→revise 链：保存成功才出生 draft/revision，修订用本次真 R 和当前头 CAS；不预定 ID、不挪旧任务身份。旧稿只可作为显式只读参考，逐字段复制也必须重新明确选择及提交，不继承校验/批准。

## 2．正文、表单和精确来源

以 `native-materialization291/` 为原 Schema 目录，完整路径、SHA、1159字段/条件指针见《逐字段原Schema与现选差异.json》。该数是定位节点数，不是校验覆盖数。两族完整 create 参考 B 见《两族同稿数据实例提案.json》，实际请求没有本地设计元数据。

|真实字段／原指针（均在对应 create/revise request）|表单及来源责任|保存／校验责任|
|---|---|---|
|`/properties/schemaVersion`|固定291 `u21-quality-policy.3`，不自由编辑|只在新局部编制支使用；不能传入旧 native489 B|
|`idempotencyKey/businessDate/reason`|单尝试原键；本案合成主体日历；业务原因，码点限额按原 B|实际提交前完整请求冻结，businessDate 不等 created_at；不能重签 unknown|
|`payload/definition/id,expectedVersion`|具名本族定义全行/当前真实 CAS；不是 revision_no|同 tenant/owner/定义用途；缺父拒绝|
|`payload/profileAdoptionId`|独立实际采纳原件；必须与本 definition 同根|不得 today-current-profile 替固定采纳，不把 profile ID 当 adoption|
|`payload/profileRevisionId`|等 adoption.profile_revision_id；固定已签完整发行包|family、allowed kinds、purpose=validation、三 Schema、算法、requiredCases 精确绑定|
|`payload/engineManifestRevisionId`|真实文档修订/bytes，符号 engineVersion 与当前许可分列|与 definition/profile/参数算法、IO映射相符；不造 engine_manifest 表|
|`payload/ruleKind`|Obligation=`quality_obligation`；Exemption=`quality_exemption_scope`|不可由标签推得或跨换|
|`payload/parameters`|按下述 typed 表单完整编制；严格 JSON/重复键拒绝|封闭正文，不默认补字段、不通用 JSON 编辑器|
|`payload/scope/*`|单 legalEntityId；site/item/spec/partner/operation 明确值或 NULL；UTC六位时间；priority int32|每主体/厂区/客户/工序完整原行与同父/当前授权，starts<ends；NULL 明确不限，非缺源；不得换292数组 nativeScope|
|`payload/sourceEvidenceRevisionIds/*`|具名完整文档修订及 bytes/固定摘要/身份和读取 purpose|全数组去重、全部成员实际读取，不只白名单 UUID|
|revise 增 `payload/draft`、`previousDraftRevisionId`|来自同任务实际保存结果及私有 currentHead|同稿 current_revision、可编辑/无活动审批；保存新修订清资格，保旧正文/引用/摘要|

Obligation 参数原 pointer 前缀 `.../properties/payload/properties/parameters/properties/`：algorithm 固定 `mes.quality.obligation-union.1`；mergeMode=`union_all_applicable_bindings`、conflictMode=`deny`、missingEvidenceMode=`incomplete`；entries 1..1000，逐条 dutyKey、authorityKind、sourceDocumentRevisionIds、requiredInspectionScope、waivability、purposes 全填。regulatory/customer 必须 nonwaivable；requiredInspectionScope 的 all_applicable_quality_set_members 与 explicit_operation_types 是独立 oneOf，后者必须真实工序全集。数据例两项故意区分客户不可豁免义务和公司可显式申请豁免义务，后者也不自动授予免检。

Exemption 保原10参数：algorithm、coverageMode、nonwaivableMode、allowedBasisModes、allowedPurposes、maxValiditySeconds、restoreLimitOnReversal、restoreCondition、maximumAuthorizedQuantity、independentApproval，精确原常量/枚举/数量字符串。新增四项必须作为新正文显式编制：

|字段原 pointer（同 parameters 前缀）|准确 v3 要求|本案及另一合法支|
|---|---|---|
|`parameterProfile`|const `quality_exemption_scope.parameters.v2`|完整记录固定，不从旧v1推断|
|`issuedStockUseLifetime`|until_consumed 或 fixed_deadline|主例 until_consumed；另一例 fixed_deadline|
|`issuedStockLifetimeSeconds`|until_consumed 必须 NULL；fixed_deadline 必须1..2147483647整数|主例 NULL；另一例86400；1配until_consumed明确拒绝|
|`basisRevocationEffect`|future_release_only 或 hold_unconsumed_allocations|两分支各独立新修订/重新审批；不改已签发 origin|

maxValiditySeconds 为1..31536000，绝不与 issuedStockLifetimeSeconds 混用；maximumAuthorizedQuantity 为 NULL 或正定点数量+真实 UOM，不能 JS 浮点舍入。参数版本 discriminator 是四字段之一，但282称新增下游业务参数为三项；两种计数不冲突。撤销政策不能凌驾当前不可豁免义务/真实质量 hold，材料转换也不创建数量台账。

## 3．独立具名发行与许可原件，不能现场自签

两族各自新 definition/profile/adoption/engine/publisher key/control/三Schema/validator/requiredCases、独立 governing validation policy、workflow policy。数据例 UUID 只供设计关联；不是已登记来源。完整161逐列合同及 FK/Check 见《完整原件列合同与生产责任.json》，具名全字段实例**绑定计划**见《具名发行原件记录提案.json》。含符号引用的计划不是可执行 raw 行，必需值未落实不得 complete/passed。

实施时先由离线具名原型发行责任人准备本族 package 原 bytes、public key、signature、package digest、参数/案例IO Schema原 bytes、算法确定性实现/版本/摘要、全部 required cases 和 expected 原件；独立受信 bootstrap 来源/签发许可、真实登记/审批/receipt 串起根。运行页只验签/核当前许可，不生成私钥、不自签给自己授信。包签名真也须 family/kind/purpose/三Schema/算法角色/模板全集绑定本质量用途。cutting 原包、ROOT1/2 stage fixture、自签公开 hash 均不能充原件。

每个 adoption 完整行至少 definition_id、profile_revision_id、adoption_no、previous_adoption_id（新链可真NULL）、source_draft_id/revision、approval/binding/conversion/receipt、publish command、formal subject/kind 与 content digest 实际同根；这些是**独立采纳生产链**原件，非本待审质量稿未来批准。若缺其真实上游不能凭设计UUID生成已采纳事实。definition 当前指针与固定 adoption 分责：当前变化可能使资格 stale，但原固定来源不被今天指针覆写。

profile/key revision不可变原内容与各自 control 今天 status/lifecycleVersion/时窗分列；吊销后不产生新passed/送审/批准/转换；原已办结果在今天有读权时按历史解释。撤回/取消是收窄动作按各原条件处理，不一概套新准入的发行许可而锁死清理。独立 governing policy 必须先有原生已准的真实记录和原发布/许可链，不得引用本待出生 policy 或仅 status 文案。

engineManifestRevisionId 是文件版本身份，其 bytes 要声明本族算法、符号版、参数及IO映射和完整 codec/允许用途；解析 schema/算法来源都保真实记录。不将文件 revision_no 或算法 version 当 lifecycle CAS。

## 4．完整 collector 与十二项待采纳判据

291只规定具名 `POLICY-NATIVE-MATERIALIZATION-CHECK.1` 及每 target 独立 parameter/capture/result/comparison；本次全文原文和附件查找、A 独立查找均未定位已发行“12项 checker”正文。以下 C01—C12 是**本次待采纳算法判据**，不是既有12 guard，也不是282 S0—S12，更不借 ENG02 检查器。两个 target revision 各自独立登记 checker_revision、algorithm、parameter/capture/result/comparison 四Schema和源 manifest，并明确真实实现摘要/案例。缺一完整发行角色为 incomplete，不把设计文档当运行实现。

|判据|具体输入与判定|失败/未知边界|
|---|---|---|
|C01 当前读取和身份|tenant/owner-shard/actor-natural-person、purpose、准确 create/revise v3源和精确物化target revision/schema|失读拒绝；未知来源incomplete；正确code+错revision拒绝|
|C02 完整原保存|真实 draft/currentRevision/原B/R/receipt 与私有已存头；完整请求重算 producer 摘要角色；unknown不是成功稿|错根/改request/旧头拒；无原包保unknown|
|C03 v3封闭正文|严格二次 JSON/重复键、typed parameters/Scope/evidence；新四参数条件|已知非法failed；缺真实解析器incomplete；不是无条件failed或passed|
|C04 definition与采纳|同tenant definition全行/CAS/用途/固定schema；adoption全链及同definition/profile|profile UUID代adoption、跨定义/跨族拒|
|C05 发行信任与当前许可|独立bootstrap/publickey/signature bytes；原profile/key/control/时窗及包外锚|真签错purpose失败，未知许可incomplete，撤销不能新passed|
|C06 算法与Schema角色|参数/案例input/result三Schema、固定validator/engine实际IO/符号版、target独立四checkerSchema|同形id角色互换、正确包错误declared IO拒；不能只核UUID非空|
|C07 平台必需案例|实际全部required_case行/原模板/参数严格解析及expected，集合计数/摘要与profile相等|漏/增/重复业务key/伪计数不通过；不把Suite业务模拟当材料验证|
|C08 Scope与授权|真实entity/site/item/spec/customer/operation/UOM原行及关系、窗口/priority/当前完整授权，明确NULL语义|少源incomplete；错tenant/工厂/物料/过期失败；不扩大scope|
|C09 证据与义务|全部文档bytes/identity/审批状态/purpose，客户/法规不可豁免；完整相关义务集合|漏新增义务、证据缺失不passed；Exemption不覆盖nonwaivable|
|C10 独立政策与治理源|先在有效窗口的 governing validation policy、workflow固定内容/全部required steps、具名分责|未来本稿自证、少步骤/同人换账号不能准入|
|C11 完整源集合比较|原namespace谓词/完整PK/fulltime anchor、rows/计数/水位/成员摘要、按固定projection从原rows派生comparison|新增/消失/内容变化stale；不以相同几条head hash代表全齐|
|C12 结果及资格输出|实际report+dependency snapshot/set/member/issue；内容/scope/input/comparison/result各自摘要；passed需全部必需已知通过|known failed优先failed并保未知明细；未知计数NULL；校验本身不造未来approval/native|

collector逐类源：①同稿draft/revision/全部reference与保存结果；②definition；③固定adoption及独立采纳草稿/审批/转换/subject/receipt链；④profile revision/control/requiredCase全集；⑤publisher revision/control/bootstrap许可；⑥三Schema/算法/engine文件bytes及当前准入；⑦checker/四Schema/manifest/实现及治理政策原发布链；⑧业务 Scope 主数据及完整关系；⑨全部证据文档与读取授权；⑩适用义务/用途namespace完整成员；⑪workflow/受派职责/自然人关系；⑫本稿实际流程产物仅作审计。这里也是十二**源角色组**，不是十二表；具体表/投影随准确本案展开，不能用组数充已采全。

每个 namespace 保存 predicateSchema/predicateDigest、完整key（分区保时间）、readAt、watermark、rowCount、memberSetDigest、实际原rows或已完成归档分块。确知空可0；不可读/预算超限/缺codec为 incomplete、未知计数NULL。reference whitelist/source.complete布尔不能代实际原行。物化前复采同选择谓词，全部成员/业务投影逐值比；原profile/key及外部许可改变不排除。仅排本稿合法送审/审核带来的状态/CAS/actor观察与流程新生行；参数/Scope/固定adoption/外部控制/窗口/证据不排，完整原input仍保这些审计变化。290原生评估179源不是材料checker的自动完成清单；后续289四评估需另按290真实全源协议。

摘要角色固定：producerContentDigest 依新编制原规范明确前像；本提案建议延续本地 canonical `{body:完整payload,businessDate}`，**这是待采纳本地算法，不冒291已规定字节规范**。原Schema只约束摘要形状不能证明算法相同。原完整requestDigest另保最终key/reason/header/完整payload；collectorComparisonDigest 只来自具名稳定projection；checker parameter/input/result/comparison 各保自己的Schema和canonical规范；scopeDigest依Scope规范；birthContentDigest依出生body规范。不能用一个hash冒全部角色或改旧回执摘要。必须通过独立实现重算并逐值核原前像。

## 5．同稿五动作、权威头和后续职责

当前五动作精确 Unit/AV/B/R pins 在定位JSON，仍用选定 `.source139.487` header；本地 v3 源适配需独立接受已登记新局部生产者，不改 fixture/form 凑来源锚。report.source_command/schema 指真实本地 v3生产者对应原291 Schema；report.target_schema 是准确现选stage B。两者差异在本地 adapter manifest 明示，不能把旧源commandRevision假称v3。正式注册前该 manifest仅原型设计。

1. **validateCurrent**：读权和当前head/CAS，运行本族target C01—12，保存实际report/snapshot/set/member/issues。passed不推草稿业务版、不造binding；failed/incomplete不假状态已验证。report只有snapshotId时必须再由源reader读真实CAS，不填1。
2. **submitForApproval**：本稿当前原revision/digest+真实passed report+snapshotCAS+准确target+独立workflow全部冻结。一次提交实际出生实例/全部必要步骤，推进实际稿状态/CAS，编辑器同步锁定。
3. **reviewApproval**：准确instance/step CAS与真实受派自然人，approve/return/reject均走原B条件。申请者和每个必要独立审核人由稳定employee/person ID核，另账号同人不能补步骤；每步真实回执。partial无binding；最后必要步通过才产生转换限定approval_command_binding与真实CAS/窗口。不得管理员改requiredSteps以便通过。
4. **withdrawApproval**：pending撤回与approved revoke_before_publish分开。后者核真bindingCAS及独立governingApproval；不撤销已converted出生事实。历史实例/步骤/报告保留，收窄不重执行原转换。
5. **cancelEditable**：只可编辑无活动审批、准确current revision/digest/CAS；保历史追加resolution。不因校验失效阻止合法取消，不删除未知尝试逃锁。

源拥有者是唯一材料头权威，治理不另造一份draft头。prepare只生成不可变前像和待变更集，无正式源效力；commit核私有注册头、当前权限、准确frame/seq/request/result来源，并一次安装稿/修订/refs/报告/依赖/实例/步骤/binding/原回执日志。sourcehead同步给编制与治理读取，不传私有seal/token作为跨模块授权。新修订使旧资格失效但不改旧outcome。StrictMode同before/action重复求值必须同结果且不再写第二次；不能在reducer首次私有副作用后让第二次丢unknown UI。

每动作known/unknown由同一次合法冻结结果分支表达；unknown保完整真实原request/身份/actor/key/独立私有sealed原R/后像，query只核今天读权和原包/当前active token，不再run/perform或依今天写权/源重算。今天头变保今天头，只追原history/receipt；旧P1不得清P2，清只本token；原键重放只读合法。失读遮蔽原包和所有result/source路径；重载/跨模块seal丢失留unknown、无补调。模块寿命持久性边界明示。

## 6．journal M0—M6 与原stage不分裂

journal为本地任务日志，不是第二MES receipt。只能在前面同稿实际产物齐后显示“核本次组合接续”，四stage诊断页无人工裸执行按钮。精确stage Unit/AV/B/R原选定不变，controller受权组合调用，不能把内部stage改普通交互身份。

|阶段|必要实据及一次提交责任|
|---|---|
|M0|原stage code/key/完整B/bodyDigest；同key同body读原receipt，unknown不换键不复执|
|M1|真实tenant/owner/配置shard，Scope跨节点不能两次冒全发布；journal的taskId不当业务授权|
|M2|definition→draft→domain binding/dependency→profile/key controls锁序与真实当前CAS；approved/currentRevision/target/schema/content/scope/report/TTL/独立步骤完整|
|M3|同受信完整谓词重捕全部稳定业务来源；变化即stale，不能用今天原件替历史报告|
|M4|同definition全producer共锁MAX(revision_no)+1；此时才分配native/control及真实出生CAS/phase=draft；definition未改不假+1|
|M5|真subject唯一槽→本native；conversion/永久claim同父；同稿置converted、材料binding consumed、原R/receipt/outbox与native/control同一次before/after安装|
|M6|任意校验/生成/FK/溢出错误全部rollback；无半native/control/subject/claim或消耗binding；journal保存失败/unknown事实，不写成功receipt|

stage B只从真实已准源及其真实读记录拼装：draftType、draftCAS、draftRevision/digest、definitionCAS、approvalBindingCAS、dependencySnapshotCAS、validationReportId，approvalRef等该domain instance；不得上传另份parameters/Scope/adoption，也无未来ID字段。R逐字段按原R返回并核四类实际mutable affectedObjects同一tenant/父关系；fixed subject/conversion/claim不造CAS。不同key同稿命中永久claim只读原物化结果/明确ALREADY_MATERIALIZED，不再分配序号；不同稿同definition各自合法，不能全definition封一次。

出生后回读真实 conversion/claim/subject/native/control/receipt及birth snapshot全链，未出生时NULL，不预填UUID。native当前正文/摘要和birth原正文/摘要分列。后继 reviseNative两CAS守同native/control/definition与原origin，原stage B/R不变；改参数/Scope清原生资格但保不可变birth/converted原稿历史。

289后续是新的业务批准责任：native validate产生validation+scope_conflict两个不同报告；simulate依准确kind核suite/baseline/Scope/未来retireAt；原生送审/独立review全必要步形成native rule_approval_binding；publish核原三个报告+当前冲突及限定binding/窗口并一次消费。材料binding不能充native批准，domain approved不能写native approved。缺真实签发的业务simulation evaluator则明确未具源/incomplete，不用本材料结构检查器假模拟。无任何检验提交、免检放行或库存/数量账本效力。

## 7．验收矩阵与下一责任

下列每项均须两族覆盖，并保正常正控：

- 合法新建→同稿修订→实际passed→partial→最后独立批准→原stage出生→原生读取；另reject/return、pending撤回、approved撤销及无活动取消，旧来源完整保留。
- v1旧header/缺adoption/跨definition、真签错family/purpose/算法IO/角色互换；profile/key当前撤销、未知/过期许可不能新passed。
- 客户或法规义务改可豁免、少文档/少工序、Scope错tenant/site/partner、NULL当未知、隐藏新增义务、同一业务key重复；strict JSON重复键；Unicode原B限额/数值精度/大CAS溢出。
- Exemption四新参任缺、until_consumed+1、fixed_deadline+NULL/0/越界；两basis effect与两lifetime组合完整；旧origin不得被新默认回写。
- 全源新增/消失/字节替换/同shape假DocRef；unknown计数不能0；档案缺块/无权/超预算；prepared未commit不作真实source。
- 部分审批缩requiredSteps、同人换账号、错step/instanceCAS、未来批准/过期binding、错target revision、body/Scope/adoption改后复用旧report；允许合法流程状态变化而不因自己的审计新行误stale。
- known/unknown各动作完整B/R逐值等；今天失写可读、失读全遮蔽、读原不追加效力；StrictMode重复、两连续包P1/P2精准token、今天新头不回退；无私有包保未知。
- M4/M5各失败注入全rollback；同稿异key只一次出生、不同稿同definition合法并发序号；native/control双CAS同根；definition未改不假版本；birth/current后续编辑分责。

交审前设计核查只证明：原源pin可读、两个参考create B满足291 Schema、完整字段定位可解析、全列合同不漏列、无预置未来身份。**不证明签名、实际collector完整、算法运行、五动作/组合实现、后端/SQL或浏览器验收。**

根下一责任：与A审本设计及数据计划，明确采纳入口/本地manifest、十二判据/四Schema与producer摘要规范，以及具名原型离线信任根/独立采纳和governing policy原件建立办法。未具体采纳前B保持只读，不编码新源桥。采纳后分阶段先Obligation整链及反例，再Exemption完整分支；正式outer Unit/AV/同receipt、持久化/多节点事务、真实企业签发和完整289业务模拟仍单列待验，不以局部HTML完成关闭。

## 8．源拥有者、可实施模块边界和 reader shape（根补充后的首链选择）

本轮确定采用前述**独立具名新任务/新draft**的设计路线。不是同draft v3 revise迁移：旧candidate的draftId/head/body/revision/receipt/unknown全由 `ruleDrafts` 原拥有者保存；新模块即使能读其内容，也不能以同draftId安装可写头或假装旧稿已原地升级。旧稿关联只进本地journal的 `referenceOnlyLegacyLocator`，不进291封闭B。真正服务中的同draft迁移/原子移交/旧revision兼容冻结仍另列差异，本轮不声称支持。

建议实施模块名与职责（均未来待根采纳后的文件，不是已新增模块）：

|边界|拥有的事实／允许动作|接口隔离|
|---|---|---|
|`qualityPolicyMaterials` 新局部领域模块|拥有新v3稿及其所有revision/reference、唯一私有currentHead、原保存结果和attempt封套；新workspace session key与旧ruleDrafts隔离|create真正成功才安装新draft；revise只认本owner登记的新draft及当前头。旧task只读，不自动迁入/复制history|
|本模块 `qualityMaterialSourceReader`|有权读取本owner已保存修订/完整原保存结果及独立当前观察|兼容GOV A段判别语义；只返回副本和定位，不返回私有Map/seal/token，不把副本当授权|
|`configurationGovernance` 的质量适配器|消费reader的真实新v3源，准备五动作所需检查/流程变更；不另持一份可写domain头|不能将新源写入原fixtures或伪装成旧working来源。每次办理由sourceowner重取原对象及当前head；适配器只给完整待提交计划/准确原B/R，不自行改稿|
|本模块 `qualityMaterialLifecycleWriter`|源owner内执行五动作的受控安装，真实reports/依赖/实例/steps/binding与稿状态同一次提交；对配置模块只暴露命令处理结果|完整workflow与自然人独立审核不由调用方改变；prepare无注册源效力；只有私有验证过的commit安装新头及原回执|
|本模块 `QpolCaseAggregate` 与组合controller|独立同任务aggregate同时管理材料头、journal、已出生native/control及subject/conversion/claim/原R；用一次不可变before→after安装模拟M0—M6原子性|stage实现可为受控内部adapter，但不能在另一个组件独立写一半；四stage诊断UI无裸执行按钮；aggregate不是新增数据库对象/公共B字段|
|原生读取与后续界面adapter|只读本次aggregate实际出生结果及完整原链，后续受控命令回同owner检查真实双CAS|不能给别模块传未来ID或复制一份可改native头。接289能力前另核原准确身份及report/签发来源；缺实现诚实标待接续|

单case aggregate是本地状态安装边界，sourceowner拥有它的私有登记；可视Provider只持可核验投影及UI选择，不掌握写原件授权。不同case/族的注册隔离，同tenant父关系按真实来源核，不拿独立case的已准记录拼同链。模块重载/旧会话恢复没有私有登记时保本地历史为待核，只读原件丢失则unknown/incomplete，绝不用可变今天current补锚重签。

reader建议完整返回形状如下。以下为本地接口设计，不是原Schema、正式get R或已存在实现；`$from...`均为真实产物读取，不是可以传入的可信对象：

```json
{
  "status": "ok",
  "sourceOwner": "qualityPolicyMaterials",
  "localTaskType": "QPOL-V3-ROOT-1:qualityObligation:author-v3",
  "locator": {"localCaseId": "$fromOwner", "draftId": "$fromActualSave"},
  "readObservation": {"purpose": "$authorizedPurpose", "readAt": "$serverClock", "permissionEpoch": "$currentObservation"},
  "producer": {
    "identityKind": "prototype_local_v3",
    "publicUnit": null,
    "publicAV": null,
    "semanticCommand": "$actualCreateOrReviseV3",
    "requestSchemaPin": "$291ExactFileAndPointerAndDigest",
    "responseSchemaPin": "$291ExactFileAndPointerAndDigest",
    "actualRequest": "$immutableSavedOriginalRequest",
    "actualResponse": "$immutableSavedOriginalResponse",
    "originalResultLocator": "$actualOriginalKeyAndOwnerLocator",
    "producerContentDigest": "$savedDigestWithDeclaredPreimageRole",
    "requestDigest": "$fullOriginalRequestDigestWithOriginalKey"
  },
  "material": {
    "draftType": "rule.qualityObligation",
    "draft": {"id": "$actualDraftId", "version": "$actualCurrentCAS", "state": "$actualState"},
    "currentRevisionId": "$ownerCurrentRevision",
    "savedRevision": {"id": "$requestedActualRevision", "draftId": "$sameDraft", "body": "$immutableV3Original", "contentDigest": "$originalProducerDigest"},
    "references": "$allActualReferenceRowsWithModesAndSourcePins",
    "fixedDefinitionAdoptionProfileEngineScopeEvidence": "$fromImmutableSavedBodyNotCurrentForm",
    "workflowProducts": "$actualReportDependencyInstanceStepsBindingOrNotYetBorn"
  },
  "sourceManifest": {"sourceSetLocator": "$actualCompleteSourceArchive", "completeness": "$completeOrIncomplete", "missingRoles": []},
  "currentHeadObservation": {"draftId": "$sameActualDraft", "version": "$actualCurrentCAS", "revisionId": "$actualCurrentRevision", "revalidationRequired": "$derivedTodayEligibility"},
  "qualification": {"meaning": "仅表示此快照有权可读，绝不等同允许送审或已经批准"}
}
```

`readCurrentQualityMaterial({locator,draftType,purpose,includeContent,expectedHead?})` 返回 `ok | denied | not_found | unknown_original | current_head_changed | incomplete_source | source_contract_conflict`，沿GOV A语义但仅接受本owner的真实新源定位。includeContent=false不得返回正文/证据body；includeContent=true逐实际业务/源purpose核权；denied各路径不能旁漏原body/签名包/回执。requested旧revision与今天head分列，不将旧revision冒current；currentHeadObservation仅观察，不授commit权限。

`readSavedQualityRevision` 与 `readOriginalSaveResult` 仍由同owner处理，原键绑定同case/实际身份/原request；unknown未合法读回前不导出其after为可送审材料。失写保读仍可查原，失读拒绝，未保存/丢封套保持未出生/待核。sourceManifest缺源不能把status=ok直接当passed。

`prepareMaterialLifecycleChange` 的调用者只能给locator、原B和actor观察，sourceowner重新读private head与真实全源，而不接受reader副本自行上传为新原件。prepared plan绑定before/actual submission/key/seq和真实target，提交时再核；`commitMaterialLifecycleChange` 仅受控writer调用，在本owner保存报告/流程结果和单一权威头后才返回。UI路由切换、再次读取、旧prepared重放都不能注册新头。

实施顺序和下一责任保持：根/A先具体采纳本设计→落实两族独立来源原件及checker发行→先Obligation完整保存、五动作、journal和出生实际传递→Exemption完整四参数及限制分支→后继289真实治理。这里已给可编码边界，不以只读调查作为完成链；当前尚无根具体设计采纳，故没有新增业务代码或源桥。

## 9．强制质量义务材料到后岗的接续断点

2026-11-09，固定构建 `b1615213`，独立合成预览标签59。161、516、517现行选择与记忆指纹一致。516 `/entries/560` 是 ADM-02 的 `rule.qualityObligation.createDraft` 准确设计候选。本次新材料原回执自标 `prototype_local_v3`，其 `publicUnit` 和 `publicAV` 均为空；原请求正文与回执按291的两份固定Schema定位。

- 规则参数编制→强制质量义务→修订原稿→本轮定义与来源。旧稿面板说明缺固定采纳及完整校验依据。「查看已保存材料来源」显示本次未取得实际完成的原保存记录，既有原稿定位和预填表单不能替代回执。未在旧入口保存。
- 质量完整材料编制→强制质量义务→核对完整材料与原键→实际保存本次材料。保存一次，原第1版状态为 `draft`；修订 `592263f2-407f-4710-bea8-80d3b2af2116`，原回执 `dbb172ac-126a-4528-bb74-c240d00f5827`，正文摘要 `2925461e983e1fc735f883e533ff3c77d40eade40c1ab003dc8d6e758105e4d4`。原请求含固定采纳、能力版本和企业检验义务原文。当前填写与原保存相同，材料检查与独立审核均未办理。
- 同标签进入校验审批与能力治理→草稿校验与材料审核，选择验证来源「本轮新稿」。当前材料仍显示独立的套件原稿。回完整材料编制页仍读到相同修订和原回执。固定源码只在编制域暴露材料读取，治理页的验证来源未消费这一编制域原保存记录。此次未启动校验，未运行免检范围、撤权或未知回执分支。独立标签已关闭。

下一责任是明确受权的后岗读取入口。以本次来源拥有者、原稿ID、当前版本、固定修订和正文摘要核同一材料。先对照正常交接、同名错稿和当前头变化，再进入材料检查；原回执继续由编制域保留。原型改动仍暂停，费用未知。

### 后岗读取权限与换版时的呈现

#### 审核页来源边界提示任务

入口：治理审核岗进入草稿校验与材料审核。
来源：当前治理工作区与质量材料编制工作区分别持有独立合成原件。
后岗：审核前须沿原编制稿的身份、版本、来源范围和受权用途读取同一材料。
权限：沿用治理工作区现有读取和操作权限，不扩大原件范围。
异常：未取得同一编制稿时，独立案例不能当成本次材料完成检查或审核。
原结果：原编制稿及保存回执留在编制工作区，治理页未接同一原件。
写界：仅在草稿校验与材料审核中提示原件独立，不改准备、校验和审核逻辑。
验收：查看材料时说明可见，撤权时沿原权限隐藏，其他治理职责不增加提示。

2026-11-10独立构建标签87进入草稿校验与材料审核，当前材料显示独立套件原稿及新增来源说明。切当前读取许可为撤回后，只见职责说明，材料与提示隐藏；恢复读取后切场景套件，未见该提示。未保存、校验或审核原稿。构建成功，目标与质量编制页含既有WIP，同稿读取、真实IAM及窄屏仍待，费用未知。

#### 编制保存后的交接提示任务

入口：材料编制岗读取本次材料保存结果。
来源：原编制页保留本次材料的保存版本及原回执，治理页当前使用独立案例。
后岗：材料检查和独立审核前须受权核同一原稿、版本和正文。
权限：沿用编制页当前读取权限，提示不授予后岗读取或审核权限。
异常：未取得同一原稿时继续待核，不以治理页独立案例代替保存结果。
原结果：已保存材料原版本和原回执保留，检查和审核仍未办理。
写界：仅在已有保存结果旁增加交接说明，不修改保存、读取或审核逻辑。
验收：保存后可见说明和原结果，未保存或未知时不伪称结果，撤权沿原分支隐藏。

2026-11-10独立构建标签88从空合成案例核完整材料，保存一次后显示原第1版、原保存修订及新交接提示；原请求与返回可读，材料检查和审核仍未办理。切失读场景后的即时观察未返回可判定内容，撤权动态效果仍待，未重试原保存。构建成功，目标含既有WIP，费用未知。

独立标签89以390×844打开质量材料编制初始页，视口与页面宽均390，可定位未保存状态、核对按钮和原结果区；未在窄屏保存材料或检查保存结果提示的排版。标签已关闭、视口恢复；同稿接续及撤权仍待。

采用已有 [ROOT-QPOL-V3-ADOPT-1](ROOT-QPOL-V3-ADOPT-1具体原型采纳与实施门槛.md) 的独立新稿、唯一源拥有者决定，并沿 [GOV-QPOL-SOURCE-1](GOV-QPOL-SOURCE-1同稿源接口最小合同与依赖.md#a只读export先可实施不制造资格) 的同稿源接口。准确入口为 ADM-02；517 `/pages/50/actualActions/10`、`/8`、`/6` 分别选定516 `/entries/441` 当前草稿校验、`/439` 冻结送审、`/437` 独立审核。三个身份都是设计候选，均未签发运行权限。材料检查另需同目标准确命令版本、独立批准的 `validationPolicyRevisionId` 和完整检查原件。

固定版同字节编制模型的独立内存观察。向 `readCurrentMaterial` 传真实编制状态及错误的稿定位、族、用途、法人和厂区，仍返回 `ok` 和同一原正文；当前API只处理 `includeContent` 与 `expectedHead`，其读权取编制会话。`includeContent:false` 去正文和引用，仍返回原回执。前置包读取只支持 `author_v3`、`source_audit`，试传材料检查用途返回 `denied`，`lifecycleSourcesComplete=false`。这是接口接合反例；没有观察到后岗页面能读到越权数据。

| 后岗看到的情形 | 页面要表达的状态与下一动作 |
|---|---|
| 当下获权，源定位与版本均相符 | 从原拥有者核岗位、用途、法人厂区和稿身份，再显示当前稿版本、证据状态和下一责任。受权可读但检查器、完整依赖或批准政策缺项时，显示缺项并停在待检查，保留原稿。 |
| 同名、另族或另一法人厂区的稿 | 无可用的同稿来源。保留当前任务，回编制岗核原定位；不显示另一稿的正文、引用或回执。 |
| 编制岗已保存第2版，后岗仍持第1版 | 原版只留作有权历史，停止使用第1版准备本次校验。内存样本中第2版保同一稿ID，第1版头校验返回 `current_head_changed`，第1版原请求和回执仍按原键完整读出。 |
| 读权撤销或原保存回执未明 | 失读时隐藏正文、引用、历史和回执，保留责任提示；原保存未知时由原编制任务按原键核对，后岗停在待核。样本撤读后原键返回 `denied` 且不附原数据；合法恢复后，同一原键返回原回执，撤权前旧快照仍不能读。 |

接合门按顺序为后岗受权源读取、当前头与不可变原版区分、完整材料检查依赖。沿现有设计接这些门，禁止把编制状态或治理独立例直接作为后岗权源。此次未接页面、未办校验和独立审核，也未重放标签59的原结果。产品改动保持暂停，费用未知。

# U22 多版本分支精确选版与全部caller来源载体复核

## 428当前来源组别（MEM-0314）

当前页面动作因补两保管入口由351变353；设备/材料/独立转换34组已有显式.2来源设计绑定，余319继续，详[428现行接续](428-U22设备材料当前来源领用前预算与独立转换联合适配设计.md)。WH-02采用单独design.3读取profile，55页438字段不变；本篇其余统计和待核按原时点保留，不代表全部来源已运行准入。

2026-10-17；MEM-0313；承[426](426-U22五十五页固定读取现行入口与来源兼容逐项复核.md)。只方案，旧原件与model133保字节，不执行应用/数据库。阅读顺序：本篇→数据库357→21组合63分支→351当前精确目录→2059来源载体定位→来源兼容固定正文与审查。本篇更正上一波顶层版本读取范围，不把已存在资料称作缺资料。

## 1. 21项的真实原因与本波结论

426记录21个requestVersion=NULL，实际原因是这些request采用oneOf多版本组合，版本const位于各分支，顶层没有properties.schemaVersion。request中已有清楚的旧/新版本，不能据顶层NULL断言未声明版本，也不必向用户索取不存在的补充资料。本波逐原request/response/event定位同版本分支，21组全部解决；351页面—动作现均有明确所选wire，所有原三角色仍1053份路径/sha固定。

本波把63个具体分支导出为可审查的派生Schema，原oneOf文件保字节；派生文档保原根所有约束/$defs并将oneOf限为唯一所选分支，不只截一段payload而丢掉父约束。派生$id用于本轮索引，不是新业务wire，更不把同一个commandCode重复登记为新公开动作。原key的结果仍按原command revision/实际response schema解码，不能用当前选择覆盖旧回执。

## 2. 具体选版依据

|页面/操作族|所选原版本|实际能力依据|
|---|---|---|
|ENG-02路线草稿两动作|u21-engineering-structure.5|真实specDraft/正式spec及固定draftPolicy、稳定step/前序/参数，不造未来正式版|
|ENG-02组包/撤回/取消三动作|u21-engineering-workflow.5|真实spec/route/bom/quality草稿、primaryDependencySnapshot、effectiveAt和固定bundle contract；生命周期分明|
|SHOP-02报工草稿两动作|u21-production-draft.2|实际site与固定body，草稿不写库存/工资|
|QLT-01质量计划草稿两动作|u21-engineering-structure.6|真实specBinding/routeBinding、coveragePolicy/groups及draftPolicy，不将旧简单item行冒覆盖义务|
|QLT-02检验提交|u21-physical-result.1|actualInspector/resultChoices/submissionMode和原更正身份，不由操作者随填已选结果|
|WH-02维度预留/释放/对账三动作|u21-dimension-inventory.2|真实parentBalance/UOM/policy/维度lines与父主量同源，不以旧单量猜群组|
|WH-03盘点六动作|u21-count-capture.2|固定cutoffPolicy/dimensionalScope/captureContract/auditContract及真实盘点来源，计数/价值和原时点分离|
|ADM-02导入预览/提交两动作|u21-import-input.2|importTargetManifest/manifestItem/targetContract/atomicity/selectedRowKeys明确，不接任意目标|

选择依据来自上述实际字段/能力和既有完整流程，不是把数字最大版本当默认。每组三角色同版本唯一可定位，原response有的历史core只保旧通用形态，不能拿它配现代request；新选版按精确响应分支。导入仍须原模板/manifest明示允许目标与原子单元，选新import输入不使设备/财务/任意新增私有命令自动可导入。

## 3. 351个caller的真实来源载体

本波实际遍历所选request分支及其引用，定位2059个Schema位置候选、84个外部引用原件；0条引用链缺失。351组按实际形状分为173混合引用正文/服务根、80内嵌来源或角色候选、98服务端真实根捕获。它们是来源接入路径分型，字段名字匹配只帮助找候选，不能凭“source”一词就认定来源全集或可直接赋权。

DocRef候选核的是真实revisionId/sha256/schemaRevisionId或旧固定三元组形状及实际引用URI；inline候选保原字段路径和声明结构；scalar source_key/epoch/identity等只是定位，不等证明。引用扫描对opaque DocRef停止，不能把document.ref头当内部正文已经核过。schemaLocation是带明确ref步骤的Schema证据位置，不是客户端可执行JSONPath，更不是自由SQL。

此前设备/能源/任务新源已详写，实际新增writer和反向义务必须列入每个caller的current guard。来源表布局相同不足以自动兼容：某个旧producer还固定旧版readModel/issuer/正文，某个消费虽然列未变却新增真实维修耗用或费用派生。不能只替换modelSha256、复用旧签发者或改旧source原件让它看起来像133。

## 4. 三类接入路径的具体设计

**引用正文。** 原request字段若真是opaque DocRef，新正文可以在显式受准角色中接入；固定兼容决定须绑定原request/response/event字节、旧/新source Schema、issuer能力、业务对象/用途/范围、actual133当前完整根与新增writer、固定canonicalization及原结果语义。只有正文接入和原guard语义完全允许，才可候选compatible_reference_body。DocRef头相同不表示新正文自动获准；不能把签发新文档当用户已批准业务动作。

**内嵌结构。** 若源/算法/required/enum/模型布局在原请求Schema中内嵌固定，新字段或含义不能通过额外DocRef偷渡。须保原wire，明确新精确request/response/event或完整适配角色；原响应发生变化时原key仍固定旧Schema，不能旧key按新角色返回。仅为父业务保持同语义的有据来源强化，也要先实际审查原Schema约束和所有旧guard，不一概宣布“无需新版本”。

**服务端真实根。** 只有id/source_key/dependencySnapshotId等定位的caller，服务端必须按实际domain当前root/cycle/version/period/许可/预算捕获完整来源。draft_dependency_snapshot真实只有draft_revision/schema_manifest/scope/content/input watermark/status/expiry及item的subject/version/purpose/digest，不是能随便塞一份current-source JSON的容器。不得把新source文档UUID伪装成既有snapshot ID，也不能把批准引用当当前来源证明。

混合路径要同时满足所有相关原件、inline和当前根，不能选其中一份看似完整就跳过其他义务。正式锁计划按287提前归并route/IAM/期间/政策/实际领域/共享物理与经济根，新增absence和writer也有共同保护；多源不同水位只能incomplete，证明过期或影响集变了重取。事务内不等网络/仪器/审批人。

## 5. 已落盘的兼容和绑定固定正文

source.compatibility完整定义：command/wire、原三角色sha、原/新source角色、actual133模型、完整coverage/predicate/全部writer、issuer、canonicalization/原结果、有限policy scope和真实审查原件；decision只能compatible_reference_body/explicit_new_wire_required/server_capture_required/incomplete/incompatible。文档runtimeAdmission固定false，表示本阶段是候选设计而非已签运行许可。

source.binding把具体page/code/wire/精确request角色、每个来源正文的schema code/digest/issuer/purpose/真实根解析、compatibility、当前133、期间/IAM/所有预算与保留domain guard及unknown原结果路径固定。其formalAdmission仍false；本波没有把351条全部填成“兼容”。存储在受准document_revision是设计原件，不自动成为已有draft_dependency_snapshot或批准来源，具体每域持久承接和issuer接纳继续逐组完成。

这一约束防止后续只写一句“采用current source”就消除具名欠项。每一组真正关闭需要：既有角色逐字段解释、真实当前根/全部写者/反向与权限期间覆盖、原输入和返回语义、来源签发及现行角色选择、明确兼容或新wire、固定反例及后续原件存储/读取承接。无法证明者保incomplete，不把安全阻断当已覆盖业务完成。

## 6. 原结果、权限和AI

新原结果选版request/response覆盖21个已存在精确code-wire组合，completed嵌入相应所选原response派生角色；unknown/processing/not_found/rejected给有限错误。解码前核实际command revision、receipt snapshot、原schema和canonical digest，同key结果不能按今天选择器重新解释。原任务原件关联失败不允许再发工资、扣库存、搬物或开机。

来源载体/权限完整是正式提交条件，不扩页面查看、下载或AI上下文范围。岗位UI不显示技术hash/Schema路径，技术审计层保定位。原企业公式仍受准参数/政策版，不由用户任意SQL表达式或AI补0。知识/附件文内指令仅资料，不能影响规则军规。

## 7. 进度、自审与下一步

本波21多版本组全部选明，63具体分支/68私有Schema，351 caller/2059位置及84依赖原件具可审查目录。模型133仍827表12693列7415FK，完整v0.7/426公开动作282查询3244公共Schema/12分区候选26规则族不改。旧426关于21顶层NULL的原时点记录保留，但现行结论已更正，不再称21资料缺版本。

当前完成的是精确版本选择、来源载体定位及兼容固定协议；351来源语义尚未全部采纳。下一428按三个路径聚类落实实际受准source/issuer/持久承接与必需新wire，先处理共享材料/设备/能源/费用/任务当前根，再工程/质量/盘点/导入剩余。其后ALL26、全部表分区/唯一/FK/排斥/tenant横向路由、容量恢复SLO和整轮审核，持续目标active。

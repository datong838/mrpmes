# 单发货七来源的原父槽采用与可信正文解码

MEM-0431，2026-10-18。只方案，不开发部署、不操作数据库；旧MES只读，141模型不改。

## 阅读顺序

先读501/363业务、430七正文，再读[采用包](单发货七正文父槽与发布解码采用431.json)、[35父槽精确映射](35原父槽精确正文解码与同源别名采用.json)、[157根字段新去向](七祖先根字段逐项新去向与非迁移边界.json)、[可信装配程序](七正文可信解码别名合流最终守卫与原件存放程序.json)、[七表存储](实际七表DocRef正文Schema与结果分区存储对应.json)和[自审纠正](431自审字段遗漏存储身份与摘要边界.json)。

## 采用机制：父槽是引用，不是整段正文

427私有父槽实际保存DocRef；430的来源正文是该引用指向的内容。因此不必为切换内容再生成592套五角色或把全文塞进三字段对象。保持428精确transport/logical/execution/response/event字节，当前命令的受控签发manifest固定本波35条件绑定及7正文Schema；native137RoleBindings引用真实可信目录文档，后台选定，caller不能带旧目录降低校验。

新role.bindings Schema固定35个索引各准确出现一次，每行的阶段、父路径、条件描述摘要、目标URI及NULL规则有常量约束；真实schema UUID/digest须查已发行validated记录，不在方案里造值。文件raw SHA负责本地来源指纹，不冒实际注册的规范Schema digest。原字段名current137Source、cohortSource等保私有布局来历；真实模型由141内容/布局与签发版本决定，不凭字段后缀猜。

## 两种原DocRef均保留

|原父槽方言|规范文档身份|规范Schema身份|规范摘要|
|---|---|---|---|
|id/contentSchemaRevisionId/contentDigest|id|contentSchemaRevisionId|contentDigest|
|revisionId/schemaRevisionId/sha256|revisionId|schemaRevisionId|sha256|

逐槽记录实际方言，不能全局替换字段名。当前source与cohortSource、当前guard与cohortGuard须指同一实际原件；不同方言JSON可不同，实际document revision/schema/字节摘要必须相同。回显读取同一冻结内容，不重新capture今天值。23非空声明均实际找到DocRef分支；12正常NULL保原条件，不能删除其它命令合法分支。

## 原字段与完整物理选择不丢

7祖先provider共157根字段均列具名去向，区分同一身份、明确141替代、固定manifest/guard职责以及历史设计来历。它是未发布草稿到新产品的语义承接，不是假称已部署旧wire的运行适配器。完整业务请求树及原分支仍由未改428结构保留。

430扁平picks不能独自承接全部原选择。本波增加完整sourceSelectionRecords，保balance/reservation/issue_custody三种原结构、全部嵌套条件、多群组/片数、真实businessRoot、reservation对象、原issue全时间及custody source digest。只将正常balance用途固定stock_shipment，并要求非空；逆向还原这两项声明差异和布局URI后与祖先结构逐值相等。

picks保展开后的clientQualityConsumerKey/clientSourceKey映射，不取first group，不把一项源总量重复给各组；记录身份与最终delivery行不是同一粒度。已存在reservation仍是实际stock发货，不变成仅预约。custody不造balance或假返库。

片数恢复正BIGINT十进制字符串。2147483648、9223372036854775807合法，9223372036854775808拒；不经JavaScript Number或32位截断。native量/件数/测量仍独立，独立计件零原量仍留后续设计，本正常正量入口不能借此放行。

## 最终guard如何无网络落盘

准备期来源和文档在事务外读全并验证；最终锁内不上传对象存储、不等待AI或审批。真正最终guard由当次数据库检查生成，先在内存形成规范字节和digest，分配仅本事务内部使用的文档身份。私有INPUT引用该DocRef并冻结摘要后，仅执行一次领域函数。

成功后先保存实际command_receipt_snapshot，再将最终guard按既有command_result_document.role_code=transaction_evidence和同月data保存，绑定实际schema/document/receipt/digest/长度；失败整体回滚，待插UUID不成为已发生证明。不得把preflight文档改为最终文档或事后补一份guard冒当次检查。编译根计划仍prepared_not_acquired，不等于已持锁；实际取得与重读由服务完成。

document_revision没有content_schema_revision_id列。准备引用的类型关系由冻结execution JSON＋受控目录＋真实对象字节验证；post-only和最终guard的实际SQL字节使用command_result_document.schema_revision_id真实FK，不发明列或新存储表。根和载荷仍完整tenant/id/created_at强关联与UTC月分区。

## sourceUsed与响应没有摘要环

同一实际source/guard/material/physical →冻结INPUT→实际领域结果→cohortUsed（不含父结果摘要）→完整nativeResult及其精确子Schema digest→adapterUsed→完整response digest。adapter用同receipt下真实cohort文档/Schema身份定位，不把另一sourceUsed内容摘要直接嵌入自身正文；解码仍核真实锚和字节。原件和原key重放不重capture、不重做领域事实，当前读取权限仍核。

## 审查结果与下一步

7内容＋1目录Schema、103直接引用、35准确父声明、157祖先根字段去向、3类实物选择完整逆变换、3个BIGINT边界及12设计见证。自审修正片数、物理子树、虚构Schema列、sourceUsed摘要、叶联合漏判、目录可替换、两方言漏认和guard锁内网络8项。十受控writer族保原8类并补真实退料/归属，准确command/manifest及具体全部根配方仍须完成，不能因enum和adopted标签称并发安全。

本波已明确七来源父槽装配设计，不再把同一项笼统写成下一波仍未装配；其余深层DocRef解码、全部writer、专用政策编制、归属prepare/apply、独立计件和十四要求仍开放。1415/物流72是全局定义定位，不据7个新类型核销。未执行完整Schema引擎、SQL、并发或真实企业验收。

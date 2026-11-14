# P08.02 BOM两身份准确源与独立复核

2026-10-27。此次为路线首包之后同原子波的BOM有界增量。只新增本域抽取器/catalog和本执行目录证据；原Schema、路线catalog、共享作者与原历史证据未改。语法投影不是正式writer、五角色全包或完整BOM图验收。

## 准确选择与十投影

当前516 `domainReview516/主代理集中合并/213准确采用及全613身份候选516.json`：

|定位|命令|Unit|AV|
|---|---|---|---|
|`/entries/34`|engineering.bom.createDraft|UNIT515-4ca5247b116041255e6d181f|AV458-b26a08feefb058665217|
|`/entries/35`|engineering.bom.reviseDraft|UNIT515-0943646a0f707b0cfc9ee7f9|AV458-8cc0892a1e312ae581f4|

均interactive_main，runtimePermissionIssued=false。实际继承515本族条目；不从编号最大猜采用版本。

新增 `交互原型/src/domains/engineeringBundle/buildBomContractCatalog.py` 与 `bomContractCatalog.json`。两身份各保pureBusiness完整根、logical428、nativeRequest、nativeResponse四投影，并各加currentLogical509，共10份。manifest逐项有整文件SHA、准确Pointer和逐跳ref；`--check`重新抽取比较。没有修原模式或字段。

准确源路径以 `docs/system/新MES系统设计/全波次设计附件/` 为父：

- pureBusiness：`U21完整契约/chain436/contracts/business.engineering.bom.{create,revise}Draft.schema.json`根，含可信tenant/actor等封闭层。
- logical428：`U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json#/$defs/logical-{AV}`，是保原历史重放层，含idempotencyKey。
- currentLogical509：`U25整轮审查/boundary509/contracts/five-role.bundle.schema.json#/$defs/logical-{AV}`，不含idempotencyKey；原key在新transport。不得把428当新提交B。
- nativeRequest：native489 `future139.entry.bundle.schema.json` 中，create fork `e0e30c6d914129f861f340c5`、revise fork `6294bbe280af0c0f088e620e`，沿nativeInput/nativeRequest解析到准确内层；最终Pointer见catalog manifest。
- nativeResponse：沿428 domain-response/nativeResult/nativeResponse到boundary509准确output定义，保status/receipt/result/schemaVersion，不能只保七个result字段冒完整R。

另在catalog的 `contentCodec` 独立收两份内容/行Schema及其注册目录pin，不与10份动作投影混计。`content.engineering.bom.schema.json`去$id/$schema后，实际逐值等于create payload；`line.engineering.bom.lines.schema.json`去身份后等于完整lines.items。生成器会断言这两项等价及目录原SHA一致。

## 完整字段与必须另核的领域语义

pureBusiness根必需schemaVersion、tenantId、actorId、entryCode、wireVersion、business、captureDependentProofsAllowed=false。business必需日期、原因、payload。nativeRequest根必需schemaVersion、原key、日期、原因、payload。

payload必需 `schemaVersion=engineering.bom.program-bound.1`、准确routeDraft、quantityBasis、quantityPolicyRevisionId、完整lines、draftPolicyRevisionId。revise另含draft/CAS与contentDigest。basisQuantity和fixedQuantity的Schema允许词法0，领域须严格大于0；CAS是正int8精确字符串，不能Number。

每行必需稳定clientLineKey、routeStepKey、materialItem/CAS、uom/CAS、quantityKind、scrapRatio及componentResolution。完整行数组1..500，稳定键1..128且唯一；工序必须属固定路线，材料/单位/同父/用途须实际来源，不凭UUID外形。

fixed分支必需fixedQuantity，禁止formulaRevision/formulaProgram/formulaBindingContractCode/formulaOutputBasis。formula分支禁止fixedQuantity，完整固定原formulaRevision、program(id/programDigest/formulaContentDigest)、formula.binding.2和per_basis/per_execution。不是保存表达式或运行时取最新程序。来源治理/当前撤销/用途/时窗独立核；原批准consumed与原模拟TTL结束不自动使已发布程序失效。

terminal_input分支只含明确terminalPolicyRevisionId；不能“没找到child就原料”。fixed_child_bom必需确切child修订、childContentDigest、选择和转换政策，materialSpecRevisionId有真实所需来源才填。child输出物料必须同本行material，单位/规格/客户用途/适用范围一致；完整闭包缺失或超预算为incomplete，不能靠descendant IDs空数组宣布无环。路径内精确版本重复是环，多父共享子版本可合法；数量须每条父路径分别算。

## 损耗与基准的原文界线

217 §2和300 §3明确：extra_on_net为net*(1+r)，loss_fraction_of_input为net/(1-r)，后者r=1失败；前者r=1数学可行，仍需实际政策上限。主B只有quantityPolicyRevisionId，没有叫scrapMode的公开字段。此次没有找到正式policy payload的scrapMode Schema，因此不向B添加自造字段。本地政策descriptor可明确采用哪种语义，并标合成descriptor，未知实际政策不能默认。

固定量及per_basis公式按当前节点Q/B缩放；per_execution已是本次节点总净量，不再乘Q/B。父边毛量经固定单位换算成为child请求量，child用自己的basis；不把根工单量套全部子节点。中间精确有理数与舍入阶段明确，不能float或边算边截断。草稿保存不执行生产用量计算，也不产生未来evaluation/receipt。

## 修订摘要、正文与行codec

219 §2明确BOM/质量revise的payload.contentDigest是此前固定正文摘要，和当前draft/CAS共同核原当前修订；不是本次新内容的摘要。302 §3再次要求真实draft/CAS和原contentDigest。本次BOM主实现已据此把输入值改为priorHead.digest，结果值另对新正文计算。独立Node实际核formula修改后输入等旧digest、不同新digest。

436 §2：domain_draft_revision.payload按content Schema，line_payload按单行Schema；revise的draft/contentDigest不是新正文业务列。完整原请求仍按原输入保存，不删除控制字段后冒原请求。真实lineCodecRegistry须有实际sourceLineId、稳定key、行Schema/digest、line_kind与parent；请求行号不等真实行ID。当前10内层投影不包含完整外层draftContent/registry，不报这些生产者已接入。

路线摘要不能仅凭219反推：94路线节只说“替代完整正文摘要”，139未明确route revise旧/新digest，144是原生engineeringSpec规则。142把这些原参数称原意图观察，仍不够单独证明路线具体旧/新digest。因此此次没有改路线，也不把BOM明确语义扩大到路线。

## 原结果、权限和共享边界

R的result必需draftId、draftVersion、state=draft、draftRevisionId、contentDigest、bodyContractCode=engineering.bom.program-bound.1、bomStructureKind=fixed_nested。receipt保真实原key/命令/完成时刻/replayed/affectedObjects。草稿不是正式BOM、发料或生产耗用。

139、309、436及509共同要求同包当前控制/四头/报告/批准分层，唯一真实回执和原快照同领域工作单元；unknown只查原身份原key，不换键重做，不用今天head拼原结果。撤权先遮正文/历史，事实和原key保留。137当前source/guard、transport/execution可信owner、五角色发行及正式writer仍由Q1/总负责人承接。

## 本轮实际核查与未验

抽取器生成与--check通过；原件未改。catalog中10投影及两个内容Schema的精确pin是阅读/结构证据，非服务准入。独立Node已实际跑BOM create五投影（含currentLogical509）finite shapeIssues，均空；并核formula revise旧/新digest分离。finite checker不是完整JSON Schema引擎，Unicode字符长度边界仍单独处理。

新增模型来源审查发现formula源原kind被元数据覆盖，未存rawOriginal，无法对显示原件直接重算formulaContentDigest。独立Node实际证实：显示对象去name/digest后的hash不符，恢复被覆盖的controlled_local_example才相符。原红和当时源码SHA保存在 `BOM-独立来源首轮反例.json`；已反馈主实现保存完整immutable original与外部角色元数据。修复回核另保，不覆盖原红。

随后主实现保存完整original并明确syntheticDescriptor及child.completeNestedClosure=false。独立Node再次实际运行39项有限检查通过，记录在 `BOM-独立模型修复后复核.json`：formula/program/child原件摘要逐个重算、数量政策具名、create/revise十投影及content/line、旧新digest分离、九类非法业务输入、unknown禁重做/撤读/重复读幂等、未存路线拒绝/准确头过期阻断/明确重绑/跨owner拒绝。原红保留。该回核不表示缺少的正式nested闭包已经补齐。

当前本地child是明确synthetic descriptor，缺正式nested内容的完整基准/数量政策/末级政策闭包；不能称正式bom.content完整原件。formula本地示例只有per_basis程序，不据此宣称per_execution全部分支验收。真实受控程序归档、完整child闭包、可选materialSpec源、全部端岗与整波整包验收仍未完成。

读源范围：516/515两身份完整条目、chain436两B完整根、428/489/509精确两身份内层及509逻辑、chain436内容/单行/目录BOM项、94两BOM节、139/309全文、217/219/220/300/301/302/436正文。部分文档另含历史修订说明，本次按选定当前合同判断，不以历史待办状态覆盖当前授权。

逐原件路径/SHA/阅读范围及准确投影manifest另存 `BOM-读源指纹.json`，指纹不替阅读或验收。

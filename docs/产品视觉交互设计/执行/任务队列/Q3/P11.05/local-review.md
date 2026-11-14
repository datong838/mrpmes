# P11.05 三身份窄增量局部独立审查

2026-10-27；模块2局部审查子Agent。只读审查caseModel.js、QualityCaseWorkspace.jsx、caseWire.js、typedCaseSources.js及本包准确合同目录、读源定位与完整编码边界；仅本证据目录写入。未改代码、原Schema、公共文件、旧fixtures、Git，未操作浏览器。没有运行作者verify-wire脚本来替代独立检查。

## 首轮来源红项（保留，不覆盖）

独立Node内存编译原源码的受控变体，原文件字节未修改。初始typedCaseSources SHA `d75f49fea487de2ec788f7956029cc4df0ad8042fe423a6aa50cfbf4a8f9b173`，caseModel SHA `8646daf70e72ef59bd1a4515908f5c9c86870d2660be76ff3413eacada1d510b`。

`local-review-first-source-red.json`固定三项实际首红：

1. owner.active=false仍通过create validate，实际COMMIT产生history1/draft v1。
2. readGrant.tenantId改别租户仍通过并实际保存。
3. compiler.personId改成没有对应自然人关系的身份，仍通过并实际保存。

`local-review-additional-source-red.json`固定另四项首红：reviewer.state=revoked、reviewer.duty改编制职责时独立已有T登记仍无错误；lotKnown=true时lot.readable=false或lot.partnerId属另客户，新建仍无错误。

这些是具名合成来源内容守卫的漏核，不是对浏览器或生产系统的攻击，不要求真实IAM/后端。已分别即时反馈负责人，首轮JSON维持原结果。

## Source Recheck 1 · 七红修复复核

负责人修复后重读源码，以新源码SHA `23a5fe4001817613c78ca499f10a7428fcac791ae5e518733a792f2e9a33cd92`实际重跑上述七种内存变体及COMMIT，全部拒绝，history0/draft=null；源码读取前后稳定。记录在 `local-review-source-recheck1.json`。

现sourceIssue已核owner当前状态与法人/租户、readGrant全维及账号、编制/登记任职和唯一自然人关系、固定政策Scope、识别lot读权及客户/物料归属。typedApprovalIssue补审阅员当前职责/状态/范围/期限及自然人关系，仍保编制和审阅自然人独立。报告检查来源从固定白名单核code与必要sourceId集合，不靠当前报告自比。此结论只关闭七个具体局部来源红项。

## 独立私有原件及异构B/R核查

`local-review-vault-and-wire.json`包含13个独立有限检查，全部通过：

- 同一有身份新稿v1→v2，完整修订保原稿历史；该新稿不能借独立T批准登记。
- register实际采用独立typed T，而不是新稿。异构domain R直接为status/receipt/result，不错误套用create/revise的cohort nativeResult；保open、空lineMappings、hasMore=false、nextCursor=null。外层B/R原key一致，requestDigest等于完整原B摘要。
- WeakMap的owner capability按真实对象身份区分，不同新owner无法凭同key读回；reader返回clone，修改返回的replayed不会改变私有原件。
- lost响应状态的pending/wireAttempts只有描述符，不含完整未来R；尚未确认时draft=null/history空。offline、notfound、revoked查询均保同原key和unknown，恢复原owner读权/连通后只确认一次原效果；重复查询不推进版本、不新增历史、不改原R。
- 旧fixtures.json的当前字节与HEAD严格相同，SHA均 `a34169c0da97bc5f313da4f31dd03d32850b4371bf6614ee8e8fedc84a0c6967`。新typed独立原件与原批准有自己的正文/依赖/报告摘要，没有覆盖旧DEMO原件。

create/revise与register完整编码的异构结构与本包encoding-contracts一致。上述检查不称完整JSON Schema引擎；准确采用仍是三身份各自选用的592/428继承结构，producer整体采用pending的原边界不能被合成R或UUID形状消除。

## 默认组件撤读有限SSR

`local-review-withdrawal-ssr.json`为实际默认QualityCaseWorkspace和实际WorkspaceSessionProvider的独立内存seed有限SSR。form.readAllowed=false或queryCondition=revoked时，两条均返回完整遮蔽页，未包含typed UUID、旧case原件或完整响应内容，仅保本原key与恢复入口。2项通过。

此SSR没有操作浏览器、不证明焦点/真实回程/窄窗；同owner路由回程仍由负责人实点。源码使用共用WorkspaceSession持有ownerToken原对象，RESET_TRANSIENT不替换owner，结构上支持同应用寿命接续；刷新/新应用仍是新owner，不冒原件迁移。

## 交审结论与范围

本轮七个实际来源红项已局部复核修复；13个私有闭包/异构B/R/旧原件检查与2个默认组件撤读SSR有限检查通过。没有发现需新增代码修复的其他已复现缺陷。负责人浏览器已另发现并修复旧DEMO option与新typed源混用，这一UI修正由负责人实际浏览器核查，不在本子Agent的SSR或模型检查中代签。

本结论不关闭P11.05整个客诉波：其余措施/复验/关案仍原有限代表，真实企业任职/自然人、全部六端、任意新稿完整校验批准和跨域退货退款链未在本窄包验收；主负责人需独立复跑并据浏览器/全端与集成证据决定后续。

## StrictMode Recheck · 浏览器首红后的同事件幂等复核

已只读查看负责人保存的 `browser-strictmode-first-red.json` 原日志：先前实际浏览器reducer双调用抛出ORIGINAL_KEY_ALREADY_SEALED。原日志/PNG及旧create原B/R没有覆盖。上一版局部通过结论仅限当时源码及已选用例，未覆盖该实际React调用环境。

修复后重读caseModel/caseWire/组件，并独立内存编译检查同一旧state与同一固定COMMIT event的双调用。事件中的at/revisionId在dispatch前固定，reducer不再随机生成草稿修订。结果见 `local-review-strictmode-recheck.json`，源码检查前后稳定，10项有限检查通过：

- create/revise/register分别在normal和lost两种交付条件下双调用均保持同key、一次原件/一次历史作用；登记批准只消费一次，草稿采用事件固定revisionId。
- 完整B与完整R内容完全相同的同key seal可重复调用，但保留第一次私有仓记录，不用第二个completedState覆盖。
- 同key修改B中的原因，或修改R中的完成时刻，均抛ORIGINAL_KEY_CONTENT_CONFLICT，且原B/R保持不变。
- 全新owner即使知道旧key仍查不到原件；本轮没有把负责人修复后新owner的浏览器演示当作旧崩溃会话的恢复。

本复核是同事件reducer/私有仓边界的独立有限检查，没有挂载浏览器React StrictMode来代替负责人已另做的实点，也不扩大为全端或整波验收。

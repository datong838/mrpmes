# DOC-02 域岗位Wiki编制与失效：有限交互稿

2026-11-04 AN呈现整理（caac9ddd）：候选标题/编号/出处分开，具名选择框及提示明确勾选不代采纳、采纳仍非发布。独立129核候选选择和原LOCAL提取等待态、未保存标题保留，130核读者/撤权不泄候选及390宽表内横滚。仅有限观察，未修改模型或办理逻辑，既有来源核定混合WIP不冒本批交付；AI问答、回放、全权限/来源与六端仍未验。详细断点见工程接收资料阅读整改执行记录AN。

本包17准确身份、8核心字段；不等全部知识平台/六端、真实AI抽取、审批/索引或业务准入完成。独立`knowledgeWiki/KnowledgeWikiWorkspace.jsx`默认无props，局部wikiui前缀，共享Provider/calendarTime，字号至少12px。无网络/模型/真实业务请求。

## 任务结构

|办理区|准确身份|实际代表流程|
|---|---|---|
|来源与编制|wiki.ingestSource / acceptExtractedDraft / createDraft / reviseDraft / submitRevision|clean固定源只排job；现存完整extraction逐key/locator/review采纳其真实正文；新文章完整字段/可编辑草稿CAS；submit才生成真实合成article/revision/pending控制及待独立审批，不publish|
|独立发布与失效|wiki.publishApproved / invalidate|独立已批准REV4/control3/draft2，作者与独立审阅分岗；发布切article导航，不重挂固定引用；失效先阻当前准入，历史保留、离线清理pending_offline|
|固定入库|wiki.attachApprovedMembership / detachMembership|新挂接库C@4/已批准REV3；A/B已有同库同修订不重复插入；follow_current=false；detachA后B完整合法路径仍可读|
|文章ACL|content.access.createDraft / reviseDraft / publish / restrict / retire|DOC02自己的5个AV/unit；工作根ARTICLE-EDIT、批准根ARTICLE-OPS分别唯一owner；完整候选与固定独立批准；restrict缩allow/保deny/缩窗，禁扩allow/弱deny/延窗；retire不擦历史|
|构建与采用|wiki.index.requestBuild / activateGeneration|requestBuild仅generation3 building/task；独立既存sealed GEN2@4有完整成员/artifact/readiness再核当前source/ACL/member与collection CAS；active是collection指针，gen仍sealed|
|本人阅读|wiki.acknowledgeRead|本人固定challenge/修订/hash/目的与真实测评；not_required→not_applicable，assessed→passed/failed，incomplete→unknown；不授任职/培训/操作资格|

全部操作有完整办理前五步、当前表单/原版本、父节点hover/focus提示、下钻返回、原结果历史和unknown原key恢复。不用通用成功卡片冒17分支。

## 独立fixture与保真

- 不消费DOC01或其它页面结果。SOURCE-REV-CLEAN和已完成INGEST-READY、原candidate-A/B实际正文/locator/units/review、独立批准文章/ACL、A/B固定membership、C新挂接计划、sealed GEN2都独立具名。
- 新ingest没有实际extraction，不允许采纳未来候选。accept使用原候选真实正文，不把编辑框未审文字冒抽取结果；采纳后可另按reviseDraft审改。资料内指令只当资料，不授工具权限/AI批准。
- 文章草稿不预造未来article revision；submit才建原实体/pending与待批准实例。new code保持真实唯一，换draft/key不重造同code。existingArticleId修改分支本稿未制作，不能冒new分支覆盖原article。
- 冻结REV4独立批准固定control3/draft2/作者AUTHOR-01与REVIEWER-02。新提交草稿不能套其批准。发布REV4仅更改article.current_revision导航，A/B/C仍明确引用REV3。
- kb_membership自然唯一tenant/library/revision；正常attach选未存在C库，而不是给已有A/B重复插同库同版。detach单路径不误灭另一完整合法路径；跨库拼对象/字段与global/source deny不能被绕。
- 当前ACL state为pending/active/restricted/retired；kb_acl_binding.policy_revision_id只受准历史摘要，不另授权。DOC02同code ACL不能混DOC01的AV。
- generation_no/task.generation是整数序号；GEN.version/collection.version是实际CAS。building无完整成员/manifest/readiness，NULL不补0；sealed后不写成员。采用时再核当前source/ACL/所有原成员，源已失效不能拿旧sealed/缓存解锁。模型/维度变更另建collection/code。
- 普通读者仅本人已发布条目及本人readAck，不能读worker内部locator/原结果/源档/全图。消息绑定actor、原因分经办/读者；强塞旧state也先过滤。当前撤权、无完整路径、源隔离/失效、过期不回标题/计数/历史。
- 阅读challenge固定本人/修订/目的/hash，有限签发08:30至当前09:00截点；不能替人确认、回填签发前或未来。测评是独立具名原报告，不由下拉选择生成分数或上岗资格。
- unknown存准确command/AV/unit/actor/key/冻结原意图，无未来产物。先查仍未知，再恢复唯一原结果；同key异文拒、不新key重做。离线清理未ACK不冒擦除。

## 来源与核查

沿memory10显式516/517、product本页17 actualActions精确相交，当前516 entries324—340、517 fields524—531。见[准确来源](准确身份与来源.json)、[17覆盖](17身份覆盖与剩余.csv)、[8字段](8字段读取映射.csv)。指纹不代正文阅读。

已实际读取516文件知识输出正文/420相关全文及本页17条实际B/R/source/role、content420 article.body/extraction.result/membership.plan/build.plan及前包同authority/ACL/frozenDraft原结构，当前161文章/修订/成员/读取/collection/generation相关键约束。详[操作与读源](操作脚本与读源记录.md)。

有限模型17正常代表、原native R的stage/created role kind/maxItems/changed正版本比对通过；六任务隔离SSR和真实Provider初始SSR通过，0 warnings。最小字号12px。未开浏览器，路由首绘/焦点/hover/真实权限与业务验收由根另验。

## 剩余

真实source/IAM/完整typed DocRef/固定字节签收、AI抽取与人工review服务、独立审批/全部原依赖、existingArticleId/所有窗口/脱敏、真实batch/seal/索引/分布式撤权和AI答案回放、实际培训/资格/业务准入、全端与企业验收未完成。结果是准确role kind的受限摘要，安全别名不冒UUID/完整R。知识解释不能代真实库存/工资/订单状态或业务批准。


## 独立批准精确绑定补核

已按根的交叉审查补固定、深冻结的独立批准registry，保普通新稿拒绝，拒正文/窗/目标/report/dependency等变异借旧批准；不在prepare重算授权。详[复现与修正](独立批准准确绑定复核与修正.md)。原结果/会话事实保留，旧会话缺绑定原件会明确阻断，不自动补批准。

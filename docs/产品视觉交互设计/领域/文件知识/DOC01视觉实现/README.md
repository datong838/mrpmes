# DOC-01 文件修订与独立审阅：有限视觉交互稿

只实现本页14准确身份、9核心显示字段的代表任务面，非完整文档平台/六端/后端/真实扫描、审批、签署、下载或业务执行。默认无props组件`DocumentReviewWorkspace.jsx`；独占`src/domains/documentReview`，局部docrev前缀、共享Provider/calendarTime、字号至少12px。公共/旧域/原Schema/模型/记忆/导航/费用/Git不动，根负责集成和浏览器。

## 真实任务结构

|区|准确动作|具体交互与有限正常分支|
|---|---|---|
|隔离上传与检疫|file.beginUpload / completeUpload / abortUpload / commitCleanRevision|新暂存文件名/mime/预期大小/严格sha；现存真实ACK complete只verified/queued；未提交abort保failed/USER_ABORTED；独立clean不可变封存existing/new正式修订。quarantined/无scan/历史NULL/过期未提交阻断|
|具体修订和独立审阅|document.publication.createDraft / reviseDraft / document.publishRevision / withdrawRevision|完整scope/带时区有限窗、规范/历史依赖与固定成员/培训原档；新草稿只pending、可编辑原CAS；现成REV-READY/control3/draft2的真正独立审阅/固定validation及依赖/批准发布；现行live撤回先阻新读、清理pending_offline|
|document owner的ACL|content.access.createDraft / reviseDraft / publish / restrict / retire|完整访问正文/固定路径、可编辑草稿；现成ACL@6/draft@2独立批准采用；restrict缩allow与窗保deny，扩allow/弱deny/延窗拒；retire保历史并阻新准入|
|既存context读取|file.requestReadGrant|CONTEXT-LIVE@4及scope只观察；当前完整路径/IAM/用途/view与最早窗核；ticket专用document_revision归档，networkDeliveryClaimed/executionAuthorizationGranted=false|

14个身份不与DOC02同code ACL混用；不存在独立“审阅通过”命令，展示独立已完成原批准，不造按钮。上传完成≠clean≠正式修订≠独立审阅≠发布≠有权读取≠业务批准。新草稿不会自动成为独立批准版。

## 独立具名资料与关键边界

- ACKED/2048字节/context/part1真实合成ACK是正常complete原档；新begin只有预期字节，无ACK。扫描没有手工成功开关。CLEAN/1024字节/scan clean/不可变对象是正常commit原档，有效上传窗另核。
- 已提交但上传窗过期的独立transfer已绑定REV-LIVE；过期不删除该正式revision。这个例子不许可未提交过期transfer新commit。旧upload context NULL不猜clean、不补假的现代原件。
- `file_transfer.status`用staged/verified/committed/failed/expired；scan verdict用clean/quarantined/incomplete/failed；修订status、release state/CAS、ACL state各自保真。修订序号不当CAS；DOCUMENT-OPS已有序号1/2/3，新existing提交为4；new文档首修订1。
- begin原B mime可128，当前document_revision.mime_type为varchar64；暂存原输入保留，commit超过64明确阻断，不截断或改原Schema。严格sha/byteSize整串，拒尾换行；本有限1MiB策略未准零字节，完整零字节策略仍未制作。
- 独立审阅REVIEWER-02与作者AUTHOR-01分开。固定冻结原稿/validation/dependencySnapshot/authority，current CAS变化后不重绑旧批准。新建/改稿不自动批准。
- ACL控制为pending/active/restricted/retired，`acl_published`是准确R阶段。对象/字段/角色/人/用途/源/时窗同一完整路径取交；库A对象＋库B字段不可拼，global/source deny约束所有路径。历史授权表不作第二旁路。
- 当前普通读者只读自己的既存context及自己ticket结果，无文控原回执/内部源档。即使强塞旧state，也按actor阻断旧消息、worker原因和pending；当前撤权/global deny/无完整路径/过期不返回文件标题/数量/历史。普通读者reason与经办私有reason独立。
- ticket只归档，不新建/推进read_context，不证明consume或交付。每段/AI投喂/历史回放重核当前权；已送字节不能保证追回。清理断网pending_offline不冒擦除ACK，失败不恢复权。
- UNKNOWN冻结command/AV/unit/key/输入及actor；第一次查仍未知、第二次仅恢复唯一原结果，同key异文冲突，不换key新建revision/ticket。

## 来源与核查

准确范围沿memory10显式516/517，与product DOC01的14实际动作相交，为516 entries310—323；当前字段为517 fields515—523。详[准确来源](准确身份与来源.json)、[14身份](14身份覆盖与剩余.csv)、[9字段](9项字段读取映射.csv)。路径/指纹只定位，不代阅读。

已回读516文件知识输出52正文、420文件知识全文、本页14准确B/R/source/role目录、相关native原B/R与content420 publication/access/frozenDraft/authority/readTicket/uploadContext/observed/target结构，以及当前161 file_transfer/document_revision/release/access/scan状态和约束。不是所有Schema闭包、115表全集或52动作/全613动作通读。

[操作与读源记录](操作脚本与读源记录.md)给正常/阻断/未知/隐私的具体脚本。有限模型覆盖14代表结果，并与原native R阶段/created role kind/changed正版本核；四任务隔离SSR和真实Provider初始SSR通过、0 bundle warnings。浏览器、焦点、路由首绘、真实权限/源/业务验收仍待根。

## 剩余

真实part字节/ACK、对象存储/扫描/检疫重扫、完整typed B/R与三件DocRef及固定字节回执、真实独立审批签署/全依赖与所有完整ACL路径、无限窗/零字节/全元数据/历史采用、consumeTicket/真实字节交付和deliveryAudit、缓存索引AI/离线撤权传播、全端许可与企业验收未完成。UI结果只有安全代表摘要，使用原role kind而非物理表名；别名不是UUID/真实原件。无真实网络/上传/扫描/下载/批准或MES业务写入。


## 独立批准精确绑定补核

已按根的交叉审查补固定、深冻结的独立批准registry，保普通新稿拒绝，拒正文/窗/目标/report/dependency等变异借旧批准；不在prepare重算授权。详[复现与修正](独立批准准确绑定复核与修正.md)。原结果/会话事实保留，旧会话缺绑定原件会明确阻断，不自动补批准。

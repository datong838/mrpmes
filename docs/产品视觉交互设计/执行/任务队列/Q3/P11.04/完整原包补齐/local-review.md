# QLT03完整原包补齐 · 局部独立审查

2026-10-27。只读审查qualityOriginals.js、最新nonconformanceModel.js、NonconformanceWorkspace.jsx。原P11.04已交审成果及总负责人四红原记录不覆盖；本审查是新补齐包的有限结论。仅本子目录写证据，不改代码/原Schema/公共文件/Git，不操作浏览器，不发送总负责人正式线程消息。

## 身份源首轮

`local-review-identity-first.json`记录实际受控内存变体，检查期间源码SHA稳定为 `33230a3bea425b7e7ce1fe7ff17b64919a1f2fe68b65a453a1536e1f7ca3d691`。7项通过、1项原红：

- uid2与uid5两个账号同employee70，解析到同一稳定自然人；把已有已批T的审阅者改为该别名账号，并同步其批准/来源审阅身份，approvedOK拒绝，不能靠账号UUID不同绕过。
- 无employee关联、账号属于别租户、employee属于别租户均在实际create reducer拒绝，history=0。
- 自然人关系的半开时窗外及非法观察时刻均不解析。approvedOK按approvalOriginal.recordedAt解析双方，不按当前账号字面值或页面演示角色判独立。
- **首轮原红：IAM仍属同tenant但legalEntity换其他法人，实际create仍history=1/error空。** qualificationOK核了IAM.tenantId与账号，却未核IAM.legalEntity和本动作政策/资格法人一致。已告知父负责人；原首轮JSON保留，不用其余通过项覆盖该红。

这里只读模型161的user_account.employee_id→employee字段投影，自然人关系明确为本地合成证明；没有把person关联硬增为原模型字段，没有连接企业IAM。

## 私有原件仓与同owner原键

`local-review-vault-first.json`的18项独立有限检查全部通过，检查前后quality三文件SHA稳定：

1. confirmed history是外发副本，改其中原B或R不改变私有仓；reader返回克隆，改返回值也不改原件。
2. 伪造history key不能拿副本充原包；新owner即使持同key和旧history也不能读取原私有原件。
3. unknown的pending/attempts只含描述符，初始unknown状态不含完整未来R，draft=null/history空；offline/notfound/revoked均保原key与未确认状态。
4. 原owner恢复可读后查询只确认一次原结果；失去原owner、换新仓无法通过旧副本确认。
5. create/revise/register分别在normal与unknown模式下，对同state同固定event双调用reducer保持相同key、仅一次attempt；相同B/R可幂等seal，异B或异R同key明确冲突且原件不变。

同事件验证使用组件dispatch前固定的at。此有限测试没有实际挂载浏览器React StrictMode，不能冒负责人真实浏览器证据。

## 实际默认UI的私有仓与撤读有限SSR

`local-review-private-ui-ssr.json`包含4项实际默认NonconformanceWorkspace+真实WorkspaceSessionProvider的独立内存seed SSR：

- 已确认快照B/R植入伪文本，实际页面仍显示私有原件而无伪文本。
- 换新owner保旧history，实际页面不给完整R，而显示私有原件不可读；不把旧副本冒成当前owner原包。
- readAllowed=false与mode=revoked均遮蔽源UUID、完整B/R和历史，只保恢复说明。

4项通过。SSR不证明焦点、真实回程或六端适用，父负责人另做浏览器实点；当前源码保同应用寿命owner而非刷新恢复的结构边界需保持。

## 当前结论

私有仓、伪历史防替代和自然人独立主路径已有上述有限证据；**IAM不同法人准入原红尚待父负责人修复复核**。不能将旧55作者检查或本次其他通过项作为完整性通过。后续修复应另追加Recheck，原首轮/根四红/旧原B/R均保留。

## Identity Recheck 1 · IAM法人原红修复

父负责人在qualificationOK中补 `sources.iam.legalEntity===q.legalEntity`（q同时精确匹配政策法人）后，按首轮相同原variant独立重跑，结果写 `local-review-identity-recheck1.json`。最新nonconformanceModel SHA `90471a44ebb75af0864a7e6b966ba6d4fb3e008cf32f6fdbb267fe961b5fbd32`，读取前后稳定。

create及独立已有已批T register两个动作，合法IAM法人正例均能保存；相同tenant但IAM法人不匹配的反例均拒绝，history=0。4项配对通过，首轮IAM原红JSON及正文仍保留。本次关闭该具体局部红项，不扩张到完整企业IAM或整波验收。

本子Agent对当前补齐包的只读复核到此结束：身份首轮7项/修后IAM配对4项、私有仓18项和实际默认UI有限SSR4项证据各自保留，不相加冒业务覆盖率，不改总负责人原审结论。真实浏览器、全端与完整模块交付仍由父负责人/主负责人按范围审核。

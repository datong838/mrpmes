# live 界面接合独立复核

只读检查 PhysicalMeasurementJourney.jsx / PhysicalMeasurementWorkspace.jsx、实际 measurement-browser.bundle.mjs 和既有浏览器证据；只写本目录。未操作浏览器 tab，未改 live、核心、原件或原浏览器证据。结论限这次接合与有限 handler，不是六端浏览器全面验收或全41验收。

## 发现与修后结论

最初读 Journey 源码发现，已成功 reserve 后 session.frame 仍是本次提交前冻结的 world1 来源，其实际 verifier 会随 world2 拒绝，但原标题写“本地实际来源登记与当前消费资格”。这是显示把历史资格冒作当前的映射问题，不是再次提交成功或未来R泄漏。最小修复是保原 frame/原件不改，只明确“本次来源登记与冻结的读取观察”，并说明后续动作必须按当前头另读。主模块已作这项显示修复。

时间边界明确：最早工具读源码见旧措辞，但本目录开始封存时主模块修复已落，故没有修前整文件原字节 SHA，不虚构旧 SHA/旧文件。source-start 和本目录原字节 snapshot 都是修后版本。

`handler-results-02.json` 的实际受控 JSX handler 流程，在真正 born→reserve、同 owner/hist2 且 frame 尚保留时，查到新 title 与完整历史说明段落确实被 JSX 渲染。此时保存 frame 的 context.executeAllowed=true、currentGuard.remainingIssues=[]，实际 ForRoot verifier 却拒旧帧，正好说明新文案应是冻结观察。这个测试在六端切换清 frame **之前**执行，不把六端后 title 缺席当文案通过。它是 JSX 实值渲染检查，不冒浏览器已展开可见截图或 AX 实点。

没有新增实质 UI 红项。

## 真实 handler 与映射结果

`check-ui.mjs` 用 esbuild 转译封存 JSX，只将 React hooks/WorkspaceSession 替换为本目录受控 hooks/同生命周期 Map store；领域调用原封存 actual browser bundle，未伪造 owner/frame/after 或导入旧成功 R。先实际新建 runtime，实际 ack/出生/来源登记/准备，再实际 ack/reserve；第二个独立实际任务走 lost。此方法检查组件事件路径与实际领域 API 接合，不替代 React 调度、真实 Provider 生命周期或浏览器事件覆盖。

- born→reserve 同 owner，history2；组件 phase 正常推进。
- 原包 Json props 实际具备 B/R/transport/privateExecution；event||E 和 transactionEvidence 对应两类 packet 真字段，没有把旧 T 当准确 transport/private-execution。既有浏览器 `confirmed-original-five-roles.json` 也有这五个标题及 event/transaction 对象；这里只核映射存在，不冒全文合同再验。
- web/touch/mobile 保有权完整原件但办理受 canAct 限制；management/deviceSync 无完整原R Json，只有摘要；返回 desktop 保同私仓。既有 full-ax 与这些分支一致。
- 全局撤读分支没有 R 或冻结准备输入；restore 保原 confirmed key，没有另建 owner 或重签。
- lost 后公开旧 born aggregate/history1，组件所展示的原 B 是 samplingCollection.record，未把私有 reserve R/新头列为成功；notfound 保同 pending key，切回正常后 query 确认同 key/history2。
- `actor-mapping.json` 使用浏览器保存的真实 reserve B 与冻结 source 的具名 operator 核：B.actorId = operator.accountId（3f01…），responsibleOperatorId = operator.employeeId（5bdd…），不是 collector.accountId（c2bc…）。Journey 的责任员工区域直接取 source.body.responsibleOperatorId，因此没有账号/员工混用；该映射是明确 LOCAL 固定政策，不冒企业 IAM/source139 派工采用。
- history 下拉按 h.kind 映射采样登记/测量准备，选中 key 仅走原件 reader，不改当前头。核心 h.localProfile 仍为 birthTransport.version 的已知元数据范围，这两个组件不显示该字段，不能据此报已见 UI 误标。
- Workspace 的 integrated/new 各连独立实际工作面；shared/independent/unknownCustody 仍是旧 typed 独立案例，源码边界文字明确没有把它们当 actual born 后继，未发现切换时把旧 fixture 导入同一个当前根。

## 首轮 harness 错误保留

`handler-results.json` 保首次失败原件；`handler-results-first-harness.json` 为原字节副本。其 TypeError undefined.context 来自 harness 仍查旧 title：`json('本地实际来源登记与当前消费资格')` 已不存在，返回 undefined 后访问 context。不是 session.frame 缺失、实际 frame 层级错误或 UI 运行崩溃；此前实际 born→reserve 和五角色 props 两项已通过。原脚本在 check-ui-before-label-assertion.mjs。

修后结果单列 `handler-results-02.json`，未用通过覆盖该首文件。当前可重跑 check-ui.mjs 默认输出新编号03，避免覆盖02和首轮。02过程没有超时或重启已确认进程。

既有 lost-original-key-ax.txt 为 no-change 差分，不证明完整 pending DOM；本审查不以它报浏览器通过。unknown 结论来自本目录实际 handler 路径及主模块另有的真实证据边界。frozen-observation-label-full-ax 在 frame 已被六端观察清空后也不能证明新段落可见，未拿其 absence 当正例。

## 精确版本与限制

封存起止三文件一致：Journey 6780ecc80c567a91bb57471f81bd008f44732983406a27f2bf0638d3f5bc51ae；Workspace 2513f6e223d5c208284744ff4636502e30384e0288ed4008825011f4a899024a；bundle 519a92e804be1977c653de99b931204ae52c89c324fde36145bbd6513bc9e86a。见 source-start.json/source-end.json；原 JSX/bundle 已保在本目录。浏览器资料仅记录所读文件指纹，不借它们声称同一未知会话恢复或当前权限授予。

本轮没有重跑无变化的底层 codec/15故障，也没有把旧32、新2个领域实例或 handler 分支数累加为全41完成。只确认原显示映射已修与当前有限 UI 接合未见新红。

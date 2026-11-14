# UI安全点接入独立复核

限定结论：本次捕获的live五文件在SSR及无owner受控handler复核未发现新的产品红。不是实际业务source/批准/Root/prefix/六端设备或全P11.02验收，亦不移贴主线Tab9的真实owner/原回执结果。

准确起止pins见start-pins/read-end：Journey83d3b2e52771358bff1ec1644a795ea51b8c4583cc34f5d4b09bb6eac7dbaec7；EndPurpose1930911dede97332b8e7d174688fd6756fd312373d66aa34b5a79eec95b0685d；displayPolicyb30cd3c62102ba824f6b7c22781f3ef81af32792200fd88af13e50d646145b4d；两CSS完整源及当前worker bc3eaee9d6a4dab6a182c2f68e4e4a5a8dc5cbb8abfc74a87d44d208b40453e4只读核SHA，worker从未加载/实例化。五文件原字节副本保。本目录没有改live、运行worker、owner、tab、服务或P15冻结源。

## 准确接合与用途门

与候选的实取diff显示shared import/worker URL已按live位置rebase，原workspace key quality.physical.actual-reconciliation.worker.v1和broker逻辑不变；新增反馈确为canReadFull&&v.notice。desktop完整办理分支保留，non-desktop接EndPurpose，原件/原key/query/回desktop仍经同一run→broker.request，不本地重建owner或业务效果。

displayPolicy.full明确限定desktop/web/touch/mobile且restricted===false/sourceReadable===true，缺任一flags默认拒。management/device只有明确summaryReadable、locatorReadable及sourceReadable才有对应metadata用途；summary grant只摘要，不推出locator；full grant不会因management restricted=false而自动成立。外层状态rawfull才show stage/progress；无元数据grant中性不可用/忙，technical Json仅full，notice仅full。EndPurpose.canRead/summary/locator从同policy读，pending定位只在canReadLocator后渲染。

## 实际React SSR（12项）

用实际react-dom/server渲染捕获源，只有WorkspaceSession读钩子替换为明确无owner broker DTO，原组件/child/policy执行，CSS在SSR编译为空模块（不做视觉布局结论）。未执行useEffect与任何UI handler。实际HTML原文ssr-*.html、结果ssr-results-01.json与编译指纹保留。

重点混合DTO：management与deviceSync均restricted=false/sourceReadable=true/summaryReadable=false/locatorReadable=false，仍带私有pending.key、stage pending、piece、notice/error/rootGeneration。完整父组件与独立child两条实际render路径均不含私键/piece/notice/rootgen；child没有“原结果待核”提示泄漏。没有把props中显式full字段值当该端metadata资格。显式summary可展示有限摘要但无原键，显式locator才展示该已授权测试定位，source缺失仍拒。三只读raw端显式完整读可见notice与原key，desktop撤读遮蔽；desktop首次构建/空DTO行为按原入口保留，不产生worker。

SSR天然不运行订阅effect，model.progress初始化空，因此“真实订阅进度被遮蔽”另由下面受控hook实际订阅并rerender证明，不能把SSR里空progress的absence冒成有值过滤证据。

## 无owner受控JSX回调（10项）

review-handlers-recheck.mjs用fake React hooks执行捕获的真实组件函数/事件闭包，手动flush effects/rerender；不是完整React DOM交互。两个broker是本进程手写无owner对象：一个当前可读，一个当前拒读，不含source/Root/approval私仓。真实组件只在这两个stub上委派，不调用actual runtime。

- 既有broker订阅/重渲染仍同一对象；session setter=0、Worker构造=0。
- child.onReadOriginal→openOriginal原key；完整原件documentId与Schema目录/schemaId均带已选原key；query只传pending原键；回desktop只转end命令。
- 仅读/查询没有直接修改stub view中的attempt/pieces/历史或pending；原UI本地只改展示状态/draft。后台效果是否真正发生不是此双桩证明。
- 当前拒读stub收到原件/query后明确拒，原组件无完整R显示；恢复读按钮只转sourceRead=true请求，不会本地把sourceReadable/用途grant改true。它证明委派边界，不把stub拒绝当实际controller权限验收。
- 真订阅effect传入非空PRIVATE-PROGRESS，然后换management混合DTO实际受控rerender：progress、notice、key与technical Json节点均不出现。

## 完整JSON分页

直接执行捕获源中的Json（仅增加测试导出），无改写分页函数。展开完整冻结对象，正文170052 UTF-16/170058 UTF8，特意让emoji跨50000边界，实际4页长度50001/50000/50000/20051。逐页下一页、首页、末页、上一页均取对应实际pre文本；没有页首低surrogate/页尾高surrogate。拼接后完整JSON、UTF8字节长度与原对象一致，SHA均77c39302fbd23c3907e8e6ab7ff59b89dac09648a176026d902d612f5614e7fa。测试对象false/NULL原样保，未改原对象。

分页只限制每次DOM文本并保全文可读，首次仍JSON.stringify完整对象，不冒业务验证/浏览器速度倍数。关闭/切用途的真实DOM焦点与窄屏布局不在本轮，CSS仅保原字节和编译读取。

## 首工具错误与边界

第一次SSR构建因harness没配置output path、onLoad扩展名正则、CJS import.meta设置错误而失败，尚未render/创建owner；原脚本与first-harness-build-error保。修的是新证据脚本配置，源码原字节不改。handler01唯一失败是测试把openOriginal事件函数的undefined返回误期望为run的null；该handler本来不return。first-handler-expectation-error/原脚本/handler-results-01保，02仅修这一期望，实际拒读/无数据断言保持。

这些不算产品红；本轮没有需要修改live的独立红。12 SSR与10 handler是不同层有限证据，不加总为22个实际业务/端验收，更不合并P15或旧Root/Schema检查计全包完成。

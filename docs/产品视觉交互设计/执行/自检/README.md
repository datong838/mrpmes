# 自检脚本（4178 动态交互原型）

> 目的：把「改完怎么证明没坏」固化成可重跑的脚本，不靠记忆和临时命令。
> 全部脚本为 Node ESM，直接 `node 脚本名.mjs` 运行，不需要装依赖；依赖本机 Google Chrome（无头模式走 CDP）。

## 0. 前置

1. 原型服务在线：`cd docs/产品视觉交互设计/交互原型 && npm run dev -- --port 4178`，浏览器打开 `http://127.0.0.1:4178/#workbench` 能看到页面。
2. Chrome 路径为 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`（脚本内硬编码，换机器要改这一行）。
3. 每个脚本自带独立调试端口（9363–9394），互不冲突；跑完会自行关闭 Chrome。若某端口被残留进程占用，脚本会重试 15 秒，仍失败就先 `pkill -f "remote-debugging-port=93"`。

## 1. 脚本清单

| 脚本 | 检查什么 | 量级 | 端口 |
|---|---|---|---|
| `ui-audit-static2.mjs` | **静态全量**：347 路由的三类页面规则、页签锚点、上一步/下一步、三段式、链路定位节点唯一性 | 347 路由，秒级 | 无（纯 Node） |
| `wsreview-audit.mjs` | 17 个专业工作区的 AI 核对块：剧本卡、可编辑提示词、具体结论、执行核对、采纳回写 | 20 项 | 9381 |
| `adopt-audit.mjs` | 采纳闭环：待采纳→采纳/退回/撤销，岗位页与协同卡同款，交办后群里可采纳，390 不撑破 | 14 项 | 9371 |
| `rhom-link-audit.mjs` | 「我的工作」AI 块：结构化、交办→协同对话生成任务卡、状态文案 | 9 项 | 9363 |
| `dirB-audit.mjs` | 岗位剧本方向 B：预填提示词、可编辑、执行核对、三列/结构化、换岗换剧本 | 8 项 | 9368 |
| `dirA-audit.mjs` | 助理小微功能剧本（对账差异/变更影响/批次追溯/敞口/盘点复盘 + 余量/退料/委外回收），并含换单守卫与同单回归、退款三态（无单号只问／有单号才给结论并标示例／查不到标待核）与追问兜底、结果文件与目录可点并标示例、知识文章深链（含文章不存在时的提示） | 17 项 | 9369 |
| `sug-audit.mjs` | 核对建议结构化排版：结论行、要点条数、建议段、无重复整段、群卡片一致 | 10 项 | 9370 |
| `narrow-chat-audit.mjs` | 390 窄屏协同对话：面板铺满、消息区宽度、侧栏抽屉开合、选群自动收起 | 9 项 | 9373 |
| `chat-side-audit.mjs` | 协同对话侧栏：双列、图标功能列、身份切换、演示数据重置、@ 候选悬浮、字号层级、无绿色��� | 23 项 | 9344 |
| `journey-consistency-audit.mjs` | **旅程页卡点自洽**：19 页逐页核对「AI 核对报的卡点」是否等于「流程条里第一个待办的环节」；分支型页面（订单）改用正文可见判断 | 19 页 | 9380 |
| `plan-flow-audit.mjs` | **方案状态链**：草案只能提交评审 → 评审中可退回 → 通过后才能生成派工任务 → 已派工不重复；两条样例并存（一条草案走评审、一条已通过直接派工）；刷新后状态与 PT 任务仍在 | 9 项 | 9378 |
| `schedule-chain-audit.mjs` | **排程业务链**：执行情景对比 → 结果卡入口 → 方案比较页（同源、无旧写死单号）→ 采纳（人取登录人）→ 回排程台（结果不丢）→ 去派工 → 派工页看到草案 → 草案在 sqlite | 8 项 | 9376 |
| `role-metrics-audit.mjs` | **岗位口径自洽**：25 岗逐个查「三个数字 = 待办表的桶」——数字块 3 个且非 0、小字写清怎么算、下拉项数=待办条数且按对象分组、点数字筛出行数=数字、换下拉提示词跟着换 | 6 项（覆盖 25 岗） | 9374 |
| `handoff-audit.mjs` | **三向交接**：@ 姓名即识别、跨群定向落到责任岗协作群、换登录人后提醒仍在、原话题回执、发起方看到回执、无关角色看不到；H3b/H10b/H10c 直接读 `.data/chat.sqlite` 证明真落盘 | 19 项 | 9371 |
| `sched-audit.mjs` | **排程台**（#planning）：两视角数据一致、11 个任务块按时间比例落位、8 张场景模板、提示词回填与可手改、执行分阶段、结果四件套（结论/表/影响面/依据）、采纳号与「不下派工」、撤销与退回、390 不溢出且甘特容器内滚动 | 31 项 | 9388 |
| `chat-staged-audit.mjs` | 助理分阶段应答：M1 承接→调研指示→结果 / 反问→随答→产出 | 7 项 | 9357 |
| `cdp-groups-check.mjs` | 顶部导航分组：两卡独立、A/B 高亮对齐、视图切换联动、跨段跳转、窄屏 | 17 项 | 9334 |
| `ai-order-probe.mjs` | 版式探针：逐个页面测 AI 核对块与 h1 的先后顺序（只输出，不判定） | 19 路由 | 9383 |
| `login-audit.mjs` | 登录与账号：首访进登录页、默认张工/旭德智造、无评审字样、岗位分组、进工作台、刷新保持、顶栏切换、专项页返回不重复、我的工作页无专项卡、**岗位视图跟随登录人**（销售登录不应显示计划员） | 20 项 | 9395 |
| `full-audit.mjs` | **全量体检**：逐路由量真实渲染——青绿跑调、正文对比度 <3.35、空`surface`、无名称按钮、界面自称禁词、AI 块标题缺范围、断链、横向溢出、`undefined/NaN` 残留 | 347 路由，约 10 分钟；`WIDTH=390`（端口 9409）/`WIDTH=480`（端口 9411）跑窄屏 | 9405 / 9409 / 9411 |
| `audit-tiers.mjs` | **分档体检一键跑**：默认 1440x900 / 480x900 / 390x844 三档串行，逐档输出「有问题路由」数，任一档非 0 即非零退出。480 从此是常态档位 | 3 档 × 约 11 分钟 | 9450 起 |
| `audit-tiers.mjs` | **分档体检一键跑**：默认 1440x900 / 480x900 / 390x844 三档串行，逐档输出「有问题路由」数，任一档非 0 即非零退出。480 从此是常态档位 | 3 档 × 约 11 分钟 | 9450 起 |
| `plain-language-audit.mjs` | **大白话自检**：渲染后扫可见文字里的技术黑话，分「硬黑话」（看不懂必须改，目标归零）与「建议改」（口径/快照/转正，按语境解释即可）两档，另列无动词/抽象小标题；只输出不判定，明细写 `plain-language-report.json` | 347 路由，约 9 分钟 | 9407 |
| `perf-audit.mjs` | **首屏性能体检**：逐路由量「首屏要下多少 JS、多久出 h1」。开发态与生产态差一个数量级，要量生产就先 `vite build` 再起静态服务用 `BASE=` 指过去；`SLOW=1` 模拟 1.6Mbps 慢网。**必须在网络稳定后统计**（脚本已内置「请求数连续 3 次不变」并关缓存），否则懒加载 chunk 还没下完就报数，同一页两次能差 3 倍 | 默认 4 路由，约 1 分钟 | 9418 |

`routes.json` / `parent-route-map.json` 是静态核对用的路由清单，由 `App.jsx` 解析生成。**路由有增减时必须重生成**，否则静态核对会漏页：

```bash
# 在 执行/自检 目录执行
node regen-routes.mjs
# → routes 347（页签 61 / 一级域 20）｜parentMap 105
# 静态核对判定的「页签页」为 63，多出的 2 个是域首页别名（configuration / reports）
```

## 2. 判定口径（踩过的坑）

- **失败一律看具体断言值**，不要只看总数；历史上多次是脚本断言过期而不是产品坏了。
  - 高亮节点是 `<span>` 不可点，脚本却按 `<a>` 断言 → 误报。
  - 文本采样 `slice(0, 80)` 截断 → 误判内容为空。
  - 按钮匹配 `includes('交')` 会同时命中「只查看不交办」→ 用 `startsWith('交')`。
  - 窄屏面板 `right` 内缩 12–13px → 判定「是否收起」要用 chat-body 右边而不是 `innerWidth`。
  - 视口高度不是 `window-size`（无头浏览器有 devtools 条），要用 `innerHeight`。
- **唯一允许的 404** 是 `/favicon.ico`；其余 `Log.entryAdded` error / `Runtime.exceptionThrown` 一律算失败。
- **色调判定用 HSL 不用固定色值**：色相 95–200 且饱和度 ≥9% 视为青绿跑调（`#f0f6f8` 这类近视白底也会被抓到）；
  只认固定色值会漏掉 118 个域样式里上千种手写色值。语义成功绿 `--success`(#16835b) 是产品既有状态色，单独计数。
- **`color(srgb …)` 是 0–1 浮点**：`color-mix()` 计算值会以这个形式出现，按 rgb 直接除 255 会把浅底当深底，
  对比度/色调全判错。解析时要按前缀判断并乘回 255。
- **`innerText` 为空不代表块是空的**：带 `content-visibility`/离屏渲染时 innerText 返回空串；
  判空块要用 `textContent` + 子节点数 + 有无控件。
- **禁用态豁免对比度**：`.button.primary:disabled` 是 `#9aacdf` 白字（2.25），属设计预期，不算问题；
  背景是图片/渐变时也算不出底色，要跳过。
- **量之前要等样式落地**：Vite 按模块注入 CSS，`main` 有文字不代表样式已生效，直接量会全 0（假绿）。
  脚本里先等正文 >160 字，再固定等 700ms。
- **截图必须看**：数值全绿但视觉可能错位（AI 块跑到页面标题之前、消息卡被压成窄条，都是数值没覆盖到的）。

## 3. 常用组合

```bash
# 改导航/页面装配后
node ui-audit-static2.mjs && node cdp-groups-check.mjs && node adopt-audit.mjs

# 改 AI 核对块/剧本后
node wsreview-audit.mjs && node dirB-audit.mjs && node rhom-link-audit.mjs && node sug-audit.mjs

# 改登录/顶栏/岗位下拉后
node login-audit.mjs

# 改协同对话后
node chat-side-audit.mjs && node chat-staged-audit.mjs && node narrow-chat-audit.mjs && node dirA-audit.mjs && node handoff-audit.mjs

# 改排程台（#planning）后
node sched-audit.mjs && ROUTE=planning node full-audit.mjs

# 改配色/主题/文案后（全量体检，10 分钟）
node full-audit.mjs && WIDTH=390 HEIGHT=844 PORT=9409 node full-audit.mjs

# 窄档一次跑齐（480 + 390，各约 11 分钟；480 已是常态档位，不再靠人工抽测）
TIERS=480x900,390x844 node audit-tiers.mjs

# 改数据/文案后（数据字典校验 + 生产构建）
cd ../../交互原型 && npm run build
```

## 4. 未纳入本目录的检查

- **241 个域内 verify/test 脚本**（`src/domains/**/verify-*.mjs`、`*.test.mjs`）：改动数据字典、fixture 或指纹字段时必跑；基线本来就有 34 个失败，判断标准是「新增失败 = 0」。
- **生产构建**：`npm run build` 会先跑 5 个数据字典 `--check`，再 vite 构建；注意它会清空 `dist/client/assets`，本机有删除保护会拦截，验证编译请用
  `./node_modules/.bin/vite build --outDir /tmp/build-check --emptyOutDir`。

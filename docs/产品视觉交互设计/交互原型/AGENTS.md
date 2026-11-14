# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## User decisions 2026-10-25

- Follow the selected icon-rail collaborative workspace image at ../视觉探索/选定方向-菜单交互修订参考.png. The user called it option 3; a text clarification resolved it to the icon-only rail image, historically archived as direction2. Do not select by the old numeric filename.
- Deliver dynamic interactive HTML, not PNG mockups. Sidebar truly expands/collapses, remembers presentation preference, and provides hover/focus tooltips when collapsed.
- Preserve caring task guidance: complete route before starting, actual current step, prerequisites, blockers, next responsible role, recovery and return. Do not ask for routine design decisions again.
- Keep original technical behavior: simulation is not formal release; booking is not issue; release is not machine start. Prototype uses synthetic local data, no real business writes.
- Keep goal active; local commits and progress reports are not stop points.

## User decisions 2026-10-29

- 所有页面交付的是产品设计视觉效果稿及动态HTML操作原型，不能以业务介绍、入口卡片、能力图谱或技术验证页代替实际产品界面。
- 用户要求全部检查产品页面。静态背景与业务说明收进“？”帮助或可展开简介，由执行者自行决定；实时状态、错误、权限不足、未知结果、必要办理条件和下一责任仍在实际操作附近清楚呈现。
- 保留已选图标窄栏与现行设计体系；岗位页面以实际对象、表格表单、主要操作和反馈为主体。必须自己打开浏览器看实景，不凭源码或构建成功宣称视觉质量合格。

## User decisions 2026-10-29：业务用语与备用交接

- 面向业务岗位的文案要说清真实业务名和动作，禁止用“选择对象，查看状态并办理”等统一套话。例：采购单、委外协议、待检批次、维修工单；根据当前业务类型显示名称，不能机械把“对象”全替成某一种单据。技术JSON键/命令/Schema/冻结原件保持原样。
- 详细备用交接稿已保存于执行/交接/国内执行智能体-产品页面视觉与业务术语全量整改交接.md；用户决定何时交接，保存不等启动移交。原负责人继续工作，未授权另一方同时改同一页面。

## 本地编辑核查改进（2026-10-30）

- 本轮重复出现 JSX 标签闭合错误。新增或大段改 JSX 时，先写临时文件，使用项目已安装的 Babel parser（jsx 插件）快速解析，再将可解析版本写入 Vite 监听的正式源码；避免用浏览器报错来代替语法检查。
- 根据改动进行必要的构建、实际页面及适用屏宽检查；结果如实报告，不以业务办理或原记录深审作为视觉出稿门槛。


## User decisions 2026-10-31：正式产品界面与设计验证分离

- 交付正规的产品视觉与交互设计，不能以向他人讲解业务的demo或测试控制台代替产品。正常产品URL中不得出现“演示评审/演示范围/评审查看身份”等设计过程标签。
- 身份切换、权限撤销开关、缺源切换、未知结果注入、独立案例来源切换和内部职责统计属于设计验证工具，必须移出业务画布，默认不渲染；不可只把“演示”替成“场景”后留在原处。独立验证模式使用designReview=1，控件集中在画布外的工具面板，不授真实权限。
- 业务画布显示账号/岗位、业务单据、真实状态、当前条件、主要动作和反馈。合成数据、未连接服务、接口标识和覆盖边界在交付文档或设计工具保留，不伪称已上线或真实业务已执行。
- 正规产品中的业务模拟、试算、预览等真实能力继续保留；不得机械删除所有“模拟”。旧页面逐页复核，布局/模型局部通过不等于产品交互设计验收。


## 长链核查历史记录（仅供未来功能开发参考）

- 长链办理核查使用已记录源指纹的固定构建副本；开发HMR页面中的私有拥有者可能随源码更新结束，不能把旧JSON或模型通过当成活读写能力恢复。固定预览也不提供跨重载持久化。
- 固定构建预览由127.0.0.1提供，本地核查不是正式部署。记录当前目录、源pin、HTTP入口、页面及服务器句柄；换版本前保存断点，不让新构建覆盖正在核的旧副本。
- 单位等自然身份冲突必须核原来源；不得为绕过重复创建改业务编码、换key或假称继承旧批准。退回、拒绝、独审批准、实际采用及页面版本更替分别记事实。


## User decisions 2026-10-31：目录与交付名称

- `docs/产品视觉交互设计/`是设计总目录，`交互原型/`是其中可运行页面工程；两者属于同一项产品设计。保留路径，不另建并列总目录。
- 对用户展示的页面标题统一为“产品视觉交互设计稿”；动态HTML表达正式产品设计，不能理解成业务介绍Demo。技术合同、包名及历史证据中的原名不机械替换。

- 修改入口HTML标题也可能触发Vite整页重载，造成开发页内私有会话结束；即使只改名称也先核并保全长链原记录/固定构建。每轮续保临时核查标签页，结束前复核会话真实状态；页签仍在不代表原稿能力仍在。


## 冻结目标与受控输入历史记录（仅供未来功能开发参考）

- 本轮time输入的自动化fill返回成功仍未触发React onChange，默认12:00被组合、批准和发布，而意见写14点。保首红及原12点记录，不能把技术校验通过当业务意图满足；观察/意见不覆盖结构化原目标。
- 生效时间不预填未经确认的默认值。输入后读回受控值，组合后独立核对实际固定目标，送审/批准/发布再核同一目标；不能只看按钮启用、输入动作成功或审核意见。新版time用onInput并已做独立事件复现；其它日期/动态类型控件未因此自动算验过。
- 完整原件大JSON不可默认或隐藏展开后反复塞入DOM；日常/核查摘要保必要字段，完整原件通过原拥有者当前读权重新核对后下载。不得删原能力、用摘要冒完整来源或把JSON当私有拥有者恢复。
- CUA出现browser.user不可用而原页仍在时，可重置控制运行时后重新绑定同一已知页签，核原稿ID；这不等于业务恢复，不刷新/重载原页、不导入JSON、不重复办理。巨型原件造成AX帧超限或观察超时也不证明业务失败。

上述两节为历史记录，不构成当前视觉稿的执行门槛；当前规则以项目根目录 AGENTS.md 的 2026-11-11 纠偏为准。

## User decisions 2026-11-06：AI组件须体现在业务页面

- 用户关心的是产品视觉交互效果页面中、全域全模块岗位的AI体现与AI相关组件，不能用真实模型服务是否接通替代页面覆盖核对，也不能用共用入口冒各岗AI完整能力。
- 待做、占位、固定演示替代及AI代做交互的未完部分必须明确登记技术债，并关联原任务及实际业务入口；当前开放债见项目记忆06的TD-AI-UI-20261106-01，不能按本条视为已经补齐。
- 当前授权仍为合成LOCAL视觉与动态HTML。AI代做展示须保目标/资料范围、人工确认、结果/来源、适用失败恢复和原业务权限边界；不因此新增业务逻辑、真实AI服务或代批准/签认能力。

## User decision 2026-11-12：AI知识使用方式

- AI知识库是 MES 助理的后台知识来源，不作为客户直接阅读的知识库页面展示。用户在对话框中 @MES助理 并描述问题，查看助理给出的分析和结果；使用本地合成内容呈现，不假装连接真实AI服务。人工办理的文件审阅、报表和其他业务工作仍按其用途设计。
- 人工阅读或维护的非 AI 岗位知识功能继续保留；在页面上区分岗位知识和 MES 助理提问，不把专供 AI 的知识库直接作为用户阅读入口，也不擅自删除其他文档功能。
- 参考 `/Users/ddt/work/projects/aiagent/xiangmu-diaoyan/智能体通用要求/智能体视觉稿交接规格.md` 中当前视觉稿适用部分：助手结合 MES 业务页面和当前单据呈现；对话可通过 @MES助理 发起，回答展示结论、依据、适用范围、截止时间、来源及版本、未确定事项和下一步，来源提供查看入口。未定事项保持待定；不执行文档中的后端或服务开发。
- 用户要求以类似群聊的右侧悬浮窗呈现：桌面默认约屏宽三分之一，可唤起和折叠，避免在业务正文内占位。同一群可 @MES助理 发起任务或提问，也可 @同事；不同业务域、模块与岗位可有各自群和助理，群成员按实际加入关系区分。视觉原型以本地合成数据呈现，不冒充真实消息投递或权限实现。
- 群聊参考图只借鉴聊天布局；配色须与 MES 已选蓝色视觉体系一致，按钮、选中状态、消息气泡等不沿用参考图的绿色主色。

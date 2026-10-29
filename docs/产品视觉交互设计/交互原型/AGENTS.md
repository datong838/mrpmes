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

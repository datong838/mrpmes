# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## 用户确认的本项目要求

全部可视化交付位于docs/产品可视化独立目录；project-memory持续登记新资料和接续。总台账只是范围控制，逐页/子任务制作必须不断回查现行详细正文与准确合同，不能按粗粒度数量套模板宣称覆盖。原型不接生产库、不调用真实AI/银行/设备；合成数据与模拟状态明确标记。业务图和数据库图属于可检查的工程图，不属于装饰图片。

面向业务的主卡片和链路说明优先使用中文职责、对象和结果；MEM编号、CAND身份、Schema术语及原始状态值放在准确来源或约束折叠中。不得为了简化文案删除真实业务分支，技术原值仍保留可查。


## 业务链层级关系（用户2026-10-25明确）

BUSINESS JOURNEYS不能只平铺领域按钮。先用全局图说明业务链之间的交接、引用、条件与横向支撑，再说明每条大链内部子模块的关系；允许有向图或关系表，不能把并列能力、独立情境或选用分支画成所有业务必经的顺序。原详细图和准确来源继续保留，概要图只负责分层阅读。

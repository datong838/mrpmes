task: F28

# F28 执行记录 · AI 辅助核对通用可插拔模块

执行：2026-12-13 00:45–00:55。目标态五层全部落地，`check-f28.py` **7/7**。

## 五层架构（P7 方案第三部分目标态）

| 层 | 落地物 | 说明 |
|---|---|---|
| 密钥常量 | `cloud/ai/.env.example` | PROVIDER/BASE_URL/MODEL/**API_KEY（占位符）**/ENABLED/QUOTA；**用户把 DeepSeek key 填进 `cloud/ai/.env`**（复制 example）；`git check-ignore` 实测忽略 |
| provider | `server/src/ai/provider.ts` | DeepSeek（OpenAI 兼容协议）fetch 直调零新依赖；换 provider 只改 .env 三行；429/超时/坏返回分错误码；`redactConfig` 打 `***` |
| 数据 | `0015_ai_module.sql` | `ai_quota`/`ai_usage`（T-I5-billing 设计入库，两库，配额 1 行 200k tokens）+ `ai_review_decision` 留痕表 |
| 端点 | `page/ai-review.page.ts` | `POST ai/review`（ContextAssembler 真库组织上下文 → callLlm → 计费；幂等 409 / 配额 429 / 未启用 503）；`ai/decision`（留痕）；`ai/status`（探测，key 遮蔽） |
| 前端 | `AiReviewLink.tsx` | 两处 `run()` 的 setTimeout 剧本执行（1.4s 假结果）换真 fetch；采纳/退回同步 POST 留痕；未启用如实显示错误行 |

## 密钥纪律（复制 IM SecretKey 四条，实测验证）

1. 不下发前端——前端代码零密钥痕迹（check-f28 i6 扫过）；
2. 不落库——ai_usage 只存 token 数不存 key；
3. 不进日志——`redactConfig` 全路径 `***`；
4. 缺配置不拖垮主服务——无 .env → 模块 disabled，MES 其余功能照常（插拔态实测 503）。

## 插拔态实测（当前未配 key）

- `POST ai/status` → `{"enabled":false,...,"apiKey":"","source":"disabled","quota":{"used":0,"limit":200000}}`
- `POST ai/review` → 503 `AI_MODULE_DISABLED`
- 前端点「执行核对」→ 错误行上屏「**AI 模块未启用（服务端配置 cloud/ai/.env 并填入密钥后可用）**」，不回落剧本假 suggestion。

## 用户下一步（填密钥）

```
cp cloud/ai/.env.example cloud/ai/.env
# 编辑 cloud/ai/.env：MES_AI_API_KEY=<你的 DeepSeek key>
# 重启 server（tsx watch 自动重载）
```

填好后点「执行核对」即真调 DeepSeek（上下文 = 真库组织目录：岗位/在岗数/工厂/租户名），每次调用计费进 `ai_usage`。

## 采纳动线两级（按定版边界）

- **第一级（已做）**：`ai/decision` 写 `ai_review_decision`（谁/何时/采纳或退回/建议摘要 500 字）——不碰任何业务表；
- **第二级（等 H6）**：跨域回写业务数据属协同专题审批动线，AI 模块只发事件不代行——端点 note 明示。

## 未做（如实）

- **「转交责任岗 → cloud/im/send 真消息」**：im/send 需要 IM 密钥配置（cloud/im/.env 同样未填）；
  且群归属的两跳映射（role-position-map → chatGroupOfRole）在 F27 已把岗位侧理顺，但 im 侧
  `send` 端点的调用协议要走 im bridge——留给 im 密钥配置后一并接（登记在本记录，不占 F28 判据）。
- 单据级上下文（订单号/数量真数进 prompt）：各域分散，随域逐个接（ai.query.schema.json 契约已立）。

## 验证

`check-f28.py` 7/7：i0 密钥模板+gitignore / i1 两库 3 表+配额 / i2 插拔态 503+key 遮蔽 /
i3 留痕+非法值 400 / i4 前端真执行+未启用上屏 / i5 幂等顺序 / i6 密钥纪律。
双端 tsc 0；vitest 399 files / 3,445 tests 全绿；workbench/session-preview 渲染正常。

---

## 补记：key 激活与 3 个隐 bug 修复（2026-12-13 09:48–10:0x，cloud `34a2b9f`）

用户填入 DeepSeek key（model=deepseek-v4-flash）后端到端实测，暴露并修复 3 个 F28 隐 bug：

| # | 隐 bug | 根因 | 修复 |
|---|---|---|---|
| 1 | **填了 key 也 disabled**（root cause） | .env.example 模板键带 `MES_` 前缀（`MES_AI_API_KEY`），provider `pick()` 只查短形态 `fromFile['AI_API_KEY']` — 模板与代码不一致 | 三形态兼容：`env[MES_x] ?? fromFile[MES_x] ?? fromFile[x]` |
| 2 | 推理模型 content 空 → 误判 AI_BAD_RESPONSE | deepseek-v4-flash 不传 max_tokens 时默认太短，全部 token 花 reasoning_content（PONG 实测 132 completion） | `max_tokens: 4096` |
| 3 | 幂等失效，重放撞 23505 裸数据库错误 | 早版 select 了不存在的 `answer` 列 → 报错被 `.catch(()=>null)` 吞掉 | 查 `total_tokens` 真列，命中返回 409 DUPLICATE_EVENT（带上次计费数） |

另：配置热加载（`statSync` mtime 变化才重读 .env——填 key 无需重启服务）。

**真调用验证**（全链路）：
- `POST ai/review` → DeepSeek HTTP 200 → 三段式 answer（上下文按 F27 岗位真数装配）→ `ai_usage` 计费 3,307 tokens；
- event_id 重放 → 409 幂等拦截；
- 前端 `/workbench` 点「执行核对」→ 真结果上屏（「核对范围/发现/建议」三段 + 各科在岗真数）；
- `check-f28.py` 7/7（判据适配双态：enabled/disabled 均验遮蔽与幂等）；vitest 399/3445 全绿。

**AI 模块状态：从「如实未启用」进入「生产可用」。**

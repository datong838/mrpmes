# Q 线 IM 模块拆卡方案（纯 REST + 服务端存档）

> 版本 v0.1 ｜ 2026-11-27 ｜ 状态：**已入网，待演习确认**
> 真相源：`tasknet/mes-project.json`（sim 副本已同步）
> 上游：`docs/system/智能体群协作-MES适配/01-腾讯云IM集成详细设计.md`（v0.6）、`03-接入前资源准备清单.md`（v0.2）

## 一、为什么要改卡

Q 线原有 26 卡是按"通用要求 + 腾讯云 IM 群协作"早期方案拆的。2026-11-27 一整天的讨论把架构定死了，其中三条直接推翻了老卡的前提：

| 拍板决策 | 对老卡的影响 |
| --- | --- |
| **弃用全部回调入站**（官方要求回调 URL 公网可达，与内网闭环冲突） | `T-Q1-callback` 整卡失效；`T-Q1-entry-adapter` 依赖的是回调 payload，也要改 |
| **服务端会话存档 = REST 定时拉取 + SEQ 对账**（不落客户端磁盘、不靠回调） | 原卡体系完全没有存档、对账、分析卡 |
| **高危词自过滤 + 事后扫描**（放弃官方云端审核） | 缺词库与扫描卡；老卡里"卡片回调"表述容易与 IM Webhook 混淆 |
| **一租户一 SDKAppID；SecretKey 只在服务端 `.env`** | 根卡、UserSig 卡要写明映射与密钥边界；缺租户绑定卡 |
| **0 元体验版四条边界**（单群 20 人、累计 100 账号、漫游 7 天、消息存腾讯云） | 群模型卡、出网卡要带硬数字；缺配额守门卡 |
| **手机端方案 C：只读，不登录 IM** | `T-Q2-staff-mobile` 原写"小程序 IM 登录 + 聊天"，语义要改 |

一句话：**不是加几张卡，是把 Q 线从"回调时代"整体搬到"REST 时代"。**

## 二、变更总表

### 2.1 重定义（card_id / api_id 保持不变，法律链不断）

| 卡 | 原定义 | 新定义 |
| --- | --- | --- |
| `T-Q1-callback` → `I-POLL` | `cloud/im/callback/{handler.ts,signature.ts}`，IM Webhook 收单 + 验签 | `cloud/im/poll/{fetch.ts,cursor.ts}`，管理员 UserSig 打 REST 出站 `console.tim.qq.com`，输出「群组ID+SEQ」归一化事件，SEQ 游标持久化支持重启续拉 |

> **为什么不换 card_id**：`check_tasknet.py` 的依赖图、`law.jsonl` 演习记录、卡验收链都以 `card_id` 为键。换号等于断链。所以只换语义、产物、写域、验收命令，ID 原样保留。

### 2.2 修订（10 张）

| 卡 | 改了什么 |
| --- | --- |
| `T-Q1-im-app` | 根卡写入一租户一 SDKAppID、xude→1600175729、数据中心中国、体验版数字边界 |
| `T-Q1-usersig` | SecretKey 只从 `cloud/im/.env` 读入服务端内存；禁止下发/写日志/进存档库 |
| `T-Q1-group-model` | 固化 20 人每群、按部门分群，不建 50 人全员大群 |
| `T-Q1-entry-adapter` | 上游改为 REST 轮询事件（无回调 payload）；State 事件停用 |
| `T-Q2-electron-sdk` | 明确走 npm `im_electron_sdk`，不下载 Mac/Windows C++ SDK 压缩包 |
| `T-Q2-staff-mobile` | 方案 C：只读查看器，不登录 IM、不占登录名额、无发言入口 |
| `T-Q2-custom-card` | 澄清卡片按钮是 MES 前端事件、答复经 REST 发出，不是 IM Webhook |
| `T-Q2-confirm` | 同上；保留"沉默不等于确认"基线 |
| `T-Q3-egress-check` | 加"消息存腾讯云，工艺配方/报价不进群"边界 |
| `T-Q4-*`（新） | 见下 |

### 2.3 新增（6 张 Q4 卡，20 人日）

| 卡 | 人日 | 产物 | 写域 | 覆盖决策 |
| --- | --- | --- | --- | --- |
| `T-Q4-tenant-binding` | 3 | `cloud/im/tenant/{registry.ts,config.md}` | `cloud/im/tenant/**` | 一租户一 SDKAppID；`.env.<租户>` 命名纪律 |
| `T-Q4-archive-store` | 3 | `cloud/im/archive/store/{schema.sql,store.ts}` | `cloud/im/archive/store/**` | 内网永久存档；tenant_id 分区；群组ID+SEQ 唯一键；原始消息不向渲染进程开放 |
| `T-Q4-seq-reconcile` | 4 | `cloud/im/archive/reconcile/{reconcile.ts,reconcile.md}` | `cloud/im/archive/reconcile/**` | 对账是可靠性唯一来源；按 SEQ 连续性补缺口 |
| `T-Q4-content-filter` | 3 | `cloud/im/filter/{lexicon.json,scan.ts}` | `cloud/im/filter/**` | 事前自过滤 + 事后扫描；认三条边界 |
| `T-Q4-quota-guard` | 2 | `cloud/im/quota/{guard.ts,cases.md}` | `cloud/im/quota/**` | 20 人/群、100 账号、离职删号释放名额 |
| `T-Q4-archive-analytics` | 5 | `cloud/im/analytics/{report.ts,consent.md}` | `cloud/im/analytics/**` | 收费分析 4 指标；员工告知授权为上线前置 |

## 三、依赖与写域纪律

```
T-Q1-im-app (root)
 ├─ T-Q1-usersig ──────────────┬─ T-Q1-send-api ─┬─ T-Q1-degrade
 ├─ T-Q1-agent-account ────────┘                 └─ T-Q2-custom-card
 ├─ T-Q1-group-model ─┬─ T-Q1-member-sync ─┬─ T-Q1-callback ─┬─ T-Q1-entry-adapter ─┬─ T-Q3-wake-rules
 │                    │                     │                 │                      ├─ T-Q3-topic-binding
 │                    │                     │                 │                      └─ T-Q4-content-filter ─┐
 │                    │                     │                 └─ T-Q4-archive-store ─┬─ T-Q4-seq-reconcile ─┼─ T-Q4-archive-analytics
 │                    │                     │                                        └─ T-Q4-content-filter ─┘
 │                    │                     └─ T-Q3-lifecycle
 │                    └─ T-Q1-staff-identity ─┬─ T-Q3-egress-check
 │                                            └─ T-Q4-quota-guard
 └─ T-Q4-tenant-binding ──→ T-Q4-archive-store
```

**写域互斥**：6 张新卡各占独立前缀，`archive` 刻意拆成 `store/**` 与 `reconcile/**` 两张卡——写域重叠会导致引擎串行调度，白丢并行度。`T-Q1-callback` 的写域从 `cloud/im/callback/**` 整体迁到 `cloud/im/poll/**`，没有遗留文件。

## 四、验收口径

- 五关（`scripts/check_tasknet.py`）：1175 卡、12 个 t=0 根卡、依赖无环、五要素齐、产物落在写域内 —— **通过**。
- 八判据（`scripts/check_card_determinism.py`）：71 处 F 为改卡前基线（AI 岗位群 71 卡 api_id 格式 `Q1-xxx`，历史遗留），本次**未新增问题**。新卡 api_id 用规范格式 `Q4.<name>`。
- 踩坑留痕：重定义 `T-Q1-callback` 时先改了 `deliverables` 忘了同步 `verify_cmd`，B 判据立刻报"验收路径与产物不一致"——**换产物必须同时换验收命令**，已修。
- sim 副本已用 `scripts/sync-tasknet.sh` 同步，与真相源逐字节一致。

## 五、演习结论

见 `演习报告-20261127-Q线纯REST与存档卡.md`。演习只证明机制（派卡 / 验收 / 依赖 / 写域 / 并行），**不证明 IM 真连通**——UserSig 签发、REST 拉消息、自定义卡片、Electron 多进程登录属于"真服务验证"，要在开发阶段用已申请好的 SDKAppID 1600175729 实测。

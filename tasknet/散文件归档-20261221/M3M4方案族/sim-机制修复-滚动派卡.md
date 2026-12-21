# sim 无人值守滚动派卡：机制修复记录（2026-11-30）

> 承接 `sim-机制修复-M4波1.md`。波 1 是"手工推一波"跑通的；本轮要解决的是**能不能连续自动跑下去**。
> 结论：新增两个工具（`prep_wave.py` / `roll_waves.py`），修掉 5 处会让流水线"静默失效"的机制缺陷。
> 代价说明：本轮有两次白跑（b01 与 b04 各 20/20 张全是已结清卡，合计 ≈ 407k token），根因都在下面第 4 条。

## 一、新增工具（都在 `swarmharness/sim/scripts/`）

| 工具 | 职责 | 为什么必须自动化 |
|---|---|---|
| `prep_wave.py` | 从路线图队列取下一批卡 → 补测试产物 → 生成可执行验收命令 → 写 `project.json`（含自检） | 每批 20 张手改 verify_cmd 必然漏 `echo "VERIFY-PASS"`（漏了门禁判"结论行缺失"）；写域互斥必须事前筛，否则门禁 ④ 否整批 |
| `roll_waves.py` | 建 run → rsync ws → 选卡 → 快照 → 派工 → 复权死信 → 下一波，直到主清单跑完 | 单批 4 个手工步骤，漏任何一步的结果是**静默空批或门禁否决**，很容易误判成"跑完了" |

### prep_wave 的三条规则

1. **补测试产物**（卡定义层，不是绕过验收）：40 张候选里 25 张只写 `xxx.ts`，没有测试。
   - 有 `.ts` 产物 → 同目录追加 `<stem>.test.ts`（vitest，门禁要求新测试 ≥3 个 case）
   - 只有 md/sql/json/py/html → 追加 `verify-<slug>.ts` 断言脚本，用 `npx tsx` 跑（门禁认可的语义标记）
2. **`.spec.ts` → `.test.ts`**：ws 里 vitest 的 include 只有 `**/*.test.ts` / `**/*.test.tsx`，
   `vitest run x.spec.ts` 直接 `No test files found, exit 1`。台账有 4 张卡（E1/E2/E3/V6）用 spec 命名，
   内容却是标准 vitest 用例（`import { describe, it, expect } from 'vitest'`）——改名不动语义。
3. **补的测试产物必须落进写域**：`T-P4-audit` 的写域精确到 `design/visual/audit.html` 单文件，
   追加断言脚本就越界（worker 会拒写）。工具自动把该文件加进 `write_set`，且**只加精确条目不加目录**
   ——放宽成目录会让写域互斥失效，两卡可能同时写同目录。

## 二、五处机制缺陷（都会"静默失效"，不会报错）

### 1. 同一 run 里换 `project.json` 不生效

`store.py` 回放 `card.freeze` 用的是 `INSERT ... ON CONFLICT(card_id) DO NOTHING` —— **首次 freeze 赢**。
实测：G3 卡改好 verify_cmd 后重派，verdict 里跑的仍是旧命令（`VERIFY-PASS: partition acceptance present`）。
**修法**：每波必须新 run 目录（ws 用 `rsync -a` 复制，保留 `node_modules` 软链；`cp -R` 会把软链展开成几百 MB 实副本）。

### 2. `rc=3` 被当成异常，滚动永远只能跑一波

`run_resident` 结尾：`rc = 0 if (rep["finished"] and not rep.get("halt")) else 3`。
多批滚动时第 1..n-1 批**必然** `rc=3`（项目还没全完成），而 `run_batches.wave_problems` 把 `rc not in (0,)` 判异常 → 停波。
**修法**：`rc in (0, 3)` 都放行；零进展已由 `d_done == 0` 单独兜住，不会漏真问题。

### 3. `rc=0` 被当成"本批跑完"

`rc=0` 只是"本次调用正常结束"（resident 按 `--max-batches` 收工），不代表 20 张全做完。
实测 b02 因此只跑 7/20 就退出。
**修法**：退出条件只看**本批还有没有未结清的卡**，与 rc 解耦。

### 4. 继承链靠人列举 → 整批重做已结清的卡（两次事故）

- b01：`--done-from` 只给了 base 一个 run，那 20 张**全是**已结清卡，白烧 189k token。
- b04：同样原因，20/20 全是历史卡，白烧 217k token。

这类错误**不报错、只是变慢**，最难发现。**修法三层**：
1. 派工前硬拦：选出的卡与已结清有交集 → 直接 `return 2`（不再往下跑）。
2. 血统**自动发现**：扫描 `projects/mes/` 下事件链含 `engine=llm` 的 run，不靠记忆。
3. 血统**必须限定前缀**：无差别扫 `engine=llm` 会把 `verify-w5-*` 那 30 个 run（**另一套仓库** rollout8/ws 的验证血统）
   也算进来，得到 1188 张"已结清"（超过总量 1175），真卡全被跳过。默认前缀 `m4-*` 与 `roll-*/b*`。

### 5. 继承链只算一次 → 下一波重选上一波刚做完的卡

`inherited` 原先在 `main()` 开头算一次，第 3 波时上一波刚建、刚跑完的 run 不在里面，实测重选 7 张。
**修法**：每波进入前重建继承链。

## 三、死信处置：复权 + 上限

死信不是"跑失败了就算了"，`dispatch_gate` 会因"链上有未复权死信"**拒绝下一次派工**（`rc=4`）。
所以驱动必须：每轮结束后扫 `release.to == 'dead-letter'` → `issue_resolve.py --action reassign` → 同 run 再跑。

- 复权次数上限默认 2，超限停手交人（避免同一张卡无限重派烧 token）。
- `rc=4` 的两种含义要分开：**有死信可复权** → 继续；**无可复权死信** → 真门禁问题，停。

## 四、本轮真实质量信号（worker 产物被验收抓出来的）

| 卡 | 被抓住的问题 | 处置 |
|---|---|---|
| `T-X0-mapper` | 断言真红：`row#10(t_order.weird_col): confidence<0.8 但未标记 needsReview` | 复权重派，worker 修 needsReview 判定后通过 |
| `T-formula.retireFuture` | 测试文件语法错 `TS1005: ',' expected`（第 22 行） | requeue 重派 |
| `T-P4-audit` | 门禁判红但手工复跑 `VERIFY-PASS`（交卷时机，产物当时未写完） | requeue 重派 |

> 这三条说明"语义验收"确实在拦东西，不是打勾。尤其第一条：映射器把置信度不足的行当成了已匹配。

## 五、进度口径（三个数必须分开看）

| 口径 | 含义 | 用途 |
|---|---|---|
| 事件链 settled | 本次 sim 真跑并通过门禁 | 派工去重（唯一可靠的"做过"证据） |
| 主仓产物对账 DELIVERED | 产物在盘上且非空 | 防"主仓已有还重做"（与主清单 259 张**零交集**，不会误跳过） |
| 台账 status | 基本没记账 | **不可用于排卡** |

## 六、待补文档

本文只记机制。每波结清清单与 token 账在 run 目录的 `law.jsonl`（唯一真相源），
汇总口径用 `python3 scripts/roll_waves.py` 结尾打印的 `主清单结清 N/259`。

---

# 第二轮（2026-11-30 02:00–03:50）：熔断闭环与"假绿"清理

## 七、最重的一条：卡级验收过 ≠ 交付可用

滚动跑通后统计发现 **169 张"结清"里 83 张是假的**：

| 判据 | 结果 |
|---|---|
| 卡自己的 `vitest`（语义验收） | ✅ 通过 |
| 全量 `tsc --noEmit`（波末 strict 编译） | ❌ 报 TS2322/TS2339/TS2739 |
| 产物在盘 | ✅ 存在 |

原因：卡级验收只跑该卡的测试文件，测试通过不代表同目录的 handler 能编译。
**这是 M3 那套"语义验收"的盲区** —— 必须补一条：卡级验收要含"本卡文件无 tsc 错"。

这 83 张全部判"需重做"（`revoked.json`），产物隔离，而不是留在 ws 里继续污染。

## 八、熔断不该等于报废：先并行修复，修不动才重做

原来的处置是"熔断 → 恢复骨架 → 卡升 dead"，等于把一次可修的类型错判成死刑。
实际熔断卡的错**高度同质**，几乎都能修：

| 错误 | 频次 | 根因 |
|---|---|---|
| `Property 'data' does not exist on type 'HandlerResult<...>'` | 最高 | 我的 prompt 红线写的是 `HandlerResult<T>`，但**项目里不存在这个全局泛型** —— 每个 handler 自定义联合类型，成功分支字段是 `response` |
| `Type 'XxxRequest' is missing properties from type 'XxxResponse'` | 高 | worker 不知道 response 必填字段，把请求对象当响应返回 |
| `verify-*.ts` 自己的 TS2322 | 中 | 我给非 TS 卡补的断言脚本用 TS 写，模型顺手写错类型 |

三刀修复：
1. **prompt 改逐字真相**：`HandlerResult` 是文件内联合类型、无泛型、字段是 `response`；
   `repair.py` 的修复 prompt 同步带上同一条（否则它会把 `.data` 改成别的错法）。
2. **response 必填字段注入任务书**：`prep_wave.response_shape()` 从契约
   `*.response.schema.json` 读 `required` 与 `const` 固定值，逐字写进 `dep_interfaces`。
   抽象规则（"按契约字段实现"）模型照样犯，给字段名清单才有效。
3. **断言脚本改 `.mjs`**：绕开 tsc，`npx tsx` 照样能跑（门禁语义标记仍满足）。

效果：第 22 波起，熔断卡**先跑 `repair_parallel.py`（每文件一次 LLM、6 并发）**，
修干净就保留结清，修不动才隔离重做。实测第 22/23/25 波熔断 6~12 张全部修回，零重做。

## 九、又一个"只增不减"的账

`revoked.json` 只写不销 → 重做通过的卡仍躺在里面 → 净结清永远停在 86/259，
而且 b22/b23 各 20/20 全绿却做的是**同一批卡**（白烧 200k token）。
修法：每波结束 `revoked -= settled(本run)` 并重写文件（"重做销账"日志）。

## 十、当前判据（三者缺一不算结清）

1. 卡级 `vitest` 通过
2. 本卡文件在全量 `tsc --noEmit` 下无错（熔断拦截，能修则修）
3. 产物在盘且非空

## 十一、代价与教训

| 事故 | 浪费 | 根因 |
|---|---|---|
| b01/b04 各 20/20 全是已结清卡 | ≈407k token | 继承链靠人列举 |
| b22/b23 重复做同一批 20 卡 | ≈200k token | revoked 只增不减 |
| 第 19/21 波 6/20 就跳走 | 少量 | `left_this` 把待重做卡排除了 |

三次都是**统计口径错**，不是模型能力问题。共同特征：不报错、只是慢/重复，
所以必须有硬防呆（派工前查交集、账目现场重算、日志打出"销账/隔离"动作）。

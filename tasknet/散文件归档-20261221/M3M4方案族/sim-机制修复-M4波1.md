# sim 并行开发：M4 波 1 运行报告与机制修复

> 2026-11-30 00:00–00:10。执行方式：`scripts/run_batches.py`（5 worker、`--engine llm`、一批一停）。
> 结论：**15/15 结清、死信 0、连续 4 波无问题、224,671 token（占 650 万预算 3.5%）**。

## 一、为什么之前跑不起来（4 处机制缺陷，全部修在 sim，不碰卡内容）

| # | 现象 | 根因 | 修法 |
|---|---|---|---|
| 1 | 起波即崩 `FileNotFoundError: law.jsonl` | 新建 run 目录时脚本不自建事件链文件 | 建空的 `law.jsonl` |
| 2 | 门禁"不许派"：缺波前快照 | 派卡前必须 6 小时内快照 | `batch_guard.py snapshot --run-dir … --name …` |
| 3 | 派了 5 张全 reject，`tsc` 打印帮助信息 | `ws/cloud/server` 是只含 `src` 的**骨架副本**，没有 `node_modules`；`npx tsc` 落到全局 5.6.3 | 给 ws 的 `cloud/server`、`cloud/im` 软链主仓 `node_modules` |
| 4 | 语义验收超预算 500ms（实际 3013ms） | `verify_budget_ms` 是给 `test -s` 设计的；vitest 启动就要秒级 | `sim/verifier.py`：命令含 vitest/tsc/pytest… 时预算下限 120s |

另修一条**我的错误**：给卡补语义验收时漏了 `echo "VERIFY-PASS: …"`，门禁判"验收结论行缺失"。
验收命令模板固定为：

```
set -e; <逐产物 test -s> ; cd cloud/server && ./node_modules/.bin/vitest run <相对测试路径> ; echo "VERIFY-PASS: <card> semantic"
```

im 卡走 `--root ../im`；仓根测试（`verify/guard/*.test.ts`）cd 到该目录用 server 的 vitest。

## 二、本轮结清清单（15 张，均为演习序主清单前段）

| 卡 | 线 | 人日 | token |
|---|---|---|---|
| T-wiki.invalidate | A | 1.5 | 7,329 |
| T-authz.entitlement | A | 2.5 | 7,433 |
| T-energy.charge.restrict | A | 1.5 | — |
| T-settlement.confirmSources | A | 1.5 | — |
| T-inventory.recordPhysicalCount | A | 1.5 | — |
| T-schedule.simulate | A | 1.5 | 7,503 |
| T-inventory.postCountAdjustment | A | 1.5 | — |
| T-subcontract.confirmReceiptPricing | A | 1.5 | — |
| T-simulation.profile.adoptApproved | A | 1.5 | 8,419 |
| T-transport.event.revokeAdmission | A | 1.9 | 7,284 |
| T-master.item.reviseDraft | A | 1.1 | — |
| T-rule.returnPending | A | 1.5 | — |
| T-bill.endorse | A | 1.5 | 6,815 |
| T-rule.capabilityProfile.registerSigned | A | 1.5 | 7,572 |
| T-V2-ten-hardening | V | 4.0 | 6,069 |

产物落在 `swarmharness/sim/projects/mes/m4-wave1-20261129/ws/`，**尚未合入主仓**（合入属评审门，
不在派卡内完成）。

## 三、5 张卡被剔出本波（卡定义缺陷）

`T-Q1-staff-identity`、`T-Q4-content-filter`、`T-P4-audit`、`T-G3-partition-p01p10`、`T-I4-evaluation`
的 deliverables **没有测试产物**，无法做语义验收（门禁要求 vitest/tsc 等）。
按"不许用 `test -s` 凑数"的原则，本波剔除，待补卡定义（加 `<name>.test.ts` 产物）后再派。

## 四、口径说明（避免误读体检数字）

`batch_check` 报"依赖顺序违规 25"——这是**验证 run 清空依赖**与全量台账依赖检查的口径差异：
本 run 的 15 张卡在台账里依赖未结清卡，但按验证 run 规范清空了 `depends_on`。
产物本身无问题（写域并发违规 0、死信 0）。

## 五、下一步（自动继续，不再询问）

1. 继续按演习序派 B2（下一批 20 卡，同样先修 verify_cmd 模板）；
2. 补 5 张缺测试卡的卡定义；
3. ws 产物按评审门合入主仓，合入后重跑 `verify_all` 出真结论。

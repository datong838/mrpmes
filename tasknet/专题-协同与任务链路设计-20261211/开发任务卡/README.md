# 开发任务卡体系（协同与任务链路设计 20261211）

本目录把专题 `tasknet/专题-协同与任务链路设计-20261211/` 下**全部已检查的方案文档**拆成可执行、可验证、可导航的开发任务卡，并配套**导航板 BOARD + 门禁 `gate.py` + 查漏检查 `check_coverage.py` + 演练 `_drill/run_drill.py`**。

> 旧研究板（`../board.json` / `../BOARD.md` / `../gate.py`，85 卡全 done）与 71 份研究报告、Q0–Q4、`00-专题研究大纲.md` 等专题级文档**保持原样**；专题级 `00-研究纪律与执行规程.md` 已于 **2026-12-17 按用户令**删除「不准写代码、只写文档」红线并改为开发准入口径（§〇 / R1 / §五）。本目录是完全独立的开发期板。

## 一眼看数（2026-12-17 生成）

| 项 | 数量 |
| --- | --- |
| 开发任务卡 | **84 张** = 节点页面卡 71（N01–N71）+ 专题/底座/数据/收口卡 13（B01–B08、D01–D04、V01；D04 为 12-17 补挂的承接键历史补挂卡） |
| 测试验证条目（verify） | **830 条** = `now` 基线回归 533 + `dev` 开发验收 226 + `runtime` 运行时 71 |
| 覆盖方案文档 | 71 份节点报告（每份一张卡，SHA 入板防篡改）+ **6 份专题级业务方案**（Q0、Q2–Q4、审核维护、单据生命周期）+ **1 份跨页整改清单/线框图规范**（`00-全站页面紧凑度与链路节点整改清单-20261216.md`：71 项逐页整改已入各节点卡，非业务方案、不单独拆业务卡，跨页部分由 B08/V01 承接）；另 `00-研究纪律与执行规程.md`（纪律/踩坑经验）、`00-专题研究大纲.md`（研究大纲/范围）与 `Q1-协同需求矩阵.md`（需求矩阵/研究结论，需求已落各卡 q1 字段与底座 B01–B04）**不是开发业务方案、不拆任务卡** |
| 决策追溯 | Q0 D-01..D-91 共 91 条全部落卡；实施期业务输入 26 条全部落卡（留空待业务、不编默认） |
| 当前状态（2026-12-17 17:57） | 84 张：done 35 / pending 49 / WIP 0（任务已停）；可做卡按当前依赖动态计算，`gate.py resume` 给首选 |
| 派卡机制优化（2026-12-17 用户令） | 47 张剩余卡原清一色只依赖 B08（业务链顺序没进门禁）→ 按 `businessChainMap.ts` 补 33 条同链前驱（`_build/apply_chain_deps.py`，已固化进 `gen_cards.py` NODE_DEP_EXTRA）；新增 `gate.py focus <链>` / `next --chain <链>` 链视图；节点卡 close 增加「页面对照证据」门禁；drill/walk 改为动态基线（中途状态不再误报）。详见 §派卡机制 |
| 方案细读（2026-12-17 二轮） | 71/71 份方案的 ①–④ 节、§7 数据列表、设计意图、⑥ 审查复核全部摘入对应卡（§1.3–1.5）；端点表标注「页面源码是否已出现」；N68 源码路径笔误在卡内纠偏 |
| 运行时基线（2026-12-17 三轮） | 71 个节点路由逐页 CDP 探针实测：**62/71 通过**，**9 页因禁词未过**（N04/N23/N24/N40 示例、N25 测试、N14/N51/N59/N61 临时）；节点条 stepper 仅 **6/71** 检出（N17/N19/N24/N25/N29/N35）；结果写入各节点卡 **§1.6** |
| 专题细读实查（2026-12-17 三轮） | 12 张专题卡补 **§2.1 来源摘录（38 段）+ §2.2 系统实查（84 项）**：Q0、Q2–Q4、审核维护、单据生命周期等业务方案与跨页整改清单逐段摘入并现查 PG/源码/端点 |
| 导航机制演练（2026-12-17 四轮） | `gate.py walk` 全盘走查 **16/16**：83 卡逐个走 `next` 全部可达（无漏卡/无重复/依赖顺序自洽，首卡 B01 末卡 V01）、83 张卡文件与板一致、71 份节点方案 243 个端点全部入卡、6 份专题业务方案 + 1 份跨页整改清单均被引用（纪律/大纲/需求矩阵 3 份不拆卡）；`gate.py drill` 扩到 **41/41**（单阶段 check 不可 close、不可达卡报警 7 条、跨页整改清单归属校验 B3b/B3c） |
| 误拆修正（2026-12-17 五至八轮） | 用户指正非业务文档不该拆卡：① `00-研究纪律与执行规程.md` 是踩坑经验/纪律 → 删除 **G01** 卡；② `Q0-待用户决策.md` 决策已按 ★推荐方案全部生效，不需要追溯卡 → 删除 **T01** 卡（D-01..D-91 仍作为各卡 `decisions` 约束）；③ `00-专题研究大纲.md` 是研究大纲 → 从 V01 去掉引用、不拆卡；④ 整改清单是跨页整改清单/线框图规范（非业务方案）→ 方案 A：保留 B08/V01 两张跨页卡，从业务方案名单移出并单独分类校验；⑤ `Q1-协同需求矩阵.md` 是研究结论矩阵（需求已落各卡 q1 字段与底座 B01–B04）→ 删除 **B09** 卡（原卡只产 `_build/q1_matrix.json` 与一份证据 md，无代码/数据交付），Q1 列入不拆卡。`check_coverage` 增 `DOC_NOT_TASK` 与 `CROSS_CUTTING_DOCS`；卡 86→**83**、verify 837→**830** |

## 目录

```
开发任务卡/
├── README.md                ← 本文件：导航机制、门禁规则、验证口径、扩展方法
├── BOARD.md                 ← 导航板视图（gate.py render 生成，勿手改）
├── board.json               ← 状态唯一真相（卡号/依赖/状态/verify/evidence/last_check）
├── ledger.jsonl             ← 事件流水（start/check/close/pause/audit/render）
├── gate.py                  ← 导航与门禁 CLI
├── cards/                   ← 83 张卡（<卡号>.md；节点卡含 §1.3 方案细读摘录/§1.4 数据列表/§1.5 设计意图与审查复核）
├── checks/
│   ├── dbq.sh               ← 只读 PG 查询（psql 优先 PATH，其次 /Users/ddt/pgenv18/bin/psql）
│   ├── page_probe.mjs       ← 单页运行时探针（CDP 无扩展：真实 /api 请求、异常、禁词、DOM 概况）
│   ├── check_coverage.py    ← 查漏卡/指纹/依赖/细读深度（节点+专题）/verify 完备/Q0/Q1/BOARD 同步
│   ├── run_runtime_baseline.py ← 71 节点路由逐页跑 page_probe，写 _build/runtime_baseline.json
│   └── check_all_nodes_runtime.py ← 读 verify-pages 验收 CSV，逐节点页断言
├── _build/
│   ├── probe_facts.py       ← 只读采集脚本：71 报告 + 端点探针 + 真表行数 + 组件指标 → facts_nodes.json
│   ├── facts_nodes.json     ← 71 节点实测 facts（拆卡数据源）
│   ├── special_cards.json   ← 12 张专题/底座/数据/收口卡定义（人工编写，含真实 verify）
│   ├── gen_cards.py         ← 生成器：facts + special → cards/、board.json、q1_matrix.json、pages-all-nodes.txt
│   ├── q1_matrix.json       ← Q1 需求矩阵机读版
│   ├── read_audit.json      ← 71 份方案逐份细读审计（①–④ 齐备、引用/线框图/端点/残留/验收项/运行时基线）
│   ├── runtime_baseline.json ← 71 节点路由运行时基线（page_probe 实测：calls/rows/stepper/禁词/问题）
│   ├── probe_special.py     ← 专题卡细读+实查探针（12 卡 × 来源摘录 + PG/源码/端点检查）→ special_facts.json
│   ├── special_facts.json   ← 12 张专题卡的来源摘录与系统实查结果（渲染进卡 §2.1/§2.2）
│   └── pages-all-nodes.txt  ← 70 个节点页面路由（N01 根首页除外），供 verify-pages.cjs --pages
├── _drill/
│   ├── run_drill.py         ← 门禁与漏卡演练（41 断言；临时合成板/临时副本，不污染真实板）
│   └── run_walk.py          ← 全盘走查演练（16 断言；83 卡逐个走导航 + 逐份方案/清单↔卡比对，真实板只读）
├── evidence/                ← 每卡关闭证据（<卡号>-*.md；见 evidence/README.md）
└── 04-执行记录/             ← 演练与验收报告（含 2026-12-17 拆卡/运行时/导航演练逐卡比对报告）
```

## 导航怎么用（核心：不要靠「我记得」）

所有命令在仓库根 `/Users/ddt/work/projects/aiagent/mrpmes` 执行：

```bash
G="tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py"
python3 $G resume      # 我在哪：最近事件 / 进行中 WIP / 下一步可做卡 / 环境预检概要
python3 $G next        # 只列下一步可做的卡（依赖全部 done，按优先级+卡号）
python3 $G next --chain planning   # 只看指定业务链的可做卡
python3 $G focus planning  # 链视图：该链各节点的 已完成/可做/锁定 + 链路序
python3 $G focus         # 列全部 16 条业务链的待办分布
python3 $G plan N03    # 看一张卡：目标/来源/交付物/verify 逐条命令与期望
python3 $G start N03   # 开工（被拦则说明原因：依赖未完成 / WIP 已满 / 已 done）
python3 $G check N03   # 跑该卡 verify 并写 last_check（全过才允许 close）
python3 $G dry N03 --phase now   # 只跑 verify 不改状态（开工前自检基线）
python3 $G close N03 --evidence "tasknet/专题-协同与任务链路设计-20261211/开发任务卡/evidence/N03-验收.md"
python3 $G pause N03 --reason "等待业务口径"
python3 $G audit       # 板完整性 + 调 check_coverage.py 全量查漏
python3 $G render      # 由 board.json 重绘 BOARD.md（改完状态后如需）
python3 $G preflight   # 环境预检（只读，不自动启服务）
python3 $G ledger --tail 20
python3 $G drill       # 跑 _drill/run_drill.py（门禁 + 漏卡模拟演练，41 断言）
python3 $G walk        # 跑 _drill/run_walk.py（全盘走查：83 卡逐个可达 + 逐份方案/清单↔卡比对，16 断言；真实板只读）
```

`dry-all --phase now` 用于基线回归巡检；`_drill/run_drill.py` 用于验证门禁与漏卡检查本身是否生效；`_drill/run_walk.py`（`gate.py walk -v` 可打印逐卡明细/完整走查顺序）用于确认整块板从 B01 走到 V01 不会漏掉任何一张卡。

### 门禁规则（`gate.py`）

| 动作 | 拦住条件 |
| --- | --- |
| `next` | 发现**不可达卡**（依赖卡缺失或依赖成环）时点名报警并返回退出码 1（不再静默漏掉） |
| `start <id>` | 已 done / 已 in_progress；任一依赖卡非 done；in_progress 数 ≥ `meta.wip_limit`（当前 1） |
| `check <id>` | 卡不在 in_progress；任一 verify 不满足期望（退出码与期望不符）；用 `--phase now/dev/runtime` 只跑了子集时记录 `covers_all=false` 并提示不能 close（返回 1） |
| `close <id>` | 非 in_progress；无 `last_check`；`last_check.all_pass=false`；**`last_check.covers_all` 非真（未做全量 verify：如只跑过 `--phase now`）**；`last_check.at < started_at`；未带 `--evidence`；证据文件不存在或 < 20 字节 |
| `resume` / `next` | 均会提示不可达卡（依赖缺失/成环）——导航不再只显示可做卡而漏掉被卡死的卡 |
| `audit` | 调 `checks/check_coverage.py`：漏卡/孤儿卡/方案指纹漂移/依赖缺失或成环/verify 为空/缺 dev·runtime 验收项/Q0 或 Q1 缺口/BOARD 行数或状态不同步 |
| `walk` | 调 `_drill/run_walk.py`：临时副本里把 83 卡逐个走 `next`→done 必须全部可达；逐卡/逐份方案比对有缺口即退出 1 |

verify 期望语法：`exit0`、`nonzero`、`contains:<子串>`、`regex:<正则>`；每条可带 `timeout_sec`。

### 派卡机制（2026-12-17 用户令优化：依赖关系理顺 + 约束入机制）

用户 2026-12-17 令「把剩余没有执行的卡的派卡机制优化好，至少把依赖关系理顺好，把你提到的约束加进」。优化前：剩余 47 张节点卡清一色只依赖已 done 的 B08，业务链上下游顺序完全没进门禁，`next` 一次性吐 48 张「可做卡」，跟业务链无关。优化后：

1. **业务链依赖入板**：按 `client/renderer/src/components/chainNav/businessChainMap.ts` 的 `flowDefinitions.pages` 权威顺序，给 33 张卡补了同链直接前驱（如 `N18(SHOP-02)←N17(SHOP-01)`、`N55(ADM-01)←N56(ADM-02)`、`N63(MGT-02)←N64(MGT-03)`）。规则脚本 `_build/apply_chain_deps.py`（可 `--dry`），跨链互指（WH-01↔QLT-03、WH-01↔WH-02）显式剔除以防环；已固化进 `gen_cards.py` 的 `NODE_DEP_EXTRA` 并重跑保护（`_merge_persisted_deps`），重跑生成器不会丢依赖。已 done 的 35 张卡依赖未动（历史事实）。
2. **链视图派卡（不改变默认排序）**：`gate.py focus <chain>` 按业务链显示「✓done / ▶可做 / ○锁定」与链路序；`next --chain <chain>` 只列该链可做卡。两者只做过滤/展示，`doable()` 默认排序与门禁判定不变，避免破坏 `walk` 全盘走查。链名取 `CHAIN_PAGES`（16 条，同源 businessChainMap）。
3. **页面对照硬门禁**：按用户令「每完成一个任务卡须对照页面检查数据和功能展示」，节点卡（`kind=node`）close 时证据文件必须含页面对照痕迹（`页面对照`/`截图`/`浏览器`/`page_probe`/`运行时探针`等）之一，否则拦住 close。`drill` 断言 C8b 验证该闸有效。
4. **演练动态基线**：`drill`/`walk` 原硬编码「全 pending / 83 卡 / 首卡 B01」，在中途状态（35 done）必然误报；改为按当前板动态计算首选卡、剩余卡覆盖、状态前后快照对比，W4.3 专题卡数量改 `>=12`。audit/drill/walk 在中途状态全绿。
5. **建议首选按主干链优先（2026-12-17 方案 A）**：导航演习发现「已完成过滤 ✓、不遗漏 ✓（49/49）、依赖顺序 ✓」，但给人看的默认首选是链尾 N16(PLN-04)——因卡号小、依赖少而插队。新增 `MAIN_CHAIN`（`businessChainMap.ts` 主干链顺序）与 `suggest_first()`：`resume` 的「建议动作」、`gate.py suggest`、`next --suggest`、`status` 均改为从可做卡里挑**主干链最靠前**者（当前 N17 SHOP-01），避免"先关单后干活"。**默认 `next` 排序与 `doable()` 门禁不变**（walk 全盘走查仍按原序，不破坏历史验收）；`--suggest` 是可选展示开关。注意：全局主干序列不会单调——依赖未解锁的主干卡会晚于依赖少者出现，这是依赖硬约束压过软顺序，属正常。
6. **导航演习全量口径（2026-12-17 用户明确）**：`_drill/run_nav_rehearsal.py` 的检查对象必须是**全部 49 张待办或 84 张全量**，不是 `next` 当前吐的 21 张。脚本跑两个口径：口径一（当前中途状态，49 张待办逐张 next→done 走查，不遗漏/无重复/无不可达）、口径二（临时副本把板重置为全 pending，84 张含已完成卡从零走查，验首 B01 末 V01、全量依赖自洽）。A 段过滤核对从"只看 next 21 张"升级为**逐张核对全部 35 张 done**（只查待办/建议位：next 首列+resume plan+suggest，不扫全文，避免把"依赖: B08"和"最近事件 close N15"误判为泄漏）。共 17 硬断言全过。

> 派卡时先看 `gate.py focus <业务链>` 定下一步在链上的位置，用 `gate.py suggest` 取主干优先的建议首选，再从 `gate.py next --chain <链>`（或全量 `next`）挑卡 `start`。链视图/建议是参考，门禁只认依赖与 verify 全过。

### verify 三阶段

| 阶段 | 含义 | 现在能跑吗 |
| --- | --- | --- |
| `now` | 基线回归：开工前应全过，收尾仍须过（组件/路由存在、读端点 200、写端点空体 400/401/403/409/422、真表存在、已接线的请求仍在） | ✅ 533/533 已实测通过（server 8080 + PG 在跑） |
| `dev` | 开发验收：开发完成后必须转绿（新增单测文件、真实请求接入、表/列/行落地、证据文件） | ⏳ 当前为红，属于待开发项 |
| `runtime` | 运行时验收：`page_probe.mjs` 打开页面断言业务请求 ≥1、无异常、无失败 /api、无 404、无禁词 | ✅ 已可跑：2026-12-17 实测基线 62/71 通过、9 页因禁词未过（见 §1.6）；需 renderer 5173 + Chrome 9223（本轮测量后已停止，下次先启动） |

### 运行时验收怎么跑

```bash
# 0) 起 renderer 5173 与 Chrome 远程调试 9223（gate.py 不自动启动）
#    2026-12-17 实测可用方式（后台进程）：
#    cd client/renderer && ./node_modules/.bin/vite --port 5173 --strictPort --host 127.0.0.1
#    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9223 --user-data-dir=/tmp/chrome-mrpmes-probe --no-first-run --no-default-browser-check about:blank
# 环境全量基线（71 页并发 4，约 1 分钟）→ _build/runtime_baseline.json
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/checks/run_runtime_baseline.py
# 1) 单页探针（节点卡 runtime verify 用的就是它）
node tasknet/专题-协同与任务链路设计-20261211/开发任务卡/checks/page_probe.mjs --route "/page/quotation"
# 2) 全量验收 CSV（70 页，每页约 5s）→ 逐节点页断言
node cloud/server/scripts/verify-pages.cjs --pages=tasknet/专题-协同与任务链路设计-20261211/开发任务卡/_build/pages-all-nodes.txt
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/checks/check_all_nodes_runtime.py
```

> `verify-pages.cjs` 输出 `tasknet/数据契约卡/验收-有请求页-YYYYMMDD.csv`（按当天覆盖写）；`check_all_nodes_runtime.py` 默认要求 CSV 在 24 小时内且每个节点页至少一行满足「业务请求数≥1、失败请求空、异常空、404页空、禁词空」。
> N01（`/page/workbench`，实际挂载在 `router.tsx` 根路由 `/` 的 `RoleHome`）不在页面映射 CSV 中，其验收走单测 + 端点契约（N01 卡 verify 已注明）。

## 卡片里有什么

### 节点卡（N01–N71，每份节点报告一张）

每张 `cards/Nxx.md`：
1. 元信息表：卡号/来源方案+SHA/组件与文件（行数、fetch 数）/页面形态/定性/线框图/依赖/优先级/Q1/关联决策
2. 现状实查：定性 + 三症（A 松弛 / B 子模块缺失或办理断点 / C 节点定位不清）+ 端面实况表（端点→探针→服务端文件）+ 真表实况（行数）+ 组件样例命中
3. §1.3 方案细读摘录（①–④ 原文）+ §1.4 §7 数据列表 + §1.5 设计意图与⑥审查复核 + **§1.6 运行时基线（2026-12-17 实测：calls/rows/stepper/禁词/问题）**
4. 开发目标与端面契约（R22：读/写/入口/服务端校验/状态流转/读回；无数据照开发、不编默认）
5. 页面整改（UI 交互优化）：顶部节点条 stepper、整改要点、紧凑基线（12px/gap8/padding12/行高 1.4–1.5/密集表 28–32/吸底动作条/说明进抽屉）、线框图对标、去样张与禁词
6. 开发步骤（方案 §⑤ 原文编号步骤，含成本与验证）
7. 交付物 checklist：组件改造 / 单测 `<组件目录>/<组件>.dev.test.tsx` / 运行时探针 / evidence
8. 测试验证清单（与 `board.json` 中 verify 同一份）
9. 方案原文 Q1–Q4 摘录 + 待决策/实施期业务输入

### 专题卡里的细读与实查（12 张）

每张专题卡除目标/现状/步骤/交付物/verify 外，新增：**§2.1 来源方案细读摘录**（Q0、Q2–Q4、审核维护、整改清单、单据生命周期对应章节原文，截断处标「节选」）与 **§2.2 系统实查**（本轮只读实测表：PG 行数/列/约束、端点状态、源码行与 grep 统计、运行时基线）。实测采集于 `special_facts.json` 记录的时点，与早期「现状依据」不一致时以本轮为准。

### 专题/底座/数据/收口卡（12 张）

| 卡号 | 内容 | 来源 |
| --- | --- | --- |
| B01 | 协同任务本体扩展（Q2 T1：6 字段 + collaboration_event + 独立批准 CHECK） | Q2 |
| B02 | 协同前置门与悬单任务（Q2 T2：四段前置 SQL） | Q2 |
| B03 | 四词边界与派生视图（Q3：七条硬规则 + 5 个视图） | Q3 |
| B04 | IM 推送出站与三路径（Q4：im_push_outbox，不扩 im_archive_message） | Q4 |
| B05 | 排程 publish 并入状态链（P0-1/2/3：审批人取会话、同事务 dispatch_*/schedule_assignment） | 00-审核维护、00-单据生命周期 |
| B06 | N13 来源落库 + 读取链路（2a/2b，替换前端会话快照） | 00-审核维护 |
| B07 | 状态机登记表与事件写入服务（方案 A：同事务事件 + CAS + command_receipt + 单据级主体） | 00-单据生命周期 |
| B08 | 全站紧凑基线组件与节点条（NodeStepper + 三套模板 + 禁词/配色口径；71 节点卡均依赖它） | 00-整改清单 |
| D01 | 交付与良率数据承接（D-07 分批交付 / D-15 良率标准工时 / D-85 价格回填） | 00-审核维护、Q0 |
| D02 | 锚点工时与收货补挂（D-81/D-82/D-84/D-89/D-91） | 00-单据生命周期、Q0 |
| D03 | 承接键断点补挂（P-01/P-02/D-83） | 00-单据生命周期、Q0 |
| V01 | 全站运行时验收与收口（依赖全部其它卡） | 00-整改清单 |

依赖链：`B01` 无前置（B02/B03 依赖 B01 → B04 依赖 B01+B03；B05 依赖 B07；B06/B07/B08/D01/D02/D03/D04 无前置）→ 71 节点卡（全部依赖 B08；N01 另依赖 B03、N13 另依赖 B06、N14–N16 另依赖 B05；2026-12-17 起另按业务链补 33 条同链前驱，见 §派卡机制）→ `V01` 收口。初始（全 pending 时）可做 7 张、首选 B01；当前中途状态以 `gate.py resume` 动态算的首选为准。

## 查漏检查（`checks/check_coverage.py`）

`python3 .../checks/check_coverage.py [--only docs|integrity|depth|q0|q1|board]`（depth 含节点 read_audit 与专题 special_facts 两侧）：

- **docs**：71 份 `task: Nxx` 报告 ↔ 71 张 node 卡一一对应（缺卡/多余卡/文件名不一致）；每张卡的方案 SHA 与现文件一致（防改方案不更新卡）；线框图文件存在；6 份专题级业务方案（Q0、Q2–Q4、00-审核维护-技术方案、00-单据生命周期与事件状态机检查）全部被某张卡 `sources` 引用；00-全站页面紧凑度与链路节点整改清单 为跨页整改清单/线框图规范，只由 B08/V01 承接（不计业务方案）；00-研究纪律与执行规程.md（纪律/踩坑经验）、00-专题研究大纲.md（研究大纲）与 Q1-协同需求矩阵.md（研究结论矩阵，需求已落各卡 q1 与底座 B01–B04）均不拆卡
- **integrity**：卡号唯一；`cards/<id>.md` 存在且非空；`cards/` 无孤儿文件；每卡 verify 非空、字段齐、无未填占位符、至少 1 条 `dev`/`runtime` 验收项；依赖存在、不自依赖、无环
- **depth**：`_build/read_audit.json` 与 board 文档/指纹一致；71 卡均为 ①–④ 节全抽、引用源码无缺失、线框图存在、设计意图/审查复核/§7 四问齐；卡内含「方案细读摘录/数据列表与探查/页面设计意图/方案审查与源头复核/运行时基线」段；逐节点 dev 验收项与细读结论一致（证据文件落盘 71、方案步骤端点接入 20、样张清理 2）；卡片行数、运行时基线与审计一致（防手改卡）；`_build/special_facts.json` 覆盖 12 张专题卡（每卡摘录 ≥2 段、实查 ≥3 项、无未匹配章节），且卡内含「来源方案细读摘录/系统实查」段
- **q0**：Q0 决策连续 D-01..D-91 且每条被某卡 `decisions` 承接；实施期业务输入清单 26 条全部落卡
- **q1**：① 卡片 `q1` 与各节点报告 §6「Q1 本节点是否必须走协同」原文**逐卡核对 71/71**（源=报告原文，不靠矩阵代答）；② Q1 矩阵逐行展开 `N54/N65`、`N56–N60`、`N23'` 等写法后比对答案，并核对行首业务码与现报告编号——源文档 Q1 矩阵存在 **27 行编号口径漂移**（如行写 `ENG-02…（N17）` 实际 N17 报告为 SHOP-01）与 **4 个节点未显式引用**（N11/N18/N28/N70），以 `WARN` 如实输出、源文档只读不改，卡片 q1 以报告 §6 为准
- **board**：BOARD.md 卡表行数 = 卡数，状态与 verify 数与 board.json 一致

## 如何扩展（新增卡/改卡）

1. 节点类：方案报告带 `task: Nxx` 且 `_build/probe_facts.py` 重新采集后，在 `_build/gen_cards.py` 的 `P0`/`NODE_DEP_EXTRA` 里加规则，重跑 `gen_cards.py` → `gate.py render` → `check_coverage.py`。
2. 专题/底座类：改 `_build/special_cards.json`（含 `sources`/`deps`/`decisions`/`verify`），重跑同样三步。
3. `board.json` 是状态真相，**不要手改状态**（用 gate.py）；`BOARD.md` 由 `gate.py render` 生成，勿手改。
4. 研究资料保持原样：不要改 `../*.md`（`00-研究纪律与执行规程.md` 已于 2026-12-17 按用户令改为开发口径，属唯一例外）；若确需修订来源方案，先同步 `_build/special_facts.json`、对应卡片与指纹说明，否则 `check_coverage` 报指纹漂移。
5. 每卡关闭前把真实命令输出/截图摘要写入 `evidence/<卡号>-*.md`（见 `evidence/README.md`）。

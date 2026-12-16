# BOARD（自动生成，勿手改）

> 由 `gate.py render` 生成于 2026-12-10T01:59:16。**唯一执行入口是 `board.json`**，本文件只是视图。

进度（分两类，别混着看）：

- **机制**（GOV-*）：**9/9** done
- **开发**（其余）：**29/29** done —— 历史已办 6 项，本次待办 0 项，0 进行中

> 合计 38/38。机制做完不等于业务做完。

| id | 批次 | 状态 | 标题 | 下一步 | 依赖 |
|---|---|---|---|---|---|
| GOV-1 | 门禁 | done | 建立 board.json 与 gate.py（单事实源 + 六命令门禁） | 写 gate.py 主体（六命令 + 退出码 + ledger 追加） | — |
| GOV-2 | 门禁 | done | 给 08/22/12 三份文档加「勿据此执行」头部标注 | 给三份文档头部插入状态标注行 | — |
| GOV-7 | 门禁 | done | 归档前补齐：引用修复规则 + evidence 存在性校验 + P0 重抓要求 | 改 GOV-3/P0/H-6P 定义并给 audit 加 H 项 | — |
| GOV-8 | 门禁 | done | gate 增强：add/log 命令 + 反向对账 I 项 + resume 自动 audit | 实现 add/log/audit-I/resume-audit | — |
| GOV-9 | 门禁 | done | gate 增强二：close 自动 render + preflight 路径预检 + update 命令 | 重构 do_render + 实现 preflight/update | — |
| GOV-6 | 门禁 | done | 补齐 8 项遗漏登记 + P3 运行时闸门 + audit 挂钩 | 写入 9 个新任务并改造 gate.py | — |
| GOV-3 | 门禁 | done | 归档 18 份冷档 + 启用月日志自动生成（gate.py render/archive） | 先跑 archive --dry-run 出清单，再按 5 步执行（含引用修复） | GOV-2 |
| GOV-4 | 门禁 | done | （已废弃）check 结果有效期：不做 | 在 close 里加 TTL 校验 | — |
| GOV-5 | 门禁 | done | board 写入加并发文件锁（fcntl.flock） | 加锁并验证并发写不坏 JSON | GOV-4 |
| P0 | A方案 | done | 样板页 /page/customer-demand 三页签挂真服务 | 出 3 段区块 → 端点字段对齐表（不写代码） | — |
| CLOSE-1 | A方案 | done | R-10 辅料页改动 +150/-84 随 P0 一起提交 | P0 编码完成后与样板页合并提交 | P0 |
| R10-V | A方案 | done | R-10 辅料页补 vitest（断言 fetch aux-ledger + 两页签分表） | 写测试文件并跑通 | CLOSE-1 |
| MIG-1 | 迁移 | done | 补迁 demandConversion 组（temp_preOrder 822 + temp_order 47 + 同步 records_data kind） | 算 khddbh→khddml.khdm 与 khcpdm→pubclxx.jldw 命中率，报数后定 A/B/C 再动库 | — |
| MIG-2 | 迁移 | done | 新增端点 GET material-requisition/list（读物料需求三表） | — | — |
| MIG-3 | 迁移 | done | 物料需求页面接线到 material-requisition 端点 | 承载页已由 DEV-4 建成（/page/material-requisition 读 material-requisition/list），直接 check + close 核销 | MIG-2,P0 |
| P1-1 | A方案 | done | P1 表格型前 5 页接线（unstarted-demand / theoretical-stock / spot-balance / product-flow-balance / material-stats） | 按序接 3 页：① product-flow-balance（端点只 1 行汇总，8 列里只有期初/入库/出库/校验有源，投入棒/产出型材/废料/成品率返回 null 显示 —）；② theoretical-stock（端点按物料，原设计按订单 → 订单/客户列无源显示 —，产品/已入库/已发货/理论结存可接）；③ material-stats（端点按物料收发存，原设计要产量吨/支数/占比/成品率/环比 → 仅收发存可接，产量与成品率 null）。 | P0 |
| P1-2 | A方案 | done | P1 表格型后 5 页接线（yield-exception / people / price-risk-plan / order-transfer / job-system） | — | P1-1 |
| D37-1 | A方案 | done | 32 条双版本零请求路径逐条确认归属（D-37/D-45） | 从 双版本模型对照.csv 取 32 条，逐条标注归属 | P1-2 |
| P2-1 | A方案 | done | P2 旅程型前 5 页（production / warehouse / settlement / people / planning journey） | 先做 warehouse-journey：视觉版 29 行硬编码，端点 page/warehouseJourney 返回真实库存 rows，改造量最小，先跑通方法再套其余四页 | P1-2 |
| P2-2 | A方案 | done | P2 旅程型后 5 页（correction journey + sales / finance / warehouse / engineering task-route） | 套用 P2-1 方法 | P2-1 |
| P3 | A方案 | done | P3 侧栏 4 页（messages / collaboration / product-specification / inspection-standards） | 先核 4 页各自端点是否存在（只读） | P2-2 |
| HIST-1 | 历史半途 | done | 42 个正式静态页 apiId 级补齐方案（约 140 apiId） | — | — |
| HIST-2 | 历史半途 | done | 194 方法 → 后端 apiId 全量正式映射表 | — | HIST-1 |
| HIST-3 | 历史半途 | done | 6 个页面 31/28 号合同完整回溯（已验 3 个样例） | — | HIST-2 |
| D91-1 | 历史半途 | done | 默认登录态改读后端 + DEMO-* ID 前缀替换 | D91-1 前置条件三缺：AUTH_MODE=off/前端无token/auth_credential无员工外键；DEMO- 5986处/69文件/836唯一编号，81%集中在3个纯记录集。需用户定：是否启用AUTH、是否加staff_id列 | P0 |
| P5 | A方案 | done | P5 全量复跑 + 台账结项（与 548/179/0 基线对账） | 跑 verify-all.sh 并保存 .full.csv | P3,MIG-3,GOV-3,GOV-4,GOV-5,HIST-3,D91-1,D37-1,R10-V |
| DEC-1 | 决策 | done | 7 页设计规范/权限类接线（排最后：主线全完成后做，不是放弃） | P5 收口后开始：先出 7 页对齐表（每页区块 → 端点字段） | P5 |
| H-D66 | 历史 | done | D-66：169 条 -demo 改名 + 40 条撞车壳下线 + 130 目录去 Demo | — | — |
| H-D03 | 历史 | done | D-03：seedProductionChain() 保留（用户 19:13 定） | — | — |
| H-R10 | 历史 | done | R-10：辅料页整页重写数据层（12-08 完成，12-09 核实） | — | — |
| H-MIG | 历史 | done | 物料需求三表迁移（4,328/9,408/1,313，用户 19:09 定 A 保留） | — | — |
| H-D13 | 历史 | done | D-13①：状态原值不建旁表，按权威字典映射 | — | — |
| H-6P | 历史 | done | 6 页已接线（work-order-summary / operation-log / aluminium-price / aux-material / sales-risk-overview / supplier-comparison） | — | — |
| DEV-1 | 开发 | done | 工艺标准与调拨单三件（标准成品率/单支重/调拨单）——原子闭环 | 出 3 页的字段对齐表给用户审阅（不动页面文件） | — |
| DEV-2 | 开发 | done | 现货结存四列自动派生（在途/在外/未产需棒/安全库存推荐值） | 查证采购/委外/消耗三类数据的真实字段与行数 | — |
| DEV-3 | 开发 | done | 职务计件系数表（版本化 + 默认放开权限） | — | — |
| DEV-4 | 开发 | done | 物料需求申请页面（新建，承载 4,328 单 / 9,408 行） | — | — |
| DEV-5 | 开发 | done | 登录态结构准备（auth_credential.staff_id + whoami 返回真实姓名/工厂名） | — | — |

## 停滞

- 无

## 最近事件

- 2026-12-10T01:55:00 · P5 · check · pass=True
- 2026-12-10T01:55:13 · P5 · close
- 2026-12-10T01:55:18 · DEC-1 · start
- 2026-12-10T01:55:45 · DEC-1 · check · pass=False
- 2026-12-10T01:56:10 · DEC-1 · check · pass=True
- 2026-12-10T01:56:15 · DEC-1 · close
- 2026-12-10T01:57:28 · MIG-1 · start
- 2026-12-10T01:59:11 · MIG-1 · check · pass=False
- 2026-12-10T01:59:16 · MIG-1 · check · pass=True
- 2026-12-10T01:59:16 · MIG-1 · close

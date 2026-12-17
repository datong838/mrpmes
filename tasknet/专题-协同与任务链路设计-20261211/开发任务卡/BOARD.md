# 开发任务卡导航板 BOARD（协同与任务链路设计 20261211）

> 本文件由 `gate.py render` 从 `board.json` 生成，**不要手改**；状态以 `board.json` 为准。
> 生成时间：2026-12-17T16:06:00  ·  卡总数 **84**  ·  状态：{'done': 84}  ·  WIP 上限 1

## 怎么走（导航机制）

```
cd /Users/ddt/work/projects/aiagent/mrpmes
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py resume        # 看上次到哪、WIP、下一步可做卡、环境
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py plan N03        # 看一张卡的目标/交付物/verify
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py start N03       # 开工（依赖必须全 done + WIP 未满）
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py check N03       # 跑 board.json 里该卡 verify，全过才能 close
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py close N03 --evidence tasknet/专题-协同与任务链路设计-20261211/开发任务卡/evidence/N03-验收.md
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py audit           # 板完整性 + 漏卡/指纹/依赖/Q0/Q1/BOARD 同步
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py drill           # 门禁与漏卡模拟演练（合成板）
python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/gate.py walk            # 全盘走查：全部卡逐个可达 + 逐份方案↔卡比对（临时副本）
```

门禁规则：
- `start`：状态允许（pending/paused）、所有依赖卡 `done`、未超 WIP 上限；否则拦住并说明。
- `check`：仅 `in_progress` 可跑；按 `verify` 逐条执行（`exit0` / `contains:` / `regex:` / `nonzero`），结果写 `last_check`。
- `close`：必须 `last_check.all_pass` 且晚于 `started_at`，必须 `--evidence <文件>` 非空存在；否则拦住。
- verify 阶段：`now` 基线回归（开工前应全过）；`dev` 开发完成后转绿；`runtime` 需 renderer 5173 + Chrome 9223（`preflight` 检查）。
- 每张卡至少 1 条 `dev`/`runtime` 验收项；没有验收项的卡会被 `audit` 判缺口。

## 下一步可做（依赖已全部 done）

- （无）

## 全部任务卡

<!-- BOARD_TABLE_START -->
| 卡号 | 类型 | 标题 | 依赖 | 状态 | verify 数 |
| --- | --- | --- | --- | --- | --- |
| B01 | base | 协同任务本体扩展（Q2 T1：六要素字段 + 事件薄表 + 独立批准 CHECK） | - | done | 7 |
| B08 | base | 全站紧凑基线组件与节点条（12px/gap8/padding12、行高 1.4–1.5、密集表 28–32、吸底动作条、NodeStepper） | - | done | 6 |
| B02 | base | 协同前置门与悬单任务（Q2 T2：四段前置 SQL + 悬单任务批次） | B01 | done | 5 |
| B03 | base | 四词边界与派生视图（Q3：待办/交接/消息/会话同一本体） | B01 | done | 4 |
| B05 | base | 排程 publish 并入状态链（P0-1/2/3：审批人取会话、同事务写 dispatch_* 与 schedule_assignment） | B07 | done | 6 |
| B06 | base | N13 来源落库与读取链路（2a 服务端落库 + 2b 读取端点替换本地快照） | - | done | 7 |
| B07 | base | 状态机登记表与单据事件写入服务（生命周期方案 A：同事务写事件 + CAS + command_receipt） | - | done | 6 |
| B04 | base | IM 推送出站与三路径（Q4：im_push_outbox + 卡片推送/岗位池认领/系统内回执） | B01,B03 | done | 6 |
| D01 | data | 交付与良率数据承接（D-07 分批交付两层 / D-15 良率与标准工时 / D-85 采购行价格回填） | - | done | 5 |
| D02 | data | 锚点工时与收货补挂（D-81/D-82/D-84/D-89/D-91：锚点工单 16,490 工时、planned 收货 113 行、零工时口径） | - | done | 4 |
| D03 | data | 承接键断点补挂（P-01 订单行→工单 / P-02 请购行→采购行 / D-83 领料单值域与工单键） | - | done | 5 |
| D04 | data | 承接键历史补挂执行（P-01 工单主键 5,400 + 逐行映射 14,866 / P-02 采购行→领料申请行 8,313 / D-83 uom 9,404） | D03 | done | 13 |
| N03 | node | SAL-02 报价编制与审价 | B08 | done | 14 |
| N07 | node | SAL-06 履约风险与岗位交接 | B08 | done | 10 |
| N21 | node | MOLD-02 借还、位置与实际交接 | B08 | done | 13 |
| N30 | node | WH-03 盘点与差额处理 | B08 | done | 13 |
| N37 | node | QLT-04 客诉与整改验证 | B08 | done | 9 |
| N45 | node | FIN-04 实际收付、票据与计划 | B08 | done | 11 |
| N46 | node | FIN-03 资金与债务核销 | B08 | done | 9 |
| N47 | node | FIN-05 成本核算与用途链 | B08 | done | 11 |
| N51 | node | HR-03 工资发布与清偿 | B08 | done | 10 |
| N68 | node | ADM-01 企业服务与模型额度 | B08 | done | 12 |
| N71 | node | X-03 / FIN-07 费用与员工报销控制台（补登） | B08 | done | 9 |
| N01 | node | SAL-01 我的工作 | B08,B03 | done | 10 |
| N02 | node | SAL-01 客户与需求 | B08 | done | 11 |
| N04 | node | SAL-03 订单与分批交付 | B08 | done | 10 |
| N05 | node | SAL-04 订单变更与余量 | B08 | done | 11 |
| N06 | node | SAL-05 客户工程确认 | B08 | done | 11 |
| N08 | node | ENG-01 产品规格与参数编制 | B08 | done | 11 |
| N09 | node | ENG-02 路线与用料编制 | B08 | done | 9 |
| N10 | node | ENG-02 工序参数清单 | B08 | done | 9 |
| N11 | node | ENG-03 工程变更与适用范围 | B08 | done | 9 |
| N12 | node | PLN-01 需求齐套与生产来源 | B08 | done | 10 |
| N13 | node | PLN-02 生产单排程接收 | B08,B06 | done | 10 |
| N14 | node | PLN-02 冻结仿真与排程 | B08,B05 | done | 12 |
| N15 | node | PLN-03 派工分解与资源材料承诺 | B08,B05 | done | 11 |
| N16 | node | PLN-04 余量重排、关闭与重开 | B08,B05 | done | 10 |
| N17 | node | SHOP-01 现场执行与占用 | B08,N15 | done | 12 |
| N18 | node | SHOP-02 人工自动报工与纠正 | B08,N17 | done | 12 |
| N19 | node | SHOP-03 现场观察与交接 | B08 | done | 13 |
| N20 | node | MOLD-01 模具定义与技术验收 | B08 | done | 14 |
| N22 | node | MOLD-03 使用、维修与受控复用 | B08,N21 | done | 12 |
| N23 | node | EQ-01 设备定义、能力与投用 | B08 | done | 12 |
| N24 | node | EQ-02 报障、维修与备件 | B08,N23 | done | 12 |
| N25 | node | EQ-03 独立复验与有限恢复 | B08,N24 | done | 9 |
| N26 | node | ENE-01 表计与读数 | B08 | done | 12 |
| N27 | node | ENE-02 能源分摊与估值 | B08,N26 | done | 11 |
| N28 | node | WH-01 暂收实收与计价 | B08 | done | 10 |
| N29 | node | WH-02 库存作业与领退 | B08,N28 | done | 10 |
| N31 | node | WH-04 发货通知与实际出库 | B08,N30 | done | 12 |
| N32 | node | WH-05 运输、签收、退回与费用 | B08,N31 | done | 11 |
| N33 | node | QLT-01 标准与检验准备 | B08 | done | 10 |
| N34 | node | QLT-02 采样、原值与检验结果 | B08,N33 | done | 9 |
| N35 | node | QLT-03 隔离品用途与处置 | B08,N34,N18 | done | 11 |
| N36 | node | QLT-03 免检与件质量 | B08,N35 | done | 9 |
| N38 | node | BUY-01 需求与报价核准 | B08 | done | 11 |
| N39 | node | BUY-02 采购单编制与签发 | B08,N38 | done | 10 |
| N40 | node | BUY-03 委外协议与交接 | B08 | done | 11 |
| N41 | node | BUY-03 废铝换棒与转换 | B08,N40 | done | 11 |
| N42 | node | FIN-06 期间结账与受控更正 | B08,N47 | done | 10 |
| N43 | node | FIN-01 销售结算与来源 | B08 | done | 10 |
| N44 | node | FIN-02 税票登记与期间审核 | B08,N43 | done | 11 |
| N48 | node | FIN-05 费用、报销与用途控制 | B08,N47 | done | 9 |
| N49 | node | HR-01 任职与资格 | B08 | done | 9 |
| N50 | node | HR-02 工资与提成草算 | B08,N49 | done | 11 |
| N52 | node | DOC-01 文件与审阅 | B08 | done | 11 |
| N53 | node | DOC-02 岗位知识库 | B08,N52 | done | 11 |
| N54 | node | DOC-03 报表模板与受控输出 | B08,N53 | done | 12 |
| N55 | node | ADM-01 账号与权限 | B08,N56 | done | 11 |
| N56 | node | ADM-02 规则参数编制 | B08 | done | 12 |
| N57 | node | ADM-02 质量完整材料编制 | B08,N56 | done | 10 |
| N58 | node | ADM-02 主资料与受控导入 | B08,N57 | done | 13 |
| N59 | node | ADM-02 终端设备与内部通知 | B08,N58 | done | 9 |
| N60 | node | ADM-03 校验审批与能力治理 | B08,N55 | done | 10 |
| N61 | node | SHOP-02 审计恢复与安全诊断 | B08,N18 | done | 10 |
| N62 | node | MGT-01 经营指标与风险解释 | B08 | done | 9 |
| N63 | node | MGT-02 跨部门决策与改进闭环 | B08,N64 | done | 11 |
| N64 | node | MGT-03 价格敞口套保与资金计划 | B08,N62 | done | 12 |
| N65 | node | DOC-03 模板与受控输出 | B08,N54 | done | 13 |
| N66 | node | PLN-03 跨岗协同 | B08,N15 | done | 12 |
| N67 | node | PLN-03 任务消息 | B08,N66 | done | 10 |
| N69 | node | X-01 / BUY-04 废铝换棒与委外差异结算交接 | B08,N41 | done | 12 |
| N70 | node | X-02 / ADM-01 账号与权限（补登） | B08,N68,N55 | done | 9 |
| V01 | accept | 全站运行时验收与收口演练（71 页 page_probe + verify-pages 全量 + 双宽度走查 + 门禁全绿） | 全部其它卡(83) | done | 3 |
<!-- BOARD_TABLE_END -->

## 卡的分类

- **治理约束（开发期红线/纪律）**：0 张 —— 
- **公共底座（协同本体/事件/IM/排程发布/N13/生命周期/紧凑组件/矩阵）**：8 张 —— B01, B02, B03, B04, B05, B06, B07, B08
- **数据承接与补挂（补迁/锚点/承接键）**：4 张 —— D01, D02, D03, D04
- **决策与实施期输入追溯（Q0）**：0 张 —— 
- **节点页面开发（71 个节点，含 UI 交互整改与测试验证）**：71 张（N01–N71；每张来源对应同名方案报告）
- **收口验收与演练**：1 张 —— V01

配套文件：`cards/<卡号>.md`（执行说明：现状/目标/UI 整改/开发步骤/交付物/verify 清单）、`checks/`（dbq.sh、page_probe.mjs、check_coverage.py、check_all_nodes_runtime.py）、`_build/`（facts_nodes.json、special_cards.json、gen_cards.py、q1_matrix.json、pages-all-nodes.txt）、`_drill/run_drill.py`、`04-执行记录/`（演练与验收报告）。

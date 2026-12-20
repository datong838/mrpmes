# 开发任务卡导航板 BOARD（验收-协同与任务链路设计 20261218）

> 本文件由 `gate.py render` 从 `board.json` 生成，**不要手改**；状态以 `board.json` 为准。
> 生成时间：2026-12-21T02:46:56  ·  卡总数 **103**  ·  状态：{'done': 17, 'pending': 86}  ·  WIP 上限 2

## 怎么走（导航机制）

```
cd /Users/ddt/work/projects/aiagent/mrpmes
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py resume        # 看上次到哪、WIP、下一步可做卡、环境
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py plan N03        # 看一张卡的目标/交付物/verify
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py start N03       # 开工（依赖必须全 done + WIP 未满）
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py check N03       # 跑 board.json 里该卡 verify，全过才能 close
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py close N03 --evidence tasknet/验收-协同与任务链路设计/开发任务卡/补充板/evidence/N03-验收.md
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py audit           # 板完整性 + 漏卡/指纹/依赖/Q0/Q1/BOARD 同步
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py drill           # 门禁与漏卡模拟演练（合成板）
python3 tasknet/验收-协同与任务链路设计/开发任务卡/补充板/gate.py walk            # 全盘走查：全部卡逐个可达 + 逐份方案↔卡比对（临时副本）
```

门禁规则：
- `start`：状态允许（pending/paused）、所有依赖卡 `done`、未超 WIP 上限；否则拦住并说明。
- `check`：仅 `in_progress` 可跑；按 `verify` 逐条执行（`exit0` / `contains:` / `regex:` / `nonzero`），结果写 `last_check`。
- `close`：必须 `last_check.all_pass` 且晚于 `started_at`，必须 `--evidence <文件>` 非空存在；否则拦住。
- verify 阶段：`now` 基线回归（开工前应全过）；`dev` 开发完成后转绿；`runtime` 需 renderer 5173 + Chrome 9223（`preflight` 检查）。
- 每张卡至少 1 条 `dev`/`runtime` 验收项；没有验收项的卡会被 `audit` 判缺口。

## 下一步可做（依赖已全部 done）

- **VR101** `verify` PP1 · [核查] 采购域 19 页归域登记+3 待判拍板确认  
  V 卡：采购域 19 页归域登记+3 待判拍板确认
- **VR102** `verify` PP1 · [核查] 客户域 34 页归域登记（含 P6 连字符根修甲）  
  V 卡：客户域 34 页归域登记（含 P6 连字符根修甲）
- **B101** `node` PP2 · X07/X15 客户需求域折扣收尾（换源断言+三子页签抽屉+当前步表单）  
  X07/X15 客户需求域折扣收尾（换源断言+三子页签抽屉+当前步表单）
- **B102** `node` PP2 · X14 处置=拍板收集（真功能留拆分方案等授权）  
  X14 处置=拍板收集（真功能留拆分方案等授权）
- **B103** `node` PP2 · P34/P35 设备域删词留洞修复+八个0一句化（G003 先行）  
  P34/P35 设备域删词留洞修复+八个0一句化（G003 先行）
- **B104** `node` PP2 · X16 移动页链单行当前段+展开（推翻简化形态真修）  
  X16 移动页链单行当前段+展开（推翻简化形态真修）
- **B105** `node` PP2 · X06 八组 X⇄XVisual 副本合并单一来源  
  X06 八组 X⇄XVisual 副本合并单一来源
- **B106** `node` PP2 · X11/R05 路由表 title 收尾（report-preview 一处）  
  X11/R05 路由表 title 收尾（report-preview 一处）
- **B107** `node` PP2 · X09 挂错链 7 页归位 improvement（P3 裁定逐页段位）  
  X09 挂错链 7 页归位 improvement（P3 裁定逐页段位）
- **B108** `node` PP2 · P27/P28 AI 入口补活（C2 丙：核对型 9 页——报价/采样/结算/工资/维修/排程接收/模具交接/客户工程/订单旅程）  
  P27/P28 AI 入口补活（C2 丙：核对型 9 页——报价/采样/结算/工资/维修/排程接收/模具交接/客户工程/订单旅程）
- **B111** `node` PP2 · X12 四页补锚（P2 裁定 A：DOC-01/DOC-02）  
  X12 四页补锚（P2 裁定 A：DOC-01/DOC-02）
- **B112** `node` PP2 · P1 节点条 7 页补 4 段可点（R35 甲档）  
  P1 节点条 7 页补 4 段可点（R35 甲档）
- … 另有 32 张（`gate.py next`）

## 全部任务卡

<!-- BOARD_TABLE_START -->
| 卡号 | 类型 | 标题 | 依赖 | 状态 | verify 数 |
| --- | --- | --- | --- | --- | --- |
| B109 | node | S-2 三页剧本键注册（采购域方案 §2 剧本原文） | G001,G003 | done | 4 |
| B110 | node | C1 状态字典落地（mjzt/khdd zt 等 12 字段映射表+MoldUsage/订单旅程接入） | G001,G003 | done | 3 |
| R101 | node | 采购域 19 页归域登记+3 待判拍板确认 | G001 | done | 4 |
| R102 | node | 客户域 34 页归域登记（含 P6 连字符根修甲） | G001 | done | 4 |
| B101 | node | X07/X15 客户需求域折扣收尾（换源断言+三子页签抽屉+当前步表单） | G001 | pending | 4 |
| B102 | node | X14 处置=拍板收集（真功能留拆分方案等授权） | G001 | pending | 4 |
| B103 | node | P34/P35 设备域删词留洞修复+八个0一句化（G003 先行） | G001 | pending | 4 |
| B104 | node | X16 移动页链单行当前段+展开（推翻简化形态真修） | G001 | pending | 4 |
| B105 | node | X06 八组 X⇄XVisual 副本合并单一来源 | G001 | pending | 4 |
| B106 | node | X11/R05 路由表 title 收尾（report-preview 一处） | G001 | pending | 4 |
| B107 | node | X09 挂错链 7 页归位 improvement（P3 裁定逐页段位） | G001 | pending | 4 |
| B108 | node | P27/P28 AI 入口补活（C2 丙：核对型 9 页——报价/采样/结算/工资/维修/排程接收/模具交接/客户工程/订单旅程） | G001 | pending | 4 |
| B111 | node | X12 四页补锚（P2 裁定 A：DOC-01/DOC-02） | G001 | pending | 4 |
| B112 | node | P1 节点条 7 页补 4 段可点（R35 甲档） | G001 | pending | 4 |
| B115 | node | P4 期初 3 页归资金域登记 | G001 | pending | 4 |
| B116 | node | C3 待判 55 页按收口表登记（个人工作类→workbench 等） | G001 | pending | 3 |
| F112 | node | 治理六域 workbench 上线门面（引导态+12 域卡片） | G001,R101 | pending | 4 |
| N101 | node | NAV_ITEMS 委外单单项删除（域回退+台账跳转承接） | G001 | pending | 4 |
| N102 | node | NAV_ITEMS 权限单项删除（R104 三合一联动） | G001 | pending | 4 |
| N103 | node | NAV_ITEMS 资金域删5保2（铝价/期初/应付导入删；业务费/应付导入留待拍板项再确认） | G001 | pending | 4 |
| N106 | node | 导航态巡检断言（activeNav 非空全站） | G001 | pending | 4 |
| R103 | node | 设备域 14 页归域登记 | G001 | pending | 4 |
| R104 | node | 配置域 account-access 三合一归位（域映射+删单项+补 ADM-01 锚） | G001 | pending | 4 |
| R105 | node | 资金域 27 页归域登记+自建项删5保2 | G001 | pending | 4 |
| R106 | node | 六域批归域登记（生产30/质量13/工程14/模具10/人事7/报表9 初筛逐页过查证） | G001 | pending | 4 |
| R107 | node | 治理六域链卡归位（P7：横切不挂链+作业令弱锚+服务锚SVC-01+workbench 门面） | G001 | pending | 4 |
| R108 | node | 文件域待办族 4 页挂 workbench | G001 | pending | 4 |
| R110 | node | 51 卡补 CDP 双宽巡检（S-1 欠账——按涉及路由清单逐页截图落盘） | G001 | pending | 3 |
| B113 | node | X21 demand-pool 共享模块抽取 | G001 | pending | 4 |
| B114 | node | C2 不补 12 页空壳清理（浏览型不渲染 AI 块） | G001 | pending | 3 |
| B117 | node | P5 设计 4 页演示族标记（不参与菜单高亮） | G001 | pending | 3 |
| F101 | node | 委外族 4 页合并「委外收发与回收」（LedgerWorkspace 样板） | G001,R101 | pending | 4 |
| F102 | node | 采购族 4 页合并「采购跟进与评审」 | G001,R101 | pending | 4 |
| F103 | node | 订单交付族 5 页合并「订单交付与批次」（含第 5 宿主 review-order-walkthrough） | G001,R101 | pending | 4 |
| F104 | node | 设备族 3 页合并（顺带修 X09 挂错链） | G001,R101 | pending | 4 |
| F105 | node | 套保族 4 页合并锚 FIN-07（fund-plan-preview 归属定案） | G001,R101 | pending | 4 |
| F106 | node | 文档族 3 页合并 | G001,R101 | pending | 4 |
| F107 | node | 生产准备族合并 | G001,R101 | pending | 4 |
| F108 | node | 模具族散页 3 宿主合并（N107 联动） | G001,R101 | pending | 4 |
| F109 | node | 人事族合并 | G001,R101 | pending | 4 |
| F110 | node | 工程族合并 | G001,R101 | pending | 4 |
| F111 | node | 财务结账族合并 | G001,R101 | pending | 4 |
| N104 | node | NAV_ITEMS 全站复扫（24 条清单外新发现项） | G001 | pending | 3 |
| N105 | node | 自建项删除后侧栏分组回归验证 | G001 | pending | 4 |
| N107 | node | 模具族 6 宿主页签合并（专项 §8.2 修正：多逮 3 宿主，tooling A 层 3 页签不并） | G001 | pending | 4 |
| R109 | node | 域名册完整性反查（G003 枚举纪律全站复扫） | G001 | pending | 4 |
| C1 | special | 状态码字典收集 | - | done | 1 |
| C2 | special | AI 入口 15 页方向 | - | done | 1 |
| C3 | special | 待判 55 页归属 | - | done | 1 |
| G001 | special | 门禁否定句拦截与遗留账本 | - | done | 4 |
| G002 | special | gate 遗留节生命周期（audit 复查重开 pending） | - | done | 4 |
| G003 | special | 全局兜底放行行键+注册键反查（S-4/S-2 绝根） | - | done | 4 |
| G004 | special | 巡检断言组扩展（R35补/R38/R39/R40 + C1 状态字典断言） | - | done | 4 |
| VB109 | verify | [核查] S-2 三页剧本键注册（采购域方案 §2 剧本原文） | B109 | done | 2 |
| VB110 | verify | [核查] C1 状态字典落地（mjzt/khdd zt 等 12 字段映射表+MoldUsage/订单旅程接入） | B110 | done | 2 |
| VG001 | verify | [核查] 门禁否定句拦截与遗留账本 | G001 | done | 2 |
| VG002 | verify | [核查] gate 遗留节生命周期（audit 复查重开 pending） | G002 | done | 2 |
| VG003 | verify | [核查] 全局兜底放行行键+注册键反查（S-4/S-2 绝根） | G003 | done | 2 |
| VG004 | verify | [核查] 巡检断言组扩展（R35补/R38/R39/R40 + C1 状态字典断言） | G004 | done | 2 |
| VR101 | verify | [核查] 采购域 19 页归域登记+3 待判拍板确认 | R101 | pending | 2 |
| VR102 | verify | [核查] 客户域 34 页归域登记（含 P6 连字符根修甲） | R102 | pending | 2 |
| VB101 | verify | [核查] X07/X15 客户需求域折扣收尾（换源断言+三子页签抽屉+当前步表单） | B101 | pending | 2 |
| VB102 | verify | [核查] X14 处置=拍板收集（真功能留拆分方案等授权） | B102 | pending | 2 |
| VB103 | verify | [核查] P34/P35 设备域删词留洞修复+八个0一句化（G003 先行） | B103 | pending | 2 |
| VB104 | verify | [核查] X16 移动页链单行当前段+展开（推翻简化形态真修） | B104 | pending | 2 |
| VB105 | verify | [核查] X06 八组 X⇄XVisual 副本合并单一来源 | B105 | pending | 2 |
| VB106 | verify | [核查] X11/R05 路由表 title 收尾（report-preview 一处） | B106 | pending | 2 |
| VB107 | verify | [核查] X09 挂错链 7 页归位 improvement（P3 裁定逐页段位） | B107 | pending | 2 |
| VB108 | verify | [核查] P27/P28 AI 入口补活（C2 丙：核对型 9 页——报价/采样/结算/工资/维修/排程接收/模具交接/客户工程/ | B108 | pending | 2 |
| VB111 | verify | [核查] X12 四页补锚（P2 裁定 A：DOC-01/DOC-02） | B111 | pending | 2 |
| VB112 | verify | [核查] P1 节点条 7 页补 4 段可点（R35 甲档） | B112 | pending | 2 |
| VB115 | verify | [核查] P4 期初 3 页归资金域登记 | B115 | pending | 2 |
| VB116 | verify | [核查] C3 待判 55 页按收口表登记（个人工作类→workbench 等） | B116 | pending | 2 |
| VF112 | verify | [核查] 治理六域 workbench 上线门面（引导态+12 域卡片） | F112 | pending | 2 |
| VN101 | verify | [核查] NAV_ITEMS 委外单单项删除（域回退+台账跳转承接） | N101 | pending | 2 |
| VN102 | verify | [核查] NAV_ITEMS 权限单项删除（R104 三合一联动） | N102 | pending | 2 |
| VN103 | verify | [核查] NAV_ITEMS 资金域删5保2（铝价/期初/应付导入删；业务费/应付导入留待拍板项再确认） | N103 | pending | 2 |
| VN106 | verify | [核查] 导航态巡检断言（activeNav 非空全站） | N106 | pending | 2 |
| VR103 | verify | [核查] 设备域 14 页归域登记 | R103 | pending | 2 |
| VR104 | verify | [核查] 配置域 account-access 三合一归位（域映射+删单项+补 ADM-01 锚） | R104 | pending | 2 |
| VR105 | verify | [核查] 资金域 27 页归域登记+自建项删5保2 | R105 | pending | 2 |
| VR106 | verify | [核查] 六域批归域登记（生产30/质量13/工程14/模具10/人事7/报表9 初筛逐页过查证） | R106 | pending | 2 |
| VR107 | verify | [核查] 治理六域链卡归位（P7：横切不挂链+作业令弱锚+服务锚SVC-01+workbench 门面） | R107 | pending | 2 |
| VR108 | verify | [核查] 文件域待办族 4 页挂 workbench | R108 | pending | 2 |
| VR110 | verify | [核查] 51 卡补 CDP 双宽巡检（S-1 欠账——按涉及路由清单逐页截图落盘） | R110 | pending | 2 |
| VB113 | verify | [核查] X21 demand-pool 共享模块抽取 | B113 | pending | 2 |
| VB114 | verify | [核查] C2 不补 12 页空壳清理（浏览型不渲染 AI 块） | B114 | pending | 2 |
| VB117 | verify | [核查] P5 设计 4 页演示族标记（不参与菜单高亮） | B117 | pending | 2 |
| VF101 | verify | [核查] 委外族 4 页合并「委外收发与回收」（LedgerWorkspace 样板） | F101 | pending | 2 |
| VF102 | verify | [核查] 采购族 4 页合并「采购跟进与评审」 | F102 | pending | 2 |
| VF103 | verify | [核查] 订单交付族 5 页合并「订单交付与批次」（含第 5 宿主 review-order-walkthrough） | F103 | pending | 2 |
| VF104 | verify | [核查] 设备族 3 页合并（顺带修 X09 挂错链） | F104 | pending | 2 |
| VF105 | verify | [核查] 套保族 4 页合并锚 FIN-07（fund-plan-preview 归属定案） | F105 | pending | 2 |
| VF106 | verify | [核查] 文档族 3 页合并 | F106 | pending | 2 |
| VF107 | verify | [核查] 生产准备族合并 | F107 | pending | 2 |
| VF108 | verify | [核查] 模具族散页 3 宿主合并（N107 联动） | F108 | pending | 2 |
| VF109 | verify | [核查] 人事族合并 | F109 | pending | 2 |
| VF110 | verify | [核查] 工程族合并 | F110 | pending | 2 |
| VF111 | verify | [核查] 财务结账族合并 | F111 | pending | 2 |
| VN104 | verify | [核查] NAV_ITEMS 全站复扫（24 条清单外新发现项） | N104 | pending | 2 |
| VN105 | verify | [核查] 自建项删除后侧栏分组回归验证 | N105 | pending | 2 |
| VN107 | verify | [核查] 模具族 6 宿主页签合并（专项 §8.2 修正：多逮 3 宿主，tooling A 层 3 页签不并） | N107 | pending | 2 |
| VR109 | verify | [核查] 域名册完整性反查（G003 枚举纪律全站复扫） | R109 | pending | 2 |
<!-- BOARD_TABLE_END -->

## 卡的分类

- **治理约束（开发期红线/纪律）**：0 张 —— 
- **公共底座（协同本体/事件/IM/排程发布/N13/生命周期/紧凑组件/矩阵）**：0 张 —— 
- **数据承接与补挂（补迁/锚点/承接键）**：0 张 —— 
- **决策与实施期输入追溯（Q0）**：0 张 —— 
- **节点页面开发（71 个节点，含 UI 交互整改与测试验证）**：46 张（N01–N71；每张来源对应同名方案报告）
- **收口验收与演练**：0 张 —— 

配套文件：`cards/<卡号>.md`（执行说明：现状/目标/UI 整改/开发步骤/交付物/verify 清单）、`checks/`（dbq.sh、page_probe.mjs、check_coverage.py、check_all_nodes_runtime.py）、`_build/`（facts_nodes.json、special_cards.json、gen_cards.py、q1_matrix.json、pages-all-nodes.txt）、`_drill/run_drill.py`、`04-执行记录/`（演练与验收报告）。

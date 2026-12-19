# 开发任务卡导航板 BOARD（验收-协同与任务链路设计 20261218）

> 本文件由 `gate.py render` 从 `board.json` 生成，**不要手改**；状态以 `board.json` 为准。
> 生成时间：2026-12-19T16:19:11  ·  卡总数 **125**  ·  状态：{'pending': 125}  ·  WIP 上限 1

## 怎么走（导航机制）

```
cd /Users/ddt/work/projects/aiagent/mrpmes
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py resume        # 看上次到哪、WIP、下一步可做卡、环境
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py plan N03        # 看一张卡的目标/交付物/verify
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py start N03       # 开工（依赖必须全 done + WIP 未满）
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py check N03       # 跑 board.json 里该卡 verify，全过才能 close
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py close N03 --evidence tasknet/验收-协同与任务链路设计/开发任务卡/evidence/N03-验收.md
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py audit           # 板完整性 + 漏卡/指纹/依赖/Q0/Q1/BOARD 同步
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py drill           # 门禁与漏卡模拟演练（合成板）
python3 tasknet/验收-协同与任务链路设计/开发任务卡/gate.py walk            # 全盘走查：全部卡逐个可达 + 逐份方案↔卡比对（临时副本）
```

门禁规则：
- `start`：状态允许（pending/paused）、所有依赖卡 `done`、未超 WIP 上限；否则拦住并说明。
- `check`：仅 `in_progress` 可跑；按 `verify` 逐条执行（`exit0` / `contains:` / `regex:` / `nonzero`），结果写 `last_check`。
- `close`：必须 `last_check.all_pass` 且晚于 `started_at`，必须 `--evidence <文件>` 非空存在；否则拦住。
- verify 阶段：`now` 基线回归（开工前应全过）；`dev` 开发完成后转绿；`runtime` 需 renderer 5173 + Chrome 9223（`preflight` 检查）。
- 每张卡至少 1 条 `dev`/`runtime` 验收项；没有验收项的卡会被 `audit` 判缺口。

## 下一步可做（依赖已全部 done）

- **H02** `node` P1 · 全局文案兜底-词序错拼漏词与残句治理  
  全局文案兜底-词序错拼漏词与残句治理

## 全部任务卡

<!-- BOARD_TABLE_START -->
| 卡号 | 类型 | 标题 | 依赖 | 状态 | verify 数 |
| --- | --- | --- | --- | --- | --- |
| H01 | node | 三未扫页面族共性-导航壳页型豁免与隐性越界 | S01 | pending | 3 |
| H02 | node | 全局文案兜底-词序错拼漏词与残句治理 | - | pending | 4 |
| H03 | node | 六遗漏域共性-隐性越界英文标题与支撑页 | S01 | pending | 3 |
| H04 | node | 共享组件域-协同对话与旅程浮层自曝话清除 | S01 | pending | 4 |
| H05 | node | 共享组件域-版式壳状态色收敛 | S01 | pending | 4 |
| H06 | node | 共享组件域-空态文案与实时列表 | S01 | pending | 4 |
| H07 | node | 域内子面板-工作区落库本机与端点话术清除 | S01 | pending | 4 |
| H08 | node | 域内数据面板-实际数据面板家族统一口径与只读措辞 | S01 | pending | 4 |
| H09 | node | 属性文本-下拉选项与占位提示原值术语清除 | S01 | pending | 4 |
| H10 | node | 属性文本-禁用操作悬停提示开发话清除 | S01 | pending | 4 |
| H11 | node | 属性文本-链路导航悬停提示路由锚点业务化 | S01 | pending | 4 |
| H12 | node | 服务端文案-说明句嵌入表名导致删词留洞 | S01 | pending | 3 |
| H13 | node | 服务端文案-运行痕迹与系统词外露清除 | S01 | pending | 3 |
| H14 | node | 服务端校验消息-请求编号与字段名不外露 | S01 | pending | 4 |
| H15 | node | 表层共享件-业务目录自曝话与库位提示标点 | S01 | pending | 3 |
| H16 | node | 设计评审交互族-演示态自曝与空壳页清除 | S01 | pending | 3 |
| H17 | node | 跨页语义块-AI核对剧本兜底与采纳措辞 | S01 | pending | 4 |
| H18 | node | 跨页语义块-任务旅程与台账开发话清除 | S01 | pending | 4 |
| H19 | node | 跨页语义块-原记录要点翻译块裸值与开发话 | S01 | pending | 4 |
| H20 | node | 跨页语义块-工作区AI剧本预置结论与硬编码值清除 | S01 | pending | 4 |
| P01 | node | 产品规格与参数编制-子链路去重与虚胖收敛 | S01,S02 | pending | 3 |
| P02 | node | 人事-任职与资格-子链路去重与占位口径清除 | S01,S02 | pending | 4 |
| P03 | node | 人事-工资与提成草算-子链路去重与占位口径清除 | S01,S02 | pending | 4 |
| P04 | node | 人事-工资发布与清偿-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P05 | node | 仓储-发货通知与实际出库-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P06 | node | 仓储-库存作业与领退-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P07 | node | 仓储-暂收实收与计价-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P08 | node | 仓储-盘点与差额处理-子链路去重与真值说明业务化 | S01,S02 | pending | 4 |
| P09 | node | 仓储-运输签收退回与费用-子链路去重与代码字面量清除 | S01,S02 | pending | 4 |
| P10 | node | 审计恢复与安全诊断-假节点子链路与契约表口径清除 | S01,S02 | pending | 4 |
| P11 | node | 工序参数清单-子链路去重与本岗任务重排 | S01,S02 | pending | 3 |
| P12 | node | 工程变更-子链路去重与开发口径清除 | S01,S02 | pending | 3 |
| P13 | node | 我的工作与职务体系-自指子链路与域号码清除 | S01,S02 | pending | 4 |
| P14 | node | 报表-价格敞口套保与资金计划-子链路去重与实现状态口径清除 | S01,S02 | pending | 4 |
| P15 | node | 报表-经营指标与风险解释-子链路去重与源表口径业务化 | S01,S02 | pending | 4 |
| P16 | node | 报表-跨部门决策与改进闭环-子链路去重与真值空态业务化 | S01,S02 | pending | 4 |
| P17 | node | 文件-岗位知识库-子链路去重与真无源口径清除 | S01,S02 | pending | 4 |
| P18 | node | 文件-文件修订与独立审阅-子链路去重与真口径表名清除 | S01,S02 | pending | 4 |
| P19 | node | 文件-模板与受控输出-子链路去重与真口径表名清除 | S01,S02 | pending | 4 |
| P20 | node | 模具-使用维修与受控复用-子链路去重与寿命空值业务化 | S01,S02 | pending | 4 |
| P21 | node | 模具-借还位置与实际交接-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P22 | node | 模具-模具定义与技术验收-子链路去重与状态映射口径清除 | S01,S02 | pending | 4 |
| P23 | node | 生产-人工自动报工与纠正-子链路去重与本地演示边界澄清 | S01,S02 | pending | 4 |
| P24 | node | 生产-现场执行与占用-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P25 | node | 生产-现场观察与交接-子链路去重与真值空态业务化 | S01,S02 | pending | 4 |
| P26 | node | 能源-能源分摊与估值-子链路去重与空值口径清除 | S01,S02 | pending | 4 |
| P27 | node | 能源-表计与读数-子链路去重与占位空表业务化 | S01,S02 | pending | 4 |
| P28 | node | 计划-余量重排关闭重开-子链路去重与字段名业务化 | S01,S02 | pending | 3 |
| P29 | node | 计划-冻结仿真与排程-子链路去重与页签文字净化 | S01,S02 | pending | 3 |
| P30 | node | 计划-派工分解与资源材料承诺-子链路去重与开发口径清除 | S01,S02 | pending | 3 |
| P31 | node | 计划-生产单排程接收-子链路去重与办理说明业务化 | S01,S02 | pending | 3 |
| P32 | node | 计划-需求齐套与生产来源-子链路去重与开发口径清除 | S01,S02 | pending | 3 |
| P33 | node | 设备-报障维修与备件-子链路去重与占位口径清除 | S01,S02 | pending | 4 |
| P34 | node | 设备-独立复验与有限恢复-子链路去重与资格空态业务化 | S01,S02 | pending | 4 |
| P35 | node | 设备-设备定义能力与投用-子链路去重与空值口径清除 | S01,S02 | pending | 4 |
| P36 | node | 账号与权限-死节点子链路与真值口径业务化 | S01,S02 | pending | 4 |
| P37 | node | 质量-免检与件质量-子链路去重与真值空态业务化 | S01,S02 | pending | 4 |
| P38 | node | 质量-客诉与整改验证-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P39 | node | 质量-标准与检验准备-子链路去重与域编号清除 | S01,S02 | pending | 4 |
| P40 | node | 质量-采样原值与检验结果-子链路去重与真值空态业务化 | S01,S02 | pending | 4 |
| P41 | node | 质量-隔离品用途与处置-子链路去重与新旧库口径清除 | S01,S02 | pending | 4 |
| P42 | node | 资金-实际收付票据与计划-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P43 | node | 资金-成本核算与用途链-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P44 | node | 资金-期间结账与受控更正-子链路去重与新旧库口径清除 | S01,S02 | pending | 4 |
| P45 | node | 资金-税票登记与期间审核-子链路去重与真值空态业务化 | S01,S02 | pending | 4 |
| P46 | node | 资金-费用报销与用途控制-子链路去重与旁路承接清除 | S01,S02 | pending | 4 |
| P47 | node | 资金-资金债务核销-子链路去重与自指假链接清除 | S01,S02 | pending | 4 |
| P48 | node | 资金-销售结算与来源-子链路去重与跨域换名清除 | S01,S02 | pending | 4 |
| P49 | node | 跨岗协同与任务消息-死节点子链路与挂链语义校正 | S01,S02 | pending | 4 |
| P50 | node | 路线与用料编制-子链路去重与工序表单收敛 | S01,S02 | pending | 3 |
| P51 | node | 配置-主资料与受控导入-子链路去重与端点口径清除 | S01,S02 | pending | 4 |
| P52 | node | 配置-校验审批与能力治理-子链路去重与段位错配清除 | S01,S02 | pending | 4 |
| P53 | node | 配置-终端设备与内部通知-子链路去重与占位口径清除 | S01,S02 | pending | 4 |
| P54 | node | 配置-规则参数编制-子链路去重与技术口径清除 | S01,S02 | pending | 4 |
| P55 | node | 配置-质量完整材料编制-子链路去重与原型口径清除 | S01,S02 | pending | 4 |
| P56 | node | 采购-委外协议与交接-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P57 | node | 采购-废铝换棒与转换-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P58 | node | 采购-采购单编制与签发-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| P59 | node | 采购-需求与报价核准-子链路去重与开发口径清除 | S01,S02 | pending | 4 |
| R01 | node | 仓储物料与移动交接-生成端路由补扫-真子链路保留与域号口径治理 | S01,S02 | pending | 3 |
| R02 | node | 工程订单生产-自定义路由补扫-域号清除 | S01 | pending | 3 |
| R03 | node | 模具与产品工程-生成端路由补扫-真子链路保留与状态原值口径治理 | S01,S02 | pending | 3 |
| R04 | node | 物料仓储-自定义路由补扫-域号与状态码业务话 | S01 | pending | 3 |
| R05 | node | 生产人事与资源-生成端路由补扫-真子链路保留与域号口径治理 | S01,S02 | pending | 3 |
| R06 | node | 自定义路由补扫共性-MRP-MES标题与域号eyebrow全站收敛 | S01 | pending | 3 |
| R07 | node | 设备模具-自定义路由补扫-域号与表格溢出清除 | S01 | pending | 3 |
| R08 | node | 资金财务-自定义路由补扫-域号与双入口空态口径 | S01 | pending | 3 |
| R09 | node | 资金财务与商务-生成端路由补扫-真子链路保留与开发口径治理 | S01,S02 | pending | 3 |
| R10 | node | 采购供应-自定义路由补扫-域号与演示态自曝清除 | S01 | pending | 3 |
| R11 | node | 采购委外与订单-生成端路由补扫-真子链路保留与域号口径治理 | S01,S02 | pending | 3 |
| D01 | node | 产品工程-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D02 | node | 仓储物料-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D03 | node | 客户与销售-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D04 | node | 生产执行-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D05 | node | 管理与公共-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D06 | node | 能源与终端-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D07 | node | 计划排程-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D08 | node | 设备模具-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D09 | node | 质量处置-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D10 | node | 资金财务-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D11 | node | 跨域散页-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| D12 | node | 采购委外-散页补扫-口径业务化与标题治理 | S01 | pending | 3 |
| S01 | special | 全站-业务话映射表与表驱动回归基线 | H02 | pending | 3 |
| S02 | special | 全站-办理顺序节点条可点化与呈现形态统一-共性技术方案-20261219 | S01 | pending | 3 |
| X01 | special | 人事-人员与薪资跟进-窄屏溢出与链节点越界清除 | S01 | pending | 4 |
| X02 | special | 人事-从人员资料到工资支付-英文标题与演示口径清除 | S01 | pending | 4 |
| X03 | special | 企业服务与模型额度-三种假节点与段位标注清除 | S01 | pending | 4 |
| X04 | special | 全站总览-链路图路由串与全站口径业务化 | S01 | pending | 4 |
| X05 | special | 全部页面索引-标题兜底破损与业务域分组治理 | S01 | pending | 4 |
| X06 | special | 同单生产链-占位人名清除与副本漂移收敛 | S01 | pending | 3 |
| X07 | special | 客户确认单与五项核对资料-功能数据一体整改-20261218 | S01 | pending | 3 |
| X08 | special | 恢复排程与恢复执行-实现状态清单业务化与标题复用清除 | S01 | pending | 4 |
| X09 | special | 报表-专项与草稿页-英文标题与挂错主干链清除 | S01 | pending | 3 |
| X10 | special | 报表-经营生产看板-窄屏溢出与链节点越界清除 | S01 | pending | 4 |
| X11 | special | 文件-专项办理页-英文标题与隐性链节点越界清除 | S01 | pending | 3 |
| X12 | special | 文件-专项草稿页-英文标题与挂错业务链清除 | S01 | pending | 3 |
| X13 | special | 文件-文件与岗位知识跟进-窄屏溢出与链节点越界清除 | S01 | pending | 4 |
| X14 | special | 未实现页面动作-开发任务拆分-20261218 | S01 | pending | 3 |
| X15 | special | 本岗具体任务-按当前需求的办理重排 | S01 | pending | 3 |
| X16 | special | 移动端作业族-主干链错挂与真值口径业务化 | S01 | pending | 3 |
| X17 | special | 订单主线穿透-默认单号与审计话术业务化 | S01 | pending | 4 |
| X18 | special | 评审门户与业务路线族-界面目录页定位错乱清除 | S01 | pending | 3 |
| X19 | special | 资金与核销-办理顺序节点条可点化与口径业务化 | S01 | pending | 4 |
| X20 | special | 配置-专项办理页-英文标题与来源标注清除 | S01 | pending | 3 |
| X21 | special | 需求列表-正向需求行技术方案-20261218 | S01 | pending | 3 |
<!-- BOARD_TABLE_END -->

## 卡的分类

- **治理约束（开发期红线/纪律）**：0 张 —— 
- **公共底座（协同本体/事件/IM/排程发布/N13/生命周期/紧凑组件/矩阵）**：0 张 —— 
- **数据承接与补挂（补迁/锚点/承接键）**：0 张 —— 
- **决策与实施期输入追溯（Q0）**：0 张 —— 
- **节点页面开发（71 个节点，含 UI 交互整改与测试验证）**：102 张（N01–N71；每张来源对应同名方案报告）
- **收口验收与演练**：0 张 —— 

配套文件：`cards/<卡号>.md`（执行说明：现状/目标/UI 整改/开发步骤/交付物/verify 清单）、`checks/`（dbq.sh、page_probe.mjs、check_coverage.py、check_all_nodes_runtime.py）、`_build/`（facts_nodes.json、special_cards.json、gen_cards.py、q1_matrix.json、pages-all-nodes.txt）、`_drill/run_drill.py`、`04-执行记录/`（演练与验收报告）。

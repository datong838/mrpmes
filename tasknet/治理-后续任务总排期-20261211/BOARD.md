# BOARD（自动生成，勿手改）

> 由 `gate.py render` 生成于 2026-12-13T17:25:51。**唯一执行入口是 `board.json`**，本文件只是视图。

进度（分两类，别混着看）：

- **机制**（GOV-*）：本板无机制卡
- **开发**（其余）：**51/52** done —— 历史已办 0 项，本次待办 1 项，0 进行中

> 合计 51/52。机制做完不等于业务做完。

| id | 批次 | 状态 | 子项进度 | 标题 | 下一步 | 依赖 |
|---|---|---|---|---|---|---|
| S1 | 甄别 | done | — | 全站编造编号甄别（只读）：211 个文件含 XX-20YY-NNN 式编号，先判真/半真/误判再分批改 | 探针：先统计 211 个文件的目录分布与编号出现频次，再按高频编号（PR-2024-0001 17 次 / SC-2026-026 13 次 / PO-2026-26 13 次）逐个查真库 | — |
| F1 | 修 | done | — | 结算页五个 CasePanel 逐条核：sourcePreparation GR-701/DEL-801/DEL-802/RET-811/PR-821 + initial 默认 200.000000/1200.0000 | 探针：先读五个 Panel 与 sourcePreparation 的全部写死量价，再确认 legacy.full.sailBillDet 里有哪几列可用（列名先查 information_schema） | — |
| S3 | 甄别 | done | — | 四项调研（只读）：工作页静态 / 消息协同 / 登录人员与组织 / 腾讯IM群建设 | 已完成实测，写报告并关闭 | — |
| O1 | 甄别 | done | 7/7 子项 | 组织-岗位-人员模型定版：真值三层（department46/position80/employee4030+employeeStation1276）+ 设计25角色作视图层映射表 | 子项已登记，按 i0→i6 逐项产出 04-执行记录/O1-组织岗位映射表.md | — |
| F10 | 修 | done | 2/2 子项 | 工作页 #/ 接真组织/岗位/人员：roleHome 零请求改吃真端点，25 角色降为视图层 | F10 已收口；下一步 F11（先修 SessionPreview.tsx:64 groupRoles 未 import 白屏） | O1 |
| F11 | 修 | done | 5/5 子项 | 登录人员 #/page/session-preview：先修 groupRoles 白屏（SessionPreview.tsx:64 未 import），再 4 条硬编码改全量在职 3,460、岗位吃 position 真表 | F11 已收口；下一步 F12（12 群全建） | O1 |
| F12 | 修 | done | 12/12 子项 | IM 12 群全建齐（前端 roleChatGroup 12 key = pilot-groups 12 条）：成员自定、程序建群、回写 group-map，不再报批 | F12 已收口；下一步 F14（结算沙盘按 F13 矩阵整块替换） | O1 |
| F8 | 修 | done | 4/4 子项 | 全站扫「fixture 已空壳但消费点未判空」并兜底：D1 只修 1 处，同类是白屏级风险 | 已收口：23 处空壳 fixture / 47 个消费点逐条判完，2 处崩风险兜底，扫描器留作防回归 | — |
| S2 | 甄别 | done | 5/5 子项 | 344 页逐页结案（只读）：344 路由 / 335 组件 / 结案 342 行 × 13 列（9 自动 + 4 人工），4 把尺子含业务数字自洽 | 先改 build_dossier/audit_runtime/audit_onscreen 落盘路径到 evidence/audit，再补 13 列表头与 4 列人工回填（8–12 批） | — |
| F6 | 修 | done | 4/4 子项 | 138 文件三件套清理：写死人名45 / 写死日期45 / DRILL试算51 / 「未接入主数据」25（去重138） | 卡级 verify 修正（人名模式已清零+DRILL 上屏归零口径）后 close | S2 |
| F2 | 修 | done | 3/3 子项 | 类自证文案逐条判：49 个文件命中「演练/演示/示例数据/样例数据/不代表实际/非真实」，业务提示保留、免责自证删除 | 已收口：49 文件判定表在盘、6 类免责自证清零、真边界与注释类全部保留；数据层缺口（未接入主数据 36 行/25 文件）已登记 F19 | S1 |
| F7 | 修 | done | 3/3 子项 | /page/master-imports 接真端点：C2 遗留页，现用 synthetic fixture | 已收口：端点接真库 12 项读数、页面删除 943 行合成 fixture 改只读真库 + 逐 tab 空态写明缺项；待真库补齐模板/草稿写入端点后再开放办理动作 | — |
| F3 | 修 | done | 4/4 子项 | 规格草稿会话不再 uid() 自造单位：specDraftSessionModel.ts:29 造 um/温差单位与 COATING_UM 定义，真库 uom 53 条可用 | 探针：读 specDraftSessionModel.ts 全文，确认 units/definitions 的全部消费点，再确认 spec-masters 返回的 code/dimension 字段能覆盖哪些 | — |
| F4 | 修 | done | 4/4 子项 | 终端治理「仪表 1 台」是 LEGACY 锚点不是真表：energy_meter 全库仅 1 行 LEGACY_DEFAULT_energy_meter | 探针：先查 records_data 里 pubsbxx 100 / temp_sbxx 82 是否含 LEGACY 锚点，再定拆分口径 | — |
| F5 | 修 | done | 4/4 子项 | 改进事项责任岗连真员工表：ACTORS 是 ROLE-* 虚构键，employee 有 4,030 行真员工；DUE 表单初值清空 | 探针：查 employee 表结构确认有无 department/post 字段，再定筛选条件 | — |
| F9 | 修 | done | 4/4 子项 | 按 S2 结案表四组消耗 161 待办：53 双问题 / 14 仅上屏 / 92 仅零请求 / 2 回查不到 | 四组处置完成（g1 45/g2 12/g3 96/g4 4），check 后 close | S2 |
| H1 | 挂起 | done | — | engineeringBundle 73 处半真：5 个 localEngineering*.json 充当事实源，受 W2 route_revision 粒度重构约束 | 需要你决策：等 W2 还是先清。 | — |
| H2 | 挂起 | done | 3/3 子项 | 文件责任岗显示姓名实测做不到：22 份文件 publishPerson 全是 0574，与 employee 4,030 行零匹配 | 读 wikiDraft.tsx 发布人列与 documentJourney.tsx:217 的渲染分支，确认注释加在值非空时 | — |
| H3 | 挂起 | done | 4/4 子项 | C5 五个事项骨架（CASE-P/T/C/X/R/S）整体下架：会连带 15 个办理动作失去骨架 | 读 caseModel.ts 全部 initialCases 消费点（caseModel.ts:3 import + 后续 state 初始化），确认空集合不会让 15 个动作崩 | — |
| H4 | 挂起 | done | 4/4 子项 | R3 InspectionStandardsWorkspace 4 个 cases 的 UI 是不可达分支，只清了数据没删结构 | 先跑一次 render_click /page/inspection-standards 确认默认分支正文含 4 个 case 标题（推翻 R3 的实证） | — |
| H5 | 挂起 | done | 4/4 子项 | inspectionModel 5 个场景仍是本地流程模型（R2 遗留）：真库 inspection 仅 1 行 LEGACY、inspection_result 0 | 先核 5 场景在页面正文确实可见（render_click /page/inspection 抓 5 个标题） | — |
| H6 | 挂起 | blocked_user | — | 协同与任务链路设计：老库无协同实体，按新系统设计哪些业务节点要走协同步骤 → 转独立专题 | 需用户决定：是否开独立专题板（建议放在本板之后的下一步计划） | — |
| F13 | 甄别 | done | — | 结算合成沙盘探针（只读）：5 类 Case × 真源可得性矩阵；sourcePreparation.ts 14 个 source 对象整块合成，不可局部清初值 | 先查 legacy.full.xsjsdml/xsjsdnr 真实列名（jsonb 键全量 group by），再定每类 Case 的承载表 | F1 |
| F14 | 修 | done | 5/5 子项 | 结算沙盘按 F13 矩阵整块替换：有真源接端点 / 无真源整块空态，inspectSelection 校验链整体降级 | 已收口：5 类接源端点 + 3 类空态 + 14 个合成对象移除 + 校验链降级 + 双端 tsc/运行时验收全绿；剩 4 个执行沙盘（固定总额/多接受/无量服务/接受报价）已登记 F18 | F13 |
| F15 | 修 | done | 4/4 子项 | inspectionModel 5 场景同口径替换：inspection 仅 1 行 LEGACY、inspection_result 0 行 | 等 H5 拍板转正后开工 | H5,F14 |
| F16 | 修 | done | 3/3 子项 | 源码死数据清理：未上屏但仍在 import 链的合成文件（remainderRecords.ts 2,258 处 DRILL- 为样本） | i0 全量清单（synthetic 标记 grep + import 链分析） | S2 |
| F17 | 修 | done | 3/3 子项 | 写死业务数值清理：138 页 595 处（初判精度 40%，60 页同单位多值，119 处断言句） | i1 先处置已证样本 material-consumption，i2 hedge-closing，i0 台账随施工滚动记录 | S2 |
| H7 | 修 | done | 4/4 子项 | employee.name 明文凭据清理：工号 161004006 的 name(73 字) 含登录密码+银行卡号 | 先备份整表并抽样确认脏数据形态 | — |
| H8 | 挂起 | done | — | 结算「已结算历史」无源：老库无结算单↔来源行回指表（xsjsdml 2 行/xsjsdnr 16 行） | 等 H6 协同专题或结算域新设计时一并处理；本板只登记 | — |
| F18 | 修 | done | 4/4 子项 | 结算页 4 个本地执行沙盘整块降级：固定总额/多接受绑定释放/无量服务/接受报价，仍在本机内存伪造成财务单与回执 | 施工前先把 check-f18.py 的 i0~i3 判据写实（逐面板：造了什么→改成什么→运行时看到什么），再动手 | F14 |
| F19 | 修 | done | 4/4 子项 | 「未接入主数据」背后是数据层缺失：25 个 pages/d 文件写死客户/产品/价格/单位（真库 business_partner 648 / item 6,497 / uom 53） | 开工第一动作：写 check-f19.py 的 i0 判据（25 个文件写死字段清单在盘、每行标真源表或判无源） | F2 |
| F20 | 修 | done | — | business_partner.customer_enabled 演练库全 0 补迁（正式库 34/187，迁移标志位遗漏） | 先备份再事务回填；正式库对照清单以 code 对齐 | — |
| F21 | 修 | done | — | material_requisition / product_yield_standard 表未建（42P01，两页端点如实报错） | 调研完成收口：要料域 9,408 行真数据可后续建表补迁；成品率标准需业务口径，归 H6 专题 | — |
| F22 | 修 | done | — | material_requisition 建表 + materialNeedDetails 9408 行补迁（F21 调研结论落地） | 先看 materialNeedDetails 完整字段与 material-requisition 端点期望的响应形态，再定表结构 | — |
| F23 | 修 | done | — | W2 route_revision 粒度重构：16,661 条一工序一路线 → 1,386 条路线 × N 道工序 | 演练库执行（备份 → 0012 DDL → 数据事务 → check-w2 4/4） | — |
| F24 | 修 | done | — | 工程路线编制接真实 route_revision/route_step（前置：参数定义实体建表） | 等参数定义实体与业务口径 | — |
| F25 | 修 | done | — | 检验页弹层残留：假检验单/假计划/假仪器校准/假样件号/写死时刻（约 34 处） | 先查每类假号的真实源，再逐处改文案 | — |
| F26 | 修 | done | — | P1-P6 验收期统一整改：LEGACY不展示+假工厂清零+分页/行高/排序全站统一 | 立卡后按序执行 | — |
| F27 | 修 | done | — | P7 岗位统一：0299改名车间工种+41岗归位+org-catalog扩档14组+在线维护通道 | 立卡后执行 | — |
| F28 | 修 | done | — | P7 AI辅助核对通用模块：可插拔增值模块（DeepSeek provider+真库上下文+群聊联动） | 等F27完成后执行 | F27 |
| F29 | 修 | done | — | P8 熟练度接排程：schedule/candidates 增每工序熟练人选（daily 近90天口径）+ 派工界面展示 | 端点实现+前端展示+判据 | — |
| F30 | 修 | done | — | P4-N 命名消歧：page-kind legacy→common-style、visual→prefixed-style（243 处 CSS + 3 处 TS 打标） | 实施+判据 | — |
| F31 | 修 | done | — | P1 数据层治理：7真人回填(5570报工归位) + 634单人反查 + 2366拼接串降级 + shared_labor_group 拆组 | 先备份再分步执行 | — |
| F32 | 修 | done | — | P8延伸·派工单读数页熟练度徽标（skill90d同F29口径）+ AI模块三修补登 | — | F29 |
| F33 | 修 | done | — | P10 全站写死业务数字动态化：workbench-facts 唯一真值源 + 95 处 A 级清零 | — | F31 |
| F34 | 修 | done | — | B 级残留收口：153 处「0 行/0 条」断言 + 口径条数走数组长度 + 合成案例值标注 | — | F33 |
| F35 | 修 | done | — | P11 我的工作按人按岗还原：登录锁岗 + my-work 真值 + AI 提示词按人 + 在岗只计在职 | — | F34 |
| F36 | 修 | done | — | P12-0 待办底数：未交订单 5,369 / 有排产 1,345 / 无排产 4,024（真数，不造假待办） | — | F35 |
| F37 | 修 | done | — | P12-1/2/3 派工落库：dispatch_order/item（派到人）+ 候选/派工/待办/完工四个端点 | — | F36 |
| F38 | 修 | done | — | P12 收尾：计划员岗位、派工开单 UI、改派撤销留痕、跨班组拦截、派工只对车间一线 | — | F37 |
| F39 | 修 | done | — | P14 AI 核对真干活：按岗位装配可逐行核对的业务事实（采购/计划/车间） | — | F38 |
| F40 | 修 | done | — | 企业管理（最高权限管理岗）→ROLE-25 + 刘海峰兼任 + 最高权限可跨班组派工 | — | F38 |

## 停滞

- 无

## 最近事件

- 2026-12-13T16:33:03 · F38 · check · pass=True
- 2026-12-13T16:33:03 · F38 · close
- 2026-12-13T17:22:51 · F39 · add
- 2026-12-13T17:22:51 · F39 · start
- 2026-12-13T17:23:43 · F39 · check · pass=True
- 2026-12-13T17:23:44 · F39 · close
- 2026-12-13T17:25:34 · F40 · add
- 2026-12-13T17:25:35 · F40 · start
- 2026-12-13T17:25:51 · F40 · check · pass=True
- 2026-12-13T17:25:51 · F40 · close

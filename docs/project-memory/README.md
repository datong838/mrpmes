# 新MES项目记忆入口

现行业务设计MEM-0518；可视化建设VIS-0001。多端视觉交互规划已获用户评审通过并授权动态HTML持续执行；原详细方案与真实运行验收仍按各自状态记录。未授权正式MES后端、建库、部署、迁移或真实业务操作。

先读根HANDOFF.md、AGENTS.md，再读[当前摘要](00-项目记忆摘要.md)、[下一步](01-当前状态与下一步.md)、[检查点](03-跨轮次交接检查点.md)和[10准确选择](10-当前设计状态.json)。按02决定/05索引定位本次领域，必须回到原详细正文；路径/指纹/机器展开不代语义阅读。

系统设计入口为[总体00](../system/新MES系统设计/00-新MES产品系统总体方案.md)，Carbon有限补强沿MEM-0518选择；数据库只按10明确选161，不按编号猜新版。旧MES与已选原件只读，发现模型问题先出差异提案。

当前产品视觉与交互稿位于[独立产品设计目录](../产品视觉交互设计/README.md)，实际HTML主应用http://127.0.0.1:8790/#workbench。历史[业务全景与全链路材料](../产品可视化/README.md)及其8765入口继续保留，用作阅读资料，不当最终产品视觉稿；现行[方案导航](../新MES方案导航.html)。

目录分工：`docs/产品视觉交互设计/`为设计总目录；其下`交互原型/`为同一产品的动态HTML页面工程，计划/领域/执行分别保设计依据、交付与验证证据。不存在另一个并列的“产品视觉交互原型”总目录；不要从README标题另建目录或把页面工程理解为业务演示。

四入口只保最新状态，不再追加波次历史。02记决定、06记待核、09记历史，04/05/07登记来源与资产，每波维护费用并重建导航/--check。依据[58机制](../system/新MES系统设计/58-新MES文档与项目记忆管理机制.md)。

VIS270整理前原字节保存在同目录README.history.20261023-VIS270.md、00/01/03同名history快照；此前VIS191前03快照也保留。快照是历史，不能替当前10或扩大完成范围。

<!-- VIS-LATEST-POINTER -->

承cf3e7093，已实际接通参数配置发布原件：profileModel现有保存→工艺审核→工程独立复核→发布，captureProfilePublicationReader→同租户initialSpecDraftSessionForProfile→initialRouteSessionFromSpec(profileReader)→真实LOCAL材料→四稿采用→整包五项校验/送审→发布来源核对。新增只读投影带完整profile member rows、出生origins、固定定义与逐步骤member映射；只由路线原branded reader读取，调用者不能附JSON作来源。材料原发行正文不变，读取时附实际证明；读缓存新增原profile的活权限围栏，撤原读权立即关闭profile/route/material/cohort/bundle。

保可选成员false：候选native_parameter_profile从真实发布成员取required，不再一律true；路线省略可选值仍保完整固定配置成员，source语义核“必填必须有、已填不得越集合”，不把可选项删除或冒必填。明确的摄氏度code/dimension/precision来自原配置单位观察，新增原单位冲突拒绝；不是按数值猜单位。旧独立路线/观察说明仍保原资格，不把观察ID换标签冒正式根。

实际模型接合13项通过：实际保存/两独审/发布、同租户新规格路线、真实member ID/false、四稿送审、只剩方法缺口，另核错成员/缺出生/改required/错租户/错误步骤映射/克隆profile reader/原profile读权撤销及缓存关闸，以及路线不填可选值仍保完整成员。原路线回归10 Schema形状/21反例、原键历史撤权通过（非全JSONSchema/五岗全验）；旧15对应/三缺项历史案例10项核查输出未变。完整构建1348源前后同pin且当前同pin。

浏览器162新独立原件链已实际准备和核对：一工序/完整两配置成员（温度480摄氏度、表面正常，其中表面可选false），七类待对应共11；页面不再报配置缺口，仅一个具名计划检验方法缺正式发布原件/样本单位。已保存桌面截图和下载7.47MB四稿组合原件，四项离线独立核对通过：运输SHA、两实际独审、完整成员/false、严格来源计划接受配置证明仍留方法缺口。截图/浏览器构建为本批接合首版；其后只补可选值省略与源语义守卫，最终13项模型核查覆盖新增差异，未将截图外推窄屏或所有profile类型。原profile核查源保原合成经营时钟2026-10-26，实际本次执行保存/独审/发布，不冒真实企业当日签发。

下一步先接qualityMethodMaterials已有actual_received_fixed_method_projection与localEngineeringMethodTask真实发布proof：需要保实际method row/sample_piece_uom_id/完整SOP/instruments/characteristic/单位、当前控制和活读权，不能把LOCAL SOP计划说明或裸UUID当已发布方法。新独立同父链应从实际profile起，再用createLocalEngineeringMethodTask({specSession,routeSession,bomSession})准备方法、质量材料及cohort混合reader；保所有原件，不从JSON恢复owner。现有planFormalStrict可复用，但必须真实env。随后完整四根/七映射/claim原子发布、同键未知恢复和产品完整分支；不得只把source plan无缺项冒发布完成。

162入口http://127.0.0.1:60142/engineering-withdrawal-check.html?designReview=1&profileSources=1，当前独立四稿待审；159旧同四稿重送审、161旧两步观察来源缺口会话均保。新链不重绑旧源，不把新案例少两缺项称旧两版配置已补齐。8790保原静态快照防HMR，139/155/156/157/158/159/160/161/162保接续，不刷新旧owner。263仍6完成/190部分/67待做、56部分0全验、LOCAL23/27；根全量承接，五模块用户暂停。完整六端25岗及原能力/规则输出知识AI/OPS/开发交付保留，未授权正式MES后端/建库/部署/迁移/真实业务，无上下文压缩。

详[配置接合](../产品视觉交互设计/执行/工程配置发布原件接合-20261101/本轮实际配置原件接合与边界.md)。

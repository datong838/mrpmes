# 新MES项目记忆入口

现行业务设计MEM-0518；可视化建设VIS-0001。多端视觉交互规划已获用户评审通过并授权动态HTML持续执行；原详细方案与真实运行验收仍按各自状态记录。未授权正式MES后端、建库、部署、迁移或真实业务操作。

先读根HANDOFF.md、AGENTS.md，再读[当前摘要](00-项目记忆摘要.md)、[下一步](01-当前状态与下一步.md)、[检查点](03-跨轮次交接检查点.md)和[10准确选择](10-当前设计状态.json)。按02决定/05索引定位本次领域，必须回到原详细正文；路径/指纹/机器展开不代语义阅读。

系统设计入口为[总体00](../system/新MES系统设计/00-新MES产品系统总体方案.md)，Carbon有限补强沿MEM-0518选择；数据库只按10明确选161，不按编号猜新版。旧MES与已选原件只读，发现模型问题先出差异提案。

当前产品视觉与交互稿位于[独立产品设计目录](../产品视觉交互设计/README.md)，实际HTML主应用http://127.0.0.1:8790/#workbench。历史[业务全景与全链路材料](../产品可视化/README.md)及其8765入口继续保留，用作阅读资料，不当最终产品视觉稿；现行[方案导航](../新MES方案导航.html)。

四入口只保最新状态，不再追加波次历史。02记决定、06记待核、09记历史，04/05/07登记来源与资产，每波维护费用并重建导航/--check。依据[58机制](../system/新MES系统设计/58-新MES文档与项目记忆管理机制.md)。

VIS270整理前原字节保存在同目录README.history.20261023-VIS270.md、00/01/03同名history快照；此前VIS191前03快照也保留。快照是历史，不能替当前10或扩大完成范围。

<!-- VIS-LATEST-POINTER -->

承85c4c4ed核方法专用checker前发现旧capture49表布局与当前161有9表不同：旧business_subject宽引用列不能充当前6列，方法formal_subject_kind、规则simulation、命令transport/execution、权限body/authorization及user_role范围列也须保。按10准确161与516来源覆盖另建current161来源快照49表702列，旧capture/schema/历史原件不改。新增纯来源编解码：完整当前列/nullable/UUID/int32/signed64字符串、UTC6微秒及日期、码点varchar、规范base64、serializedJson严格重复解码键/Unicode/精度/预算；拒NaN/undefined/getter/稀疏/循环，JSON字面null用内存carrier与SQL NULL分开，持久化只留wire。28行实际新稿/合同来源往返、49表独立SQL列核对与类型见证、29反例通过；类型见证不等关系/权限/来源完整，wireDigest不冒complete setDigest，checkerPassed/sourceCompletenessAsserted均false。独立SSR核查bundle通过、完整工作树build exit0/1256源前后同，快照--check通过，3新源单独交付。本批未改页面、未发新校验报告/批准/方法或标准；原68绑定工具曾陈旧，重置CUA连接后原68仍实读草稿v2/2份新结果与原27份，已重新标接续，不从JSON恢复owner。263=6/190/67、56部分0全验、LOCAL23不增；Goal active、五模块暂停、备用MD同步未移交。下一将current161 codec接真实49来源采集与受信新角色/13守卫，保持历史Schema按原ID读；SOP准确原发布、window固定算法参数、方法新稿专用校验/独审签发及标准八Schema/五checker/独立T/current consumer仍待，58/59不回填、57未知独立对账仍待。

详[本批核查](../产品视觉交互设计/执行/方法当前161来源编解码-20261030/方法当前161来源编解码有限核查.md)、[执行04](../产品视觉交互设计/执行/04-精简接续摘要.md)、[备用交接](../产品视觉交互设计/执行/交接/国内执行智能体-产品页面视觉与业务术语全量整改交接.md)。

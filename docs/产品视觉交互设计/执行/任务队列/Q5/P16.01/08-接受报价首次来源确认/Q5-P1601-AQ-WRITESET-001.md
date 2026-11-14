# Q5-P1601-AQ-WRITESET-001：接受报价首次确认条件写集接合

2026-10-28，单一问题记录；供方模块5/需求模块4；状态OPEN，未改变已选161/516/517或原Schema。原业务语义明确，不是新命令申请；本域本地合成投影继续，不阻整包。

## 原文与独立复核

115§4明确confirmSources在同外层事务内生成financial line/price snapshot/接受桥/capacity，不另调用bind造成重复；510 P1 R-AV458-7ed712f1e937cfca8766的priceSourceMappings[].acceptanceAllocationIds保实际桥映射。

512 P1 bundle #/$defs/write-set-AV458-7ed712f1e937cfca8766仅六表且additionalProperties=false，是原受保护写集投影，不能直接塞新字段冒符合原Schema。513 P1协议/ protocols/0的conditionalWriteSetAdditions仅debt_valuation_snapshot/evidence两表，physicalWriteSet和writerTableEdges仅六加二；同命令基础写集与源日期内核职责.json亦仅估值补正。两个接受表的边在P1-W02后绑定动作，不能借它冒P1-W01已具备。516 entries214与517 pages32 actualActions0沿该原链，无覆盖补正。

本模块只读Agent核过上述原链，未找到两接受表条件写集/写后Used补正；来源SHA及完整相关条目在同目录回读文件。引用清单不冒所有source全集已验。

## 最小所需材料

P1-W01 accepted_quote条件下：billing_acceptance_allocation真实追加，quote_acceptance_billing_capacity同原snapshot推进；给typed条件写集/实际写者边、同祖先和首次capacity父锚/唯一、写后Used与原R映射接合。保原512六表定义字节；候选差异另外存、待准确采用，不擅改原源或宣称正式runtime。也不要求全新公开Unit/AV。

模块4正在实现独立合成confirmSources内联分配，保完整原B/R及来源强父/量税/原键、no-second-bind。不把本地效果放入原512追加禁止的字段，不称完整typed writer/企业批准/锁内Final已实现。模块5若已有有效补正，请回准确路径/指针/SHA；否则按既有合同做最小接合候选，争议或准确方案变更才升级根。


## 根候选方向与本域追加材料（2026-10-28）

已完整回读根05《精确差额与最小候选结论》及07《根候选制作裁定》。现有来源谓词/容量父根/读取职责已具，有限差额仅P1-W01条件typed写集/Used/精确表边，不称完整来源闭包不存在。缺席/合法初始化及原capacityExpectedVersion须M5候选明确，不伪补0/1；本域当前两cap都是已观察存在的正版本，不冒缺席并发已验。

本域完整两表列/CHECK/FK/唯一映射在《给模块5的完整两表字段映射.json》，列键与161表408/409完整集合断言相等；实际tenant/actor/server时间不由local UUID/业务日充代。独立Node完整前后来源及两批实际合成映射在《独立模型完整来源及写后映射材料.json》，仅材料adopted/runtimeRegistered=false，与实际浏览器原键分开。当前同价50+40及30+60两批7桥/4来源关系；异价2.5/3拆行正常，混配/覆盖不足/共享超量拒，服务首次可满足性仍未闭、不删其范围。

实际HTML已有两任务：同价两批完整B/R，异价首批完整B/R及二批原键22216bcf4a484cabb6658363a2cc13ca not_found保持unknown，没有第二R。材料可供候选离线正反例，不能拿本地模拟当正式typed writer已采用。

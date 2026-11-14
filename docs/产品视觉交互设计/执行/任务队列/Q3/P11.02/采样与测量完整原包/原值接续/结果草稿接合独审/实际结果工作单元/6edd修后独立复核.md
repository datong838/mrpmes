# 6edd 已安装原件读出修后复核

源码固定 SHA256 `6edd9c8d739029945e21a9af8fb05f41b33cade4d777266f077000e9c36a21f2`，起止一致。adc 首观察、原14检查及首轮harness红均不覆。

准确 diff 仅 commands 保留 originalCandidatePacket 和实际安装ID，以及 completed reader 从私有world Map逐ID取实际元数据。无 source/native/末await/CAS/单swap分支变动。原候选体/bytes/hash不改签；当前安装元数据不再用pending候选替代。

17项 synthetic 检查通过：原14控制例全部保期待，仅明确 ABI 的 record.packet 改 originalCandidatePacket；新增原元数据反例、全部Doc/Schema/receipt/archive/snapshot/outbox/intent/definition父关系、返回值变造不污染私仓三项。新视图28 docs/35 schemas、active definition/frozen intent、完整原body/bytes/hash与schemaReferenceIndex逐项对应；27原候选文档及新增规范input实际文档都具有安装元数据。仍明确这不是实际品牌或业务运行。

production硬import负例5项通过：空DTO、准确三字段假lease、accessor、Proxy均在创建owner前拒，getter/trap执行数0。没有真实Root/source/workunit构造成功，也没有未来业务身份分配。

静态文件图91节点314边起止稳定，仅 filesystem graph，非23822实际loaded graph。无新实质红；真实关门代次、actual单world提交/历史、完整来源及权限仍由主线实际接合证明。本轮未调用23822、HTTP、浏览器或新prefix。

结果：unit-6edd-synthetic-first.json、unit-6edd-production-rejects-first.json；固定点与边界：unit-6edd-installed-reader-review.json。

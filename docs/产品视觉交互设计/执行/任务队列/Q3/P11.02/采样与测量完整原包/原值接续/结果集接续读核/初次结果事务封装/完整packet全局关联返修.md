# 完整 packet 全局关联返修（纯候选）

固定源码 SHA256：`c69c2fda4a8d9a7f8f486de66ad991264ad152414992dbec4cfe6243d5f1bb18`。原 5e24 源码、Schema ID 碰撞首红及旧结果保留，不改签。

本轮原 28 项回归及新增 17 项定向检查通过。测试仅使用已有档案数据与明确 synthetic 登记元数据/事务分配；未读取活 owner、未运行业务前缀、未完成实例登记或提交。

实际 Schema 定义限定准确 catalog17 + support17；所有 34 个实际记录逐一核完整 13 字段、URI、base、原来源路径/指针/SHA、正文/bytes/hash/长度、作者及 LOCAL 发行边界。selectedRoleRecords 只允许引用该实际记录，重复引用同一 Schema 合法，两个不同定义共 ID 拒绝。依赖池 Map 安装前也核完整等值。

21 个新业务主身份只取 projectionBasis.allocation 的固定字段，分别防碰捕获的 B/P/M/Q/bundle/admission 所有既有 UUID；不把 C 内合法父引用误作新身份。receipt/event 和 docs/tx/draft 同样防碰，UUID 大小写仅用于身份索引，不改正文。policy 的 nullable header 必须显式存在，不能把缺失补成 NULL。

唯一集合化比较限于派生事实：attemptCoverageIds，以及按 sampleUseId 排序的完整 unmeasuredOrigins。原 B/native/normalized/source 全文与数组顺序、bytes/hash 不变。两种完整重新编装的合法重排通过。

原首 Schema 碰撞逐字输入在冻结 5e24 可复现 33 依赖；当前拒绝该输入（它还缺新完整元数据）。另用完整当前元数据正控，仅改 transport 的 ID 并同步 alias，明确因不同实际 Schema 共 ID 拒绝，避免把缺字段误当碰撞修复。

ABI 及输出字段不变。validateInitialResultPacketCandidate 仍须传入未来 writer 私仓捕获的 expectedRequest；projectionBasis/sourceCapture 不具品牌/权限。攻击者一致改全部纯输入仍不能取得受权或 CAS。未来 writer 必须由自身真实源和原请求确定性组装并比较，实际消费 actualNativeRequest 一次，再同 world 安装。

详细逐项结果见 packet-global-registry-first.json；源码与结果指纹见 packet-global-registry-repair-stable-point.json。完整源闭包注册、正式 139/641、SQL、业务提交仍未由此纯测试证明。

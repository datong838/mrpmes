# P2共同资格根v3接合补充

原RootInstance已能表达共同资格根，但原PreparedPlan的准确入口枚举会拒tenant_write_fence、access_authority_control等共同根。因此“161个克隆定义与原件相等”只能证明克隆相等，不能关闭这处原契约语义缺陷。

本目录基于已封定写前FinalRecheck覆盖bundle，完整替换RootContract-PreparedPlan为主代理当前v3，并同步Stage512LockCompletion.rootSchemaFileSha256一个叶常量。共1185定义：2定义有差异、1183定义逐值不变；160个非Prepared根定义和其余阶段定义未改。原两个目录共16文件保持封定。

阅读顺序：

1. 《v3接合差异常量兼容与真实未决512.md》。
2. 《28准确身份共同根v3采用覆盖512.json》按28原身份查真实Plan、写前复核和根并集配方；七治理final仍指写前FinalRecheck。
3. 《28计划写前复核共同根v3接合512.bundle.schema.json》是自包含新候选；不要只抽RootInstance片段代替完整Plan检查。
4. 《三组共同根不完整计划形状例512.json》给首次计划、期间关闭、计划匹配三个准确入口的不完整Plan；全部不可准入，UUID是离线合成值。
5. 《v3最小定义前后差异及封定指纹512.json》和《v3接合有限核查与常量审计512.json》给前后完整定义、封定SHA与有限检查范围。

v3根Schema原文SHA：d6fc81a356356ff9e075d949288f521ba23fe3ea71543108fefd7eb61107bd1f。

有限核查311项均符合预期，覆盖全部28真实Plan/FinalRecheck形状及不完整/旧常量反例。没有执行数据库，未验证真实根全集、全部writer或实际事务采用，426不减。

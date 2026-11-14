# 实际 LOCAL validate 独立首审

本轮仅审实际五检查器、报告及其私有提交协议；没有调用后继送审、决策、发布，也不代表 P08.02 全包完成。

发现两项真实错误。发布目标曾错绑 compose，已从修后完整 DAG 原件独立确认：bundle、report、五 checkers 都指实际 publish revision（2b3cbe9b…175b），原首红保留。

新增业务首红尚须修后复核：由真实生产链建立 33 材料、质量稿、四稿及 compose 后，每组同一特性列出 required 区间 [1,2] 与 [3,4]。真实 criterion_resolver_policy 为 all_applicable_v1 / reject_conflicting_criteria；227《固定引用工序参数与多来源质量标准完整处理》§5 明确多来源判据 AND，数值取最大下界和最小上界，下界大于上界为无解。实际 quality_standard、report 却均 passed，reportCurrentlyUsable=true。这里未伪传 source/current/passed，也未篡改私有报告。首红 JSON/MJS、四份完整源码及完整实际原R无损 gzip 已保存；原字节 36,644,136，SHA256 847fd39626cc96d0dd0cee54a8c2633461e1110ddee1a5eb65cb7a7daee24adb。

在 Lifecycle a4dfc993…c746、Checks 64133ed2…aa73、Validation c6c1a30b…f5f、Implementation bf6ce86e…513e 截点，私有协议定向 13/13：首 UUID 与末 event UUID 角色 ABA、权限及材料来源读权 ABA 均拒且无 report/control 半提交；unknown 未投递不显报告，错摘要和 P1 不解 P2；撤读遮蔽、失写恢复读可取原件但旧报告资格不复活；opaque clone 失 owner、重复原读字节相等、拒后可真实重试。

独立标准库核查 24/24：完整注册 B/R/E、完整 request/input 摘要、七个实现全文 SHA、五算法及各三 Schema 绑定、41 来源原投影、五集合 205 成员、250 全列原行字节及摘要均一致。这些结构结果不能抵消共同无解却通过的业务错误。报告和来源资格仍仅属具名 LOCAL，原 native/M5/SQL、正式批准与转换没有被补成通过。

另存纯诊断首输出九项：启动时 Checks 已变为 6f47899e…e76，不能冒前述旧 pin。其 8 绿、1 失败来自独审构造错误：历史原标准是 lower_only，测试只改上下界却未显式改 range；不把此项报产品红。后续须显式 range 并另存结果。该脚本只读冻结历史输入，不恢复 owner、当前资格或真实报告。

最小修复应真实消费固定 resolver 政策，对同检验组、同特性的全部适用接收判据执行联合解析；至少核数值交集、文本集合交集、布尔冲突及 record_only 分责，不能用逐条合法代替共同可满足。修后需重新生产新报告，保留本次原错误报告和原请求回执。

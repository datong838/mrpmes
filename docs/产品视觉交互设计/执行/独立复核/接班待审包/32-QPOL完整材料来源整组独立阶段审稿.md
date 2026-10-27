# ROOT5 A32 来源阶段独立审稿（修复中截点）

这是来源 reader 的有限源码与合法教学根重签反例核查，尚不是完整 v3 作者段、真实浏览器或材料生命周期验收。未修改业务、作者 expected、原 Schema、记忆、导航或 Git。

## 保留截点

原10项语义反例、2项模型合同自证、3项审批实例同根反例及其原输出均保留。首修后原12项已绿，而3个审批根反例红。二修 reader `b198d322a82083d379ddead2a5e590622d0224eb8e8009686cabe4dcb8340828` 的整组当前源码运行前后 SHA 相同。

`32-QPOL完整材料必要父边整组独立反例.test.mjs` 首跑48项，其中四个测试构造需明确校正：route policy 实际同值、step 误用 approval_id 而实际为 instance_id、source command/schema 使用了同源同值的另一flow。原脚本/输出不覆写，不把这些构造当业务缺陷。新增校正脚本使用实际异值、原 submit 观察2与正确列，并要求每个拒绝反例确实改变 payload。

校正脚本二修后结果48项29绿19红，0构造失败；19红均独立 Node 验证合法教学根签名且 PK/FK/唯一性仍成立。缺/重/额外/跨族替代必要集合、审批同根、原执行时窗口，以及今天历史TTL过期仍可读过去采纳正控已通过。根自己2项必要集合首红单列，不混入本审计计数。

## 仍存在的三类问题（该截点）

1. 原执行 B 只核 draft/binding 两CAS，没有逐值绑定 approvalRef、draftRevisionId、contentDigest、dependencySnapshot 的 id/观察版、validationReportId。变异同步 publish 原请求、receipt.payload_digest 并重算事件链及包签名，仍返回 ok。
2. 完整原 R 未绑定同一原 B 的 idempotencyKey，也未逐值绑定 conversion/subject/draft/revision/binding/key/control 与内容、lineMapping 摘要及 affectedObjects 的实际对象与CAS。Schema 合法不等实际结果真实。
3. publish 事件 after 的实际 resultId 可换另一族对象且重算有效链后仍 ok，因哈希链自洽没有替代原效力与实际行逐值对照。

已向 root/B 提供完整字段映射。后续修复应按准确 selected B/R 与当前161真实列，从实际 raw draft/revision/binding/report/dependency/conversion/claim/trust execution/target control 或 adoption/definition 重建原结果；不新增历史文档不存在的列，不把今天的头套给原 submit2。

## 整字段扩展

为避免每次只补一个示例，新增完整R全字段脚本：两族六flow的 result 每实列、publish before/after 每实列，共新增146项，连原48为194。使用已逐字归档二修源运行，51绿143红，无构造失败。这些是同三类缺口的字段证据，不是143个漏洞，也不与根或作者通过数累加。部分拒绝已由原Schema常量/已有版本核查成立，另有FK阻断项在输出标记 modelRelationsValid=false，不冒独立语义守卫。

完整结果原响应引用保持291及信任/采纳准确合同；privileged 教学私钥仅读取用于本地合法签名，未输出、复制到交稿或接入客户端。完整sources虽可具名合成前置可读，lifecycleSourcesComplete仍为false，不能转称材料检查passed、真实企业签发、native出生或真实collector完成。

## 下一步

待B新稳定源，按原15与校正48/完整194原断言复验；待C声明作者段稳定，独立运行新作者原包、权限、StrictMode与实际同bundle界面核查。最终结论另存，不改本截点。

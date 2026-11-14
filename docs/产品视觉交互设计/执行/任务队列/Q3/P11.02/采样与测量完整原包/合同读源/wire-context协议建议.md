# 六动作纯wire候选接口（仅结构建议）

本文件只定义后续纯编码层需要的显式上下文，不是有效来源实例、准入证明或producer发行。共享窗口期间仅写文档；三个编码文件尚未实现。

`physicalRequest(kind, payload, context)` 的context需要tenantId、actorId、businessDate、reason、key。完整logical B准确常量来自encoding-contracts.json，函数不得补依赖来源，不得在业务闭对象内插入native dependencySnapshot。

`physicalResponse(kind, request, result, context)` 的context需要at（真实完成UTC六位）、receiptId（实际本次command receipt）、requestSchemaRevisionId（原logical schema真实修订身份）、requestDigest、digestRequest（对冻结完整B同步计算的回调）、affectedObjects、sourceUsed、nativeSourceUsed、native137RoleBindings、effectReceipt、effectDecision、diagnostic、replayed。requestDigest必须和digestRequest(request)双核；本地canonical codec须具名，不冒发行摘要字节规范。requestSchemaUri和版本由原准确logical合同读取，不由调用方任意覆盖。

结构候选如下；尖括号是说明占位符，刻意不是合法UUID/摘要，不能当有效准入实例使用。

```js
{
  at: '<实际完成UTC6>', receiptId: '<本次command receipt UUID>',
  requestSchemaRevisionId: '<原logical schema revision UUID>',
  requestDigest: '<冻结完整B摘要>', digestRequest: digest,
  replayed: false,
  affectedObjects: [{
    objectType: 'quality_sample_piece_control',
    objectId: '<真实piece control UUID>',
    revisionRef: { kind: 'cas', committedVersion: '<真实正BIGINT版本字符串>' }
  }],
  sourceUsed: {
    id: '<领域sourceUsed固定内容UUID>',
    contentSchemaRevisionId: '<该固定内容原Schema修订UUID>',
    contentDigest: '<该固定内容原摘要>'
  },
  nativeSourceUsed: {
    id: '<native sourceUsed固定内容UUID>',
    contentSchemaRevisionId: '<其原Schema修订UUID>',
    contentDigest: '<其原摘要>'
  },
  native137RoleBindings: {
    id: '<准确roleBindings固定内容UUID>',
    contentSchemaRevisionId: '<其原Schema修订UUID>',
    contentDigest: '<其原摘要>'
  },
  effectReceipt: {
    kind: 'committed_domain_effect',
    actualReceiptId: '<同一次command receipt UUID>',
    actualResultSnapshotId: '<真实结果快照UUID>'
  },
  effectDecision: 'allowed_domain_effect', diagnostic: null
}
```

affectedObjects必须按本动作原Schema contains/预算及真实提交集合产生；示意单piece不覆盖六动作。可用objectType另有quality_sampling_collection_control、quality_measurement_attempt_control、approval_command_binding，不自动加入固定collection/attempt/outcome。缺任何所需上下文均拒，不用allocate或新UUID代替source资格。

outer receipt与native receipt是同一次command的回执，应使用同一receiptId/key/command/completedAt/replayed。effectReceipt.actualReceiptId绑定本次实际receipt。record.result.originInputReceiptId属于原输入受理，应独立保留，允许与本次不同。内nativeResponse只有status/receipt/result，禁止schemaVersion。完整业务结果落点为/result/nativeResult/nativeResponse/result。

reserve复测与reconcileUnknown的native批准还需实际dependencySnapshot Ref；logical业务批准闭对象不允许该字段。wire纯输出本身无法证明native依赖和source发行；必须把待补义务显式留给来源/事务层，不生成native ready。历史R查询返回封存原R，不调用今天的response factory重算。

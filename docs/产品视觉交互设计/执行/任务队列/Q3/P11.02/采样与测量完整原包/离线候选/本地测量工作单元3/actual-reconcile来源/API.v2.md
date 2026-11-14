# 来源 .2 静态接续

新文件 actualReconciliationOriginalRegistry.v2.mjs；旧39源与其11/11不变。writer/policy/piece/report的.1原角色正文保持；仅consumer adapter为approved-reconciliation-consumer.2。

公开frame不再嵌完整approvalUsePlan，改approvalUsePlanRef：精确planDigest/targetDigest/approvalBinding/validationReportId/dependencySnapshot。真实plan仍在此工厂私有frames WeakMap，verify每次同对象调用独立issuer verifier，再核公开ref；不接受caller JSON造批准。

read/frame epoch与target资格epoch分开。仅observedAt合法单调推进：旧read/frame失效、已冻结target仍可在当前Root/current权/同schema及target-policy窗口内消费；target取证observedAt不改。其他current patch及schema/evidence写均推进targetEpoch，撤权再恢复不能复活旧target。历史target仍只是完整原件读取，不授写。

API函数名、create/projectTarget/两target hook/seal/verify接口不变。最小主线测试须真实批准后推进source/issuer clock，取新计划与新frame；同时核旧frame/read拒、撤读恢复不复活旧current target、过期拒。此新源仅syntax/import和静态差异核，未额外重跑真实source prefix；不移贴旧39的11绿。完整SHA和待验证列表见source-v2-static-point.json。

# BOM双口径读源与验收要点

2026-10-27。只读300/302/436相关正文及formula-bom300十六例，不改代码。逐件原路径/SHA/阅读范围、16原例原文和六项独立Fraction算术在同名JSON。路线继续冻结model34114167/UI20ce6a2e。

300 §3：先把当前BOM节点请求输出量Q换到该节点basis_uom，基准B须正。固定量及per_basis的N是单基准净投入，净量=N×Q/B；per_execution程序已返回本节点总净量，不再乘Q/B。输出单位须等实际投入行UOM，money不是BOM数量。

302 §3要求BOM行固定formulaRevision、formulaProgram(id/programDigest/formulaContentDigest)、formula.binding.2与准确outputBasis。436 §6继续保留双口径、节点/父路径、两损耗算法、精确数及当前准入。新增per_execution必须有独立合成formula和program完整original及实际摘要，不能把已保存per_basis程序改标签冒新pair。历史原件仍按出生版本解释，不按今天program导航重写。

原例及独立精确算术：

|原例|准确结果及防误用|
|---|---|
|B01|B=100件、N=102kg、Q=200件：102×200/100=204kg，比例只乘一次|
|B02|程序已返回本节点总净量204kg：per_execution仍204kg，不能变408kg|
|B03|extra_on_net损耗0.02：204×1.02=208.08kg|
|B04|loss_fraction_of_input损耗0.02：204/0.98=10200/49kg，六位展示208.163265不是中间提前舍入|
|B05|父传208.08kg，child基准50kg、每基准原料10kg：比例4.1616、净41.616kg；不能把根200件冒child量|
|B11|精确(1/3)×3=1；先取0.333333会变0.999999|

这些都是原文合成方案例，不是企业公式等价或运行结果。说明区若使用这组固定教学输入，须明确独立于当前编辑的BOM基准/程序，不将说明数值写入当前需求、报告、evaluation、receipt或库存事实。

验收重点：

- 每个program的formulaRevisionId、formulaContentDigest和outputBasis与对应formula真实原件一致；body的formulaRevision/program/digest/bindingCode/outputBasis整组匹配。只换标签、错formula、错program、交叉摘要均拒绝。
- fixed分支不留formula字段；切换到另一公式口径须同时切准确pair，不复用旧程序假改口径。
- 净量与毛量分开。extra_on_net为net*(1+r)；loss_fraction_of_input为net/(1-r)，后者r=1明确失败。B中仍仅quantityPolicyRevisionId，不加自造损耗字段。
- 每条父路径派生child Q，child用自己的B；共享child可复用拓扑，数量不能只算一次。实际单位换算/规格/用途/政策缺失时不计算有资格结果。
- 未知/无权/截断不填0或1，原key恢复不产生第二评估。原批准consumed/模拟TTL届满与程序当前准入分开，不为使用旧program重新造active批准。
- 精确有理数说明只是教学；当前程序源仍syntheticDescriptor，child仍非完整nested闭包。补两口径不等正式source、137、五角色writer、整包发布或全端验收。

主实现的两个pair及说明算术将在其冻结后另作模型独立复核；本文不预报实现已通过。

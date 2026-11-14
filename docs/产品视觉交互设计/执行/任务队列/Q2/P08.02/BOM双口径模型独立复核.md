# BOM双口径模型独立复核

2026-10-27。只读本域模型、UI和verify-bom-basis.mjs，不改代码或既有红证据。实际运行前后SHA稳定：

- model：`9cfabc8172547cdc8ae70433514c5b25002b4c8c2c73d25ec44aaa8e64f4b0fe`
- UI：`3a8f7f8aa026f577c61ea57281a8908ea0a23d67eb8f608c4f9a55e2ce9941ba`
- verifier：`cb2d33f7c12e3d76db1c4fdc6db5bb7e8175f20229944c16e4ccdb862c4b799c`

独立32项有限Node检查全部通过，逐项在同名JSON：

- 五份formula/program/child完整original的实际摘要逐个复算。两个公式和程序ID独立；per_basis原输入为basis_quantity，per_execution为node_requested_quantity，program绑定各自formula ID/摘要。
- 本地程序系数9.3，B=10/Q=25：per_basis原输出93kg、总净232.5kg；per_execution原输出及总净均232.5kg，误二次缩放581.25kg。没有evaluation/receipt/report身份。
- 只改basis标签、只换formula或program、交叉两种摘要、fixed残留、投入UOM和基准UOM错配八类均拒绝保存和说明，不推进原记录。
- 独立BigInt分数计算对照四组边界，包括B=7/Q=1的误二缩放93/70非终止分数、百万分之一及最大14位六小数输入；分子分母准确，不转float或提前舍入。
- 无效Q拒绝；修订输入为旧稿digest，结果另算新内容；原per_basis历史不被新pair改写；切fixed清全部公式字段。
- source stale阻止保存；撤读取不到原件、解释或历史；仅恢复读可按unknown原键读回第3版per_execution原pair，仍不能靠旧true状态恢复写。
- 新init的全部五次SHA期间路线epoch变化，全部不建owner。
- UI第三选项及“说明不生成计算单据、损耗/child/准入另核”有准确源码定位。

另独立实际运行作者verify-bom-basis.mjs通过：十动作投影有限shape检查、两口径示例、七种交叉拒绝、六种非法Q等。该作者测试与独立32项有重叠，不相加计业务完成。

冻结路线model34114167/UI20ce6a2e未动。本轮无新红。两pair仍为具名syntheticDescriptor；解释仅对当前候选中选定本地程序和用户说明量作精确算术，不产生正式evaluation、需求事实、库存动作或报告。完整节点来源、损耗/child展开、正式程序治理、137/五角色writer、整包和全端验收均未冒通过。

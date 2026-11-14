# BOM双口径增量记录

2026-10-27。按用户最新要求，正常局部进展不逐次发送总负责人；本记录与断点保本模块内，完整模块完成后统一汇报，实质裁定问题除外。

## 本段实现

BOM作者现可明确选择固定量、每基准净量公式（per_basis）、本节点总净量公式（per_execution）。两种公式各有独立本地formula/program ID、完整original及其实际SHA，不把旧程序改标签。原公开B/R和内容Schema未改，仍固定formulaRevision、formulaProgram三字段、formula.binding.2及outputBasis。选另一pair必须所有身份/摘要/口径配对一致，固定分支不留公式字段。

新本节点示例的原输入名为node_requested_quantity，明确是当前节点而非根订单数量。初始化5次SHA期间均重核路线头与权限epoch，不能从源变动期间的旧观察建立作者。

新增只读口径说明：说明用Q由用户输入，B取本BOM基准。程序示例系数9.3；B10/Q25时，每基准程序说明输出93kg再缩放成232.5kg；总量程序直接说明232.5kg，不再缩放，误乘会成581.25kg。只用BigInt有理数约分/精确有限小数，非终止分数保分子分母，不float、不舍入。此处没有正式节点捕获、evaluation、报告或target receipt，不计损耗、不展开child，也不作为正式程序准入。

解释量的修改不写进原B或草稿版本；普通B/R仍只按准确业务字段保存。界面明示“示例程序输出”，没有把临时说明叫不可变原执行结果。

## 验证

- 作者 `verify-bom-basis.mjs` 实际同稿1→2→unknown3；两原pair准确身份/原件摘要、10有限动作投影、7类crosspair/标签/残留/单位反例、6非法说明Q、精确小量与失写读原通过。见 `BOM双口径作者核查.json`。
- 子Agent独立32项通过，含5原件摘要、两pair语义/身份、独立BigInt算术、8类反例、极值/非终止分数、unknown/撤读、全部5次初始化SHA权限变化拒绝。见 `BOM双口径模型独立复核.json/md`；其读源5文件/16原例及Python Fraction对账在 `BOM双口径读源与验收要点.*`。不同检查有重叠，不相加成业务验收。
- 固定当前源码后，模块负责人自己的IAB tab1实际新应用：路线1→BOM每基准1（B10/Q25，说明93→232.5）→选独立本节点程序，说明232.5/误缩放581.25→unknown2→失写仍读回原2。两份实际DOM原B/R保同draft，formula/program ID确实不同；说明Q0显示错误，恢复25不产生新R。原包/文字/截图前缀 `BOM双口径浏览器`。
- `核查BOM双口径浏览器原包.mjs` 对两份实际原包各5投影、content/line、独立内容SHA、原键及旧新digest核查通过。输出 `BOM双口径浏览器实际原包有限核查.json`。有限shape checker不代完整JSON Schema或生产运行验收。
- 原隔离回归通过，见 `BOM双口径后隔离回归.json`。路线冻结文件34114167/20ce6a2e不变。

当前BOM model `9cfabc8172547cdc8ae70433514c5b25002b4c8c2c73d25ec44aaa8e64f4b0fe` / UI `3a8f7f8aa026f577c61ea57281a8908ea0a23d67eb8f608c4f9a55e2ce9941ba`，准确快照见 `BOM双口径当前源码SHA.json`。本段未Git提交/写共享文件。

## 仍未闭合

本地原件仍是明确synthetic descriptor；未物化正式受控程序治理/原批准/当前用途/退役窗、137来源、完整lineCodecRegistry或五角色writer。可选materialSpec、正式nested child全闭包、工程四成员整包、全部端岗、规则/输出/知识AI与其余Q2范围尚未验收。不因双口径可保存和解释就关闭P08.02或完整模块。

# WH-01 暂收实收：五准确身份独立交互包

2026-10-26。默认无props导出`交互原型/src/domains/receiving/ReceivingWorkspace.jsx`；配套receivingModel.js、receiving.css（新增类receiving-前缀）及verify-model.mjs。组件依根已冻结WorkspaceSessionProvider；useWorkspaceReducer保存应用内原事实、结果、草稿及历史，重挂清panel/error/ack/queried，确认不跨路由复活。未改公共文件/记忆/Git，未开浏览器。

## 必须记录的措辞更正

协调分配中“不要暂收冒正式库存”过粗，经本组回原B/R核实并获协调者认可，准确替换为：**receipt.registerTemporary和registerUnplanned可以登记真实隔离实物库存，不是仅存草稿；但实物已到绝不等于数量已确认、质量放行、已定价、应付或付款。** 两准确R均必有inventoryTxnId、goodsReceiptId和receiptLineIds。此更正不改业务方案，只防端面继续沿用错误缩写。

界面五轴逐一可下钻：实物、采购绑定、数量确认、计价scope、质量。事前完整路线和逐步详情、五类独立表单、普通原件/真实来源概要、缺源/每准确动作UNKNOWN原尝试、结果与后继责任均可操作。

三个独立合成示例明确隔离：新计划到货（主量piece/独立重量kg）；新无计划kg（具名限定例外及self/partner货权）；既有posted无计划100kg（补绑定→确认→分scope核价同一后继链）。不把前两张新收货静默替成第三张原单，也不以新的result反填真实共享跨域事实。

[逐身份覆盖](逐身份覆盖与未覆盖.md) / [精确来源](准确来源映射.json) / [浏览器脚本](操作脚本.md) / [有限核查](有限核查.json)。

语法/内存bundle/同一Provider包裹SSR通过，0warning；有意义模型核查通过，脚本可重跑。首次重复发生断言把测试辅助函数复制后的引用当相同引用而失败，已改为核历史/原实物集合不变并重跑通过，非隐藏实现失败。未实测浏览器、SQL、设备、真实并发/政策/ACL，不宣称WH01全部完成或六端获准。

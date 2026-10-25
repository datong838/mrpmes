# 物流交付首工作区：WH-04 发货通知拣配与实际出库

2026-10-26。经记忆10明确路径核MEM0518/完整161/当前516，再核page.actualActions，首个尚未制作的物流工作区准确为WH-04“发货通知拣配与实际出库”：10身份（7主+3子），不是运输WH05。

默认无props导出`交互原型/src/domains/shipping/ShippingWorkspace.jsx`；shippingModel.js、actions.json、shipping.css（新增类shipping-前缀）、verify-model.mjs同目录。依根冻结Session保存原草稿/T、全部notice/closure/carryover/实际delivery与结果；重挂清panel/error/ack/queried，不复活旧确认。未改公共/旧库存盘点采购包/记忆/费用/Git，未开浏览器。

代表主线可实际办理：通知完整创建/修订/批准→stock/native按原通知分批实际出库→关闭原未发许可→新完整草稿承接manual关闭后再授权。100通知发60、关40、恢复新20：旧notice仍无可执行量、closure尚余20；新20实际发后合同实发80/stock20，不能旧40回加再发。关闭不释放原预约、不取消合同或返库存。替代变更另有完整旧B精确关闭+新承接同事务分支。

“拣配”仅本次本地准备核对，不伪新增pick命令。3子身份计件、原量prepare/apply有具体输入示意与准确缺源阻断，本轮没有这三项成功效力；不会用7主线或通用成功弹窗冒全10已完成。

原单据数量/许可、实际物量/预约、质量客户准入、运输签收、商业结算/收款分别可读；无完整后继投影显示unknown。通知许可/预约不是实际出库，更不等客户签收、结算或收款。

[逐身份覆盖与未覆盖](逐身份覆盖与未覆盖.md) / [准确来源](准确来源映射.json) / [操作脚本](操作脚本.md) / [有限核查](有限核查.json)。语法、内存bundle、同一Session Provider SSR及10组守恒/恢复模型核查通过，不等浏览器/运行/全WH04或六端验收。集成与跨域接合归根。

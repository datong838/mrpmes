# 物流交付首工作区：WH-04 发货通知拣配与实际出库

2026-10-26。经记忆10明确路径核MEM0518/完整161/当前516，再核page.actualActions，首个尚未制作的物流工作区准确为WH-04“发货通知拣配与实际出库”：10身份（7主+3子），不是运输WH05。

默认无props导出`交互原型/src/domains/shipping/ShippingWorkspace.jsx`；shippingModel.js、actions.json、shipping.css（新增类shipping-前缀）、verify-model.mjs同目录。依根冻结Session保存原草稿/T、全部notice/closure/carryover/实际delivery与结果；重挂清panel/error/ack/queried，不复活旧确认。未改公共/旧库存盘点采购包/记忆/费用/Git，未开浏览器。

代表主线可实际办理：通知完整创建/修订/批准→stock/native按原通知分批实际出库→关闭原未发许可→新完整草稿承接manual关闭后再授权。100通知发60、关40、恢复新20：旧notice仍无可执行量、closure尚余20；新20实际发后合同实发80/stock20，不能旧40回加再发。关闭不释放原预约、不取消合同或返库存。替代变更另有完整旧B精确关闭+新承接同事务分支。

“拣配”仅本次本地准备核对，不伪新增pick命令。3子身份计件、原量prepare/apply有具体输入示意与准确缺源阻断，本轮没有这三项成功效力；不会用7主线或通用成功弹窗冒全10已完成。

原单据数量/许可、实际物量/预约、质量客户准入、运输签收、商业结算/收款分别可读；无完整后继投影显示unknown。通知许可/预约不是实际出库，更不等客户签收、结算或收款。

[逐身份覆盖与未覆盖](逐身份覆盖与未覆盖.md) / [准确来源](准确来源映射.json) / [操作脚本](操作脚本.md) / [有限核查](有限核查.json)。语法、内存bundle、同一Session Provider SSR及10组守恒/恢复模型核查通过，不等浏览器/运行/全WH04或六端验收。集成与跨域接合归根。

## 根审稿后的原链与时间返修

2026-10-26：close/reopen/change新产生的本地结果按准确R补sourceNoticeVersions（id/committedVersion），保存当次提交版，不以后来的当前版覆盖。close的newDraftId/draftRevisionId/changeId/customerEligibilityArchive明确NULL、新notice行空；already_closed不推进版。reopen/change保新目标draft/T，客户资格完整原档尚未实现，页面明确缺口，不造SHA或用NULL冒必需对象。旧缓存结果若没存原链，保旧快照并提示未记录，不回填猜版。

实际datetime-local同时接onInput/onChange同一处理，模型校验完整日历/时分秒及空值。中文作为手动关闭/库存/原生量主显示，原manual/stock/native和字段身份保副说明。本次不改initial fixture/session键，不重置原历史；组件改动只影响新办理结果和显示。


## 协调者WH04主线核查

2026-10-26 WH04局部集成到#shipping及仓储子导航。根读README、组件、模型、close/reopen/change六原B/R节点；发货原B/R长输出部分截断，不冒全深层已读。浏览器完整草稿100→批准通知（库存/预约仍100）→原事件13:00实际出60（实物/预约40）→手动关闭40（旧待执行0但实物/预约不变）→新草稿20沿原manual closure承接成新notice（旧仍0、关闭余20）→独立新事件14:00实际出20，累计实发80/库存20/预约20；原两T、不可变行、事件键/实际时刻与历史保留。跨盘点导航往返数值保留、临时确认清空。协调返修补原通知本次提交版/新草稿链，关闭的新T/变更/原档为NULL；已关闭不假推进。完整customerEligibilityArchive原Schema/文档/SHA尚未实现，明确缺口不编摘要。日期控件onInput/onChange双同步；Playwright日期fill未奏效后按当前AX原生setValue成功，历史实际保存14:00。7主动作仅部分代表分支，3计件/原量子身份只有缺源阻断，不冒成功；替代/修订/unknown完整浏览器、custody/mixed、多行/允差/全部质量/真实权源及六端仍待。

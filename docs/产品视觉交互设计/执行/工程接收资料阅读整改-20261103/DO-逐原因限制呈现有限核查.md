# DO 逐原因限制办理与剩余责任呈现有限核查

2026-11-05 DO：续同P07.04/SAL-05逐原因限制，104原确认只列所选图纸范围复核，其他合同限制藏在另一页；将原holds只读显示复用到办理区/确认/条件页，所选与其他原因均显示当前open状态，不预测结果或筛掉记录。实际case-release_hold原案3到4，仅第一管理冻结closed，第二管理原因open且suspended；独立case-invalidate_verification仅第一不利核验closed、pendingAdverseSummary=false，但第二管理原因open且suspended，原同意均保留。切第二条原批准拒绝，恢复第一后重查原件才提交。两新原结果UI复读逐字同，普通103原同意逐字同/无工具；104单条权源只读与reader禁用核过未解除权源。125原行为属性同、10参考pin同，解析0/构建0(8.02s)；104确认390 body/client/dialog390，恢复默认。五旧结果沿DN同model/fixture pin证据复用，本批不冒新复读；101/102仅清单续保。完整目标active无预算、全六端及跨域未完成，五旧模块暂停，费用未知。

RegisteredHolds从同一c.holds读取原title/open/reasonKind，不排序、不过滤、不改状态。selectedId与原业务选择使用相同首/次索引，仅展示所选和其他原因；确认显示的是当前事实，未预演解除。实际提交仍原validate/批准/ack/动作，原结果由原reducer产生。条件页空列表另区分完整来源与缺源，但缺源空分支本批仅源检。

![原确认范围](/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/DO-01-原确认仅显示指定原因.png)

![新确认完整限制](/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/DO-02-确认所选与其他原限制.png)

![窄屏确认](/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/DO-03-完整限制确认390.png)

![实际办理后仍保另一条](/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/DO-05-两条限制实际办理后状态.png)

实际原件DO-指定管理冻结解除原件.json与DO-纠正错误核验原件.json分别属于两个独立源，不能拼成同案无任何限制。已办表单禁用、条件页的已闭合/未闭合、历史与原同意同时保留；只读身份观察不授真实IAM。

- Two cases are independent release_hold/invalidate_verification, not same-case continued recovery or complaint403 closure
- Both actual cases remain suspended because second management hold stays open; no engineering/order/production/shipping release
- Single authority hold observed only and reader responsibility checked; no authority release/enterprise IAM claim
- Empty incomplete-source hold branch inspected source only; no fabricated missing owner to exercise it
- 125 existing behavior attrs and10 refs unchanged; no models/fixtures/approval/clock/validation/action changes
- 104390 and103 desktop only; six clients and full SAL-05 authority/eight consumer uses incomplete
- Five earlier104 originals reused DN evidence under same model/fixture pin, not newly reread this batch;101/102 only inventory retained
- Clean tracked source presentation only committed; mixed WorkspaceSession remains unadopted

下一：继续同P07.04客户代表权源声明/核验/独立启用及当前可用性呈现，先读104原单条权源冻结现场和原批准；客户代表能回应不等工程包已同意。当前两案仍各自suspended，不再重放已解除或纠正；原conditional案4两未评价不补绿，403来源缺口保持。DP收尾在既有QA做DN/DO/DP三批回顾，完整263及OPS规则输出知识AI开发交付不缩。

# 同包服务、零额及nullable实现前验收门

2026-10-28。WH01共享窗口阶段1仍未收口，限源只读/文档核查。本文件与JSON是待实现设计及验收输入，不是新功能通过记录；运行模型仍acceptance-order.3有第三红。

完整回读114正文及161三个父表后确认：服务只能在同既有financial_line的amount_only债务补来源，原quote服务范围必须manual_total且无量。service_basis_amount、quote_basis_amount、net/tax/gross各有口径；inclusive quote basis是gross，不能一律令quoteBasis=net。原source单位价quote basis为NULL；未知未读取不能借NULL冒not_applicable。

当前order.3缺完整原quote pricing mode/税basis声明，不能仅凭unitPrice或五维数字推断quote basis资格。下一版须具名原来源模式、不可变来源/政策/算法/适用范围；按真实原模式选择nullable或manual_total分支，并保旧原件。

## 待实现与验收

|门|正常与反例|必须保留的证据|
|---|---|---|
|服务同父|接受financial_line必须恰为bill金融行，同tenant/客户/法人/币及原价税|真实当前source capture和同父比对；错行/错客户拒绝且不新增债|
|金额分支互斥|targetKind=service_debt仅serviceBasisAmount，不得quantity/uom或“1件”|实际B/R、金融计价quantity/uom/unitPrice为NULL；服务有实量须走order另核|
|含税basis|父1130=净1000+税130，A600+B530各原分量和父相等|原报价manual_total/inclusive，原分配policy；非今日税率重算|
|部分与末次|A600原分配分别释放113、226，对应净100/200税13/26，总339且不超credit|两实际原B/R、各累计与双容量，实际第二B版本由第一R读取，不使用设计模板旧版|
|证明适用性|服务无物理返还时，允许[]只能据已读当前条件集确认不适用，不能用空数组冒完整|具名source closure/negative condition；未知有下游则incomplete|
|真实零|原service金额与原净税gross都为0，仍有真实bill/acceptance/credit身份及商业取消完成依据|原零合法原因与非unknown来源；状态/版本变化、成功原键|
|零绑定防重|同tenant/bill snapshot/accept snapshot只一原零桥，释放后原桥保留|新键重复绑定也拒；同键原R重放不新增；不能仅凭used=0判断未绑定|
|零释放防重|原零分配第一次可fully_released，不能无限0 partial释放|第二次新键拒；unknown not_found继续保键；同键found只恢复一次|
|quote basis null|原unit source真实not_applicable时R字段必有且null，不是0；manual_total零则0.0000|实际源与完整R，缺字段/unknown串/错误0归类反例|
|私有head与权限|沿原键查零/正历史，旧P1不清当前P2；撤读压旧头；owner失效不归档bootstrap|原键/原B/R字节、当前head版本；两个独立实例不得借owner|
|等待与确认|本例算法、金额、对象、条件或政策变化必须失旧确认；double execute只单效果|等待期变异及双执行输出，不以组件StrictMode独自代证|
|期间|已完成外域观察和当前写资格分开，关闭期间不授新bind/release|读观察可用但写禁，实际期间恢复必须新准备|
|交互与岗位|会计核原桥，商务核实际取消/接受后继，资金岗独立退款|下一岗受领尚待实现；入口/摘要/确认/异常/回程逐端验证，不以一张窄图冒六端|

## 已核到的设计层事实

五份未执行B模板已用既有有限shape工具逐份核原结构，并各加伪quantity反控拒绝。nullable与零的R属性分支已做有限结构检查，未造完整成功R。Decimal四位算例证实两成员加总守恒、同一A累计释放113+226按冻结原比例恰好消费credit339。它们都不是标准JSON Schema、真实来源资格、批准、运行状态防重或浏览器通过。

JSON中的第二释放模板特意保注明“必须从第一实际R取得新version后再构造”，它仅示互斥字段结构，不能复用旧版本连发。后续实施应生成运行中实际原件，不能把设计模板挪作实际结果。

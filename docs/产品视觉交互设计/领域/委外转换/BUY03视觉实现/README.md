# BUY03 委外协议、发出直交与分次回收：独立代表交互稿

2026-10-26；16个准确人工身份（8主/8子），非BUY04材料转换工作区，不按相同code混并。待协调者实际审读、集成及浏览器验收；未宣称P13或供应域全部端面完成。

入口：`../../../交互原型/src/domains/subcontracting/SubcontractingWorkspace.jsx`，default无props；公共WorkspaceSessionProvider，局部`subcontract-` CSS，沿当前协同窄栏风格。未改公共App/样式/其它域/Schema/记忆/费用/导航/Git；子agent未开浏览器。

## 四个明确独立原案例

|案例|固定原对象与用途|不冒的衔接|
|---|---|---|
|A 新协议/新承诺|完整协议草稿与15参数解释→完整修订→独立批准物化draft→另核发布→新委外承诺完整草稿/修订/全量签发|新签发不是下面既有单库存来源；无任意subset签发|
|B 既有在外单|DEMO-EXEC-ORDER-100，获准100kg；原派出60，原真实已加工20（原负投入全时间及processing receipt）、原未加工40；本地还有40可发；两个直交来源各20|不为演示bind_processed在新发出的来源上凭空补历史加工；原20真实已耗不能再扣|
|C 辅料独立根|DEMO-AUX-ORDER，真实独立100kg库存/协议/公司货权/加工商保管、含价true|含价不是已供/耗用/免费；主料和辅料不相加|
|D 商业独立根|DEMO-PRICE-ORDER-100，原回收80、未履约20；原当前价款1000，真实原成本scope600+400已占1000|不是本轮又回收80；未来current、历史最新及本笔current_pricing分开|

所有DEMO内部符号仅是合成原对象，不是有效运行UUID/注册Schema/真实issuer或批准。独立批准可选“既存有效原件/缺原件”演示，不因阅读勾选或前端变量创造运行授权。无网络请求，无后端或真实库存/费用写入。

## 可实际办理的核心链

- A：准确15参数原件定位；八位协议价、独立能力单位/周期、经营半开窗及含辅料价。修改后先修订，不沿旧T。物化仍draft且不可选供；发布另核独立批准，原物化批准已consumed属于历史。新承诺四位参考价与协议八位价分开，pending价/税为NULL，完整T一次全量签发，无库存/付款。
- B：从真实本地/供应商位置发出；直交create_actual新采购实收credit一次，bind_existing只绑定真实原GRL/sourceBinding/credit全时间且原量仍在，本次created txn/GRL为NULL。每回收分量选择process_now、bind_processed或return_unprocessed。新加工才记真实负投入；已加工绑定不重扣；未加工返还保原lot/原限制，不造新加工group或终点。原料本例hold，仅有具名受限工序用途；返还不变普通可用，新产出hold。
- C：供100→耗30→实返10pending，物理未耗60/来源账70；pending/unknown阻断相关supplier scope再耗、误记反向和再返。补核核原return全部量及全量hold原credit，补到来源60且newInventoryTxnId=NULL，不再收10。另有真实未耗误记证据时才沿原正fact有界反向；库外consume/reverse的inventoryTxnId均NULL。
- D：整单当前未履约恰20才可未来变价。原收80按本例具名税0/同币/kg成本政策，1000→1100→900，当前900/末差−200。已收新商业版可以晚于future current而不切未来条件。降至900仍显示已占1000/超100及两原scope，不冒成本发布/应付/付款已调整。

每个父节点有hover/focus概要；办理前全部路线、任务下钻/返回、当前条件、完整本地输入归档、原结果摘要与历史、缺源/unknown原key恢复均具备。独立案例切换不清原业务。

## 结果与来源诚实边界

准确`page.actualActions ∩ selection516`16项、32个原B/R根及6登记字段见`准确来源映射.json`。物理3+辅料4为`/result`；协议4+新承诺3+商业2为`/result/businessResult`，不能统一解包。`outcome.receiptId`是委外回收业务事实，外层command receipt不是它。

本稿显示的是**已实现业务键的本地结果摘要**：未穷举全部committedBusinessObjects、真实普通质量原件、trusted source/governance/注册Schema及完整wire响应，不以空数组冒已完成全提交投影。界面明确同样提示，具体缺口逐项列02。固定核心的本地摘要由独立保存的core preview实际字节计算，补核保原core；未实现正式固定核心codec/canonical算法，也没有以SHA自证来源/批准。

原完整模型只按memory10选161-integrated516，现行516及517；旧454/467/469/470/474历史“待采用”按当时解释。实际阅读范围见04；正文输出截断处不算全文读透，机器解引用不能替语义阅读。

核查：纯模型16身份代表主线及14组边界、16表单独立SSR/内存打包；不代浏览器、完整JSON Schema、真实并发/权限/服务验收。操作脚本见03，由协调者实测。

# D-Q1-FIN-001：普通核销用途与专用父的接合缺口

2026-10-27；主负责人Q1接管。对应原P17.04/P01.04/P21.08，非新增第264子波；候选差异，未改161或现行原Schema。

## 已证据化事实

现行161 `payment_use_event.origin_kind` 只允许trade_settlement或bill_event，并分别要求真实trade/settlement/payment或bill/event/payment强父。direct_use要求正量且settlement_allocation_id=NULL；settlement_mirror要求正量且该allocation非NULL。use_scope仍是同款/法人/币种/经济用途的当前预算轴，不随换caller key重复出生。

513 payment.allocate/cancelAllocation的protocols5/6列出追加use_scope/use_event、锁原payment/稳定line/use_scope及相关父，并明确runtimeAdopted=false；510两结果purposeChanges为0..500。这些事实不能合起来推出“普通employee或business_partner应付的每次allocation必有合法专用父”，也不能仅因允许空结果数组就删除513已声明的用途守恒职责。

Q5当前演示采用“净allocation+当前direct”保占量，仅为具名本地抽象效果，尚没有能对上161专用父的typed原件。不能用随机trade/bill UUID、null冒存在、把员工写supplier，或改原CHECK来绕过。准确表/FK/CHECK与513原段已在同目录JSON逐项保全。

## 候选处理与下一步

先区分业务条件：真正已存在商品/票据用途时，固定原专用父和同economic_use_key，反向不能释放独立仍成立的用途；普通未登记此类用途的付款，是否应有用途事实、其合法生产者及预算守恒必须在write-set/predicate与原结果之间明确，不能由前端猜。

如准确业务原文确认普通原allocation也必须有独立用途父，最小模型差异候选是增加具名普通核销origin分支和独立origin-allocation父列/复合FK，保留settlement_allocation_id仅mirror角色、保原商品/票据分支原CHECK语义；反向direct仍引用原不可变origin，而不靠NULL撤掉来源。此只是待完整设计和跨域核查的候选，不是当前161已允许，也不能覆盖原付款前的direct用途来源。

如原设计只允许商品/票据的独立用途，则必须明确普通款项结果的purposeChanges适用条件和无此用途时的净核销预算，不能继续把抽象每allocation用途映射成physical use_event。需要同时核510/512/513/514、原业务正文及商品/票据真实源后再裁定，不能只改一个结果数组。

## 当前允许的交付边界

Q5可继续同币/跨币原款、原分配、估值及本地用途设计；必须保此差异，不报512完整collector/161物理writer验收。Q1负责给最终选定的父/typed源/producer/原值映射和反向守恒，不让模块互等。不以真实服务未部署作为原型永远不能收束的理由：后续需交独立可复现的合成原行/源角色及字段闭包，企业部署仍不在本轮。

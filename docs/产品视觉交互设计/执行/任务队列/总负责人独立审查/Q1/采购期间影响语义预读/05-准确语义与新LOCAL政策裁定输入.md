# 采购提交期间影响：准确语义预读与LOCAL政策裁定输入

本轮只读，未创建政策、owner、服务或运行业务。结论不是已发行leaf映射，也不是报告passed。12项所读源起止SHA一致，见04；完整所读节点在02/03，未复制整模型。既有“采购期间需求原文定位”关于缺准确命令已发布leaf实例的有限结论沿用，不扩大成全仓负证。

## 可以明确的业务事实

准确身份是`purchase.submitRequestDraft`，`UNIT515-b8010562e574f88f23666243` / `AV458-87af8b134681142b35dc`。475准确目录`/entries/2`与选择职责`/rows/2`、实际业务及结果Schema对应`/$defs/business.AV458-87af8b134681142b35dc`和`/$defs/result.AV458-87af8b134681142b35dc`。

475正文§3第23–27行明确：create/revise只是材料稿；本命令一次建立真实申请、全部行、待数量核准任务、强主体、转换/claim/映射，状态submitted，不是数量approved，也不耗正式下单额度。转换本身需要针对既有草稿的独立批准，与未来数量核准分责。这里是合同要求的业务效力，不表示准确五角色生产者已经接通；目录的`accurateFiveRoleAdoption=false`保留。

实际写词汇只有`purchase_request`、`purchase_request_line`、`business_subject`、`domain_draft`、`draft_conversion`、`draft_materialization_claim`、`draft_line_mapping`。结果包含真实request/版本、全部lineMappings，`procurementOrderCreated=false`。475正文§6第57–61行明确：允许词汇不表示每次都写全部表，读取词汇不是写许可；其读取目录中的goods_receipt/purchase_order/purchase_demand_allocation不能当本命令的写集。

161现行表60/61保存申请与完整原始需求；283/284/517保存永久转换、逐行强映射及一次物化claim。claim约束“一份草稿只物化一次”，不是费用/付款/成本额度占用，撤销不释放它。表860的需求承接才是批准申请行到实际采购单行的allocate/release事实，不在本命令写词汇内。待数量核准是已声明业务后继；已读合同未给它另一张独立通用task/期间blocker写表，不能自行造出该表，也不能把待核任务解释为没有业务事实。

## 对六个叶范围的有界判断

| 叶范围 | 本命令可证明的影响与未具备的消费资格 |
|---|---|
| inventory | 有申请及需求行；471§2明确申请不做材料预留或向供方下单。本写集无库存事务、余额、预约或估值贡献，不能据此登记库存变动效力。 |
| receivable | 没有客户债权、应收、结算源或当前应收贡献写入。 |
| payable | 请求供方/参考价/币种不是交付、接受报价、债务或付款。本写集无收货、结算、应付或付款事实，不能因“采购”名称猜payable。 |
| payroll | requested_by/生产订单引用不是劳动或工资贡献；无报工、薪酬分项或工资当前头写入。 |
| cost | 513共同协议§成本来源列实际材料、劳动、能源金额分摊、委外回收当前计价、制造费用/经济根连续。请求量/参考价及production_order引用不等这些成本atom或发布头。 |
| general_ledger | 没有凭证/分录/总账当前贡献；永久物化claim不能冒账务claim。 |

上表只排除了所核写集的直接经济消费效力，**没有证明六范围都无关账阻断效力**。一个具名受准政策完全可能把某种待核申请列为关账blocker；必须核实际政策/manifest，而不是从“无库存/无下单”推零scope。

## 期间协议究竟要求什么

44§1第7行固定六叶范围与实际legal_entity经营日历，期间为闭区间；§2第15–19行要求准确command revision的全部实际影响范围、同事务watermark/fence_use，用户不得缩范围；§6第49行仍明确全部命令scope映射和跨期间细则待续。

513`/protocols/0`（WP513-PERIOD）`watermarkWhen.advance`包含三类：真实可供scope消费的事实新增/反向/失效；当前归属/计价/预算/head变化；**具名关账blocker集合成员/状态变化**。无该scope效力且非其blocker的草稿/技术档才不推进。resolver要求可信固定producer按真实branch决定，不能让caller声明影响。正式申请不是“单纯草稿”，需按上述实际效力判，不能套草稿豁免句。

D01–D13不是“十三种阻断业务”。513`/entries/0/currentAndHistorySource`及512`/entries/0/exactCurrentQuerySelectors`实际为：D01期间、D02叶状态、D03所有启用writer准确命令版的需求全集、D04关闭、D05关闭binding、D06重开grant、D07实际grant使用、D08fence使用、D09许可命令、D10许可主体、D11报告定义、D12终结、D13原预检。D03不按当前操作者可见命令裁剪，原预检也不能代本次完整阻断查询。

511`/setPrograms/3`明确每scope按受准blocker checker manifest读真实源；其`unresolved`仍写“六scope实际blocker checker明细/启用writer完整目录必须由当前准确命令版本manifest采用”。这正是当前缺的语义发行实例，不是用D查询存在就能补齐。513跨域`X513-DRAFT`列的是generic草稿生命周期，不列本准确purchase.submitRequestDraft；也不能把它的“纯草稿”边界自动移给本正式申请转换。

## 根可实际制定的最小新LOCAL候选

可进入设计制作，但必须明确标为**新增LOCAL有限业务政策**。推荐先选择本命令的“首次物化、全行尚未数量核准”单一分支，不牵连后续approveQuantity/release/receipt；政策须做以下明确裁定与证据绑定：

1. 精确绑定命令修订、Unit/AV、B/R/实现版本、本租户/法人/经营日历/启用模块、政策版本与有效窗、不可伪造的当前根及独立采纳原件。完整声明真实写集合，不以页面标签或请求方给的scope数组分类。
2. 明确新业务决定：“该LOCAL有限范围内，尚未数量核准的首次申请，不作为六叶范围的具名关账blocker，且不产生六叶消费事实/当前贡献”。这句话需根采纳，**不是从原44/513推得的已发行结论**。若根业务决定它必须阻断，则另行给出具体叶、阻断code、主体、状态谓词、解除事件及归属日，不能先选payable/全6凑通过。
3. 给出与全部启用writer/current blocker manifest相容的完整查询及版本证明。已有更高/准确原生非空requirement不能被LOCAL覆盖。所读集合不全/无权/缺页/新writer未登记/已有冲突时仍incomplete或拒绝。
4. 严格识别分支：新request由本草稿一次转换、全行强映射、永久claim及原批准闭包；每行全部数量核准/商业核准上下文字段均未建立；无需求allocation、order、stock、债务、费用、成本等新副作用。**只验status=submitted不够**，475第27行允许部分行已核准时头仍submitted。未来新增写表/效力必须触发重新分类。
5. 新LOCAL结果需有明确typed的“经政策裁定无期间效力”凭据，绑定原B摘要、真实branch/写集和完整manifest。不能用调用方`[]`、找不到requirement行或裸`not_applicable`冒发行。原`period_command_scope_requirement`一行一个非空leaf；不要造第七scope、NULL行或改原Schema/161去表示零。零结果的政策决议/完备证明如何承载，是本地新增接口设计，而非旧表已有语义。
6. 不凭created_at、need日期、UTC月份猜归属。若新政策引入blocker，须明确真实效力日与B.businessDate/申请日之间的关系，再按实际法人日历取期间；跨旧新归属取完整并集。同key原结果读取只核今天读权，不再次推进水位或重建claim。

这样可从“缺原发行实例”推进到可评审的新LOCAL分类器/原件/完整manifest设计；不要求先部署全企业后台，也不授任何checker/report/approval/正式writer成功。政策未实际采纳和取源前，当前period incomplete不能凭本预读转passed。

## 制作及接合验收最少反例

- 全部未核准正例与“头仍submitted但一行已核准”必须分开；NULL参考价不补0，真实0也不自动生成付款/成本。
- production/maintenance/office/other及production_order_id变化不得按名字自动落cost/payroll；已有他命令原生requirement不能被LOCAL无效力结果覆盖。
- 加入一个真实需求allocation/采购正式行/成本贡献，或manifest新列该申请为blocker，必须使旧分类证据失效，不继续无效力。
- 缺一启用writer/阻断来源页、未知政策、读权撤回、旧manifest/旧branch确认帧不得当空；同法人日界/跨期间变化须用具名经营日历和实际效力证据。
- 同key回放不重算/不增水位；冲突claim与unknown保原请求，不另建申请或换key；失败不得半写申请/claim/period use。

这些是新候选必须覆盖的验收要求，本轮没有运行或声称这些反例已通过。结论限准确源语义预读；根负责最终业务裁定与后续派工。

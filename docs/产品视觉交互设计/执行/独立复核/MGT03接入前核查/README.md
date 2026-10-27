# MGT03接入前独立语义核查

2026-10-27，MGT03-PRE-ROOT。只新增本目录；priceRiskPlan、公共App/shared、原Schema/161、记忆/导航/Git均未修改，未开浏览器或服务。结论为两类P2待根裁定及修复，不代表所有分支已审或MGT03已接入。交稿后本目录与来源转只读。

本轮采用根AGENTS/HANDOFF及父任务独占范围：现行MEM-0518、10准确516/517与161-integrated516，不按最大文档号选源；授权只做合成HTML语义预审。记忆/导航/提交由root统一负责。

## P2 R01：未知结果查询没有绑定原身份和原键，实际重新执行

准确位置：`交互原型/src/domains/priceRiskPlan/riskModel.js:33`建立pending，`:34`查询；`:13`的frame未含pending身份或sequence。start已先调用perform，但unknown只存身份/key/frame，没有冻结其原结果/原执行封套；query第二次直接清pending并调用start→perform，使用当前sequence生成新键和新结果。

复现：initial取reviewer，prepare/read后对price.approveObservation执行unknown；只将pending.command改为hedge.approveTrade，保持业务frame不变，query两次。实际结果：原观察仍pending，TRADE-PENDING变approved，history命令为hedge.approveTrade，pending清空。原“核对未知价格结果”成为另一项有真实独立批准的动作。不是越过该成交本身批准，而是没有证明用户原尝试就是该动作。

同类三个反例：只改pending.unit/av/caller，查询仍成功且被新身份洗掉；只改pending.key，成功回显丢弃该key、重新生成MGT03-ORIGINAL-1；未知record后只将sequence从0改7，会生成MGT03-ORIGINAL-8与TRADE-RECORDED-8。原始状态和全结果见`原行为提取.json`前6项。

影响/适用范围：普通UI没有编辑pending身份或sequence的按钮；这是共享会话/原尝试损坏或接入错配时的守卫缺口，不能称普通用户点两次就跨岗越权。正常unknown两次查询、改原输入后保留、撤权后不显示均通过。但现行517 commonRecovery517明确要求同tenant/准确commandRevision/code/key/bodyDigest查原回执，completed用原B/R与canonical snapshot，不允许依当前状态重构；372第5节同样禁止unknown/not_found授权重做。frame相等不能替代原尝试绑定。

最小修复建议：建立独立冻结本次命令身份、原key、原输入/范围与原响应关联的原尝试记录；查询核完整绑定及当前读取权限，从该次原结果恢复，不能调用start/perform重新出生。坏身份、key、缺原件保unknown并中文说明；只读查询不再分配执行号。不能仅将pending.command与当前tab比对，也不能只加一个可与损坏件一起重写的hash字段冒可信原档。保五项合法unknown能力，不统一禁用。

## P2 R02：自然源防重命中缺真实ID的对象仍成功

准确位置：`riskModel.js:28`。先正常record得到TRADE-RECORDED-1；删除已有`trades['recorded-1'].id`，保持受控来源、外部成交号及全部业务元组不变，再以相同原件登记。防重分支比较body前删除id/version/state/recordedByEmployeeId，因此缺id仍匹配，直接result={tradeId:old.id}。实际sequence从1变2、message success/replayedSource true，tradeId为undefined；JSON结果为`{}`。原事实数未增加，不是多造一笔交易，但“定位原成交”成功没有可追溯对象。

516 /entries/393要求真实trade/subject/external_reference与签收；原envelope428 `domain-response-AV458-27e2063ef9830d8d3f25` result.required含tradeId，说明为待审核真实交易。原型可使用明确演示别名，但不能省略此真实关联。此例同样是已存对象损坏守卫，不是普通表单可删除ID。

最小修复建议：自然源命中后先核真实稳定ID及其原登记/结果关联和当前读权；缺链中文拒绝，不成功、不补造ID、不第二次执行。正常同源同元组换key应继续定位原结果；异义冲突仍拒绝。不要把state固定pending或要求登记后版本永远1，合法独立核准之后仍应能查到原登记对象。

## 实际验证及保留能力

`独立语义反例.test.mjs`实际9项：4绿5红，5红分属上述两类；其中unit/av/caller循环因首项断言结束，三个实际原行为另由提取脚本分别记录。绿项包括默认五任务、敞口normal100/zero0/incompatible120分组、不兼容组不净额、匹配净收益7440/亏损-9060与余2、正常自然源防重、缺源/旧占量变化/报告变化拒绝、同实际员工拒复核、正常unknown/撤权/输入变化。另实际运行原作者有限模型与有限SSR均绿，SSR含真实Provider初始及强展开隐私检查。未做浏览器、真实IAM/经纪/银行/数据库并发。

运行：使用本机 bundled Node 执行本目录test（预期exit1）及原行为提取（exit0）；完整命令、stdout/stderr、来源SHA见`MGT03独立预审原红验证.json`。原红只保留，此后修复应新建修后证据，不覆写本截点。

## 来源范围与未决差异

实际读根HANDOFF/AGENTS、memory README/10/03及执行04；按10定位516准确618入口、517 pages/54五动作及commonRecovery517、fields556—558，模型161 /tables/135 commodity_trade、179 commodity_close_allocation、687 exposure_coverage_view；并核MGT03全部7源码、README/身份字段来源与原作者模型/SSR脚本。106全文、372全文、373相关规则/结果/批准章节，88 API036/072—075、499商品/原回执段定点读，非所有37表codec或全Schema递归验收。

161模型SHA为46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63；517 SHA为43eb7f622d64f1ddebfeaf2c93a9b14a006fa17348ce82c88eda1f6ae598282c。516敞口C01现代373、C02所有者/员工/冻结合约及C03整数手沿现行采用，不能拿旧159缺列反报现行缺陷。作者已明确现代20键为有界代表摘要、未生成161完整wire/真实DocRef/37表collector，该诚实限制不是“未接App”的bug。

372还要求发布businessDate沿scope经营日历与asOf推定；固定例asOf为10月23日而businessDate固定10月26日。当前未见本合成例scope日历原件足以裁定这项日期映射，故只列根源审待明确，不把默认合法能力直接改成拒绝，也不以本预审替父代理裁定新业务字段/日期规则。

下一责任：root复跑两类原红、裁定修复范围；域写者落修后独立复核保原绿与新守卫，再由root源审/接入浏览器。此处没有完成根验或全端验收。

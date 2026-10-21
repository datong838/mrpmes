# 48项事件角色、实际效力原件与消费者设计采用

MEM-0502，2026-10-20。仅方案设计。承501的48直接引用候选，本波实际更新当前设计的准确事件角色、原请求关联、同事务装配和消费者；不是运行部署或业务执行。

## 1. 本轮采用范围

当前选择618入口/613领域单元，仅48事件角色换为准确命令/AV/unit/type；其余570入口、565领域行逐值保持，48行其它四角色及所有其它字段也逐值保持。原请求、冻结业务、来源/guard、当前批准、原真实响应和oneActualReceipt不变，完整领域采用仍187/原余426，G08余54不扣。

501仅原fundPlan.createDraft相合而其它47错配。本波直接错误类型/结果绑定已在当前设计移除；D501只按48直接事件边界及本包限定消费者关闭设计项，不说全域事件、全部来源或运行验收完成。原48错误角色仍在前驱文件与本包historical字段作证据，不能只做全文grep把历史命中当当前未替换。

[当前选择](618入口仅48事件角色修正设计选择502.json)→[613领域协议](613领域单元仅48准确事件边界采用502.json)→[完整193定义](contracts/48-native-event-effect-and-envelope.bundle.schema.json)→[逐项生产者消费者及程序](48生产者消费者与同事务单效力程序502.json)→[导入镜像变化](导入事件镜像逐路径变化与其余字段保持502.json)→[真实物理列](154实际outbox与inbox身份去重物理原件502.json)→[有限核查](502选择角色原字段导入与事件程序有限核查.json)。

## 2. 三层正文与当前请求绑定

每个动作分别有：48真实业务result、48独立effect record、48私有native event、48统一event，加1保护DocRef共193定义。50原response结果分支的字段、required、精度、币、oneOf和分页条件逐值保留。193不是新表或新业务动作。

统一事件显式绑定该入口当前logicalRequest URI、实际wire和真实schemaRevisionId；修正501裸事件没有统一请求元数据的缺口。native事件不冒另一端点响应。effectRecord正文有准确命令/AV/unit/tenant/receipt/真实聚合/时间/result，以及原已冻结request和nativeResponse原档；通过实际登记Schema/摘要/producer/权限加载并核同父，不因DocRef外形相同互认。

x-contentSchemaUri仅是固定内容装载的设计声明，JSON Schema本身不能跨文档自动校验。固定producer/consumer必须验证所引用的实际Schema修订对应本包精确URI/指纹并核真实内容，不能只解析UUID或把注释当执行授权。命令批准和来源准入仍沿未改的原四角色。

独立裸效力先形成并归档，再生成一条事件，效力原件不含自己的DocRef/eventId或完整event摘要，不形成摘要环。原request和nativeResponse不能包含该未来effectRecord。receipt同父/聚合一致/原结果一致是服务事务断言，193结构不冒SQL已强制跨文档等值。

## 3. 装配器替换点与单一业务效力

event_boundary_502是原同本地事务程序的准确输出扩展，只替换emit_event及其serde选择。当前事件角色明确producerProgramId与consumerBindingId为实际设计路由权威；原领域行protocolProgram继续选择原业务处理，不能据此重新走错误的旧事件序列化。处理器保原输入、source、guard、期间和批准后形成原实际结果；装配器直接按新角色发一条event，不先走已知错误的fund_plan序列化，不同时保旧新双事件，也不调用另一endpoint。

事实、真实原回执、裸效力原件和唯一outbox同提交；实际Schema、来源或event生成失败则同事务回滚。纯数据库失败沿原短重试预算与原key，提交未知只对账原结果，不新key再运行处理器。重放原回执只读原档，不重建今天聚合版本或再写event。程序清单是设计采用，不是实际worker/Schema已签发注册。

## 4. outbox、inbox与可恢复消费者

模型154的outbox有真实event_key/type/aggregate_type/id/version/occurred_at/payload；inbox有tenant/consumer_code/event_key自然唯一。eventKey固定evt:+小写规范eventId共40字符，consumerCode固定view502:+24位unit后缀共32字符，均在真实varchar64内。格式正则不足以证明eventKey与eventId相等，固定程序必须逐值核。

aggregateVersion来自真实outbox聚合流语义，按BIGINT字符串编解码；不把它当不可变修订的row_version，更不填1。具体领域聚合须由实际写集/原回执解释，不能让客户端指定表名/聚合或给未发生事实预造ID。tenant路由在同一租户业务分片，时间created_at是记录时刻，不替业务日或事件身份。自然唯一不加时间，不能月初更换分区就重复消费。

48具名消费者仅失效对应有权页面的缓存，然后按当前查询/字段权限重读；不把事件字段直接加减银行余额、库存、工资或再生成费用。inbox先留pending，事务外幂等失效缓存，成功后标processed；崩溃可重复失效，不能重复领域命令。网络操作不放在PG事务里等，来源不可取/无权则重试或待核，不写假0。当前读取须有版本/当前性校验，短时缓存失效延迟不授新业务写。

有投影重建需求时，受准新consumerCode/投影版按原事件重新构建只读投影，不重发银行/打印/通知/导入。读取原档另核当前目的权限，processed也不授之后的无权读取。outbox重复投递与业务只发生一次分开，不承诺消息传输物理恰一次。

## 5. 导入、输出与其它效力不升格

import的effectRecord.resultScope=paged_frozen_batch_result，绑定同一冻结request、nativeResponse/批身份与原hasMore游标；不把第一页冒完整批，也不为凑归档生成未执行行。消费者只失效读取状态，无需靠第一页SUM决定业务。需要完整批统计时通过原冻结批结果接口读全或保持unknown；没有可用完整结果不能报全批完成。这里明确了501“定位完整结果档”的含义，不宣称event内含全批。

资金计划批准/关闭/匹配不发银行；账户draft不等active；output queued和label重打批准不等文件/打印完成；notification记录不等外部送达；套保登记/分配不等交易所下单；主数据批准停用不等已执行。各类事件须按准确命令/AV/unit/type/Schema处理，不能仅按result外形共享动作。

全部事件限authorized_domain_workers，普通页面、AI、Wiki只读当前授权投影；不广播银行原件、工资或导入诊断。Wiki已发布定义的变化只标需按原权重建检索，不把事件全文灌入普通知识库。AI不因看到某事件而再触发正式业务。

## 6. 导入镜像、计数与审查边界

导入目标61、567处置及原逻辑/请求/执行/响应与自然目标身份保持；仅命中的事件镜像按逐路径报告替换，其余字节值不改。总选择和领域目录引用更新到502；不扩大通用导入范围或权限。两个工作流导航仍原样。

有限核查证明准确选择/协议只变48事件、其它四角色不变、原result逐值保持、请求元数据匹配和现行直接槽不再指旧错误原角色；193定义的本地引用另核。没有完整Schema引擎、SQL、并发、运行签发或企业验收，外域其余语义不因此通过。

下一回财务54的纯业务B/result与私有证明分层、154来源根final及七岗输出。D501关闭只指本包事件边界设计，不减少426；全岗位22输出/逐表分区横向路由/十四要求终审继续。

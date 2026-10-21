# 发货七类来源内容与最终守卫详细设计

MEM-0430，2026-10-18。只方案，旧MES只读，不发货、运行SQL或修改数据库。141模型保持854表13208列7725FK、13张按月分区载荷表。

## 阅读顺序

先读363全发货、501的141内容、426政策承诺与429公共协议，再读[7正文候选包](七来源正文141字段约束与阶段候选包.json)、[35阶段逐项对应](35声明到七正文精确阶段与条件映射.json)、[24守卫和装配程序](24守卫逐项公式来源最终重核与结果装配.json)、[实际25表定义](25实际表完整字段键约束与来源归约依据.json)及[本轮自审](430自审纠正与仍未采用边界.json)。本波只补这7类内容，不再生成全部592五角色的相同副本。

## 七类正文各自负责什么

|内容|可信生产阶段|实质字段/依赖|不能代替|
|---|---|---|---|
|source.snapshot|冻结纯业务后由后台捕获|141全部行codec、实际scope/readView、权源、逐scope政策及承诺原档|不是全租户扫描，更不是发货许可|
|final.guard|准备可做诊断，最终同事务重核|完整准备根计划、24具名检查、精确原意图/当前源/校验程序|caller填allowed不产生权限；准备期pass不代最终重读|
|material.source|有界物料来源捕获|424完整共享issue/节点链、全部正式归属、质量联结|当前head不代所有归属组；质量额度不造物量|
|physical.selection|原真实选择与测量解码|逐逻辑/物理source key、同lot/UOM、stock/custody真实对象、群组/片数及实测|不能用比例造kg，未知不能冒native_only|
|stock.evidence|存在真实stock腿时|141真实balance、reservation及维度完整行，全部writer与源覆盖|custody不假返库、不再扣厂内库存；pure custody此正文NULL|
|source.used.cohort|同事务结果组装，提交后才成为证明|实际origin/唯一receipt、原source/guard/material/selection及可空stock绑定|不能准备时引用未来结果；不含父nativeResult摘要|
|source.used.adapter|nativeResult已经完整组装之后|cohort原件、精确nativeResult子投影Schema/digest|不把包含自己的完整response digest当输入|

35是条件声明，不是35个实例。准备7、最终重核2、原输入回显10、后置4、正常强制NULL12。非空23声明归并7正文。回显必须是当次实际使用的冻结输入原字节，不能再次capture今天值。12 NULL是正常发货的noMaterial/preOrigin通用分支，不删除其它命令的合法业务。

## 正常业务与守恒

通知路径真实noticeLine且无假directScope；直发有独立获准scope且无假通知。订单与现货各保原客户、法人、地址、用途条件；“无订单”不等“无客户义务”。全部physical source先展开，合计实际行不超500；超限在准备期说明，不能截断、静默部分成功或每个pick重复页面总量。

warehouse只扣真实stock；custody出实际在手来源，inventoryTxnId可NULL；mixed仅stock部分扣库存。共享原issue、所有custody节点消费者及全部正式归属共同核，当前有效节点量=原基础账+累计正式归属delta。全局原issue总量不因跨节点归属变化。当前基础B=-1、归属+1时有效0不误拒；最终负余额仍阻断。

实物/件数/原量、质量normal或scope、客户工程/信用、通知或directScope、订单承诺各自守恒。同series按整命令合并Q-F-C；同原发货反向与实际获准退回重开共用累计上限。客户退回默认进真实仓库，不恢复原员工节点。政策容差不增加合同/物量/质量或信用。零原量仅有件数属于仍开放的独立计件方案，不能混入本正常正量入口。

## 内容验证和最终事务

document引用要求真实document_revision、content_schema_revision及digest，且固定正文URI、tenant/actor/intent/readView/model/layout一致；contentVerified表示真实内容按合同核验，不是执行权限。本文引用423/424/426实际内容，不只换modelSha。scope覆盖所有需要的表、分片和否定谓词，合法空全集与缺失分别表示；不能以25表摘录代完整读取集合。

24项检查作为固定键对象，不允许少一个或用重复code凑个数。allowed要求checkedInFinalTransaction=true，适用检查satisfied，只有有依据的不适用可proven_not_applicable。unknown/violated不进入正常发货。该对象仍executionAuthorized=false，真正写权来自云端当次事务的授权与领域程序，不接受外部proof作为写令牌。

按423稳定根类别/全PK及实际领域配方重核；50重要根不等全部必要根。新发现更早根释放后重准备，不持晚序根补早序。完整业务、notice/direct履约、承诺、质量/客户、实际事件去重、唯一receipt/snapshot/binding/outbox同提交；不在事务里等待AI、审批、银行或外网。实际立即FK要求snapshot先binding。

## 结果摘要无环

先冻结pure与完整logical（两种摘要分别计算）→141来源与最终guard→冻结private INPUT digest→同一实际领域结果及实际待插身份→cohortUsed（无父结果digest）→完整nativeResult及其精确子投影digest→adapterUsed→完整response digest。

返回副本可标顶层重放，保存原件不改；sourceUsed不重新capture，不把待插UUID提前当存在事实。换command key不绕真实shipment event自然唯一，unknown只原key对账。事件仍独立Schema，不套response的/result读取前缀。

## 本轮自审与仍未完成

自审补三处：实物sourceObject从任意854对象收窄为实际stock balance/custody event；custody/mixed必须有非空共享预算/链/归属证明（无归属也须证明完整空集合）；allowed与unknown或未最终重核不能并存。7新Schema、89直接引用、35声明阶段、25表原定义及8项精确算术只是有限核查。未执行完整Schema引擎、SQL、并发或企业案例。

新7内容合同尚未逐字段装配到原私有父槽。原必需字段的完整去向、深层DocRef实际解码、collector精确配置和全部writer配方继续审，不称整个单发货141入口已闭合，也不从1415/物流72核销7。下一波直接完成该有限装配，不再重写公共封套；之后回政策编制、归属prepare/apply、独立计件与全域整链/十四要求。

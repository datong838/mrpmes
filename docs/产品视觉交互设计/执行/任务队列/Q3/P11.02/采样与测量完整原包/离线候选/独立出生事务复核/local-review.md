# P11.02 LOCAL出生原子工作单元独立复核

本轮仅审本地内存原子机制、公开状态及原包已有字段关联，不改作者代码/旧registry/live。没有将T(transaction evidence)及E(domain event)误作准确transport/private-execution完整角色证明；该角色差额已由另一独审发现，作者另包扩展，不计本轮通过。完整41目标、六端/浏览器/SQL/native均未验收。

## 原轮精确截点与首红

首读unit SHA `086ff16488022b68bf2c673c2716ed89d49a9ac3101bafadff360116a9fb9bf2`；packet `7f33a434b216eaeaa371822a5abdd9ebf85b6bf4100ff87cf3199df86df4be16`；materializer `f77bfbaba4c293b74f2be6a7b8a9cae1491e78c2c244f8b03c29ff49b9a2d469`。起止SHA逐项相等，原文件bytes保original-bytes。为避免作者新角色并行修改导致来源漂移，运行snapshot仅将import改为冻结本包副本/其余绝对依赖，未改任何逻辑；原SHA和运行副本SHA分列。

独立 `verify-independent-birth.mjs` 首27例23过4红，结果与实际输入/状态分别保 `independent-birth-first-results.json`、`independent-birth-first-red-inputs.json`；并非复跑作者26脚本。

| 首红 | 原实际触发/结果 | 缺口及影响 |
| --- | --- | --- |
| hook throw null | execute catch再取x.message导致TypeError promise拒绝 | 失败未稳定归约给调用者；world所有store仍空 |
| hook throw undefined | 同上，读undefined.message二次异常 | 同根；没有部分领域提交 |
| hook throw字符串 | execute返回state但error=undefined | 失败说明丢失，无法向办理者说明失败；没有部分领域提交 |
| 非data event accessor id | 前置uuid验证读getter，safeCopy在总try外抛NON_DATA_PROPERTY，execute promise逸出 | 非JSON提交事件应拒绝，但不能绕过统一失败view路径；world仍空 |

红项归为两类实际错误处理缺口，不宣称提交越权/回滚失效。原输入完整例与world空状态保在首红JSON；throw undefined明确用字符串标签保存，未丢为JSON缺字段。accessor的实际构造代码保在脚本，不把序列化后的普通object冒原getter输入。

## 修后复核独立截点

作者修后另冻unit SHA `2aa9c24ca04b2a31a110eedbcacb7c34ac20a73f2807f8e1a180d2783fca175d`；packet实际为 `b586db5e83b527a7ba7373972d495344d79859ae04914e5fceb661c334386613`，materializer仍f77原SHA。packet与首版差异仅新增对同B/来源/ctx重新materialize并全文比较candidate的防线，已实际diff确认；准确transport/private-execution角色尚未集成。原字节保original-bytes/recheck-*；独立recheck-snapshot仍只改import。作者failureMessage将非Error归约非空文案，并在事件任何属性读取前try safeCopy。

`verify-independent-birth-recheck.mjs`保原27断言，再增Symbol、Error.message getter抛错、Proxy.getPrototypeOf抛错、拒绝event accessor且getter/hook调用次数为0四项：**31/31**，保 `independent-birth-recheck-results.json`。首27/4红未覆，修后输入与错误view新存recheck-observations。没有为消红放宽断言，也没有改作者实现。

## 实际覆盖与证据限度

1. 正常实际world：34领域行、四文档、六Schema、本地archive/receipt/snapshot/outbox/command与origin index同一次替换。检查B/R/E canonical UTF8 bytes→SHA、原key/receipt、archive provider映射、snapshot全文bytes、E/R业务结果、原incoming receipt、collection current resolution、逐件current event/control/root/双状态/typedDetails相符。完整正常原包独立保存normal-original-first/recheck.json。
2. 对十表分别实际faultBeforeTable；不是只检查候选异常：实际worldRevision、十表map、commands/docs/schemas/archives/receipts/snapshots/outbox全空、eventSequence仍0；没有确认history。源registry是预先独立已登记来源，未将其当出生写集要求回滚。
3. first-await真实挂起后：撤读再恢复、end换出换回、原因改回、CAS1→2→1、payload改回、ack取消再尝试确认、refresh，均不能凭值回同样就借旧确认提交；实际world仍空。检查的是epoch/当前帧，不只最终字段相等。
4. 同event并发等待与另一event重入只提交一条command/outbox序号1；callback clone中修改B/key及外部event对象的id/at不能改变捕获原包。普通Error失败清inFlight且新event可正确重试。
5. lost正常已经world提交，但公开仅旧已确认aggregate=null/history空及pending key/requestDigest；原件APIunknown，不外露未来R。offline保持原key，撤读后即使用旧公开state调用原件reader仍forbidden，恢复同owner/query确认同一个实际原包。克隆owner、不同owner无法恢复该pending/original。
6. 返回snapshot和controller为实际私仓入口；所有真正提交与回滚检查都来自运行，不以registered:true/selfhash推成实际状态。未用实际DB、未验证SQL隔离/跨进程、持久恢复、所有并发或性能。

## 结论范围

此冻结轮在错误归约修后，所测31个LOCAL原子/状态/既有原包关联反例未再见未修红。它不包含新准确transport/private-execution角色扩展，不能以此宣称五角色/所有完整原包、P11.02/41整体或正式企业业务已经验收。下一角色实现必须另轮固定新SHA、补准确角色/字节/父链与原子归档验证，旧首证据保持。

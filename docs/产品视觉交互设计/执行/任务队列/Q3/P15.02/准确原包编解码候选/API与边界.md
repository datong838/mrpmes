# P15.02准确公共原包数据编解码候选

本目录独占实现，不改live、原Schema、contracts agent目录、依赖/package或P11冻结文件。没有实际业务owner/worker/新会话/prefix/业务提交。源来自准确合同读核encoding-contracts.json和schema-catalog.json，选定原节点保完整复制，不改变required/closed/ref/条件。custody-codec-catalog.json含六身份各完整B、原生业务R、logical/transport/canonical response/event及引用闭包共42 Schema，原path/SHA/pointer齐全且文件自身SHA在codec硬pin。private execution/旧153来源差额完全排除，execution入口明确拒，不能以公共B/R可验将其洗成兼容。

## 引擎选择与失败关闭范围

实际只读查本机project pnpm、bundle Node，以及系统/bundle Python，无Ajv/jsonschema/fastjsonschema；dependency-search.json记范围，未安装依赖。strictSchema是**受限关键字引擎，不是完整JSON Schema实现**。对42个选定Schema在模块加载时审核全部可达分支（即使本次实例不会走），未知关键字/格式、缺ref、递归ref、未支持dialect/anchor及关键Schema值错误均硬拒，不忽略未知。

明确支持：type（含integer/union）、properties、required、additionalProperties（布尔或Schema）、const、enum、allOf/anyOf/oneOf、if/then/else、items、min/maxItems、min/maxLength（Unicode码点）、pattern（Unicode RegExp）、uniqueItems、$ref（URN/资源和JSON Pointer）、$id、$schema 2020-12、description/title。实际闭包使用清单见schema-keyword-audit。未实现minimum/not/contains/patternProperties/$dynamicRef/unevaluatedProperties等，出现便UNSUPPORTED_KEYWORD，不宣称通用引擎；注解也只在明示集合内允许。

格式uuid按UUID文本全结构、date按真实Gregorian月日/闰年、date-time按有时区的有效日期/时刻。原字符串与所有小数位不改，UTC六位微秒完整往返，不以Date.parse降毫秒。leap second明确UNSUPPORTED_LEAP_SECOND硬拒：本候选不号称覆盖RFC3339所有天文边界。实际原Schema仅format:date-time没有统一六位regex，所以不伪造一个新Schema“全输入只能六位”；实际生产规范化/原时区与精度留档需独立真实来源程序。

strictData拒访问器/Proxy/Date/环/undefined/BigInt/非有限数/不安全JSON整数/负零/非法Unicode/稀疏数组/重复JSON key。decode额外比较原数字数学十进制与Number可再编码值，拒舍入/underflow；int64合同字段一直是精确字符串，最大9223372036854775807保留。输出完整freeze数据，原对象不改。8MiB/128层是明示LOCAL资源上限，超限硬拒。

## API（均不分配任何ID）

- validateCustodyRole(commandCode, role, value)：完整验证，返回valid/errors/原Schema定位；Schema能力缺口/data非法可抛硬错误。assertCustodyRole返回完整冻结数据或拒。role只business/businessResult/logicalRequest/transport/response/event。
- encodeCustodyRole / decodeCustodyRole：完整数据往返。encode返回body/text/bodyBytes/digest/byteLength。编码名LOCAL.MOLD02.exact-json.1，键按UTF8字节序，数组按原顺序。它不是已受准493规范化算法；不得把它的digest暗填真实批准的contentDigest或复签原快照。
- assembleLogical(code, {idempotencyKey,originContext,authorizationSelection,dependencySelection,business})：仅补原Schema固定schemaVersion/AV/code，完整caller资料必须显式供齐。receive渠道仅interactive_desktop；其余五项authorized_assistant也仅结构可接受，不产生真实委派。data consistency另核主/追加批准不重复，不生成binding/report/dependency。
- assembleTransport(code, {commandRevisionId,idempotencyKey,logicalRequest,intentRef})：真实冻结outer intent四字段必须供齐；内外原key一致。不给缺intent造ID/摘要。intentRef.contentDigest只校原格式，不用LOCAL重算代真实来源。
- assembleResponse(code, {receiptId,snapshotId,completedAt,businessResult,sourceUsedDocument})：完整493 posted封套，原生489 R放result.businessResult；sourceUsedDocument三字段由真实调用方提供。没有额外effectArchive字段，因为当前原493角色没有它。
- assembleEvent(code, {eventId,tenantId,receiptId,businessResultDocument,sourceUsedDocument})：固定原event/SchemaURI及createsSecondBusinessEffect=false，不生成event/doc/source ID。prepare/cancel的event是集成通知，其business R eventId/eventKind仍NULL，不冒实物事件。
- assertPublicPacket(code, {logicalRequest,transport,response,event})：逐份完整验证，并核完整logical一致、同receipt和sourceUsed DocRef。其它来源/IAM/批准/CAS/锁/真实原件读取不由数据codec判定。

## 三个内部移库完整B/原生R便利接口

assembleInternalMoveBusiness(kind, completeBusiness, observation)，kind=prepare/dispatch/receive。completeBusiness必须是准确原B全businessDate/reason/payload，返回原完整结构，不投影成薄字段。observation={direction:'internal_move',moldId,controlId,transferId}仅用于**数据相等性附加检查**，不是完整source或grant；调用方仍必须实际读取全部来源。prepare的observation.transferId必须NULL（无未来transfer ID），intent两个库位须不同；dispatch/receive必须同真实已有transfer。

assembleInternalMoveResult(kind, completeNativeR, observation)：完整原R含moldId/subjectId/control/transfer/event/financialEffect=false/technicalEligibilityEffect=unchanged；prepare事件NULL，dispatch/receive真实两腿条件由原叶Schema完整核。结果中的已分配transfer/event/control/receipt全部由调用方实际writer提供，本helper不创建。准备B无未来transfer，与提交后实际R的transferID分责，不能预塞B。其余cancel/correct/reconcile共用全部六role准确验证/组装入口，不私自扩成内部移库便利函数。

所有保护引用“真实”的资格是调用方责任。Schema形状、固定UUID测试值、合法DocRef或函数成功，不证明批准已有效、文档可读、自然人独立、当前root/epoch/CAS、完整来源、真实无未决或同world原子。也不推derived physical chronology/control关系；原事件/发出/接收精确时序及sourceHead当前性仍在主线issuer/writer独立核。本codec不接受caller passed:true补资格，没有产生权限通过flags。

## 运行证据

checks-04：51项有限结构/变异检查，通过且4个实现/目录源码起止一致。六命令均生成完整B/原生R与logical/transport/response/event，并保存full-structural-packets-04.json；三个内部移库返回全对象deepEqual，不是摘要。测试含闭合未知字段、必要NULL、repair/maintenance条件、两腿NULL规则、false、int64上界/溢出、微秒保真、receive渠道、缺intent/dep/DocRef、重复批准/改key/错used、非法日期/无offset、重复JSONkey/escapedkey、getter零调用、lossy JSON数字、unknown/未实现Schema关键词/格式/ref、布尔Schema/oneOf/Unicode长度、不可改支持词汇。

所有fixtures明确是synthetic structure-only UUID样本，不是原实际批准或未来业务实体出生。没有source原件登记、approval链、private execution、实际领域effect、浏览器、全六动作任务或六端运行通过。首次44项中两红是测试no()又套assert.throws的重复预期，产品内部拒绝已发生；首checks-01/原脚本保，另checks-02修harness。随后补数字精度、false ref、Schema元约束与支持词汇冻结，03/04分点保留，不覆首结果。

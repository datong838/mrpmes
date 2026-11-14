# 方法与人员来源：LOCAL 有界作者与受保护读取

固定实现为 `measurementMethodSource.mjs`。它在独立 WeakMap 私仓内实际出生 LOCAL 支持资料、身份观察、限定用途政策、grant、四类材料 Schema 的声明/检查/激活、材料及独立审核事件。它不重签旧 physicalSources duty/readGrant，也不提供物理领域写入、检验提交或放行授权。原 model/Schema/live 均未改。

此实现提供可执行的 LOCAL 证据生命周期；企业 IAM/员工本职资格、正式 161 方法发布父链、真实 SOP 文档发布、SQL/FK、物理同根、完整 sourceGuard 均未证明。`measurementMethodSourceBoundary` 及每次输出保留这些 false。`newLocalGrantVerified` 仅表示私仓内新政策用途资格。不能把模块实例化能力或作者合成例解释为组织已经授权某账号。完整原表、字段及缺口见 `161原表全文与边界.json`，逐个保留精确原节点及 SHA。

## 主线静态 import API

```js
import {
  readMeasurementReceiverContext, verifyMeasurementReceiverContext,
  readMeasurementMethodAdmission, verifyMeasurementMethodAdmission
} from './方法与人员来源/measurementMethodSource.mjs';

const receiving = readMeasurementReceiverContext(receiveReader, 'receive_original_value');
const historical = readMeasurementReceiverContext(readReader, 'read_original');
// 两个真实 grant，同人可独立获准，不能用一枚 token 自切 purpose。
const request = {
  methodRevisionId, characteristicRevisionId, actualMeasurerId, measuredAt,
  valueKind: 'numeric', purpose: 'receive_original_value',
  instrumentId, calibrationRevisionId, uomId,
  numericValue: original.numericValue ?? original.signedNumericValue,
  numericDomain: Object.hasOwn(original, 'numericValue') ? 'nonnegative' : 'signed'
};
const admission = readMeasurementMethodAdmission(receiveReader, request);
// 发布前核同一真实 reader/context/admission；不能用布尔 callback、JSON 克隆自证。
verifyMeasurementReceiverContext(receiveReader, receiving);
verifyMeasurementMethodAdmission(receiveReader, admission);
```

`context` 明确提供 tenantId/siteId/accountId/employeeId/personId/observedAt/purpose、实际新 grant 和 LOCAL identityOriginal。`actualMeasurerId` 必须匹配独立测量人的 employeeId；接收账号、接收员工、物理 operator 均不自动代替测量人。本源不核物理 operator，主线应另核真实物理帧及整条覆盖。

request 为封闭结构，完整 request 冻结并进入私有摘要；两个 numeric 字段是该受保护 API 的额外上下文，不改现代 measurement DTO。原精确字符串按 numeric(20,6) 语法解析成放大百万倍的 BigInt，核特性数域、真实单位/器具成员、当时校准窗口和上下界；不舍入、不使用 JS number。nonnegative 字段拒 `-0`。signed 字段数域须与固定特性一致。NULL 范围界限表示无该侧界，不补 0。UTF-8 原文字节保持。

numeric 的 receive 必须提供 numericValue/numericDomain，非数值不得夹带 uomId/numericValue/numericDomain。read_original 可不提供 numeric 二字段，此时明确 `numericRangeChecked=false`，不能当新原值量程已过。方法要求仪器时，非数值也须提供真实 instrument/calibration 成对身份。

返回 `methodOriginal`、`characteristicOriginal`、`instrumentOriginal`/`calibrationOriginal`（确实不需时为 NULL）、`actualMeasurerOriginal`、`receiverGrant`、`policyOriginal`、`localApprovals`、`sopOriginal`、`calibrationUnit`。特性数域在 `characteristicOriginal.body.numberDomain`。没有便利的 caller 可改授权 flag。

## 作者生命周期

1. `createMeasurementMethodAuthority({tenantId,siteId,observedAt})` 出生不透明 LOCAL authority，当前 161 文件字节每次实核 SHA。没有从 JSON 恢复 owner 的 API。
2. `registerMeasurementSupport(authority,{key,body})` 登记具名支持陈述，purpose 仅 identity_evidence/sop/characteristic_basis/instrument_basis/calibration_certificate；其正文不是已发行 PDF/SOP 修订或企业身份证明。
3. `registerMeasurementIdentity(authority,{key,body})` 登记账号/员工/自然人/有效窗及真实支持原件引用；同账号或员工禁止暗中重指。被观察 UUID 是引用值，不冒本模块创建正式员工或方法身份。
4. `declareMeasurementSourcePolicy(...)` 限定独立 author/reviewer 自然人、接收人/测量人/历史读人集合和时窗；这是新 LOCAL 政策，不从旧物理权限推导。政策登记不冒企业独立批准 issuer。
5. `issueMeasurementMethodActor`、`issueMeasurementMethodReader` 分用途实际登记新 grant，只授政策内身份。author/review 与 receive 只能 desktop 当前可 issue，read_original 另核详细资料读取端和字段。management/deviceSync 不授明细。
6. 每个 characteristic/instrument/method/calibration Schema 按 `transitionMeasurementMethodSchema(actor,{key,role,action,expectedVersion})` 走 declare(0)→check(1)→activate(2)，独立 reviewer 自然人实核；Schema 版本字符串是本地 Schema 生命周期 CAS，不冒业务 CAS。完整 JSON 为 `local-material-schemas.json`，四个新 `$id` 不覆原定义。
7. `registerMeasurementMethodMaterial(author,{key,role,body})` 在活动 Schema 下登记实际不可变原件；`reviewMeasurementMethodMaterial(reviewer,{key,role,referenceId,action,reason})` 追加 approved/revoked/retired 事件。审核人与作者必须不同自然人，不能撤后复活、以新 key 覆盖旧身份。LOCAL review 不是正式 161 approval_instance。

四 Schema 描述有限局部正文形状及若干条件；实际服务另用封闭字段、真实私仓父、生命周期、单位/精确范围守卫。这里没有完整 JSON Schema 引擎或 formal 139 登记。支持资料/身份/政策/grant/审核控制文档由封闭代码守卫产生，`schemaRevisionId=NULL`；其 LOCAL schemaUri 是角色命名，不宣称这些辅助角色已有正式 Schema 发行。

每份材料原件有独立 writer 出生的 original.id/receipt.id、完整 body、bodyBytes、byteLength、bodyDigest、sourceKey=`received/<receiptUUID>`、活动本地 Schema 身份及其三步历史。接收的 methodRevisionId 等是精确引用观察，和 writer 出生 original.id 职责不同。没有为正式 approval/binding/conversion/measurement 分配未来 ID。

`LOCAL.P11.02.method-material-json.1` 明确使用 JS 对象 key 的 UTF-16 lexical 排序、JSON.stringify scalar/escape、数组原顺序、无 Unicode/数字文本归一，UTF-8 编码 SHA256；这是具名 LOCAL 字节规范，不冒原 231 JSON-v1。

## 当前与历史边界

每次读取及 verify 都重新核品牌、当前 read/issue/端/字段、grant/policy/identity 时窗、epoch、材料和原测量时刻。context/admission 还绑定 generation 和 observedAt。推进时钟、任何私仓材料登记变化后需重读；撤权再恢复须显式新 grant，旧 token 不复活。不得跨 await/event 缓存本源的资格结论。

普通 receive 要求测量时已审核且当前未 revoked/retired；历史 read_original 可读当时已审核而后来撤销的原件，仍要求今天的独立历史读取权。有效窗半开，`measuredAt` 与校准当时窗独立于接收时间。此保守 LOCAL 策略不声称替代企业正式撤销追溯规则。`advanceMeasurementSourceTime` 不可倒退；各审核事件只在当次观察时点追加，历史不可覆盖。

`setMeasurementSourceAccess` 是 LOCAL 控制者能力，只接受真实 boolean/闭合字段；`revokeMeasurementSourceCredential` 永久撤某 token。导出的 readonly 材料/历史数组用副本，不会冻住私仓后续事件。

## 实际有限验证

Node 执行 `verify-method-source.mjs ./verification-03.json` 的该次结果为 51/51，起止源 SHA 同为 `3a7cae9e9f1919141bc33df38dd568e5df34ea43c5a331896df16aae376069a8`。脚本保 first 文件，结果路径已存在会拒绝覆盖。

首 syntax 红及首次 47/51 的四条 harness 失败均保原。harness 错把不含 numericValue 的补丁也删去该值，实际先触发配对拒绝；独立更正构造后另档 51/51，未为该四条修改源守卫。后续只增加 LOCAL codec 元数据与 Schema 条件，03 在新 SHA 重跑。

51 项只涵盖本 LOCAL 作者/reader：真实四 Schema 生命周期/独立审核、完整原件字节、双目的、品牌/clone/proxy/accessor、准确数域/精度/量程/单位/器具/人、时点/历史撤销、epoch/字段/端/撤权恢复、稳定 key 与原件不可替换。未跑新的物理 prefix、浏览器、企业批准、SQL 或检验正式提交。`buildSyntheticMethodSource.mjs` 是明确合成资料的可执行出生 helper，不是导入归档 JSON 的业务 owner。


## 按真实物理观察接合的 helper

核心源 3a7 不变。`buildObservedMethodSource(o)`（或 `buildSyntheticMethodSource(o)` 带 `scope`）要求显式：

- scope：tenantId/siteId。
- clock：authoredAt/observedAt/measuredAt/validUntil。各原件在 authoredAt 真出生，随后只单调推进到 observedAt；不能用后生 policy 授权其窗前测量，也不能把测试声明时钟冒墙钟/企业既有发行。
- identities：author/reviewer/receiver/measurer，每项严格 accountId/employeeId/personId/validFrom/validUntil；完整相同元组复用同一真实身份观察，不同元组仍受核心账号/员工防重。author/reviewer 不得同自然人。
- characteristic/instrument/method/calibration：完整 LOCAL 材料字段（见 local-material-schemas.json），去 tenantId/siteId 和本地 supporting 引用字段。没有兜底 methodCode、revision、destructive、范围等默认值。不能直接把 Root 全表的 formal approval 等字段塞进本 LOCAL role；需明示逐字段映射。
- supportStatements：identity_evidence/sop/characteristic_basis；存在 instrument/calibration 时另须 instrument_basis/calibration_certificate。每项是具名的实际 LOCAL 支持陈述全文，可说明真实观察路径/digest与尚未证发行链。无仪器非数值可显式 instrument/calibration=NULL，不能虚构器具/证书。
- numericValue：实际原数字符串；缺项不填示例值，后续 receive admission 会拒绝。

原 reference IDs 精确保留，作者 original.id/receipt.id 独立出生；绝不修改 Root 旧 UUID/正文或从归档恢复 owner。结果始终 `rootBindingsVerified=false`、`rootOwnerAccepted=false`；主线必须拿真实 Root frame 完整核方法 metadata/特性域/单位/作用与物理覆盖，并重核两个受保护来源。SOP/characteristic_basis/calibration_certificate 仅 LOCAL supporting 原件，不能仅 UUID 一致声称 Root 方法正式父链已闭合。

helper 修后 02 为 11/11（仅合成完整输入），SHA `6ab9822ff4af7cfa28c874f81455d3d9cd78eb70e90616e5d5fd62ec6fd4b31b`。此前 helper 10/10 独立首档保原；新增仅完整相同人员观察复用，不改核心。无真实 Root prefix 验证声明。

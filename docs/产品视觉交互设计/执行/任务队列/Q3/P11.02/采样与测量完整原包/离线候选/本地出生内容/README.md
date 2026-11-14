# P11.02 本地出生完整内容与编码

本目录交付纯函数、完整原角色前像、字节与摘要，状态为 `local_content_ready`。这是可运行的新 LOCAL 候选，不是原 issuer 已发行或当前来源准入证明。没有分配 ID、修改旧代码/原 Schema、回写任何行或执行数据库。

## 服务 API

```js
import {buildPhysicalBirthContent,buildCreatedPieceEventContent}
  from './physicalBirthContent.mjs';
const built = buildPhysicalBirthContent({
  collection, // 一行 quality_sampling_collection，snake_case 完整161列
  requirements, // quality_sampling_requirement 完整行全集
  groups, // quality_sample_group 完整行全集
  pieces, // quality_sample_piece 完整行全集
  uses // quality_sample_use 完整行全集
}, {phase:'allocated_before_digest'});
// built.collection: body/canonicalText/utf8Bytes/byteLength/digest/roleValidation
// built.groups: [{groupId,body,canonicalText,utf8Bytes,byteLength,digest,...}]
const eventContent = buildCreatedPieceEventContent(actualCreatedEvent,
  {phase:'allocated_before_digest'});
```

两函数同步、无 IO、不改输入，返回值递归冻结。`utf8Bytes` 为冻结的整数数组；调用端可 `Uint8Array.from(...)`。SQL bigint 必须十进制 int64 字符串，整数列为 int32 数字，NULL 必须显式 `null`，jsonb 必须原 serialized JSON 字符串。所有真实 ID、原收件、审计、实际员工/时刻由调用端已分配/读取，模块不补 UUID、不拿账号替员工、不填当前时间。错误为 `BirthContentError`，带 `code/path`。

`full_raw` 是默认相位，每张表的全部列都必须出现，含自身 `content_digest`；`allocated_before_digest` 只允许 collection/group 或事件自己的 `content_digest` 尚未出现，其它列含审计与本次 receipt 仍需真实明确。传 `undefined`、`null` 代缺失摘要不会默许。该相位是编码服务调用契约，不证明原子 writer 已提交；主模块只在真实候选 ID 和全部真实行固定后调用。原件自身摘要在生成时排除，已有摘要只校验形状，不视为正确摘要证明。

## 原内容角色及真实映射

实际回读231全文、251全文、258全文、268全文，另读203/213的有限 JSON-v1 范围、数据库181和252分组规则。精确 SHA 见 `原文读源SHA.json`；原角色全文与当前161六表原节点见 `physicalBirthContentContracts.json`，全部列 include/exclude 与 JSON 指针见 `字段角色映射.json`。

- 251 L7–9：raw 是完整 SQL 镜像；业务内容独立投影，真实采样/员工/window/原方法控制观察保留，审计另分。
- 251 L21–25：group 保完整真实语义和成员 ID；collection 保全 requirements/groups/pieces/uses，排自己和 group 的自身 hash，保兼容 hash。
- 258 L7–19：每 requirement 的 `method_binding_id` 和 collection 的 `source_input_receipt_id` 必须进入 content.2。group 无单一 binding。原 input receipt 与本次 command receipt 可以不同，本模块不强迫相等；原 input receipt 被保留、本次 command receipt 排除。
- 268 L15–17：当前 raw 类型/显式 NULL/serializedJson/大小写与 UTC6；L23、L29–33仅签 piece-event.details 与 resolution/outcome 两种 content，未签独立 created piece event content。

collection body 严格 `quality.sampling-collection.content.2`，group body 严格 `quality.sample-group.content.1`，没有 local 字段塞进原角色。每个 roleValidation 为既有 fail-closed 有限 Schema 检查结果，非完整标准引擎。父键/PK/unique来自当前161，提供五表之间的复合关系逐项核；外部真实父表、标准来源全集、方法/批准/qualification、真实 SQL CHECK 仍由原子 producer 核。

全源实际 use 不混组物理件数：shared 合成结构为2要求/1组/5件/7uses；independent 为2/2/7/7。每源实际uses须达到原最低样本数，组计划最低数须等各源 max、required须等 OR；实际件数允许超过最低，保原 actual/minimum 双数。只对本地完整出生 cohort 要求每提供piece有use；不是任意历史归档的通用 reader。固定兼容字段及nullable单位从真实行比较，不用客户端 compatibility_digest 当授权。

## 规范排序与字节

规范数组仅在内容投影中排序，不改入参原件：requirements按 ID UUID字节；groups按数值 group_no再ID；pieces按group UUID字节、数值piece_no、ID；uses按requirement UUID字节、数值requirement_sample_no、ID；group两ID列表按UUID字节。固定小写UUID文本次序等于其16字节次序。

实际运行编码版本为 `LOCAL.QLT02.birth-content-json.1`，实现位于 `physicalBirthCodec.mjs`，没有导入 `physicalCodec.canonical`。原203/213/231/251描述了有限 ASCII键、递归排序、UTF8、无空白、拒浮点/重复键/非有限数等；未完整规定所有 Unicode 逃逸选择、孤立代理、资源上限等可互操作细节。本地作如下明确选择，供新 local 运行集中审，不宣称已与所有原 issuer 逐字节等价：

- 普通数据对象/稠密数组；ASCII键按UTF8字节排序；安全整数、bool、string、null；bigint/fixed数必须字符串。数值负零写0。当前输入无 SQL numeric 列，不臆造数量定点转换。
- Unicode scalar字符串不做NFC，双引号/反斜杠与控制字符转义，b/f/n/r/t用短式、其余控制用小写hex；斜杠/U+2028/U+2029保原字符。UTF8无BOM、无空白。拒孤立代理、getter、symbol、稀疏数组、cycle、undefined、浮点、非安全整数。
- 独立 parser 按解码后的键拒重复（包括 `a` 与 `\u0061`），严格UTF8；拒浮点语法/无效UTF8/BOM。键 `__proto__` 为普通own data字段，不改原型。深度100、字节32MiB为具名本地预算。
- raw UTC带offset且恰6位微秒可规范为同瞬时UTC6，保低3位微秒；非法日历/缺微秒拒绝。原 typed_details 已要求UTC6 Z，先按原Schema校验，不能以宽化原角色为代价接offset。
- SHA256针对返回的准确UTF8字节；测试用 Node crypto 独立比对。原候选 reference group 示例的SHA `11f369...797b1`逐字节复现；该例原文自称仅结构示例，不能据此证明真实来源、时窗或发行。

## LOCAL created 事件前像

`created-piece-event.local.schema.json` 的 `$id` 为 `urn:mrpmes:local:q3-p11.02:created-piece-event.content.1`，body版本 `LOCAL.QLT02.created-piece-event.content.1`。它闭合保全部当前事件业务列，`typed_details` 二次解析原 `piece_event.details#/oneOf/0`；排审计 `created_at/created_by`、本次 `receipt_id` 和自身 `content_digest`。保实际操作员工、发生时刻、scope/parent/审批引用/原input及所有明确NULL。

只允许确证在库created：真实0→1、前event/前状态NULL、after available/in_storage、attempt/member/outcome均NULL；原created details保policy/keeper/storage/input/retention，并与行input同父。未知保管不放松原非空keeper/storage分支。不能拿reserve授权当created事实。完整事件ID/控制ID及真实piece/control/批准父链由调用端提供；本函数只闭合前像，不证明外部父关系或政策批准。`originalEventContentRoleExists:false` 与 `issuerIssued:false` 始终明确。

## 有限验证与首红

运行 `node verify-birth-content.mjs`。首64为63通过、1条测试期望的拒绝层次不准；第二68为67通过、同类新增一条。原复合FK比测试预期的选定兼容规则更早拒，始终要求反例拒绝；修正精确错误码后68/68，源码功能未为此放宽。首/第二档、每轮结果与日志保全，不覆首红。

包括完整原角色全字段、排序重排、数值编号、两回执、method-binding、NULL/false/int64、offset微秒、输入不可变、摘要循环排除、完整父键/唯一、编码/parse拒绝、LOCAL全事件及原legacy details拒绝。来源fixture是具名本地合成既有集合，非当前record出生/实际issuer；所有运行前后依赖SHA一致。没有浏览器/发行/数据库/完整原子来源验收声明。

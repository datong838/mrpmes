# MEM-0508 P3：银行、现金与账户安全来源审查

Rules：只完善独立新MES方案；旧资料只读；只写本P3目录；候选、结构核查、运行验收分开。共享正文、项目记忆、状态、索引和HTML由主代理在整波收尾串行合并，本专题未改这些共享文件。

本包核对五银行＋两现金的七个原准确入口，不新增AV、不将两项安全政策作者冒成已注册命令。当前156仍为886表/13793列/8034FK/13月载荷，原502选择与151来源分列；187候选/426待办及财务余54不扣。

## 阅读与产物

先读本篇→[逐入口及安全投影审查](review.json)→[有限核查](有限核查报告.json)。`review.json`保存本轮实际来源指纹、七入口完整503 B/R、504原范围、156真实字段/键、当前/已提交历史/条件分支、固定谓词步骤、guards及真CAS根建议。列出的物理字段是审查码册，不是读取许可；唯有`securityMetadataProjection.allowedColumns`在具名受准安全metadata目的下才是候选白名单，仍不供普通财务raw/DTO/AI/Wiki使用。

实际阅读100/107全文、406相关完整正文复读、407政策/作者/消费与其附件、506/507专题README、七个准确native正文及503 B/R、504七项计划；17安全协议34请求/响应Schema全文解析并核其required/状态分支。完整156元数据全树解析，本专题审查相关账户/现金/23安全/规则表；不据此称886表全业务语义已重读。精确范围及pins以review.json为准；此前工具截断后相关正文另行分段读取。

## 七项原身份

全部FIN-04、interactive_subtask，以下保原身份不重编号。

|入口|AV|unit|
|---|---|---|
|`bankAccount.activateVerified`|`AV460-8f1b8ae58adc280848a7`|`UNIT515-b1d82f298b632238bab18a76`|
|`bankAccount.close`|`AV460-19356e9f8a5ab4da7da1`|`UNIT515-0d73cc17eab68d1183c7ea8c`|
|`bankAccount.createDraft`|`AV460-e8de5ab126162759b3ba`|`UNIT515-74b5c442aaaf633ec8dc9031`|
|`bankAccount.resume`|`AV460-77a8e4b4f28f9da0403f`|`UNIT515-8ce725291d27f9eab1575cc7`|
|`bankAccount.suspend`|`AV460-fe4d3dfe96c00a09a287`|`UNIT515-85f76d88dd9b210a8c0a3065`|
|`cashAccount.create`|`AV460-9010731620946af6869d`|`UNIT515-62d8ac28a42b3f11cd62aeac`|
|`cashAccount.transferCustody`|`AV460-df1fd09f0b0e5dde357f`|`UNIT515-4618a18e3641cd12e8cb4c18`|

## 关键修订建议

1. **管理代码长度冲突**：bankAccount.createDraft、cashAccount.create原native与503 B都允许accountCode至2000字符；156两根均varchar(64)。优先在新契约显式收窄为64并与展示名分离，原归档不改；如必须完整保2000能力，先设计无损原代码与固定管理键/唯一映射差异。禁止截断、无提示失败或只换模型头。准确pointer和两方案在P3-01。
2. **504来源须随156准确补齐**：原五银行只有bank root及资金历史，无法完整解释号码控制、同身份一次绑定、clean证据控制与不可变核验。按本包逐入口专用metadata扩展；别把23表312字段全部放普通collector。23表共287字段只是许可候选词汇目录，并非任一银行入口全读授权；每个入口按状态、核验和必要历史选最小表列，review逐入口另列candidateSelectedColumnNames及收窄规则，25字段留私有；fingerprint_alias整表仍私有。私有组件的实际指纹比较/解密/字节核验结果另受目的与当前头绑定，不凭metadata自证。
3. **关户证明也有秘密边界**：close原externalClosureEvidenceRevisionIds角色为普通文件。包含完整号码的外部原件不能借普通document_revision进入通用raw或AI；须受限证据角色或真实经核验的非秘密证明摘要。仅有文件UUID不证明外部关户事实。
4. **现金根与首次装配**：cash_vault是实际实体，有row_version，但尚不在132根目录；全部现金writer与交接需统一根/完整watermark，真实CAS列为cash_vault.row_version/bigint。create还必须明确display_name及initial custody所需清点、新保管确认、水位文档的真实来源；现B只给openingSourceRevisionId，不能预造三个未来证据ID。503 R仍有“cash_account候选”的陈旧描述，准确位置是finance54-business-and-actual-result.bundle.schema.json 的 /$defs/R-AV460-9010731620946af6869d/properties/cashAccountId/description，需改为真实cash_vault稳定ID。
5. **准确历史与当前授权分开**：旧安全签收、clean、verified、读grant、授权/字节发送是不同事实。原签收可支持原键对账，不能授予今天读取/启用；当前权限/任务/控制/政策/独立批准仍核。future receipt/binding/verification ID不作当前来源。

## 安全协议与政策范围

六号码＋十一受限证据协议保原operation/path/Schema指纹，收件、clean、verified、active效力不合并。begin不先要求未来账户，避免证据/建户循环；seal冻结完整清单，初始parts可真实0，seal必须非空；abort首次仅open且同根竞争；lookup not_found不授权换键。原早期integer版本协议须真实新版本采用精确BIGINT，不只改model标签。

12算法槽逐实际product_algorithm_revision列核，17真实政策FK逐字段核到business_rule_revision及九精确policyKind；API-only登记/生命周期政策另核。安全规则联合根不授全用途，来源codec `.parameter_payload.jsonValue.parameters.settings` 的jsonValue不存数据库。两政策作者只有B/R/完整native候选，尚未注册AV；真实definition、rule.row_version/control.lifecycle_version、独立validation/simulation与当前准入时窗仍需装配。

KMS、对象存储、网络均锁外；PG同片账户/绑定/control/签收/结果/outbox在真实同事务提交。对象已写但DB未知按原键/原块/真实版本对账，不能叫同一ACID。sent/delivery_unknown、erase_requested/erase_confirmed分别保真；恢复先合并销毁/吊销墓碑，不复活已毁原值。

## 有限核查与未完成

261项元数据检查全部通过：七原unit/AV/page/B字面身份、实际表列/真CAS或不可变锚、23表白名单/私有分类、17FK/12算法注册列、34原Schema指纹等；不是独立Schema引擎、SQL、KMS、扫描、银行、并发或企业运行验收。自审纠正legal_entity真正CAS列为version，而非一律row_version。

P3-01至07仍待主代理整组评审与准确选择采用；七治理/完整角色、所有writer/final、岗位输出与两作者注册依旧不能用本包抵扣426。无产品代码、数据库执行、KMS/真实银行操作；未改旧资料。本目录工作已完成，可交主代理串行合并。

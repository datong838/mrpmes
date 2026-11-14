# 具名LOCAL提交前材料来源 · 版本1

此来源只发行当前初次提交**材料**及其历史读取凭据。它不创建规范input、结果集、观察、choice或提交回执，不执行结果writer，也不授inspection.submitResult、批准或放行。来源控制器不是质量CAS权威，未提供修改inspection版本或结果当前指针的方法。

## 创建与生命周期

主文件 `submitMaterialSource.mjs` 硬import F/P/D/N真实模块，无caller verifier、代理身份DTO或archive恢复入口。以下对象须来自主线同进程的真实retained tuple：

```js
createSubmitMaterialSource({
  foundationReader, physicalReader,
  declarationReader, declarationContext, // D read_result_declarations
  inspectorReader, inspectorContext,     // D inspect_result_draft
  normalizedRegistry,
  namespaceCode, policyStatement, selectionPolicyStatement,
  calendar, inspectionMaterial, validUntil
}) // -> {source,control,policyOriginal,selectionPolicyOriginal,boundary}
```

D只供已有身份**观察**。新command/material职责不继承D read/declare/inspect、receive、物理operator或snapshot批准。独立新政策明确四个精确purpose：submit_material.schema_author、submit_material.schema_review、current_initial_submission_material、read_submission_material。新自然人审核取D目录实际作者/审核者原件，并要求personId不同；这不是登录在场、企业IAM或正式批准provider证明。

```js
reviewSubmitMaterialPolicy(control,{key,reviewerIdentityOriginalId,reason})
issueSubmitMaterialSchemaActor(control,{identityOriginalId,purpose,validUntil})
// -> {actor,grant,boundary}
transitionSubmitMaterialSchemas(source,actor,{key,action,expectedVersion})
// action declare/check/activate; versions '0' -> '1' -> '2' -> '3'
issueSubmitMaterialPurpose(control,{identityOriginalId,purpose,validUntil})
// -> {token,grant,boundary}; exact two material-only purposes above
```

政策review同时准确引用新command policy、单独selection policy、UTC calendar、inspection supporting声明及空namespace历史原件。九角色Schema逐一新URN，Schema正文、UTF8文本、digest、revision ID及declare/check/activate事件都实际留私仓。旧原Schema/模型不变。policy等先行bootstrap支持原件header明确无contentSchemaRevisionId；激活后由`supportingDocumentSchemaBindings`把其原bodyDigest与实际Schema记录绑定，**不改写旧header或重签原receipt**。这套支持映射不是SQL schema FK已经实现。

## 显式材料

`inspectionMaterial`须给准确15列（见submitMaterialSchemas.json /inspection_row）：id、tenant_id、created_at、updated_at、row_version、site_id、inspection_no、lot_id、report_line_id、plan_revision_id、inspected_at、inspector_id、status、decision、current_result_set_revision_id。

scope/plan/lot/inspection ID须和F原件同父；检验号、审计和其余初生事实是**新LOCAL namespace声明**，不冒e90已有未导出历史。创建/更新时间显式相同且不晚于观察时点；初始row_version为正int64字符串，并同物理观察的初始检验版本相符。这只是初始声明，不能替未来writer当前CAS。status=draft、decision=pending，inspected_at/inspector_id/current_result_set_revision_id明确NULL。report_line_id明确真实声明的UUID或NULL，不能用缺字段隐含NULL。原161精确15列、FK/CHECK全文保在`原inspection53与来源差额.json`；formal161/FK/SQL均false。

`calendar`恰 `{code,statement,timezone:'UTC',synthetic:true,businessDates:[显式日期...],validFrom,validUntil}`。日期逐个真日历检查；有效窗有限。业务日取明确列表，inspectedAt UTC日须同businessDate、在窗口内且不晚于source当前时点。它是具名synthetic UTC日界政策，**不是站点真实时区/企业经营日历**。

初次selection policy是独立完整原文：仅本五件七用途，3 measured+2 sample/linked missing，4条measured来源桥+3条missing来源，7个显式choice；measured用initial，missing用record_missing，previousChoice和selectionApprovalBinding均为明确NULL**意图**。审核的新LOCAL政策只承认本namespace初次材料，不反推原handling policy已免批，不授权NA/correction/retain/replace/retest/reconcile或质量放行。未知不会自动生成缺测声明；missing不代表测量完整、合格或放行。

## 当前与历史

```js
readInitialSubmitMaterial(source,currentToken,{preparedFrame,businessDate,inspectedAt})
verifyInitialSubmitMaterial(source,currentToken,frame)
readSubmitMaterialHistory(source,readToken)
verifySubmitMaterialHistory(source,readToken,frame)
```

当前入口重新核D inspector/read品牌及原grant有效窗、N registry/active Schema/真实prepared品牌、F与P当前品牌。F/P不只比inspection UUID/world4：完整piece集合、每piece collection/inspection、逐件attemptPiece/outcome/coverage、全部use/requirement的完整正文、method/plan/source父元组均同当前原件，所有use恰覆盖一次；最后重核当前源。prepared实际检查人、inspection版本、plan、businessDate/inspectedAt必须同真实材料。prepared本身只证明data/schema，不证明质量CAS。

**同仓边界**：F/P及D/N各自品牌成立不等于跨模块公开同owner品牌成立；现有ABI未提供统一私仓nonce。此版本只用于主线可信retained tuple接线，完整父链核对补强但不冒通用same-owner证明。genericCrossReaderSameOwnerBrandVerified=false，不接受回调绕过。

历史入口只返回不可变支持材料，不导出当前F/P head、prepared全文或当前写许可。它每次重核D历史目的、P真实历史proof、N读门和本LOCAL read/token/window；当前head变化或issue撤回不伪改旧材料。current入口仍要求当前F/P与D inspector。访问恢复不会复活旧epoch token。

```js
setSubmitMaterialAccess(control,{readAllowed,issueAllowed}) // boolean，变化推进epoch
advanceSubmitMaterialTime(control,observedAt)              // 显式UTC6单调推进
renewSubmitMaterialDSource(control,{purpose,reader,context})
// 只同D policy/identity，推进LOCAL epoch；须显式重新issue新material token
```

无自动发grant/恢复read/issue。时钟不能过D原grant或N/新政策窗口继续借旧context。所有不准/缺材料都throw，不降为absence。

## 仍须真正writer补齐

future writer唯一拥有质量current inspection/result_set/choice历史与CAS；本空历史仅证明新namespace创建时空，不证明全租户/全部外部producer从未提交。prepared内三measured/两missing的Schema/链接与LOCAL政策可核，但本来源不验证R2全部候选仓、每条已收条目的当前方法/人员/校准资格或D missing原件的完整当前consumer；这些标志仍false，主线应沿真实受保护reader另核。它也不提供实际submit准入/guard/五角色/批准使用/结果物化/同world原子commit。未来规范input须与resultSet等同caller事务出生，本来源无相应UUID或commit方法。

准确23表、9表178列及271/u22五角色对照引用父目录原读核，未重造模型。初次材料有界政策不能扩大原全sourceGuard采用范围。

## 已运行有限检查

`submit-material-first.json`首36项保原（对应first.source.txt原字节）；02添加D/N明确窗口，03添加bootstrap原件到实际Schema绑定，38项通过。正例是**单独synthetic品牌adapter**替换四import的源副本，验证私仓/闭包/用途/CAS/分支/撤权等控制流；并有真实hard-import模块拒任意DTO/未持有source的负例。它不是Root/D/N实际生产者或同world联合证明，没有运行23822或新prefix，没有input/result身份出生。现主线可在真实retained tuple实际发行材料，须另记实际源码pin与结果，不能将此合成38项当活源准入。


## 同步重复核查收窄 · 最终固定点

首次版本/02/03原源及各有限结果分别保留。最终主文件SHA `446ecf3c2f0df04a2dd0e903c8988766f57e824bfede96f7727345ab520fe7a5`，Schema SHA `c4afbc14468d73d2d955d4b8497ee5c96c0a05d62cd510877fb1542e8f7d70ab`。

每public入口仍核真实旧Dcontext品牌和当前门；新D.read自身核门后不再立即verify新帧。token一次read gate的同步观察只供本次current复用，不存跨事件资格。readInitial只构造一次F/P，couple+prepared/政策/日历检查之后各做一次final F/P verify并核当次D inspector/token；不再末尾第二轮current重建全帧。verifyInitial直接核私仓原F/P品牌与当次D/N门，不重造F/P帧。历史与当前的异常、撤权/epoch、完整原件父链和Schema范围未降。

`verify-synchronous-call-counts.mjs` 同进程**synthetic adapters**实际计数：read的F.read/P.read各2→1，F.verify/P.verify各4→1；verify的F.read/P.read各1→0，F.verify/P.verify各3→1。N.prepare数据核验每操作仍一次，D当前/历史和P历史门仍每public入口实际调用。这里只数API边界调用，没有实际Root耗时、加速倍率或业务producer正例。`synchronous-call-counts.json`保完整计数。

同模块同namespaceCode禁止重复bootstrap空历史；跨进程/模块全局唯一性仍未证，不冒正式registry。空历史始终只是初始不可变材料；未来writer必须自己核唯一质量头、全部已提交历史与CAS，不得将这份材料当持续空历史。

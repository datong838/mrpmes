# 纯结果草稿编装 API

固定新文件 `resultDraftAssembler.mjs`，export `assembleResultDraft(input)`；不修改已加载source/UI，不建立owner、HTTP、UUID、批准、规范input或领域行。所有ID均来自输入。此文件可被主线静态import，调用同步、无副作用；输入/输出都是普通JSON数据，输出不借品牌自授来源资格。

```js
const draft = assembleResultDraft({
  physicalContext, // 当次受权P.read + verify后的实际数据；本函数不能代品牌verify
  characteristic: {
    id: actualCharacteristic.characteristicId,
    revisionId: actualCharacteristic.characteristicRevisionId,
    valueKind: actualCharacteristic.valueKind,
    numberDomain: actualCharacteristic.numberDomain,
    uomId: actualCharacteristic.uomId
  },
  selectedValues: selected.map(s => ({
    pieceId: s.pieceId,
    inputRevisionId: s.itemFrame.inputRevisionId,
    recordKey: s.itemFrame.recordKey,
    measurement: s.itemFrame.measurement,
    clientObservationKey: s.thisSubmissionKey, // 显式，本次全集唯一
    sampleNo: s.thisSubmissionSampleNo       // 显式，本集同特性全局唯一
  })),
  missingDeclarations: [
    {pieceId: S2.pieceId, declaration: S2.actualMissingDeclaration},
    {pieceId: S3.pieceId, declaration: S3.actualMissingDeclaration}
  ],
  useSelections, // 七个完整271 choice意图；本模块绝不自动生成
  submission: {
    actualInspectorId, businessDate, inspectedAt, reason,
    submissionMode: 'initial'
    // correction时必须另有真实correctionRef；initial时此字段禁止出现
  }
});
```

`declaration` 必须由用户/实际缺测来源提供：characteristicId、reasonCode、reason、attemptedAt、scope=`sample`、sampleNo、clientObservationKey、valueOrigin、actualResponsibleEmployeeId、responsibleRoleId；evidenceRevisionIds可选，若给则须原角色合法。不输入unmeasuredOrigins：本函数按该piece实际coverage完整原顺序派生，只用输入内已有source/use/coverage/outcome身份。额外字段一律拒绝。S2派生两个linked origins，S3一个；不把unknown变NA、无样件或假measurement_failed。

`useSelections` 是原271六字段：sampleUseId/clientObservationKey/selectionAction/selectionReason/previousChoice/selectionApprovalBinding。后两字段必须显式NULL或真实意图数据，不能缺省；本函数不发行批准，也不核其opaque准入。retain/replace缺前choice、replace缺binding会被原Schema拒；missing只允许record_missing/retain，measured禁止record_missing。同use不可重复，七use不许漏，不能把邻件观察key配给该use。理由还核161 table607的非空白CHECK，不替用户trim/改写。

新增characteristic输入是必需来源材料：P.context的requirement有valueKind/UOM，没有numberDomain，不能从原值字段反推允许数域。未给时返回CHARACTERISTIC_SOURCE_REQUIRED，绝不默认为nonnegative；numeric要求真实signed/nonnegative，非数值必须numberDomain/uom均NULL。当前新LOCAL特性观察不冒正式287。

## 输出与缺项

* `measurements/missingItems/notApplicableItems/resultChoices`：只收已通过相应原271角色与输入关系检查的条目；不适用恒为真实空数组，此有界路径不支持创建NA。
* `issues`：封闭输入、字段缺失、原Schema有限检查、错父/覆盖/数域/区间、编号/choice全集问题。无selected或missing声明的piece会明确PIECE_DECLARATION_MISSING，缺choice报USE_CHOICE_MISSING，不自动补内容。
* `payload`：仅所有草稿shape及本地关系检查无问题时返回完整operations437 payload，否则NULL。
* `business`：相同条件下返回operations437业务根的**内层business片段** `{businessDate,reason,payload}`；不是完整operations437 business根，也不是L/T/private context。
* `draftComplete`：只表示上述纯shape与输入关系齐，**不表示submit可执行**。`boundary.submitReady`始终false，精确列出未证品牌、候选全集、责任、方法/校准/人员与批准等边界；`submitBlockers`始终保留u21规范输入和u22实际请求的版本差额及真实writer义务。
* `counts`：观察/来源桥/choice的草稿计数，不是领域插入或已提交行数。当前完整输入得到3measured+2missing、4measured links+3unmeasured origins、7choices。

本模块界限为一个兼容共享分组内的一个固定特性修订，覆盖numeric/text/boolean/evidence四typed分支，不宣称跨特性合并。检查每source原minimumSampleSize下界和其requirementSampleNo唯一；观察sampleNo独立全局检查，不能拿B#4作为已有观察#2的同一身份。完整组删一件再同时删其选择也会因原source下界不足拒绝。

已收measurement先按原角色检查，再核真实piece/outcome/full coverage、固定char/valueKind/UOM、原物理区间和source半开窗口。新草稿只改本提交client key/sampleNo及valueOrigin为显式选中的input/recordKey，原数字符串/false/证据数组/原coverage顺序不归一、不改原件。合法数组重排仍可作集合关系匹配。超精度、JS浮点、错误日期、proxy/accessor/意外字段拒绝。

本模块不能知道给定inputRevisionId/recordKey是否真对应这份measurement，更不能把复制JSON当真frame；主线必须先R2.read/verify真实item，再当前P/M/F桥核权，提交前再核同源/同帧/完整候选与最终版本。即使本函数接受显式previousChoice或binding形状，也不证明它真实/获准，不得拿draftComplete替独立批准。

## 有限验证与首红

`verify-result-draft.mjs ./result-draft-03.json` 对实际已归档physical/received数据加**明确synthetic缺测/检查人/选择意图**作38项纯数据检查；未创建真实missing、role、批准或submit。text/boolean/evidence变体也是明确synthetic类型检查，不能冒同Root这些值已发生。

首 `result-draft-first.json` 36项中7红保原：现有有限validator不支持原business根的`title`注释，导致原business整体验证拒绝及依赖payload为NULL。首源码保 `resultDraftAssembler.before-business-title-first.mjs`。未改原Schema或旧validator；修为构造封闭business字段并分别验证完整原payload、原businessDate和reason叶节点，原title仍保在catalog。修后02为36/36；随后增加source完整件数/编号反例，03为38/38，旧结果/源码点均保。

这不是完整JSON Schema标准引擎，也没有实际draft→规范input→submit的业务验收。

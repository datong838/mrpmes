# 初次结果事务纯投影

主文件 `materializeInitialResultCandidate.mjs`，纯函数，无owner、verifier callback、allocate函数、随机ID、HTTP或发布。失败 `{ok:false,issues,candidate:null}`，不返回半成品。成功冻结全部候选与映射；不得以data结构通过自授当前资格。

```js
materializeInitialResultCandidate({
  materialFrame, // 主线protected source真实读取后交纯数据；函数自身不认证其品牌
  allocation: {
    normalizedInputId, resultSetRevisionId,
    observationIdsByClientKey, // 全5 clientObservationKey -> writer新UUID
    measuredLinkIdsByUse,      // 全4 measured sampleUseId -> writer新UUID
    unmeasuredOriginIdsByUse,   // 全3 missing sampleUseId -> writer新UUID
    choiceIdsByUse             // 全7 sampleUseId -> writer新UUID
  },
  audit: {at,actorAccountId,receiptId,sourceSystem,sourceKey,insertRowVersion},
  normalized: {body,bodyBytes,bodyDigest,schemaRevisionId},
  quality: {beforeInspection,expectedVersion,resultSetRevisionNo:1}
})
```

所有ID由未来writer事务分配并明确传入；禁止与既有源父、receipt或彼此碰撞。只有同ID观察/子事实是有意的身份别名，不接受额外子型ID。sourceKey准确 `submitted/` + writer receipt UUID；sourceSystem是明确新LOCAL submit namespace，不拷物理来源或R2 namespace。audit.at/版本由writer明确给出，UTC6不由businessDate猜；数值只保字符串，不Number或舍入。insertRowVersion是writer显式正int64插入值，不是测值结果公开CAS。

normalized五信息完整匹配materialFrame.preparedData：十字段body、完整canonical bodyBytes/bodyDigest、实际N Schema记录ID；另用已选u22原生五字段Schema及新LOCAL规范input codec核完整nativeRequest/requestDigest。不是payload-only digest，不接受Schema ID置换或body/bytes双视图不一致。没有在本层登记input。

beforeInspection须全部15列与material初始声明完全相同，expectedVersion等于before与原prepared inspection.expectedVersion。初始draft/pending、结果指针/完成时点/责任人NULL、resultSetRevisionNo=1；物理world4不代结果序号4。输出只expected→+1的候选，实际writer仍须对自己唯一private quality world核CAS与空历史，不能拿material的初始声明当当前CAS权威。

成功输出：

```js
{ok:true,issues:[],candidate:{
  rows, inspectionCAS, normalizedContent,
  resultData, // 准确9字段；可传主线buildInitialNativePacketCandidate({...,result:candidate.resultData})
  evaluations, sourceCoverage, counts, criterionSnapshotRole, boundary
}}
```

`rows`恰九张原表，所有列显式给值，NULL不省略：292 input1、295 set1、296 obs5、54 measured3、297 missing2、591 link4、606 origin3、607 choice7，共26插入候选；53一行after及完整before/expected/after CAS候选另在inspectionCAS。插入与CAS、receipt/event/outbox实际同world提交由未来writer承担，本层不生成任何receipt/event或观察者。

## 关键原字段与CHECK

- 296 `sampling_contract_code=quality.sample-origin.1`、sampling_origin_kind=linked、sample范围；同ID测值/缺测恰一子型，其余子型ID显式NULL。
- 54 numeric_value保原numericValue或signedNumericValue文本，固定特性numberDomain决定字段，单位不能默换。原actualMeasurer/measuredAt/instrument/calibration与R2 input/recordKey保原；不能把账号/物理operator/actualInspector互换。text_value/bool_value NULL，不用false充NULL。measured来源必须当前精确既有outcome、confirmed物理操作者与区间，measurement在原区间内且不晚于inspectedAt。
- 591全35列，包括现代13列原物理来源强非空；coverage/member/attempt/outcome及原修订/效果/操作者/时间精确相符。S1是一个观察、两条link，不多计测量或样件。
- 606全28列，每missing保持真实sample/linked原件；本例既有coverage/outcome不造新ID。手工缺测的origin_input_revision_id指同事务norminput，D缺测声明仍另属支持原件；不是物理input或R2 measurement input。责任员工/角色与reason/attemptedAt原文保持，不从未知补理由。
- 607全28列：原161 CHECK的缺测origin_kind是 **unmeasured_link**，不是旧设计投影文字unmeasured_origin；native结果origins.kind仍是**unmeasured**。原模型未改，旧设计首读字节保`来源映射首读原件.json`，主线修后设计另存，不能重签旧稳定点。初次measured=initial，missing=record_missing，显式理由；前choice/前集/binding均NULL意图，此处不证明全局免批。
- 本集sampleNo同一特性全局唯一，与source-specific requirement_sample_no独立；S4/S5允许分别本集2/3而原B义务4/5。统一观察和所有origin/choice/native映射精确一一覆盖全5件7用途。
- 53 after候选status=submitted、decision=pending，不自动accepted。全量source声明complete；required B5只有三测量，measurementEligibility=incomplete。缺测或unknown不补零、不算pass，不修改物理outcome、计次或保管。

`validateInitialResultCandidate(candidate)`是有限纯行/关键CHECK/内部关联检查，**不是全部SQL CHECK/FK引擎**。核9表完整列与type/null、positive int64、同ID子型、numeric分支、现代13非空/区间、linked missing、607准确枚举与内部父元组/唯一性，以及native九字段与全obs/origin/choice真行映射。无法证明外部161父实际存在、授权或SQL原子性，所有这些边界仍false。

## criterion_snapshot具名LOCAL差额

原161仅给schema_key `inspection_result.criterion_snapshot.v1`；原operations437 source.rows中该列是通用jsonValue包装，所读准确节点不提供可据以冒采用的typed snapshot正文。完整原节点/路径/SHA在initialResultContracts.json。此处独立新角色：

`urn:local:mrpmes:p11-02:initial-numeric-criterion-snapshot.1`

正文schemaVersion=`LOCAL.QLT02.initial-numeric-criterion-snapshot.1`，scope限定本观察选中source/use；完整保存实际fullPlanOriginal及body bytes/digest、每个涉及source/requirement/use完整原文、固定method/characteristic/plan元组、实际物理来源引用和逐source inclusive range求值。源required=false保真。源数组可合法重排但每源完整正文必须同原plan的source节点，不能篡改上下限却保持原plan摘要。校准[0,10]没有被拿作质量判据；本实际1.250000对上界1.10求值fail。

比较只用BigInt六位定点、14整数位/6小数位（numeric20,6），边界inclusive；返回numericText/上下限原文不归一。`evaluateFixedNumericCriterion(source,numericText)`可单独纯检查该固定range数域。非numeric、record_only、NA、更正、复测替换与其它准则均不冒支持；extra分支拒绝而非降级。

writer接入前必须将新LOCAL Schema与每个实际snapshot正文纳入真实declare/check/activate/注册与consumer边界；当前`criterionSnapshotLOCALSchemaRegistered=false`，不能把schema_key字符串或Shape通过说成原provider已发行。

## 验证与首红

`buildPureInitialFixture.mjs`只读本次真实F/P/N归档作为**无品牌纯数据**，添加明确synthetic writer分配/审计/完整初始inspection声明；不恢复owner，不运行prefix或23822。首38项中，独立raw validator漏拒NULL attempt_id为真实代码红，原source SHA63a7及initial-result-first.json保留；修后补现代强非空CHECK。02/03原源与结果均保。

最终`initial-result-04.json`实际52项全过，含原首反例、合法member/source/use/choice数组重排且不改输入、源false、同ID子型、同R映射、错父/少use/重复client/sample、精度7/JS小数、14位整数+6位小数端点与signed比较、NULL/未来ID碰撞、原Schema/bytes漂移、LOCAL snapshot误冒原角色拒、源判据与原plan全文/摘要不一致拒。没有真writer/质量授权、Schema实际生命周期、SQL/正式139或提交验收。

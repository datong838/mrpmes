# GOV-QPOL-SOURCE-1｜质量同稿源接口最小合同与依赖

状态：只读调查完成；未编码桥、新正式outer或修改原方案。按memory10当前选择复核516/517、准确四作者和质量五动作，全文读ROOT-QPOL-COMPOSE-1及289/291/292。下一实现应先做诚实只读export；当前两质量作者均不能直接变成291合格v3材料，材料检查须保incomplete/具体合同冲突。

## 先决差异：当前作者不是291完整v3

| 项目 | 当前真实ruleDrafts保存 | 291及现治理质量源要求 | 接合结论 |
|---|---|---|---|
| 原请求header | `u21-quality-policy-candidate.1.source139.487`，准确选定native489四B | `u21-quality-policy.3`，真实create/revise v3 | 保原header，不能只换标签 |
| 固定采纳 | 两族payload均无profileAdoptionId，且封闭B不允许补键 | 291§1“新增必填profileAdoptionId”；§2明确它是实际payload路径 | 不是仅collector可补的观察行 |
| producer source.adoption | `payload.profileAdoptionId || payload.profileRevisionId || null`，当前实际落profileRevisionId | 独立adoption.id，同definition、profile、族/kind/三Schema/算法，当前许可可用 | profile UUID不能当adoption |
| Exemption参数 | 旧10项；参数封闭 | 另需parameterProfile、issuedStockUseLifetime、issuedStockLifetimeSeconds、basisRevocationEffect | 不静默补默认，不偷迁旧签发 |
| 原摘要 | `digest(archivedIntent)`，归档为`{body:payload,businessDate}` | 原producer摘要保原角色；collector须完整捕获比较 | 原摘要和新collector比较摘要必须分列 |

Obligation同样有header与固定采纳缺口，不能因其参数结构较齐就假定可passed。其实际创建payload的27个叶字段，在原input.payload→archivedIntent.body→target.body逐值相等；Exemption为26叶。逐叶证据、完整原请求/原R与摘要前像见两个JSON，不用独立stage fixture代它。

既有配置治理三采纳fixture确有独立采纳发布结果：publish的adoptionId为`0a9b8c33-f1ff-46a3-a431-9958d21ec4f6`，definition=`3f23e2c7-2b39-43b8-ad86-a29ec9808a1d`，profile=`9e0560ed-c489-4bd4-aab0-9046e04a8f20`，并保存独立已签验证包/包摘要及批准。它们是cutting的独立案例，非当前质量作者的definition/profile/族。不得仅因有adoption UUID便跨根接入。质量stage fixture里另有固定quality adoption ID，也属于它自己的独立来源，当前ruleDrafts来源注册表未解析到当前同definition采纳原件。机器文件逐项保这些来源与结果。

根已明确下一波另作具名独立“v3完整材料原型修订”差异提案/源案例：保native489原B、旧body/receipt/digest及旧任务；新支沿291真实封闭字段并有同definition新采纳原件，不冒当前已选公共B。本调查不实现、不提前验收该新支。不能以collector给旧稿补adoption、改header或追加参数来绕过这项设计差异。

## 当前实际接口和可依赖事实

ruleModel公开entries/current/entryOf/request/validate/frame/ruleReducer等，没有公开同稿export/read或queryOriginal函数。heads/attempts及sealHead/headIssue/queryOriginal是模块私有；ruleReducer的read仅标sourceRead，source面板只是当前具名合成观察，不是原方案rulePolicy.draft.get实现。

保存成功的history记录有command、准确identity、actor、完整input、response、previous和archivedIntent；target有真实本地draft id/version/revisionId/body/contentDigest/phase。create后editSaved可在同case/instance改为revise并保draft ID、产生新revision和原保存历史；current caseKey仍可能是创建AV，history.identity已是修订AV，不能用caseKey冒本次准确动作。初始revise案例是独立既存原件，不等本次创建后连续修订；首链应选择实际新建再editSaved的同一instance。

领域R的版本字段是`result.version`，不能误读为别族draftVersion；本地读取规范化为draft.version时仍保完整原R。领域target里通用实现还带controlId/controlVersion等便利字段，但原domain R没有native/control出生事实；export不可把这些字段当native身份证据。领域origin=null，直到物化前native/conversion/claim一律未产生。

saveUnknown冻结准确identity/actor/key/input和完整原包到私有Map。未知期间不能导出为可送审成功稿，也不能读取unknown.packet里的after冒已核成功。通过原reducer.queryOriginal动作才恢复原结果；失写但今天有权可读取，失读应遮蔽，私有包丢失保未知。新接口必须在源模块核真实注册头，不把传来的headSeal/attempt token复制到治理模块当授权。

现有governance.requestFor只对本模块drafts及自身seal识别working源；非editable后继不允许借新稿冒独立资格。lifecycleAnchorIssues逐项对`f.lifecycle.source`/`f.request`固定原件比对；Obligation旧分支也锚自己的fixture。真实producer快照不能通过修改fixture内容或form凑同形来接入。必须另做受权源适配路径，保原既存案例不变。

## 最小分阶段本地合同（建议名，均未实现）

这些是本地读取/准备/安装职责，不是新增MES Unit/AV、正式API或第二回执。完整原B/R/pin和所有条件字段保在`GOV-QPOL-SOURCE-1准确来源与最小本地合同.json`，不得将此处旁路字段塞入原B。

### A．只读export：先可实施，不制造资格

`readCurrentQualityMaterial({locator,draftType,purpose,includeContent,expectedHead?})`：locator由本地源拥有者解析实际instance/caseKey/draftId，不能只接任意UUID或AV；今天核读权、实际用途、head注册事实、未知状态和同父关系。返回判别结果`ok | denied | not_found | unknown_original | current_head_changed | incomplete_source | source_contract_conflict`。

ok只表示快照可读，不表示可校验或已准。不可变clone包括：

- producer准确identity与原request/response/schema pins；本次原保存input/R/receipt；独立定位的原revision，不用当前表单重新生成原input。
- draftType、domain draft ID、实际version/currentRevision/phase/activeApproval；保存正文、archivedIntent、producerContentDigest及其明确计算角色；此前修订和原保存结果定位。
- 原definition CAS、profile/adoption/engine/Scope/evidence及qualifiedReferenceBindings。缺adoption保持缺失/差异，不填profile UUID；归档完整input与当前editable payload分离。
- 当前有权sourceRead观察与明确缺源清单。当前source没有tenant、owner/shard、自然人稳定ID和完整采集行；这些必须由独立具名原型上下文提供，不从“华星一厂”显示文案或actor字符串猜出。

`readSavedQualityRevision({locator,revisionId,purpose})`读取指定不可变原修订，当前头另列；`readOriginalSaveResult({locator,originalKey,purpose})`只读取/核对原包，内部调用源拥有者已有未知对账机制，不重新stampResult。对外不输出headSeal、attempt token、unknown.packet或可写Map。

### B．材料五动作：消费实际同稿，另生实际结果

五项共同base：由源reader取同draftType/draft{id,expectedVersion}/draftRevisionId；需要contentDigest的B字段使用原producer返回值，不把collector摘要替换进去。动作确认时重读当前头与依赖，不能在客户端将旧快照修改为今天版。

| 精确动作 | 从实际源取得的输入 | 本步必须真实新生/推进 | 无源或不合法时 |
|---|---|---|---|
| draft.validateCurrent，AV460-be09a24153a161e9989b | 同稿；精确materialize目标command/revision；独立已准validationPolicyRevisionId；实际源Schema/固定采纳/程序及完整依赖 | 实际report、依赖snapshot/set/member，passed/failed/incomplete、expires；不预置未来binding | 当前旧body≠v3、无adoption/校验政策/算法/源行则明确冲突或incomplete，不复制fixture passed |
| draft.submitForApproval，AV460-b0b4bfa2e5f76cbeb566 | 同稿原摘要、实际passed report、同snapshot真实CAS、目标、workflowPolicyRevisionId | 同稿新实例、完整必需步骤/受派职责、原报告/内容/依赖冻结；稿状态/CAS按真实变化推进 | 报告失效、错kind/目标/父、缺完整workflow拒绝；不能使用另fixture实例 |
| draft.reviewApproval，AV460-2fa4d935202e776a4639 | 同稿、实际approvalRequest/step各CAS、本人decision、原证据/原因；真实受派自然人 | 每步与实例实际状态；partial不生binding；全必需approve才同目标材料binding；reject不转为已准 | 同自然人换账号、未受派/失读/错CAS/不足必需步骤拒；不把HTTP完成当全批准 |
| draft.withdrawApproval，AV460-8d8954a1f082371737b2 | 同稿、原实例CAS、withdrawMode/原因；revoke_before_publish所需binding及独立governingApproval按原B条件 | 对原实例/材料binding实际撤回/撤销及resolution，保历史 | pending与已准两模式不混；无原实例/必要独立批准拒，converted不能撤回成无出生 |
| draft.cancelEditable，AV460-752c23b399a48624f0cb | 同稿原修订/摘要、原因，当前无活动审批且可编辑 | 实际取消状态/resolution，原修订保留 | 活动审批/converted/错头拒，不删除历史 |

validate R只给dependencySnapshotId，不给该snapshot的当前CAS；submit必须通过实际依赖存储reader取得其真实version，不能默认1。review R的binding ID/version也不够给materialize全部输入，必须另读它实际target/content/scope/report/依赖/实例/独立步骤/TTL。完整报告行和实例步骤是本步实际保存产物，不从UUID形状推论存在。

### C．审批原件与单一权威材料头

建议由源拥有者暴露本地prepare/commit职责，治理模块不直接改c.target：`prepareMaterialLifecycleChange(locator,expectedHead,exactActionB,actorContext)`冻结完整前像与真实变更集；`commitMaterialLifecycleChange(prepared,originalActionR)`在源拥有者私有注册表核当前头、actor及结果来源，单次copy-commit安装稿状态/CAS、report/依赖/实例/步骤/binding与原结果日志并重新seal。该接口名不是正式命令。

编制内容由producer负责，材料流程由生命周期writer负责；二者共用一个权威domain head。送审/已准/converted须令producer编辑守卫同步阻断；withdraw/return后只有真实允许才可编辑。新修订保旧revision并清旧资格。若仅在治理模块另放state而producer仍显示draft可修订，会形成双头，不能算桥接成功。

“不可变快照”不等可信来源：提交方传入一份自签对象不能注册为原件。必须由源reader绑定私有已保存记录及当前观察；跨模块不能抄headSeal绕过。整个本地安装按ROOT决定用一次before/after替换模拟，仍非SQL或真实dispatcher。新head不能用返回R观察版来伪造所有对象都+1。

### D．组合journal：只消费前三段真实产物

任务日志只存prototypeTaskId、原源定位、精确stage身份/pins、原report/dependency/实例/步骤/binding、单attempt key/inputDigest和stage原B/R/receipt。组合就绪时当前受权复采，按291 M0—M6冻结stage B；物化从已准同稿取参数/Scope/engine/adoption/evidence，不再上传另一份。原生读取只接本次真native/control/conversion/claim/subject/birth，不能提前塞future ID。journal不是MES receipt，不改stage commandCode。

未知保存/材料动作/物化是各自不同原尝试；每次查各自原code/key/body封存包，不重新计算原结果。失写而可读原包、失读遮蔽、重启无包保未知，均须独立保。材料binding仅限物化，native验证/模拟/独立批准/发布继续289；292既生修订保origin/birth，QLT检验/放行不参与此转换。

## 摘要与完整来源具体分责

当前创建的producer R.contentDigest恰等ruleHash对`{body:payload,businessDate}`的canonical摘要；完整请求还含schemaVersion/key/reason等，故其摘要不同。修订的完整input.payload还比archivedIntent.body多draft/previousDraftRevisionId。导出必须同时保这两种原对象及原摘要，不能拿一份代另一份。

建议分列producerContentDigest、完整原request对象/其明确本地序列化摘要、collectorComparisonDigest、报告input/result/comparison摘要及未来birthContentDigest。collector digest只覆盖明示稳定采集规范，不重命名为producer摘要；治理原fixture的`sha256(JSON.stringify(body))`也不能替换producer canonical角色。当前模型保请求对象而未保HTTP原wire字节，不能宣称有线上原字节；本地若固定序列化，须具名声明编码而不改旧已回执摘要。

完整collector至少需同稿revision及全部引用原行；definition固定内容/当前许可；真实固定adoption记录、profile/key control当前许可、发行包原bytes/signature/包外信任根、三Schema/算法/必需案例；文件原内容/身份；Scope真实主体/厂区/工序关系及授权；独立governing校验政策；完整namespace计数、水位/时点/集合和稳定比较规则。现有qualifiedReferenceBindings只有身份/版本白名单，source.complete布尔不是这些实际原行。缺项保incomplete，不制造UUID或借新待审policy证明自身校验许可。

## 依赖图与最小实施顺序

```mermaid
flowchart TD
  P[producer原保存 B/R及完整历史] --> H[单一权威domain材料头]
  H --> R[今天有权只读export]
  C[具名完整collector与独立已准checker/采纳] --> V[实际材料校验]
  R --> V
  V --> D[同稿report及依赖snapshot]
  D --> S[同稿送审实例及全部必需步骤]
  S --> A[独立材料审核]
  A --> B[精确物化限定binding]
  B --> J[组合journal冻结stage B]
  J --> M[内部物化原B/R]
  M --> N[真实native/control出生读取]
  N --> G[独立原生业务治理]
```

第一阶段可立即实施读取接口并显示现有旧稿的准确来源/差异，unknown与未保存时拒绝；不显示可送审passed。第二阶段须先根完成具名v3完整材料原型修订设计及同definition新采纳原件审查，再作真实collector和五动作，不能偷改旧native489请求。第三阶段实例/步骤/binding与权威头一次安装，至少跑partial/reject/同人跨账号/过期/源变/CAS冲突。第四阶段才连journal和原stage，验证rollback/异key永久claim/原生只待审及后继分责。

具体源/pointer/完整五B/R见`GOV-QPOL-SOURCE-1准确来源与最小本地合同.json`；当前合成实际保存/同稿修订/unknown观察见`GOV-QPOL-SOURCE-1当前保存与摘要观察.json`；逐字段和缺collector证据见`GOV-QPOL-SOURCE-1同稿逐字段与完整来源缺口.json`。`GOV-QPOL-SOURCE-1来源与合同核查.py --check`复核准确四作者/五动作与原文/源码指纹。所有观察脚本只在内存加载现有模型并写本前缀证据，不实现源桥、不写业务或原Schema。

# Actual-born initial reserve 来源本地注册

`bornReserveOriginRegistry.mjs`实现 `LOCAL.QLT02.actual-born-reserve-origin.1`：只从实际已确认born current-head生产、登记并有权读取**首次reserve来源**。不提交reserve领域效果、不创建attempt/attempt control/piece event、不接UI。旧source/core/Unit/live/shared/原包均只读；没有代入makeExistingAggregate历史样件或编造impact/approval。

最终精确root reader选f0b98ecb8306f7c944752fa301045e3b5e5de09d28218f1738593c4c53e9a318，旧pure source选906e45697c6aaf0c801470bde177ee6777cacba4cbb59cefe112018bf85d8f1b，完整payload contracts选7bc9c575976a4a4912d2199a50f3bf4aacb25e769b23678b6025b3a8ce8d9b9e。factory实际读取这三份bytes核SHA；原root92/202的补源过程首证据及源版本保留，未重签旧原件。browser仍675，本包未重建。

## 真根与当前CAS

factory接actual birthState和已确认原key，经真实 `readLocalBornHead` / `verifyLocalBornHead`。只保data-property opaque owner定位，不保外部可改state对象，不调用owner getter。此后每次schema/登记/reader/frame verify持续核同一真root；unknown、撤读、summary、别key、clone/foreign owner、旧root head均不能替换资格。

内部consumer aggregate来自head.aggregate，唯一允许覆盖是 **head.currentInspection的真实version**：它必须由Unit opaque proof提供，除version外和历史inspection全文相同，并是精确正int64。没有authority inspectionVersion/accept arbitrary after接口。历史born aggregate/B/R/raw保持原CAS1，实际当前inspection2时新consumer source明确CAS2。新current私有头不通过重写旧出生包取得。

old legacy helper需要existingOriginals槽，故内部仅加 `{kind:'actual-local-born-original',body:head.birthOriginal}`，body是真原B/R/raw/schema/sourceFrame/transaction，不造历史impact或approval。私有verify精确核该包装和除真实current version外的所有born事实未变。

root撤读再恢复不复活旧proof；`refreshBornReserveHead(authority)`必须真正向原Unit重读原owner/key并verify，不能补布尔。若出生事实改变则拒，并要求新版本；若仅currentInspection变2，保历史born1并更新consumer2。既有source CAS1不会被同key重签：只读原件可保其历史source1，旧可消费frame在完整旧guard比较当前CAS2时拒。新consumer owner可从同birth owner/key重新准备CAS2。

## 唯一fixture替换与完整旧守卫

旧pure producer实际生成reserve source；唯一可替换的原检查是常量逐字：

`既有集合历史原件/完整raw/content2/独立impact批准被改写。`

`legacyGuard`先保留并拒绝**所有其余原错误**，之后要求该fixture条目恰1条；不做startsWith/宽过滤、不修改旧source。它被真正opaque born proof、完整原B/R/raw/current head及实际本地Schema/source registry代替，而不是自报hash或新typed历史夹具。source、body、input、resolved、原完整依赖及旧global flags均按旧producer原值，sourceGuardAndBodyAdoptionComplete仍false。

原guard的当前scope/purpose/端/资格、完整source字节等式、当前CAS、method active、保管/留样/次数/activeAttempt、全部requirement/group/piece/use父链/集合都继续核。受控负例仅在active producer故意改resolved executionKey，真实opaque born root也不能豁免，0登记；variant明确非运行入口。

## 当前operator policy

root当前有权reader仍是原collector，其资格持续独立核。本adapter注册/消费actor是固定operator，由新 `LOCAL.QLT02.actual-born-reserve-operator-policy.1` 明确限定；完整原readGrant/qualifications/actors/account→employee→personRelations、method/handling原件实际保在policy，bytes/digest保在manifest。

opaque authority只可更新本地current actorKey/scope/purpose/fields/end/observedAt/readAllowed/issueAllowed；全五维scope、固定operator本账号、reserve职责、唯一自然人关系、原grant完整字段/purpose及半开窗每次核。不把同人别名/collector记录资格当operator reserve资格。观察时刻不倒退，过窗拒；源发生时点和当前授权分别保。该policy是此新local adapter的明确候选规则，不是企业IAM正式采用、设备派工或source139准入。

## 读权和新增/消费资格分开

两组接口有意不同，不能混用：

- **只读真实已登记原件**：`readBornReserveRegisteredOriginal(owner,key)` / `verifyBornReserveRegisteredOriginal(owner,read)`。持续核root/current读取资格，返回完整历史source/incoming/raw/receipt/schema/registration及真born原包。issueAllowed=false但readAllowed=true仍可读，current.executeAllowed保持false；qualification明确executableSourceFrame=false、reserveConsumptionGranted=false。
- **当前可消费reserve来源frame**：`readBornReserveOriginFrame[ByKey]` / `verifyBornReserveOriginFrame`。必须通过完整旧guard，issueAllowed=false导致原executeAllowed=false，原非fixture权限错误原文保留并拒。只读original对象不能传成可消费frame，私有WeakMap不同。

撤读取两类都遮；恢复要新读，旧epoch句柄不可复用。root当前CAS变化时，只读original可在真root refresh后保旧CAS1并明确historicalSourceInspection1/currentInspection2；可消费frame仍因不等CAS拒。没有为解决读权误封而强设executeAllowed=true或删第二条旧guard。

## 实际Schema父链/来源受理/登记

manifest有本地独立id，完整payload/input/raw10/incoming receipt四角色及实际Schema bytes/digest。declare实际从未改动pure source的input.schemaRevisionId取得proposal UUID，并在本registry**真实roleSchemas Map**登记另一个input角色行：

`source.input.raw.schema_revision_id == source.input.schemaRevisionId == manifest.inputRoleSchemaId == inputSchemaRecord.id`

该role有完整inputSchema节点、URI、canonical bytes/digest、namespace/version、真实declared→checked(actual input body)→active/retired生命周期和actualInputId校验记录；它的id与manifest id不同。register/reader/verify逐层核真实Map记录、UUID、状态和正文。不是仅把一个本地URI放在对象里就声称父存在。

原pure UUID之前只是proposal；此处只在当前新LOCAL namespace内实际登记该角色，不宣称它是旧global发行，也未改原source.raw/body导致producer等式失真。原incoming input/body/bytes/digest/raw10/receipt/system/key原值保留，新registrationReceipt另列，不能将原local_source_received冒161 command_receipt FK或用新receipt悄换原incoming receipt。

schema状态机：无→declare draft1→check checked2→activate active3→retire4；role记录与manifest同步推进。check实际独立producer和完整guard，不接受caller activation:true。retire禁止新发行，已登记原件历史仍可按原Schema读取；当前消费另由完整当前guard核。

register只收key/expectedSchemaVersion，不接body/IDs/after/许可布尔。原键同完整命令幂等同登记/receipt；同key异内容拒，同incoming source另key拒。任何公开schema/register/current patch在访问字段前严格JSON data copy/拒accessor，闭包仅捕获复制后r；不会getter第9次抛错后records已写而key未写。

## API

```js
const {owner,authority}=createBornReserveOriginRuntime(actualBirthState,confirmedBirthKey);
declareBornReserveSchema(owner,{key:'schema/d',expectedVersion:'0'});
transitionBornReserveSchema(owner,{key:'schema/c',expectedVersion:'1',action:'check'});
transitionBornReserveSchema(owner,{key:'schema/a',expectedVersion:'2',action:'activate'});
const issued=registerBornReserveOrigin(owner,{key:'reserve-source/1',expectedSchemaVersion:'3'});
const frame=readBornReserveOriginFrame(owner,issued.descriptor);
verifyBornReserveOriginFrame(owner,frame); // 下游首await后/最终办理前重核
// 仅原件历史读取不授执行：
setBornReserveCurrent(authority,{issueAllowed:false});
const original=readBornReserveRegisteredOriginal(owner,'reserve-source/1');
verifyBornReserveRegisteredOriginal(owner,original);
```

可消费frame含aggregate/source/context、actualBornOriginals、registration/incomingOriginal/新receipt、manifest/inputSchemaRecord/完整policy/lifecycle。frames及originalReads分别在私有WeakMap绑定owner/epoch/真实record/实际root head；不检查自报proof=true。clone/fake/crossowner/旧epoch均拒。返回值深冻结，export副本不能改实际登记。

只驻当前进程opaque owner，无进程重启恢复或UI后继。不接受任意后继after，不支持recordStarted/cancel/outcome等分支；后继领域writer必须另外锁实际当前头/CAS及完成原子提交。本包没有提交reserve，没有启动仪器，没有把新source注册当作正式企业派工。

## 运行证据与保首

最终 `born-reserve-source-final-results.json` **21/21**及-frame保完整实际source/roleSchema/readonly/CAS证据：真实root、manifest四角色节点及input独立角色记录的实际生命周期、精确单fixture替换、原producer不等反例、真正登记/idempotency/conflict、读写分责、root撤权恢复重读、scope/职责/字段/端/半开窗、unknown/clone/foreign拒、schema UUID真实父、CAS2覆盖但原born1不变、旧source只读不能执行、严格JSON getter0调用/0半登记、外部state不改private根，以及最终int64最大字符串/越界拒。

自己的首12中8过4红保first；根因是先检查fixture存在遮了原权限错误，且该测试中断未恢复issue标志导致后3项级联。保before-guard-order原码，仅调整错误优先次序，原断言没改，recheck01 12/12。新增readonly区分后14/14、实际input角色父后15/15、current CAS后17/17、strict data后20/20，均另文件保。

父四项独立实红及修前源码指纹分别保本目录 *-first-pin.json 和 before-*：只读与issue误混、Schema UUID无父、当前CAS漏源、accessor原键半登记。未修改父独立证据。此前绿例明确是有限范围，不能把旧14绿冒Schema真实父已通过。

最终pin/所有文件SHA见stable-point.json。原source/global标志不翻；外层local actualsynthetic-registration资格是此registry实际状态，不是全球native/Schema/source139发行，也不冒UI/原子reserve或41整体完成。

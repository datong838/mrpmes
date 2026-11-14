# actual-born-reserve-origin.2：Root2当前与历史读取分责

`bornReserveOriginRegistry2.mjs`是新隔离版本，起点为源1完整085代码，只在本目录修改。源1/原f0/原source906/Root2/engine/live均未改。该source.2尚待父独审，不因源1有限采用而宣称新版本已采用。

选择actual Root2 `本地测量工作单元/physicalMeasurementUnit.mjs` SHA c1f1f3d8fa20ed819d97e5ecba7b5840ab26716aaf98e9670a56fadc6b11c66f。它真正新建并执行原born前缀，私有owner不等旧Unit/f0 owner；source.2 factory只能读该Root2真实已确认出生的原key，不导入旧R、typed historical existingOriginals或makeExistingAggregate。节点bytes在factory实际读pin核验。

新adapter namespace/policy/input/raw/receipt角色URI均明确.2；manifest与实际input角色Map记录分开，原pure producer的proposal schema UUID只在新local namespace按完整node/bytes/check/active真实登记，不改旧source/raw/receipt/global标志。源1基线085及当前source906/contracts7bc实际bytes也核对；Schema actualRole、strict JSON data copy、opaque owner/authority/epoch/frame、只替换那一条逐字fixture规则、所有非fixture原错误完整保、receipt分层均继承保留。

## 当前消费根

`readBornReserveOriginFrame[ByKey]`、`verifyBornReserveOriginFrame`及新增：

```js
verifyBornReserveOriginFrameForRoot(sourceOwner, frame, actualRootState)
```

后者在私仓source frame/epoch验证后，再执行 **Root2.verifyLocalBornHead(actualRootState,s.head)**。它核的是同一个真实Root2私有owner，不是tenant/collection UUID等式。foreign Root2 owner即使伪造公开UUID/aggregate字段相同也拒；旧Root1 owner、普通clone/fake proof也不能通过。主writer须在first-await后和最终原子提交前用此方法及自身写权限/CAS/预算核，而非仅看localQualification布尔。

frame给完整当前aggregate/source/context、actual currentRawRows/currentSchemaRecords、真实初生B/R/raw、实际schema/input-role/registry/policy/lifecycle。root验证实际当前raw collection/control、逐piece current control/event及注册collection Schema与head.aggregate对应。当前inspection仍只依opaque currentInspection.version覆盖consumer aggregate，其他父字段不变，不接受authority inspectionVersion或caller after。

`refreshBornReserveHead(authority)`真正read/verify Root2新head，允许实际后继world中的aggregate变化，要求同collection/tenant/原birthOriginal全文不变；不再要求current aggregate等旧初生aggregate。actual currentRawRows/currentSchemaRecords随真实head读取，而birthOriginal历史B/R/raw保持原值。当前reserve资格继续完整旧guard，已reserved/unknown/保管或CAS不满足时不因此新发源。

## 已登记历史原件

`readBornReserveRegisteredOriginal(owner,key)` / `verifyBornReserveRegisteredOriginal(owner,read)`独立采用 **Root2.readLocalPhysicalBirthOriginal(rootState,birthKey)** 实际已确认初生record作根资格：核完整原B/R/raw/schema/sourceFrame/transaction与保存初生原件全文一致，并持续当前raw字段读权。它不调用旧consumer head的verify，不要求旧world/pending状态不变；出生自身尚unknown时根本不能bootstrap。

因此Root2后继world推进、或有pending后继时，先前真实登记source仍可当前有权历史读取。输出明确：

- snapshotKind=`historical-registration-snapshot-not-current-consumer-root`
- bornHeadKind/aggregateKind=`historical-at-registration`
- aggregate/head取该source登记时保存快照，actualBornOriginals取真实初生record
- currentInspection=null；不靠历史head猜现在CAS，也不调用pending current-head reader探未来raw
- executableSourceFrame=false、reserveConsumptionGranted=false

当前Root2读取generation只用作此只读对象的失效stamp：世界/权限变化后旧对象不被当新当前读取证明，**新历史读取仍允许**。它不是对旧consumer world/gen/pending的强依赖，也不要求refresh旧consumer head才能读历史。operator本地current scope/fields/purpose/资格/半开窗与root当前字段读取仍逐次核；撤read同时遮历史，撤issue不遮有权历史但不会强设executeAllowed=true。

历史read和consumer frame是不同私有WeakMap句柄；不能把历史snapshot送ForRoot当当前可执行源。旧注册body/key/receipt永不因refresh重签，新注册适用新当前源版本和原键冲突规则。

## API用法

```js
// 必须是真Root2这次实际born后已确认的原key
const {owner,authority}=createBornReserveOriginRuntime(actualRoot2State,birthKey);
declareBornReserveSchema(owner,{key:'d',expectedVersion:'0'});
transitionBornReserveSchema(owner,{key:'c',action:'check',expectedVersion:'1'});
transitionBornReserveSchema(owner,{key:'a',action:'activate',expectedVersion:'2'});
registerBornReserveOrigin(owner,{key:'source2/reserve-input',expectedSchemaVersion:'3'});
const frame=readBornReserveOriginFrameByKey(owner,'source2/reserve-input');
verifyBornReserveOriginFrameForRoot(owner,frame,actualRoot2State);
// 即使consumer旧head因后继world或pending失效，原登记历史可另读：
const history=readBornReserveRegisteredOriginal(owner,'source2/reserve-input');
verifyBornReserveRegisteredOriginal(owner,history);
```

没有accept arbitrary after，factory不收caller source body/IDs/许可boolean；Root2 current-head与原初生读取各由它实际私仓提供。所有公开schema/register/current patch先strict JSON data copy，不触发accessor，不发布原键不可达半登记。source/Schema/receipt始终local候选，非企业IAM/dispatch/native/source139/161 command_receipt父，原global flags不翻。

## 有限运行与受控变体

`source2-first-results.json` **10/10**；完整-frame保存实际Root2首次born及额外受控证据。实际生产路径部分核：fresh Root2 raw34/schema15、input角色UUID父、真实owner最终验证、old Root1/clone/R导入拒、撤权恢复时历史新读不依旧consumer head、current-policy/字段/scope/角色/半开窗/strict data、初生unknown拒、source登记不增加Root2 domain command。

后继engine仍另文件在制；测试没有调用或修改它来虚称reserve成功。`controlledRoot2.mjs`是**仅测试副本**：原Root2方法及私仓不变，只增加controller操作来推进world identity、aggregate.lastTransitionAt/标识及pending，未做真实reserve领域行装配。`controlledSource2.mjs`只把该测试import namespace接到上述副本。此变体明确不作为actual production engine或native证据。

这些真实私仓变体操作验证两种边界：

1. world/aggregate元数据实际推进后，旧consumer proof拒；历史新读仍原source/B/R/raw且无future marker；genuine refresh可接同root新aggregate，新owner可生成实际新当前来源，原born历史保持。
2. pending后继时current head/refresh拒；已确认初生历史仍可读；返回不包含测试future aggregate marker或pending原键，currentInspection仍null。旧历史对象失效，但新读可用。

变体只证明source.2读分责对“私仓world变化/pending”不错误绑定或泄露，不证明真实reserve后继数据完整、原子提交、B/T/E/R或浏览器已运行。真正engine接入需独立复核。本包不提交reserve领域效果、不写Root2或UI，不冒全41/当前P11.02验收。

精确源码/测试/旧baseline/root SHA见stable-point.json。原源1和f0的所有历史证据未覆盖重签。

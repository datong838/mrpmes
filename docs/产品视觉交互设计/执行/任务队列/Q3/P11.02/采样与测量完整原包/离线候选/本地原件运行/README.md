# PhysicalStorageOriginRegistry.local.1

本包实际实现协作机制§9的一类来源闭环：**固定五件confirmed_storage交接与初状态观察**的具名本地Schema登记、校验/激活/退役、独立来源producer、私有登记数据及当前reader。不是七families/全部后继原件issuer；未接live/Session/raw/source，也没有执行record出生。

已全文读机制§9，读M5采样初生B写集稳定入口及接口/原子边界全文，也读根 `采样初生B/根有限采用与运行后继.md`。根有限采用不是本包成功出生凭证；原M5封包adopted=false保持历史，不改原manifest。稳定问题ID QLT02-COLLECTION-CREATED-ORIGIN-01，采样目录MGT-008仅历史别名，非accepted_quote写集。

## 实际运行与原件

`physicalOriginRegistry.mjs`是Node离线模块。创建runtime时真正readFileSync两份固定包/补料原bytes，计算SHA并逐值等受控选中pin，不接受caller传manifest/seed/passed。检查所有原件实际body/bytes/digest及五旧original全文未改；读取完整local内容Schema并按实际数据运行有限校验，再核每件采样/交接/初状态/受理时序、完整piece/input/inspection/plan/lot与policy/storage/retention/身份scope。seed中的原local receipt仅保输入历史性质，不能作为正式command_receipt资格。

源Schema不是整body const。受控原件有完整封闭properties/required/类型、source版本与producer约束；raw10 Schema按固定当前161列镜像推导完整十列/type/nullable/maxLength，source receipt Schema另有完整封闭字段。三份Schema的实际对象、canonical bytes/digest均存私仓Schema记录可读。不得由caller传Schema或activation:true绕过。

真实登记状态：

```
未登记 --declare(expectedVersion=0)--> draft v1
       --check(expectedVersion=1)--> checked v2
       --activate(expectedVersion=2)--> active v3
       --retire(expectedVersion=3)--> retired v4
```

check运行五份完整body/raw真实校验结果，产生含source pins/真实actor与时间的独立校验记录。activate检查该私有记录和精确Schema digest，不接受自报布尔。schema版本冲突无写入。retired保旧登记/原件/校验链；禁止新原件发行，当前有权历史读取及原键查询可以继续。

producer仅收本地命令key、已存在clientPieceKey与预期Schema版，不收拟提交body/UUID/hash/passed。它从已封独立场景事实取得完整实际body，按active版校验，生成实际独立本地source受理receipt和raw10审计、登记行、原键索引及生命周期事件。登记源ID复用已有合成handover input身份；raw/receipt是本新local registry的实际原件，原seed raw/receipt仍作为带pin输入保留，未覆盖或重签。新receipt id由owner私有nonce和原键产生，区别于seed receipt；只分配来源登记/来源receipt/本地校验身份，不分配未来业务实体ID。

登记完成之后才可读到 `localQualification.registeredOriginReadable=true` 等本地资格；这些值来自实际私仓Schema状态/登记数据和当前授权检查，不是调用方输入。这一类local成功不会因为global/native=false而一律incomplete。完整原件读取含body/bytes/digest/raw10/receipt、实际登记元数据、全部原依赖、Schema对象/字节、当前读取观察及生命周期；可核真正存在的私仓记录。

`raw.receipt_id`在此具名local来源版本中精确指向私仓真实local_source_received原件。它不是现161企业表command_receipt行；需要正式SQL接合时仍需对应provider/issuer合同，不能拿此local receipt冒原FK已满足。此差额不阻止本包local原件登记/读取完成。

## opaque owner及当前权限

私有WeakMap分别保存owner、currentAuthority和真实descriptor句柄；对象无公开session字段。authority独立交可信本地控制层，不能交业务UI作为可自授权限按钮；owner只有读取/受限issuerAPI，不可凭owner重建authority。当前controller是具名local运行边界，不宣称连接企业IAM实时provider。

每次Schema/issuer命令及reader（包括byKey/inspect/旧descriptor）先查owner仓的**当前**观察：readAllowed、issueAllowed、五维tenant/legalEntity/site/partner/item、具体purpose、六组完整字段、真实account→employee→稳定person关系、原record资格、独立assignment/fieldGrant及全部半开窗。原actor/原grant/policy来自受控原件；当前观察更新仅独立opaque authority可做。调用者传旧权限copy不会被reader采用。账号别名虽同人，若assignment未授该账号也不自动允许。

撤读同时遮原件、原键、Schema及登记元数据；撤写仍可保当前有权历史读，但不能命令重放。恢复同owner原key取得同原bytes/receipt/登记ID。当前观察或Schema生命周期改变后，旧descriptor失效；byKey重新验证当前许可后给新句柄，指向原登记。owner/authority/descriptor克隆、伪字段对象、跨owner和新owner原key都不能恢复。返回值冻结且深克隆，伪改公开快照不影响私仓。

owner及registry当前仅驻本进程内存，没有把导出JSON当持久恢复凭据；进程重启/owner丢失无恢复能力，不能bootstrap伪称原会话。后续接Session/持久化时须另做opaque可恢复仓及当前读权重核，不在本包冒已经完成。

## API

```js
const {owner,authority}=createPhysicalOriginRuntime();
declarePhysicalOriginSchema(owner,{key:'schema-declare',expectedVersion:'0'});
transitionPhysicalOriginSchema(owner,{key:'schema-check',action:'check',expectedVersion:'1'});
transitionPhysicalOriginSchema(owner,{key:'schema-activate',action:'activate',expectedVersion:'2'});
const issued=produceAndRegisterPhysicalOrigin(owner,{
  key:'handover-S1',clientPieceKey:'S1',expectedSchemaVersion:'3'
});
const actual=readPhysicalOrigin(owner,issued.descriptor);
// 只交可信控制层使用：
setPhysicalOriginCurrent(authority,{readAllowed:false,at:'2026-10-28T04:00:01.000002Z'});
// 恢复当前观察后，用同owner+原key取新descriptor/原件：
// readPhysicalOriginByKey(owner,'handover-S1')
```

同key完整命令签名相等返回原实际登记一次；不同piece/schema/version/动作同key拒绝。Schema已retired时原登记byKey是有权历史查询，绝不产生新原件。不同key重复同一已有origin也拒，不能重受理复制。当前命令同步执行，无await重入；本包未实现transport lost ACK/unknown delivery状态机，不冒原Session unknown验收。

## 验证与边界

`registry-recheck02-results.json` 19/19有限例，`-originals.json`保实际Schema登记/校验/事件链及完整已登记原件读出。含实际schema三阶段、五件真实登记、拒caller body/activation:true、版本冲突/原键幂等、原键撤权/恢复、字段/用途/五维scope/真实账号员工自然人/半开窗、同owner/克隆/跨owner/新owner、冻结快照、retire旧读与新发、旧seed receipt不冒本registry受理、实际读取bytes漂移。

首15/15结果保留。扩展结果文件虽名registry-stable-results，实际为18/19原失败记录，未覆盖：其中fs故障注入按String(URL)匹配中文路径，URL编码导致未命中；保存原harness `verify-registry-drift-harness-first.mjs`，仅将匹配改为fileURLToPath，真正拦截读取返回值追加一空格后实际seed SHA检查拒绝。测试从未修改源文件字节。后recheck01、加raw/receipt完整Schema后的recheck02均19/19。

globalIssued/nativeAdmission/formalCommandReceipt/sourceGuardAndBodyAdoptionComplete/recordBirthExecuted始终false；local成功单列，不冒企业发行、正式IAM、原161 SQL/FK、标准完整Schema引擎、真实旧reader、born collection或原子业务工作单元。本包没有修改被冻结raw或来源/clock/Session/live/shared/Git。

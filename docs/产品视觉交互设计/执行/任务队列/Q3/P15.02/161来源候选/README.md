# MOLD02 当前161来源具名候选

这是可审的独立LOCAL合同候选和纯关联校验器，不是新来源producer或受准命令。只支持P15.02六命令的适配范围；`formal493Compatible/global139/SQL/protectedProviderInstalled`均false。不启动实例、不创建owner/批准，不改原Schema、当前模型、live或上一包证据。

## 交付与复现

从工程根运行：

```sh
python3 docs/产品视觉交互设计/执行/任务队列/Q3/P15.02/161来源候选/generate-candidate.py
python3 docs/产品视觉交互设计/执行/任务队列/Q3/P15.02/161来源候选/verify-candidate.py
node docs/产品视觉交互设计/执行/任务队列/Q3/P15.02/161来源候选/verify-directory.mjs
```

`candidate-registry.json`保全部262原资源原值，另加入44个新LOCAL资源。`old-to-new-uri-map.json`逐项映射旧/新URI与schemaVersion；`exact-json-differences.json`保原始before/after与JSON指针，可逐项重放到原节点得到候选。`generation-check.json`列逆闭包、refs、源模型/布局和真实物理约束差异。独立verify脚本重新应用差异、从候选根遍历refs、核所有受影响引用和公开合同保持；不是完整JSON Schema引擎。

`source-pins-before/after.json`以实际读取字节取起止SHA，含原完整catalog/encoding、153/161模型与生成器；另有最终固定点记录本目录实现及验证器。`first-41-generated/`保首次41资源候选与当时有限结构绿：后续发现三类额外物理谓词变化，已补44点，首次不是已发行合同/旧producer，不移贴为44点通过。

## 真实变更

原selected的六business/logical/transport/response/event与裸R均保持原$id和原值，channel/主批准/动作依赖/NULL/七原生规则/七治理/十二final没有减免。private execution因ready/source语义变化改用新LOCAL$id；旧dispatcher/command revision不能据旧身份接纳新body。

新资源命名规则为：

```
urn:local:mrpmes:p15-02:source161-candidate.1:<原URI去掉urn:mrpmes:>
```

例如新source为`urn:local:mrpmes:p15-02:source161-candidate.1:moldJoint493:source`，新目录行是`...:moldParents493:row.business_subject`。有schemaVersion常量的变更资源同时改成`LOCAL.P15.02.source161-candidate.1/<原版本>`。无schemaVersion属性的行Schema没有凭空增加一个实例列，而以新$id分责。

目录投影是当前161确切6列、全required、additionalProperties=false：id、tenant_id、created_at、row_version、subject_kind、object_id。row_version采用精确正int64十进制字符串，拒绝0/负数/前导0/溢出；这是目录登记版本，不能替mold.row_version、control.version或transfer.version。created_at复用既有物理timestamp投影编码；原11槽不再作为当前物理列。

新source/native/phase当前modelSha256为46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63。新source仅custody解释，profile/code/identity选择显式限六身份；其它族不获得新适配资格。完整原registry仍留其它原资源供原件解释，不表示它们成为新候选入口。非本包分支在新source的相关选择中不可达；不改变旧registry里的历史定义。

投影词汇仍118表，不是每次查118全表。原按profile精确selector/条件NA/完整性职责保留；每次只取六动作适用范围。

不能只更换历史63df…布局头。本目录实际生成完整`projection-layout.body.json`，含精确投影Schema、当前物理列/NULL/PK及六命令范围，以具名`LOCAL.P15.02.python-json-codepoint-sort-utf8.1`编码：Python JSON对象键Unicode码点排序、UTF-8、无空白、ensure_ascii=false、不改变数组/字符串/NULL/布尔，SHA覆盖文件原字节，排自摘要。它是新LOCAL布局规范，不冒原493 issuer算法/签发或既有兼容manifest。

逐118表核原153到161：除目录改列外，已消费列type/NULL没有差异；但business_rule_definition的CHECK、mold_maintenance_expense_allocation及quality_scope_account的FK存在真实变化。因此这三行Schema也独立新$id并纳入逆闭包。四种变更表（含目录）的`x-localCurrent161TableConstraintBinding`明确实际model/table指针和约束摘要及`actualConstraintEvaluationRequired=true`；完整before/current约束在`current161-projected-table-constraint-deltas.json`。这些是明确的LOCAL语义注解，不是JSON Schema自动执行SQL/FK的断言；后继有限validator必须显式识别该注解用途，不能静默声称执行了其谓词。

所有新资源中的$id、$ref及指向受影响Schema的语义URI常量统一重写；直接变更和逆依赖均新命名。原262资源保字节等值，候选新资源没有回指“语义已变但仍用旧URI”的引用。历史档案自身原模型/原Schema仍按原件解释；新phase的当前消费者头不等重签旧snapshot，不能把旧原件改成46f模型。

## 固定mold目录关联纯函数

```js
import {checkMoldDirectoryReference} from './moldDirectoryReference.mjs';
const structural = checkMoldDirectoryReference(subject6, {tenantId, moldId});
const relational = checkMoldDirectoryReference(subject6, {tenantId, moldId}, suppliedObservation);
```

`subject6`就是六列，固定subject_kind='mold'；无table/SQL选择参数，不接受accessor作为数据。无observation只返回structure_only。传入NULL不能视为无provider或零行，明确拒绝。

纯数据observation形状为：

```js
{
  selector: {
    code: 'LOCAL.P15.02.mold-by-tenant-object.1',
    repo: 'mold', tenantId, objectId: moldId
  },
  retrievalState: 'complete', fieldAccess: 'complete',
  hasMore: false, terminal: true,
  rows: [/* exact current161 mold 12-column row, not a control or directory row */]
}
```

函数拒绝未查/partial/unavailable/forbidden/NULL、字段不足/缺页、错误repo/tenant/object、重复行，以及目录已登记却实际完整查询为0行的孤儿。匹配时核当前mold全12列的结构和目录tenant/object相等，NULL原样保；目录版本与独立mold业务版本分别输出，不要求二者相等、不推进任一版本。纯decoder只支持原时区时间和1..6位小数精度，不补午夜或静默截断多余位；实际codec政策仍须新provider具名证明。

**所有返回都保持targetExistenceChecked=false、protectedProviderVerified=false、currentQualificationGranted=false。** 有完整给定数据时只标`suppliedObservationJoinChecked=true`，是关系检查，不是调用者字段完成真实查询的证明。即使rows内status='ready'，也不发现场/交接/技术许可。

后继必须由真实受控same-root provider独立出生原件和opaque reader：按固定tenant/object查询真实mold仓，保原Schema/body/bytes/digest/receipt和完整分页/字段用途/时点；读取前后及await/final重新核当前scope/权限/epoch/Root/CAS。provider品牌先核，再将同一原件数据交纯函数。禁止把caller给的fieldAccess/complete或任意verifier回调当可信签发；本实现没有这样的假品牌入口。其它kind依赖仍须各自固定repo provider，本函数不因MOLD02而代查全部390种对象。

## 有限验证与剩余

独立JSON关系/差异/引用检查612项实际通过；纯数据resolver35项实际通过，包括NULL、缺页、无权、0/负/溢出目录版本、foreign tenant/object/repo/kind、accessor、重复/孤儿及原输入不变。没有运行actualprefix、owner、SQL、完整Schema引擎、真实IAM或批准消费。

下一准入仍缺真实mold/目录/保管头或absence、独立现场/责任/纠正原件、外层冻结意图与同父依赖/批准、受控collector/治理/共享writer/current/final和同world原子回执。这里将源差额物化成可审具体合同，尚未把这些缺项变成已存在。新profile是否有限采用由主线集中交审，不借结构测试宣布formal493兼容。

# SAL06-ROOT-1 四读取与未知案例独立审稿

2026-10-27，独立 A。真实源码在 `交互原型/src/domains/salesHandoff/`，不是 fulfillmentRisk。只新增本 11 组；不改领域/公共源码、记忆/导航/Git，不开浏览器。原始未知案例红证据与修后证据应分开，不覆盖本截点。

## 实际发现

`handoffModel.js` 的 getSnapshot 用 `SNAPSHOTS[id] || SNAPSHOTS.normal`。未知字符串默默返回另一具名 normal 案例及其完整订单/余量；toString、__proto__ 命中继承属性，再传 publicSnapshot 会抛异常。导出入口及异常保留阅读状态不能安全表示“案例不可用”。现有正常 selector/reducer 已对白名单场景限制，不称当前按钮允许任意订单输入；root 更不能把此函数当外来订单/任务对象解析服务。

独立 `11-SAL06未知案例精确读取.test.mjs` 首次 5 项为2绿3红；红为未知字符串、toString、__proto__，保存在 `11-SAL06未知案例首审红证据.json`，含原 UI/model SHA 与完整输出。root 已确认拟改精确自有键，否则返回 null，View安全显不可用、只由用户显式选具名案例。修后另存，不回写本红。

最小接入建议：Object.hasOwn+精确字符串身份；无效案例不默认另一对象、不生成业务成功/零值、不展开正常订单资料；空状态仍可显式恢复阅读案例。React hooks 在所有返回路径保持顺序。本页是只读合成案例目录，不加业务写动作。

## 现行准确来源

按 memory10 的 current_candidate_product_read_unification_key 实读 current517，实际 /pages/5 为 SAL-06：actualActions=[]，六字段、sales_order_line / physical_occurrence_case 两主根；四读取 URI 与包记录完全对应。当前517文件SHA与memory expected相同；来源32节点逐文件SHA本截点无漂移。没有修改 expected，不因其它包历史 memory10 漂移推断本包失败。

`11-SAL06四读取来源与原样验证证据.json` 保存当前517完整页节点和四个实际原Schema节点：

| 读取 | 当前准确原合同 | 必须保留 |
| --- | --- | --- |
| 主request | product511 `3d17d4ce65092fbf4bb758fd` | scope/purpose/filter/asOf/model/readerBinding、固定程序绑定；不变任意SQL |
| 主response | product511 `0c48dceafc0f7a3c9ae30755` | readView/asOf/knowledgeCut/complete/consistency/permissionGeneration、六cells、relatedCollections/count/cursor、aggregates、executionAuthorized=false |
| relatedRequest | `fea29dbe742980f4b127d356#/$defs/SAL-06` | 三固定程序，余量动作/物理应用/物理案件自读准确root |
| relatedResponse | `255f7be65bd2f3a1f6369e00#/$defs/SAL-06` | 三visible分支+安全状态分支；每集合countKnown/count/complete/cursor/sourceUsed、每cell独立sourceIdentity/readView |

四合同仍是517明确采用的product511/139字节，不虚构161新Schema。当前展示模型并不构造这些完整wire，作者也明确声明；sourceUsed文档、当前ACL、分页游标和服务器全量不是本前端已实现能力。不能用几条本地records推断真实服务完整集合。

## 实际九源与页面语义

已重读402第1/4/7/8及自审，原模型/UI和两个作者验证脚本。实际固定九源内没有新增业务错误证据：

- Q/F/C/R对同单位、同截点完整当前批次汇总；退役乙60保历史；普通退回10不减F。normal为180/55/15/110，zero为180/165/15/0；incomplete不总计，逐批缺源不填0。这里是固定整数合成读取，不宣称完整Decimal算法或任意外部数据守卫。
- 发出/系统效果/客户认可/可结算四口径分列，occurred70/55/45/40不相加，confirmed与partial分轴；不因待入账再出货。custody_only库存指针NULL而保真实在手来源；mixed另一原件单列；legacy121 visible NULL保原库存约束，不猜成unknown/stock/custody。
- 六字段逐原件选，关闭与重开有不同source与receipt；未选关联根不适用与unknown/unavailable/masked/visible NULL分别呈现，非visible cell不保value/sourceIdentity/readViewId。restricted财务只授权摘要，原件record及链接为空；现有搜索/详情读同投影。没有把前端合成投影称为恶意任意来源清洗器或真实撤权服务。
- unknown保原key/原正文摘要、pending及效果unknown；筛选、选节点/原件、排序、路线和不存在submit action均不写业务、不改变原键。页面明确专用案件原回执服务未接，不假查询成功。
- 固定图12节点/15边，筛选仅变强调，不删中间边。固定跳转只是现有工作区，既不带订单身份也不继承授权/消费他页成功。责任已接受不等实际完成；本页没有接受/批准/完成/补账动作。

真正运行撤权/来源事件没有现成接收机制，交稿已声明未验；root接入必须继续显明独立合成只读性质，不能以切restricted案例代替实时ACL重判。未来服务读取每次仍需按当前actor/purpose/readView/permissionGeneration核权限；此为未实现接入边界，不是本轮额外伪造输入反例。

## 本次验证与结论限度

原作者有限只读脚本实际退出0：9源/6字段/12节点/15原边/1080筛选排序；原呈现脚本实际退出0：默认Provider SSR20281字符、9源37选原件SSR及CSS静态。独立两控制项分别核九源身份/0写及masked用途、unknown原键在现有阅读action下保持，均绿。通过数不代表四wire全Schema验证、浏览器、真实ACL/服务器/完整服务或六端验收。

本轮明确需修仅未知案例/继承键入口；已保原红并通知root可改。其余固定源与当前交付边界以上述实核为限。root负责共享适配、实际页面与浏览器；修后另做有界复核。

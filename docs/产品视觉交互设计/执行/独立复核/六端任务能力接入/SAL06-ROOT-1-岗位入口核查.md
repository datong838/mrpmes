# SAL06-ROOT-1：岗位、四读取与导航

2026-10-27。只为本轮SAL06接入独立核当前517/516、原25岗×六端矩阵、511四读角色与402正文的共用/SAL06/自审边界。仅新增本目录SAL06前缀文件；不改代码、共享、记忆、导航、Git，不开浏览器或服务。

**SAL06是“履约风险与岗位交接”只读工作区：当前组织视图为KBV-02客服跟单、KBV-03销售主管、KBV-16发货员／物流调度；正式主动作和子任务均为0。** 角色视图不是ACL，菜单可见也不授读取财务原文或执行发货、核销、补账的权利。

## 岗位组织与主／子任务

准确现行517位置：`docs/system/新MES系统设计/全波次设计附件/U25整轮审查/finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json#/pages/5`。

- `/roleViews`恰为KBV-02、KBV-03、KBV-16；原25岗矩阵中也恰是ROLE-02、ROLE-03、ROLE-16的熟手工作区含SAL-06。
- `/actualActions=[]`；当前516准确入口清单没有pageId=SAL-06的条目。因此不能造一个main“发布交接”或subtask“接责完成”。页面中的查看责任、选原件、筛选、返回只是阅读交互。
- ROLE-01销售业务员、ROLE-17/18/19财务各岗没有因此获得SAL06默认组织入口；他们各自已有工作区与真实独立权限保留。也不能反过来把组织列表写成拒绝真实获权跨域读取的硬编码角色表。
- 客服跟单侧重分批交付与未完义务，销售主管侧重商业承诺／变更风险，物流岗侧重发货通知到真实交付；三者不能因同看本页而共享整套商业、库存、客户或财务权限。

## 四读取是四个角色，不是四条业务命令

以下均在`docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json`，由当前517页`/reads`明确选择。

|角色|准确JSON pointer|具体目的、范围、时间与结果|
|---|---|---|
|主request|`/$defs/3d17d4ce65092fbf4bb758fd`|purpose固定current_workbench；scope、readerBinding、过滤程序和relatedSelections固定受权读取，根sales_order_line或physical_occurrence_case；asOf必填，分页/游标续同范围|
|主response|`/$defs/0c48dceafc0f7a3c9ae30755`|readViewId、asOf、knowledgeCut、complete、consistency、missingReasons、permissionGeneration分列；六字段按原sourceIdentity及readViewId，页根executionAuthorized=false，actionHints强空，readerBindingDecision也固定不授权|
|relatedRequest|`/$defs/fea29dbe742980f4b127d356/$defs/SAL-06`|三个固定program分支，逐分支root、scope、readerBinding、asOf、filters、pageSize、cursor；**没有独立purpose字段且对象封闭**，不为接UI任务上下文擅加wire字段。准确用途由固定程序和受权scope/readerBinding接合|
|relatedResponse|`/$defs/255f7be65bd2f3a1f6369e00/$defs/SAL-06`|三个visible程序结果＋一个安全状态分支。visible含root、readViewId、asOf、逐行sourceIdentity/cells、complete、countKnown/count、cursor、sourceUsed；非visible只给state和safeReasonCode|

关联三个准确程序分别为：

1. `REL461-744d5c77d49891b8e5b7`：以sales_order_line为根，读余量动作种类F426-402ddc0a8c17和原回执F426-a374ec3d71be。多条关闭/重开原件分别选，不任取首条当当前合计。
2. `REL461-8b29065846f486608baa`：以physical_occurrence_case为根，读实际效果类别F426-7df5bc579bda、发货库存来源F426-531bf843f5a4，保真实physical_application原源。
3. `REL461-self-SAL-06-physical_occurrence_case`：以physical_occurrence_case为根，读确信状态F426-b35bf5607aad和入账状态F426-b2a96a8d6422；事实是否已发生与效果是否已完整入账分开。

六字段当前161读取绑定在当前517 `现行583字段374外键及3目录解析读取设计517.json#/fields/44`至`/fields/49`。只有delivery_inventory_effect可NULL；其它字段不能用NULL代未知或无权。511原wire仍含139/modelSha原常量，不能仅换SHA称161服务读取已兼容或已实现。

## 时间、unknown与隐藏状态

- 402正文§1要求cursor绑定actor／目的／过滤／排序／同snapshot。主读asOf与knowledgeCut不同，关联读用其实际asOf、readViewId及sourceUsed；当前可见几行或早期来源不证明完整当前集合。
- 同line、同UOM、同截点且完整当前active series才算Q/F/C/R。退役历史不计当前；普通退回不自动减净履约F；缺源、混合单位或无法统一时点时显示unknown原因，不做风险0或总余量0。实物已发、系统入账、客户认可、可结算四轴不相加。
- unknown原结果按同tenant／准确commandRevision/code／原key128／bodyDigest查原回执；not_found不是未执行证明。本页只有只读跟踪，不造换键重试或再次发货。当前状态不能重构原冻结回执。
- 单元格及关联非visible分支为masked、unknown、not_applicable、unavailable，只有state和safeReasonCode；不带value、sourceIdentity、readViewId。visible NULL、真实0及上述四状态分开。无权对象整体可披露性按共同权限／拒绝规则，不从知道ID、看见连线或角色名泄标题、计数、财务原件。
- 财务受限时只给当前获授风险摘要，不能通过搜索、提示、关系图、导出／AI或跳转看见底价、信用、银行或工资原文。获准跳转仍在目标域重核对象／用途／字段，不继承本页读取权。

## root可直接用的导航中文

|位置|建议|
|---|---|
|完整工作区名|履约风险与岗位交接（保517名称）|
|窄栏短名候选|跟单（2字；这是UI建议，不是新增角色或正式服务名）|
|工作区说明|核对当前承诺、履约风险和跨岗未完事项，查看原件并找到下一责任。|
|父hover/focus提示|区分实发、入账、客户认可和可结算；按原对象与读取截点看阻断，原结果未知时保原尝试。|
|界面分区候选|履约总览／来源与原件／岗位接力|
|只读标识|只读跟踪|

UI可以把“核当前承诺与履约余量”作为首个阅读目标，再选“查看订单余量动作原件”“核对实际发生与入账效果”“查看下一责任”。这些是阅读任务层级，不注册主／子命令，也不把已读或责任接受显示成实际业务完成。转页保原taskKey、对象与固定源版、当前用途、读取截点、筛选与所选原件及安全返回位置；本包不决定具体hash或跨页对象适配。

六端建议仅供本轮壳层安排：桌面保专业关系／原件阅读，Web可做获权只读协同；触摸／移动只承载必要当前任务、风险和交接摘要，经营大屏限最小安全口径，设备同步只观察来源／处理结果。它们都不增加发货、补账、财务或设备控制许可；没有正式动作不等只读查询可以绕ACL，也不代表六端视觉已验。

## 有限核验

`SAL06-ROOT-1-核查.py`定位当前选择，核三岗位与原矩阵相符、517动作空／516无入口、四URI与$id准确、主purpose与关联请求不乱加字段、读结果无执行权、三关联程序及隐藏状态、六字段当前绑定。生成与`--check`通过的结构化结果见[岗位读取与导航建议](SAL06-ROOT-1-岗位读取与导航建议.json)。

本轮没有运行SAL06作者脚本、浏览器、实际服务或真实权限／完整分页／精确Decimal验收，未把作者交稿和SSR当根已验。root仍负责接入与实际交互核查、记忆注册及导航。

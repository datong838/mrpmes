task: N55
# ADM-01 账号与权限 研究报告

- 检查项：N55（菜单14 / 来源：§7.1 菜单14·账号与权限）
- 左侧菜单：菜单14 · 账号与权限（路由：`account-access`）
- 页段：ADM-01 ｜ 顶部业务链归属：platform（ADM-01 段）
- 前置节点 / 后置节点：菜单13 末节点 DOC-03 报表模板与受控输出（N54）；后置 N56 ADM-02 规则参数编制（菜单15 `rule-drafts`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「配置/规则型 + 办理/表单型」；准备只读查 `account-access-summary` 端点、accessModel/dataDictionary 合成规模、`user_account/role/permission/user_role` 与 `access_*` 治理表行数、以及 `accounts/{}/role|permissions` 写端点；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：配置/规则型（兼办理/表单型）
- 判断依据：本节点是平台权限治理岗的「账号、角色与权限」治理页——定义角色模板与字段用途策略（配置/规则），再按任务办理角色发布、账号派任、有限委托、紧急访问与撤权清理（办理/表单），并展示账号/角色/权限点底数；不是单纯台账列表，也不是统计看板。

## ① 有没有数据表/数据
- 结论：有底数表（账号、角色、权限点、员工），无治理动作表记录（权限治理流程表全 0）。
- 实查证据：E1、E2（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`user_account`、`role`、`permission`、`user_role`、`role_permission`、`employee`、`auth.auth_credential`、`auth.auth_session`、`auth.tenant`；治理流程表 `access_role_revision`、`access_role_rule`、`access_role_assignment`、`access_scope_revision`、`access_scope_selector`、`access_authority_control/dependency/event`、`authorization_delegation`、`emergency_access_grant/request/review/use/outcome`、`account_ownership_review_task/grant`、`account_ownership_verification_revision/evidence`。
  - 行数 / 样本（E1）：`user_account` **466**（active 465 / disabled 1）、`role` **54**、`permission` **162**、`user_role` **5**（涉及 5 个 user）、`role_permission` **214**、`employee` **4,030**；`auth.auth_credential` 1、`auth.auth_session` 10、`auth.tenant` 1。治理流程表 **全 0 行**（access_role_revision/rule/assignment、access_scope_revision/selector、access_authority_*、authorization_delegation、emergency_access_* 5 表、account_ownership_* 4 表）；`records_data` 中 `accountOverride` kind **0 行**。
  - 老库对照（E2）：`legacy.full.sys_czy` **435**、`legacy.full.sys_power` **214**——`/api/tnet/accounts` 的 source 即 `legacy.full.sys_czy`。
  - 口径差：`account-access-summary` 报 `roleBindings 5`（`user_role` 5 行）而 `role` 54 行是角色字典；summary 不报 role 表 54；`accounts` 466 与老库 sys_czy 435 是两套（新旧账号各一套）。

## ② 页面是否符合该形态
- 页面实际调用的端点：**仅 1 个真请求** `GET /api/tnet/page/account-access-summary`（`useAccountAccessSummary.ts` 唯一 fetch），页头把 466/465/1/5/162/4,030 与 8 项治理动作 0 如实展示；其余角色模板、派任、有限委托、紧急访问、撤销清理与回执全部来自本地 `accessModel.js` + `dataDictionary.json`（`DRILL-` 出现 **2,096 处**）+ `useWorkspaceReducer('adm01-account-access-v1')`（`actions.json` 解码得 **25 个动作**、6 组：role 7 / assignment 5 / policy 5 / emergency 4 / delegation 2 / principal 2；fixtures 26 套）。
- 是否符合：**部分符合（有端面错位）**：真口径条已接并能显示；但办理区 25 动作全是本地合成，保存草稿/发布/派任/委托/紧急授权/撤权清理都不落库。
- 若「无数据」：为什么没数据（链路）：页面 → `account-access-summary` → 后端 `account-access-summary.page.ts` 逐表 count 真实表 → 账号/角色/权限点/员工有真行（`user_account` 466、`role` 54、`permission` 162、`user_role` 5、`employee` 4,030），但 14 张 `access_*`/`emergency_access_*`/`account_ownership_*`/`authorization_delegation` 治理表全 0；`accounts/{}/role|permissions` 写端点走 `records_data` kind=`accountOverride`（0 行）——即「角色发布、派任、委托、紧急授权、账号归属复核一次都没执行过」。旧版 `accountAccess.tsx`（AccountAccessPage）未被任何路由引用（旧路由是 `/system/role-browse`）。

## ③ 前序→本节点状态衔接
- 上一节点：菜单13 DOC-03 报表模板与受控输出（N54）；本域（platform）前序为 N49 HR-01 人员任职合同与资格（员工主档）与 N52 DOC-01 文件与修订（操作规范来源）。
- 上一节点结束态（状态字段/关联 id）：HR-01 结束态为 `employee` 4,030（在册 456）、`employment_assignment` 1,039；无域内 ADM-01 步骤定义（`workspacePageMap` 只有页段归属）。
- 本节点能否读到：**能读到员工与账号底数**（`employee 4030`、`user_account 466`、summary `employees: 4030`）；但读不到任何上游派任/授权单据（`access_*` 全 0、`authorization_delegation` 0），即「谁能被派任」能从 HR 员工主档对上、「已派任什么」无记录；证据 E1/E3。

## ④ 本节点→后节点结束态
- 下一节点：N56 ADM-02 规则参数编制（菜单15 `rule-drafts`，`rule-drafts`）。
- 本节点办完应产出的可移交状态：角色修订发布（`access_role_revision` + `access_role_rule`）、账号派任与条款（`access_role_assignment`）、范围修订/选择器（`access_scope_revision`/`access_scope_selector`）、有限委托（`authorization_delegation`）、紧急授权/使用/复核（`emergency_access_*` 5 表）、账号归属复核（`account_ownership_*` 4 表）的落库记录与按代次的回执；以及账号当前有效角色/权限（`user_role`、`accountOverride`）。
- 现在是否有可读结束态：**无**——上述 14 张流程表全 0 行、`accountOverride` 0、`user_role` 仅 5 条（历史绑定，未见代次回执）；`records_data` 无新 kind 承载；证据 E1/E4。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面有端面错位：真口径已接，25 动作主办理区为本地合成）
- 方案：
  1. **保留现有真口径**：`page/account-access-summary` 一行不删，页头继续展示 466/465/1/5/162/4,030 与 8 项治理动作 0；不做静态假数据。
  2. **把 25 个动作接到真写端点**（不改结构/UI）：角色草稿/修订/预览复制/发布 → `access_role_revision` + `access_role_rule`；账号派任/条款/暂停/恢复/撤销 → `access_role_assignment`；范围修订/选择器 → `access_scope_revision`/`access_scope_selector`；有限委托授予/撤销 → `authorization_delegation`；紧急请求/批准/使用/复核 → `emergency_access_request/grant/use/outcome/review`；策略发布 → 账号主体状态；账号归属复核 → `account_ownership_*`。若暂缺权限表写入口，可先按旧版 `accounts/{}/role|permissions` 的 `accountOverride` kind 做最小闭环（先写 `accountOverride`，再补正式表）。评审「草稿≠授权、发布另办、撤权仅停后续准入、撤一条委托≠整账号失权」硬约束保持。
  3. **口径对齐**：`user_account` 466 与老库 `sys_czy` 435 标注双轨（新账号主档 vs 老账号快照）；`role` 54 与 `user_role` 5 区分「角色字典」与「账号绑定」；`/api/tnet/accounts` 默认 limit 200 拿到 total=200 的截断要写明（`account.page.ts` 用 `items.length` 当 total）。
  4. **验证**：写端点落一行 → `summary` 中对应 8 项之一由 0 变 1；`records_data` 出现对应 kind；`check_readonly` 仍过。成本：后端 1 个 page 路由文件（~0.5–1 人日）按 8 组表分别做写端点，前端把 25 动作的 `submit()` 由本地 reducer 改为调接口（~0.5 人日，需后续立卡，不在本研究阶段执行）。
- 待用户决策：D-62（已同步登记 `Q0-待用户决策.md`）：14 张流程表 vs `records_data` 新 kind 以哪套为准；25 动作哪些先落写端点与岗位/时限；角色/账号两套口径（466 vs 435、role 54 vs user_role 5）以哪个为主；`accountOverride` 最小闭环是否允许；普通管理员不默认看工资/银行/数据库正文的边界。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：权限治理本质是「角色定义岗 → 独立批准岗 → 账号本人/主管 → 撤权复核岗」多岗衔接；页面对「草稿≠授权、发布另办、撤一条委托≠整账号失权、停止新准入≠清理完成」的要求，现有 `access_*` 14 表全 0、`accountOverride` 0 行，单表无法表达跨岗独立批准与独立复核；且正处「角色发布/派任/委托/紧急授权」一次都没发生过的冷启动状态，若不建协同步骤，放权与撤权都无留痕。
- Q2 若需要，协同怎么建模：发起＝权限治理岗按任务建草稿/请批（来源=角色模板或账号派任）；承接＝独立批准岗（不得与发起同一自然人）+ 账号本人/主管（委托确认、账号归属复核）；前置＝员工在职/账号 active、精确入口与字段用途范围、上一次批准代次；时限＝**无真源不编，待用户决策（D-62）**；证据＝按代次的回执（修订/规则/派任/委托/紧急使用结果）、清理确认回执；关闭＝批准岗或复核岗关，撤权/清理 可按实际进度重开复核。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待独立批准 / 待账号本人确认 / 待独立复核」三类待办；交接面为权限治理岗→批准岗的审批交接、账号归属交接（离职/调岗）；消息只作通知；不得用「管理员有权」替代审批，也不得把历史允许当今天许可（今天无读取权不披露旧敏感回执）。
- Q4 与腾讯 IM 群关系：**需推送部门群**（权限治理岗/管理员群）——紧急授权与撤权清理这类高时效事项推群通知；紧急访问可群内认领（待值班管理员确认）；按页面「独立批准/独立复核」语义需回执，回执落 `emergency_access_review` / `account_ownership_verification_revision` 后再关待办。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/规则型兼办理型：既要有「可派任的账号/角色/权限点」底数列表，也要有待办与办理队列（页面已有 `PlatformTodo` 待办区 + 动作列表）。
- 实际是否有数据列表：**无真实列表**（仅页头一句真口径文本；`PlatformTodo` 的 `AC_TODO=[]` 空数组，动作列表来自本地 25 动作，非真实任务）。
- 列表入口/位置：页头 `AcRealSummary`（仅文本，非列表）；`PlatformTodo` 组件（`AC_TODO=[]`）；左侧动作列表（本地 `actions`）；`数据来源端点`：`GET /api/tnet/page/account-access-summary`（页面实际调用，唯一真请求）；另存在未接的 `GET /api/tnet/accounts`、`GET /api/tnet/accounts/{}`、`POST /api/tnet/accounts/{}/role`、`POST /api/tnet/accounts/{}/permissions`。
- 数据来源端点：页面实际调用 `page/account-access-summary`；真实账号列表端点 `/api/tnet/accounts` 存在但**未接**。
- 真实数据探查（E1/E2/E3）：`user_account` 466（active 465/disabled 1）、`role` 54、`permission` 162、`user_role` 5、`role_permission` 214、`employee` 4,030、`auth.auth_session` 10；老库 `legacy.full.sys_czy` 435、`legacy.full.sys_power` 214；`/api/tnet/accounts` 实返 total 200（默认 limit 200，role 分布 operator 198 / viewer 1 / admin 1，样本 翁紫依/周瑞/徐海英/顾春芳）。
- 是否有行内点选/详情入口：**无真实点选**（页面动作列表可选、Panel 可展开，但对象是本地 fixture 26 套，不是真账号）；旧版 `/system/role-browse` 不在本页路由。
- 若「应有而无」或「有端面无数据」：为什么没数据——`account-access-summary` 只做 count，不返列表；`/api/tnet/accounts` 存在但没人调；真账号 466 与老库 435 已可读，但治理动作 14 表 0 行，导致「待办/派任/委托/授权/复核」无对象可列。缺口方案（只写文档）：①把 `PlatformTodo` 的 `AC_TODO` 改为调真端点，从 14 表读待批准/待复核；②页头下方接 `/api/tnet/accounts` 做账号/角色/权限点列表（分页要修 total 截断）；③25 动作落写端点后列表从空转真。

## 证据
```text
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'user_account',count(*) from user_account union all select 'role',count(*) from role union all select 'permission',count(*) from permission union all select 'user_role',count(*) from user_role union all select 'role_permission',count(*) from role_permission union all select 'access_role_revision',count(*) from access_role_revision union all select 'access_role_rule',count(*) from access_role_rule union all select 'access_role_assignment',count(*) from access_role_assignment union all select 'access_authority_control',count(*) from access_authority_control union all select 'authorization_delegation',count(*) from authorization_delegation union all select 'account_ownership_review_task',count(*) from account_ownership_review_task union all select 'auth.auth_credential',count(*) from auth.auth_credential union all select 'auth.auth_session',count(*) from auth.auth_session union all select 'auth.tenant',count(*) from auth.tenant"
user_account|466
role|54
permission|162
user_role|5
role_permission|214
access_role_revision|0
access_role_rule|0
access_role_assignment|0
access_authority_control|0
authorization_delegation|0
account_ownership_review_task|0
auth.auth_credential|1
auth.auth_session|10
auth.tenant|1
$ psql ... -Atc "select 'access_scope_revision',count(*) from access_scope_revision union all select 'access_scope_selector',count(*) from access_scope_selector union all select 'emergency_access_grant',count(*) from emergency_access_grant union all select 'emergency_access_request',count(*) from emergency_access_request union all select 'emergency_access_review',count(*) from emergency_access_review union all select 'emergency_access_use',count(*) from emergency_access_use union all select 'emergency_use_outcome',count(*) from emergency_use_outcome union all select 'account_ownership_review_grant',count(*) from account_ownership_review_grant union all select 'account_ownership_verification_revision',count(*) from account_ownership_verification_revision union all select 'account_ownership_verification_evidence',count(*) from account_ownership_verification_evidence"
access_scope_revision|0
access_scope_selector|0
emergency_access_grant|0
emergency_access_request|0
emergency_access_review|0
emergency_access_use|0
emergency_use_outcome|0
account_ownership_review_grant|0
account_ownership_verification_revision|0
account_ownership_verification_evidence|0
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%accountOverride%' or kind ilike '%account%' group by 1 order by 2 desc"
legacy.full.pubBankAccount|10
$ psql ... -Atc "select count(*) from records_data where kind='accountOverride'; select count(*) from records_data where kind='legacy.full.sys_czy'; select count(*) from records_data where kind='legacy.full.sys_power'"
0
435
214
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/account-access-summary"
{"summary":{"accounts":466,"activeAccounts":465,"disabledAccounts":1,"roleBindings":5,"permissions":162,"employees":4030,"roleRevisions":0,"roleRules":0,"roleAssignments":0,"scopeRevisions":0,"scopeSelectors":0,"delegations":0,"emergencyGrants":0,"ownershipReviews":0},"note":"账号与权限点是真的（user_account / user_role / permission / employee），但权限治理动作一次都没落库：access_role_revision、access_role_rule、access_role_assignment、access_scope_revision、access_scope_selector、authorization_delegation、emergency_access_grant、account_ownership_review_task 全部 0 行。本页的角色模板、派任、有限委托、紧急访问与撤销清理均为办理流程演练..."}
$ grep -rn "fetch(\|api/tnet\|http\." client/renderer/src/pages/d/accountAccessVisual
client/renderer/src/pages/d/accountAccessVisual/useAccountAccessSummary.ts:56:    fetch('/api/tnet/page/account-access-summary', { headers: { Accept: 'application/json' } })
$ node -e "decode dataDictionary.json ..."   # 解码 accessModel.js 用的 dataDictionary
root keys [ 'actions', 'fixtures' ]
actions 25
groups { role: 7, assignment: 5, policy: 5, emergency: 4, delegation: 2, principal: 2 }
first [ 'delegation.grantLimited:授予有限委托', 'delegation.revoke:撤销该委托', 'access.role.createDraft:编制角色草稿', 'access.role.reviseDraft:完整修订角色', 'access.role.previewCopy:预览角色复制', 'access.role.publish:发布角色修订', 'access.role.assign:为账号建立派任', 'access.assignment.publishTerms:发布派任新条款' ]
$ python3 -c "s=open('client/renderer/src/pages/d/accountAccessVisual/dataDictionary.json',encoding='utf-8').read(); print('len',len(s),'DRILL',s.count('DRILL-'),'DEMO',s.count('DEMO-'))"
len 291943 DRILL 2096 DEMO 0
$ curl -s -m 8 "http://localhost:8080/api/tnet/accounts" | python3 -c "import sys,json,collections; d=json.load(sys.stdin); items=d.get('items') or []; print('total',d.get('total'),'items',len(items),'source',d.get('source'),'roles',dict(collections.Counter(x.get('role') for x in items)))"
total 200 items 200 source legacy.full.sys_czy roles {'operator': 198, 'viewer': 1, 'admin': 1}
$ grep -n "const limit" cloud/server/src/page/account.page.ts
155:    const limit = Math.min(500, Math.max(1, Number(q.limit ?? 200)));
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：账号/角色/权限/紧急授权/委托的治理台账与动作受控（25 动作 6 组）。
- **为什么这样设计**：账号与权限分离、紧急授权有有效期、撤一条委托≠整账号失权（14 §5）。
- **对业务的强化与提升**：466 账号/465 active/1 disabled/5 roleBindings/162 permissions/4,030 employees 可核。
- **边界与约束**：14 治理表全 0；`user_account` 466 vs 老库 sys_czy 435 双轨；`accountOverride` 0；合成 2,096 处 DRILL 隔离。
- **旧系统痛点 → 本设计回应**：access_role_*/emergency_access_*/account_ownership_*/authorization_delegation 等 8 项 0、账号 466 来自老库 sys_czy；旧页权限治理无表；新设计以 14 表为主表（不以 accountOverride kind）、先接账号列表促真待办、25 动作分组写端点、双轨口径标注。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §5；`415–416-BP405` 权限生命周期契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`account-access-summary` 466/465/1/5/162/4,030 + 8 项 0；`access_role_*`/`emergency_access_*`/`account_ownership_*`/`authorization_delegation` 0；`/api/tnet/accounts` total 200（source sys_czy 435）。
- **审查结论与补强**：方案成立。补强：14 表为治理主表（不以 accountOverride kind 起家）；先接账号列表促真待办，再按 25 动作分组建写端点；双轨口径标注。
- **Q0 建议 ★最佳复核**：D-62 维持 ★A（14 表为治理主表，先接 /api/tnet/accounts 与 PlatformTodo 真待办，再按 25 动作分组建写端点，岗位时限业务给）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 25px / 字号 28px / 行高 1.65；surface 2 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——account-access-summary 只做 count，不返列表；/api/tnet/accounts 存在但没人调；真账号 466 与老库 435（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单13 末节点 DOC-03 报表模板与受控输出（N54）；后置 N56 ADM-02 规则参数编制（菜单15 rule-drafts）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接 `/api/tnet/accounts` 真列表（466 账号）；补 14 表与写端点；顶部「账号 → 角色/授权 → 权限变更 → 审计」节点条；本地 25 动作办理区改真端点。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N55-账号与权限-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

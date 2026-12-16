# D91-1 清点：默认登录态 + DEMO-* 前缀

> 2026-12-09 20:58。**只清点取证，不改代码。**
> 任务卡原文：「默认登录态改读后端 + DEMO-* ID 前缀替换（`lib/loginSession.ts:46` 写死"张工/一号工厂"，影响所有页）」。

---

## 一、前置条件实测：三项全缺

| 前置条件 | 实测结果 | 证据 |
|---|---|---|
| 后端有登录态端点 | **有** | `src/auth/routes.ts:92/101/111/121` → `login` / `refresh` / `logout` / `whoami` |
| 登录已启用 | **没有** | `scripts/serve-local.sh:31` → `export AUTH_MODE="${AUTH_MODE:-off}"`，启动日志打印 `AUTH : off` |
| 前端持有 token | **没有** | `grep accessToken\|Authorization client/renderer/src/lib/*.ts` → **0 命中** |
| 后端能给"中文姓名" | **不能** | 见下 |

### 1.1 whoami 的返回字段不够用

`src/auth/whoami/auth.whoami.handler.ts:19-24`：

```ts
export interface WhoamiResponse {
  actorId: string;
  tenantId: string;
  roles: string[];
  modules: string[];
}
```

`src/auth/service.ts:290-304` 实际返回 `{ userId, username, roles:[cred.role], tenantId }`。

前端 `DEFAULT_LOGIN` 需要 4 个字段，能对上几个：

| 前端字段 | 当前值 | whoami 能否提供 | 结论 |
|---|---|---|---|
| `person` | 张工 | 只有 `username`（账号串） | ❌ 中文姓名无源 |
| `factory` | 一号工厂 | `tenantId` → 可 join `tenant.name` | ✅ 可补 |
| `role` | ROLE-06 | ✅ `roles[0]` | ✅ 可补 |
| `roleName` | 计划员 | ❌ 无角色名字典 | ❌ 无源 |

### 1.2 为什么 `person` 拿不到中文姓名

`auth.auth_credential` 表的全部列（`information_schema` 实测）：

```
credential_id | tenant_id | username | password_hash | role | status | failed_attempts | last_login_at | created_at | updated_at
```

**没有任何员工外键**（无 `staff_id` / `employee_id` / `person_id`）。全表只有 1 个账号：

```
cred-dev-admin | admin | admin | 11111111-1111-4111-8111-111111111111
```

而 `employee` 表有 `id / tenant_id / code / name / department_id`——**能取名，但没有链路从 credential 走到 employee**。

`tenant` 表则能直接用：`11111111-…` → **张家港旭德铝制品有限公司**。

---

## 二、DEMO-* 前缀的真实规模（比任务描述大两个数量级）

任务卡只提到 `demandModel.ts` 里的 2 个编号。实测：

| 指标 | 值 |
|---|---:|
| 出现次数 | **5,986** |
| 去重编号 | **836** |
| 涉及文件 | **69** |
| `demandModel.ts` 实际处数 | 25（不是 2） |

### 2.1 集中在 3 个文件（占 81%）

| 文件 | DEMO- 处数 |
|---|---:|
| `pages/d/productionRemainderVisual/remainderRecords.ts` | **2,258** |
| `pages/d/orderLifecycleVisual/lifecycleRecords.ts` | **1,945** |
| `pages/d/customerEngineeringVisual/engineeringApprovals.ts` | **638** |
| 其余 66 文件合计 | 1,145 |

### 2.2 编号前缀分布（前 10）

| 前缀 | 次数 |
|---|---:|
| `DEMO-SOURCE-` | 744 |
| `DEMO-UOM-` | 517 |
| `DEMO-CONTENT-` | 248 |
| `DEMO-LINE1-` | 189 |
| `DEMO-COMMITMENT-` | 171 |
| `DEMO-CUSTOMER-` | 165 |
| `DEMO-IMPACT-` | 163 |
| `DEMO-SPEC-` | 158 |
| `DEMO-OLD-` | 145 |
| `DEMO-ASSIGNMENT-` | 133 |

### 2.3 这些编号是什么

不是"登录态 ID"，是**页面内演示记录集的业务编号**（如 `DEMO-SOURCE-ROW-01`、`DEMO-UOM-KG`）。
它们由各页的 `*Records.ts` / `*Model.ts` 静态定义，**没有对应的后端来源**——因为那些页面本身还没接真（属 A 方案 24 页范围）。

---

## 三、结论

### 3.1 本任务在"只改前端"范围内做不完

要真做，缺三样东西，每样都不是前端能补的：

| 缺什么 | 谁决定 | 影响 |
|---|---|---|
| `AUTH_MODE=on` + 前端登录页 + token 存储 | 架构/产品决策 | 当前所有页面绕过登录直接可访问 |
| `auth_credential` 关联员工（加 `staff_id` 列） | 表结构变更 | 否则 `person` 永远是账号串或写死"张工" |
| 角色名字典（ROLE-06 → 计划员） | 码值字典 | 已有 `911-码值交付` 可查，但需确认是否含角色 |

### 3.2 DEMO- 编号不该"替换"，该"随页面接真自然消失"

5,986 处里 81% 集中在 3 个纯记录集文件，这些页面还没接真数据源。
**先替换编号、后接数据源**等于把真编号编造出来——违反"不许猜"。
正确顺序：页面接真 → 记录集被真实数据替换 → 编号自动消失。

### 3.3 建议拆法（本轮不改 board，仅记录）

| 子项 | 内容 | 前置 | 可做性 |
|---|---|---|---|
| D91-1a | 前端 loginSession 改为「有 token 调 whoami 覆盖 factory/role，否则回退」 | `AUTH_MODE=on` | 当前做了也是死代码（无 token 来源） |
| D91-1b | `auth_credential` 加 `staff_id`，whoami 补 `actorName`/`tenantName` | 表结构变更 | 需用户批准动库 |
| D91-1c | 5,986 处 DEMO- 编号清除 | 各页接真 | 属 A 方案，做完自动消失 |

---

## 四、本轮处置

**不 close 本任务，pause 并留交接。** 理由：
任务卡的 verify 只有 `grep -q 'api/tnet' loginSession.ts`——加一行 fetch 就能"通过"，
但在 `AUTH_MODE=off` + 无 token 的环境里，那是**永不执行的死代码**，close 它就是假绿。

按纪律：宁可停在"未完成 + 原因清楚"，不做"通过 + 实际无效"。

---

## 五、复核命令（任何人可复跑验证本节所有数字）

```bash
# 前置条件
grep -n 'AUTH_MODE' cloud/server/scripts/serve-local.sh
grep -rn 'accessToken\|Authorization' client/renderer/src/lib/

# whoami 字段
sed -n '19,24p' cloud/server/src/auth/whoami/auth.whoami.handler.ts
sed -n '290,305p' cloud/server/src/auth/service.ts

# credential 无员工外键
/Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc \
  "select string_agg(column_name,',' order by ordinal_position) from information_schema.columns \
   where table_schema='auth' and table_name='auth_credential'"

# DEMO 规模
grep -ro 'DEMO-[A-Z0-9_-]*' --include=*.ts --include=*.tsx client/renderer/src | wc -l
grep -rl 'DEMO-' --include=*.ts --include=*.tsx client/renderer/src | wc -l
```

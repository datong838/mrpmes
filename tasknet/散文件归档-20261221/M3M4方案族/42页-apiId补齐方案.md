# 42 页 apiId 补齐方案（HIST-1）

> 2026-12-09 20:42。**本文件只做方案，不改后端、不加接口。**
> 源清单：`tasknet/收尾探查-第5步-静态页补齐方案.md`（110 行）、
> `收尾探查-前端已声明待实现方法.csv`（194 行）、`收尾探查-页面服务对齐.csv`（368 行）。
> 所有数字均由上述三份文件现场统计得出，未凭印象。

---

## 一、先纠正任务标题里的"42 页"

任务卡写的是「42 个正式静态页 apiId 级补齐（约 140 apiId）」。**这个数来自上一轮的粗估，源文档自己已经推翻**：

| 出处 | 说法 |
|---|---|
| `08-开发计划.md` 阶段 3.1 | 42 页 / 约 140 apiId |
| `收尾探查-第5步` §五 | 「需"设计补齐"的页：上一轮估 42 → **本轮修正 6**」 |
| 同上 §一 | 「上一轮判 78 个纯静态页，这个数是错的；重扫后真值 **120 页已声明服务接口但后端没实现**」 |

**所以本任务的真实对象不是 42 页，而是 368 页里的两个子集**（统计自 `页面服务对齐.csv`）：

| 判定 | 页数 | 含义 | 处置 |
|---|---:|---|---|
| A 直连 `/api` | 238 | 端点写在页面里，233 个 handler 缺失 | 属"端点接线"，不在本任务 |
| **B 声明接口、无实现** | **120** | 页面写了 `interface XxxApi { list(); submit(); }`，无实现 | **本任务主场** |
| C 无任何契约 | 10（真页面 6） | 连接口都没声明 | 需回溯 31/28 号合同 → HIST-3 |

B 类 120 页再拆一层：

| 子集 | 页数 | 说明 |
|---|---:|---|
| 有具体方法 | **86** | 共 **194 条**方法声明，可照契约实现 |
| 接口只声明字段（0 方法） | **34** | 契约不完整，需补方法签名才能实现 |

---

## 二、194 条方法的真实构成（决定接口形态，不是清单长度）

按方法名前缀归一成动词族（统计自 CSV 全部 194 行）：

| 动词族 | 条数 | 典型方法 | 建议接口形态 |
|---|---:|---|---|
| query（查询） | **86** | `list` / `listXxx` / `page` / `load` / `fetchPage` | `GET`，直接映射现有表 |
| other（业务动作） | 62 | `acceptTask` / `adoptQuotation` / `auditPeriod` / `convert` / `computeDifference` | `POST`，一方法一命令 |
| submit（提交） | 19 | `submit` / `submitDraft` | `POST`，草稿 → 提交态 |
| create（新建） | 9 | `createDraft` / `create` | `POST`，建草稿 |
| update（修改） | 6 | `updateDraft` / `save` / `edit` | `PUT`/`POST`，带 `row_version` |
| approve / reject | 6 | `approve` / `reject` / `rejectTask` | `POST`，走审批实例 |
| 其余具名动作 | 6 | `voidInvoice` / `confirmShipment` / `confirmPreparation` / `confirmReading` | `POST`，独立命令 |

> **注：62 条 other 里有 9 条是字段误抽，不是方法**：
> `sessionId` / `profileId` / `requestId` / `draftId` / `noticeId` / `settlementId` / `page`（被当方法抽到）。
> **去重后真实方法 ≈ 185 条。**
> 误抽清单（原样记录，不猜）：
> `terminalCapabilityFallback`(sessionId, profileId, requestId)、`mobileInspectionDraft`(draftId)、
> `outputHistory`(page)、`delegationReview`(page)、`shipping`(noticeId)、`settlementSources`(settlementId)。

**关键判断：查询占 86/185 ≈ 46%。** 与第 2 步"56 个只读过程 / 373 次读表没被承接"完全吻合——**缺口的主体现在是查询，不是写**。
这条直接决定优先顺序：先把 86 个 list 补齐，页面就能"看得见数据"；命令接口（submit/approve）可以后做，因为没数据的审批页没人用。

---

## 三、apiId 命名规则（从现有代码提取，不自造）

全仓 `apiId: '...'` 硬编码实例只有 13 处，去重后 4 个样本：

| 现有 apiId | 域 | 动词 |
|---|---|---|
| `uom.createDraft` | uom | createDraft |
| `quote.createDraft` | quote | createDraft |
| `formula.approveDraft` | formula | approveDraft |
| `quality.openInspection` | quality | openInspection |

**规则（归纳自上述样本，不是发明）**：

```
apiId = <domain>.<methodName>
  domain     : 小写业务域，单词合写（uom / quote / formula / quality）
  methodName : 与前端声明的服务方法名**完全一致**（camelCase，不改写、不缩写）
  分隔符     : 单个英文句点，无命名空间、无版本号
```

**为什么 methodName 必须原样沿用前端方法名**：前端 194 条契约是"照老业务流程写的"（源文档 §二），
方法名就是业务语义的唯一权威。后端若改名（如 `list` → `queryAll`），等于要同步改 86 个页面，
这是把"补后端"变成"改前端"，得不偿失。

**domain 怎么定**（三级优先，不允许凭页面名猜）：
1. 服务接口名去掉 `Api`/`Service` 后缀再转小写（`PrintFallbackApi` → `printFallback`）；
2. 接口名无业务含义时，取页面路径最后一段（`pages/d/drawingSpec/` → `drawingSpec`）；
3. 两者都含糊时，**标记 `needsDomainReview`**，交人工定，不硬填。

---

## 四、三类页的处置口径

### 4.1 有方法的 86 页（194 条）
- 逐条按 `domain.methodName` 生成 apiId 骨架；
- 每条标注：`动词族 / 建议 HTTP / 需要的表 / 是否需草稿态 / 是否需要审批`；
- 与现有 139 个已注册 handler 查重，避免撞名；
- 产出落 `194方法映射表.csv`（**HIST-2 的交付物**，本文件只给规则和汇总）。

### 4.2 0 方法的 34 页
接口只有字段定义，没有方法。**不能凭接口名猜方法**，须回页面读实际调用点（`fetch`/`handler.xxx`）。
本任务只登记清单，补签名属实现阶段。样例（前 6）：
`mobileDocumentComment` / `mobileTaskHandoffDraft` / `blindStocktake` / `payments` / `taskHandoffTimeline` / `orderAssist`。

### 4.3 无契约的 6 页
`reviewOrderWalkthrough` / `qualityExceptionJourney` / `engineeringTaskRoute` /
`periodClose` / `reviewToolingWalkthrough` / `reportCorrectionPreview`。
这 6 页走的是"页面 → 31/28 号合同 → apiId → 字段"回溯，**属 HIST-3，不在本任务内**。

---

## 五、本任务的交付边界（写清"不做什么"）

| 做 | 不做 |
|---|---|
| 定版 42 → 6 / 86 / 34 的真实分布 | 不实现任何 handler |
| apiId 命名规则（含 domain 三级优先） | 不改前端方法名 |
| 194 条方法的动词族分类与接口形态建议 | 不设计 34 页的缺失方法签名 |
| 与现有 handler 查重口径 | 不回溯 6 页合同（属 HIST-3） |
| — | 不动 `mes_shard_01` 任何表 |

---

## 六、完成判定

- [x] 纠正"42 页"口径：B 类 120 页 = 86 有方法 + 34 无方法；C 类 6 页需回溯
- [x] 194 条方法按动词族分类，识别 9 条字段误抽 → 真实 ≈185
- [x] 从现有代码提取 apiId 规则（4 个样本归纳，非自造）
- [x] domain 三级优先判定，含糊时标记 `needsDomainReview` 不硬填
- [x] 明确交付边界与"不做"清单
- [ ] **未做（属 HIST-2）**：194 → apiId 逐条 CSV
- [ ] **未做（属 HIST-3）**：6 页合同回溯

---

## 七、给 HIST-2 的输入约定

HIST-2 直接读本文件 §二（动词族表）+ §三（命名规则）生成 `194方法映射表.csv`，列固定为：

```
页面, 服务接口, 方法, 动词族, 建议apiId, domain来源, 建议HTTP, 需草稿态, 需审批, 与已有handler冲突, 备注
```

其中 `与已有handler冲突` 必须真查（对现有 139 个注册 handler 做匹配），不能默认"无冲突"。

### 7.1 查重基准与其盲区（2026-12-09 20:47 实测）

查重基准取 `cloud/server/src/http/handler-manifest.json`（`total=139`，`by_confidence: high 131 / medium 7 / needsReview 1`）。

**实测发现一处盲区，必须记录**：manifest 只覆盖 21 个域
（`access / bill / content / delegation / delivery / dictionary / document / engineering / expense / master /
materialConversion / mold / order / production / purchase / quality / rule / simulation / subcontract / supplier / transport`），
但代码里还有 3 个真 handler 文件声明了 apiId 却**不在** manifest 中：

| apiId | 所在文件 | 是否在 manifest |
|---|---|---|
| `quote.createDraft` | `src/quote/createDraft/quote.createDraft.handler.ts:271` | ❌ 不在 |
| `formula.approveDraft` | `src/formula/approveDraft/formula.approveDraft.handler.ts:217` | ❌ 不在 |
| `maintenance.assign` | `src/maintenance/assign/maintenance.assign.handler.ts:231` | ❌ 不在 |
| `quality.openInspection` | manifest 内 | ✅ 在 |
| `uom.createDraft` | 仅出现在 `core/core.test.ts`（测试假值，非注册） | ❌ 不算 |

**影响**：查重基准对 `quote / formula / maintenance` 三个域是**空的**，将来若把这三个补进 manifest，可能与新 apiId 相撞。

**本轮的处置**：194 方法生成的 83 个域与 manifest 21 个域**交集为空**（已实测），所以"无冲突"结论成立；
同时把这处盲区写在此处，**HIST-2 的 `与已有handler冲突` 列只在 manifest 范围内有效**，不等于全局无冲突。

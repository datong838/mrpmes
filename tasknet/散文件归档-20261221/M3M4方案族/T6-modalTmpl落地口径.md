# T6 收口：modalTmpl 53 条落地口径（含两处事实修正）

> 2026-12-02。依据现场回执 53 个 `.bin`（`docs/system/旭德MES客户端解析/符号业务解析释义/modalTmpl/`）
> + 本地逐字节复核。本文定"怎么进新系统"，并纠正回执文档两处偏差。

---

## 一、材料验收（本地逐字节复核结果）

| 项 | 回执声明 | 本地复核 | 结论 |
|---|---|---|---|
| 文件数 | 53 | **53** | ✅ 一致 |
| 总字节 | 472,296 | **472,296** | ✅ 一致 |
| 大小范围 | 1,138 ~ 44,012 | **1,138 ~ 44,012**（最大 19、最小 32） | ✅ 一致 |
| 完整性 | 全部非 NULL | 53 个文件均 >0 字节 | ✅ 一致 |
| 前导 0 字节 | **32 字节** | **40 字节**（53/53 全为 40 字节 0） | ⚠️ **修正：40** |
| `tap.2000` 位置 | offset 0x20（32） | **offset 0x28（40）**（53/53 命中） | ⚠️ **修正：0x28** |
| 格式可解析性 | "跳过前导后按华表 Cell 流解析" | **主体熵 7.99/8.0 → 不透明二进制**，无可读字段名 | ⚠️ **修正：不可解析** |

### 1.1 逐字节证据

```
0000: 00×16                          ← 前导 0
0010: 00×16
0020: 00 00 00 00 00 00 00 00        ← 到 0x27 为止共 40 字节 0
0028: 74 61 70 2e 32 30 30 30        ← "tap.2000"（魔数）
0030: 06 00 02 00 00×12              ← 版本 6 / 类型 2，其后全 0
...
尾部: ... 53 68 65 65 74 31 ab ab ab ab ab ab ab ab fe   ← "Sheet1" + 0xAB 填充 + 0xFE
```

- 串提取探针（GBK）：抽出的是随机汉字（"雅買""攕顑"），非业务词；
- 英文串探针：`bJnRUq` / `P7XUeJe` / `gZOt` 这类随机串；
- **熵 7.99 bit/byte**（8.0 = 完全随机）→ 单元格内容经过**加密或专有二进制编码**，
  仅结构头（魔数/版本/Sheet 名）为明文。

**推论（重要）**：没有华表（Cell）组件 SDK 就无法把它解成字段位置/字体/条码这些结构化信息。
**"解析成 JSON layout"这条路当前不可行**，不能承诺。任何声称已解析出的"版式 JSON"都是编的。

---

## 二、落地口径（定版）：无损留档，不假装能渲染

新系统 `label_template_revision` 的 `layout` 是 `jsonb NOT NULL`，二进制不能直塞。定为：

```jsonc
// layout 字段
{
  "format": "cell-tap2000",      // 老系统华表 Cell 流
  "opaque": true,                // 明确标注：未解析、不可渲染
  "encoding": "base64",
  "prefix_bytes": 40,            // 前导 0 字节数（回执写的 32 是错的）
  "magic": "tap.2000",
  "bytes": 44012,                // 原始总字节
  "sha256": "…",                 // 原始字节摘要（校验用）
  "payload": "…"                 // 完整原始字节的 base64（含 40 字节前导）
}

// data_contract 字段（同一行的"数据从哪来"，来自已拉 CSV）
{
  "legacy": {
    "lblId": 19,
    "lblName": "3.1质检报告",
    "dataSql": "select ...",
    "assDataSql": "select ...",
    "qaFlag": 1
  }
}
```

**为什么这么定**（三条理由）：
1. **零信息损失**：原始字节 + sha256 全留，未来拿到 Cell SDK 或做版式比对都还在；
2. **不撒谎**：`opaque:true` 明确告知"这不是可渲染版式"，避免下游误以为能直接出标签；
3. **一行自洽**：数据来源（dataSql）+ 版式本体（payload）+ 中文名（lblName）同在一行，
   与设计文档「`data_contract` 接 dataSql、`layout` 接 modalTmpl」的对应关系一致。

**明确不做的**：不尝试把 payload 硬转成 JSON 元素树（会把不通的猜测写进库）；
不在本阶段做标签渲染引擎（那是新系统的独立能力，需要重新设计版式，不是承接老二进制）。

---

## 三、行映射规则（导入时照此写）

| 目标列 | 取值 |
|---|---|
| `code` | `LBL-<lblId>`（如 `LBL-19`；负数照写 `LBL--1`？→ 用 `LBL-N1` 规则见下） |
| `revision_no` | `1` |
| `name` | `lblName` 原值（如「3.1质检报告」） |
| `data_contract` | §二 的 `legacy` 结构 |
| `layout` | §二 的 base64 结构 |
| `status` | `'draft'`（约束仅允许 draft/published/retired；未验证版式不能算 published） |
| `document_revision_id` | `NULL`（老库无版式附件概念） |
| `tenant_id` | 目标租户（测试库 `2222…` / 演练库 `1111…`，按导入环境传） |

`code` 里负 lblId 的写法：`lblId=-2 → LBL-N2`、`-1 → LBL-N1`（避免双横线），
并在 `data_contract.legacy.lblId` 保留原负值。

**导入幂等**：`ON CONFLICT (tenant_id, code, revision_no) DO UPDATE SET layout=…, data_contract=…, name=…`，
重复执行不产生重复行。

---

## 四、验收口径（导入后必须全部满足）

1. `select count(*) from label_template_revision where code like 'LBL-%'` = **53**；
2. 每行 `decode(payload,'base64')` 长度 = `layout.bytes`，且与源 `.bin` 文件字节级一致（逐行 sha256 比对）；
3. 每行 `data_contract.legacy.dataSql` 与 `lblSetDetails.csv` 原文一致（51 条非空；52/53 两行对账单为空，照实为空）；
4. 53 行 `status='draft'`、`revision_no=1`、`document_revision_id IS NULL`；
5. tsc/测试不受影响（纯数据导入，不改代码）。

---

## 五、风险与代价

| 风险 | 评估 |
|---|---|
| 行体积 | 最大单行 base64 ≈ 59KB；jsonb 走 TOAST，53 行无压力 |
| 后续拿不到 Cell SDK | 则永久只能"留档比对"，标签需在新系统**重新设计**（这是更可能的路线，符合新系统独立设计原则） |
| base64 让 payload 不可直接肉眼查看 | 需导出脚本还原；已在导入脚本里提供 `--dump <lblId>` 还原为 .bin |
| 老标签实物缺失 | 建议车间打样常见 3~5 种标签拍照留档（唯一未完成的可选项，回执 §三 也这么写） |

---

## 六、结论

- T6 的**数据缺口已闭合**（53 条本体在手、字节级可校验）；
- 但「解析版式」在这份数据上**不可行**，落地按"无损留档 + opaque 标注"处理；
- 新系统的标签能力走**重新设计**路线：老 dataSql 提供"取哪些字段"的事实依据，
  老二进制提供"客户验收标准长什么样"的比对基准，两者都已就位。

---

## 七、执行记录（2026-12-02 13:40 完成，双库导入）

### 7.1 演练库 `mes_911_ddl_probe` / 租户 `1111…`（旭德）
```
已写入 53 行 | 库内 LBL-% 共 53 行 / 472296 字节
```
验收：53/53 逐行校验通过（sha256 + bytes + magic@0x28 + prefix_bytes=40 + base64 长度），
status 全 `draft`，dataSql 空的正好 LBL-52/53；重跑幂等（行数仍 53、row_version 2、payload 还原字节完全一致）。

### 7.2 测试库 `mes_shard_01_test` / 租户 `2222…`（测试租户A）
**发现的关键事实：测试库原本没有 911 结构化 schema。**
- 落库前：public 仅 9 张 shard 基础表（records_data 142.7 万行 + entity_attribute 等）
- 演练库是「911 schema（911 表）+ 手工补的 records_data」共 925 表，与测试库构成**相反**

因此**没有**硬灌整套 911 DDL（实测会在第 401 条 `CREATE TABLE local_shard_identity` 撞名），
而是按 FK 闭包只补 6 张表（`tenant / site / department / document / document_revision / label_template_revision`），
共 49 条语句（CREATE TABLE 6 + UNIQUE/CHECK/INDEX/FK 43，FK 仅保留闭包内引用），8.4KB，单事务执行。

> 顺带查实的结构冲突（**不是重名巧合，是两套设计**，记录备后续决策）：
>
> | 表 | shard 控制面（测试库/正式库先建的那套） | 911 schema 同名表 |
> |---|---|---|
> | `local_shard_identity` | `shard_id text PK, shard_name, bootstrapped_at` | `id uuid PK, control_shard_key, configuration_digest, created_at, lifecycle_version` |
> | `tenant_write_fence` | `tenant_id uuid PK, shard_id text, route_epoch, fence_state, updated_at` | `id uuid PK, tenant_id, local_shard_id, route_epoch, mode, configuration_digest, changed_at, lifecycle_version` |
>
> 结论：整套 911 schema 要落到 shard 库时，这 2 张表必须先做命名/域拆分决策，不能直接跑 UP。

补租户行：`22222222-…-222222222222 / TEST-A / 测试租户A`（tenant 表 UNIQUE(code)、UNIQUE(id)）。
```
已写入 53 行 | 库内 LBL-% 共 53 行 / 472296 字节
```

### 7.3 跨库对账（唯一口径）
两库各取 `code → sha256/bytes/name/lblName/status` 逐行比对：
**53/53 完全一致**；测试库 payload 抽验 3 条（LBL-1/19/32）还原字节完全一致。

### 7.4 遗留
- 测试库现有 15 张表（9 shard + 6 911 闭包）；**整套 911 schema 落地测试库/正式库仍是独立议题**
  （受 7.2 两表冲突制约，需先决策），不在 T6 范围内。
- 临时验证库 `mes_911_pretest`（本轮预演 DDL 用，911 表全空、无业务数据）保留未删，可随时 drop。

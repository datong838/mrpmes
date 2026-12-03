# 契约 schema 20KB 截断修复记录（2026-11-29 11:20）

> 发现于 M2 第三轮深自审（换模型视角重查）。属**开干前发现并修复的真缺陷**，不是方案问题。
> 结论：28 个 schema 文件曾被截断到 ~20000 字符；源头设计附件完好；已全部原样恢复。

## 一、发现过程

M2 v4 步 1 的前提是「统一校验层从 schema 生成」。深自审时全量解析 594 个 request schema，**14 个 JSON 解析失败**（`Unterminated string` / `Expecting value`）。
进一步全量扫 response/event，**又 14 个**——共 **28 个**。

## 二、定性：系统性 20KB 截断，非随机损坏

| 证据 | 数值 |
|---|---|
| 坏文件大小区间 | 20000 ~ 21396 B |
| 完好文件最大 | 18602 B |
| 超过 20KB 且完好 | **0 个** |
| 超过 20KB 且坏 | **28 个** |
| 出错位置 | 全部在 `column ~20000` |

20KB 是硬线——**某次复制/写入过程有 20000 字符上限**，与文件内容无关。

## 三、溯源：源头完好，仓内是副本

以 `formula.createDraft.request.schema.json` 为例：

| 位置 | 大小 | 状态 |
|---|---|---|
| 源头 `docs/system/新MES系统设计/全波次设计附件/U21完整契约/formula-public299/…` | **169225 B** | ✅ 可解析 |
| 仓内 `cloud/contracts/schemas/…` | 20028 B | ❌ 截断 |

**28/28 全部可从源头原样恢复**（源头 6KB~760KB 各异、全部完好）。

## 四、修复与验证

- 28 个文件从源头 `cp` 覆盖（原件备份在 `/tmp/bad-schema-backup/`）
- `python3 scripts/export-contracts.py` 重算 INDEX 与 sha256
- `export-contracts.py --check` → ✓ 索引与磁盘一致

验证结果：

```
全部 schema：1181 个，坏 0（修复前 28 坏）
request schema：594 个，坏 0
INDEX：594 api / 1181 files
cloud 测试：927/927 通过
cloud tsc：0 错
```

## 五、连带发现（两处，均已写入 M2 v5）

### 1. 两份 INDEX 口径不一（605 vs 594）

| 文件 | 条数 | 来源 | 性质 |
|---|---|---|---|
| `contracts/INDEX.json` | 605 | `generated_from: mes_rag.db / api_contracts`（设计库导出） | 含 **11 条无 schema 文件的幽灵 api** |
| `contracts/schemas/INDEX.json` | 594 | `generated_by: scripts/export-contracts.py`（磁盘机械生成） | 与磁盘 100% 一致 |

11 条幽灵 api（设计库有、schema 无）：`mold.reinstateRetired`、`quality.exemptionBasis.*`（8 条）、`subcontract.changeFutureCommercial`、`subcontract.confirmReceiptPricing`。

**裁决**：M2 路由用 594（磁盘一致）；11 条幽灵单列清单，M3 拆卡前需设计侧补 schema。

### 2. 7 个 api 缺 response schema

生成器报：`delivery.postPieceShipment`、`material.applyNativeAttributionPlan` 等 7 个缺 response——M3 前需补齐，否则前端拿不到响应类型。

## 六、教训（写进 SOP 沉淀）

1. **「schema 可用」不能靠抽检 1 份**——必炸 1 的结论就建立在抽检上，全量解析才发现 28 个坏。
2. **20KB 硬线是系统性 bug 的指纹**——大小分布比错误信息更能定性（0 个完好超过 20KB）。
3. **源头 vs 副本必须对账**——仓内坏不代表设计坏；先溯源再定性，避免误报契约债务。

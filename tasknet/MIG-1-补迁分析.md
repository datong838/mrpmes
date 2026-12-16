# MIG-1 补迁分析（2026-12-09 20:42，只读，未动库）

> 用户 17:29 已定「迁移遗漏一律补迁，不再请示」。本文只做**动库前的只读核实**，不执行。

## 一、源表真实内容（不是空壳）

| kind | 行数 | 字段 |
|---|---:|---|
| `legacy.full.temp_preOrder` | **822** | `cx, iDate, khcpdm, khcpgg, khcpmc, khddbh, _source` |
| `legacy.full.temp_order` | **47** | `cx, aqkc, ddhc, ddlb, dhjg, dhsj, hssl, jhsj, khdm, khjc, pmno, wlmc, wlxh, khcpdm, khddbh, wfddbh, taxFlag, khddbhCx, passWfddbh` |
| 合计 | **869** | |

样例（真实数据）：
```
temp_preOrder: {"cx":1,"iDate":"2024/07/29","khcpdm":"36111A00891-0103",
                "khcpgg":"外管组(L) C71KB F01 DS/P","khcpmc":"外管组(L)",
                "khddbh":"22201-2407290003"}
temp_order:    {"cx":1,"dhsj":"2026-11-13","jhsj":"2026-11-19","hssl":100,
                "khcpdm":"36111A00924-0108","khddbh":"22202-2611130042","pmno":"0108"}
```

## 二、目标表现状

| 表 | 行数 |
|---|---:|
| `demand_request` | **0** |
| `demand_conversion` | **0** |
| `demand_request_revision` | **0** |

确认是真缺口（不是"已有数据只是没页面"）。

## 三、映射缺口（这是不能直接迁的原因）

`demand_request` 必填/关键列：`partner_id, kind, item_id, spec_revision_id, quantity, uom_id, source_key`。

| 目标列 | 源 | 缺口 |
|---|---|---|
| `partner_id` | `khdm` | **temp_preOrder 根本没有该字段；temp_order 的 khdm 全为 null** |
| `quantity` | `hssl` | 仅 `temp_order` 47 行有；**temp_preOrder 822 行没有数量** |
| `uom_id` | 无 | 两表都没有单位；只能按产品推测（不可猜） |
| `item_id` | `khcpdm`（产品代码） | 可查 `item.code`，但需实测命中率 |
| `kind` | 无 | 需业务定性：预订单属 forecast 还是 firm？ |
| `source_key` | `khddbh + cx` | ✅ 可组合 |

**结论**：822 行预订单缺「客户 + 数量 + 单位」，47 行临时订单缺「客户 + 单位」。
直接迁会造 869 行空壳，违反"不编造"。

## 四、三个可选方案（等你定，我不自选）

| 方案 | 做法 | 代价 | 风险 |
|---|---|---|---|
| **A 按现状迁，缺列留 NULL** | 迁 869 行，partner/quantity/uom 留 NULL + `raw_doc` 保真 | 0.5 人日 | 表里 869 行不完整，页面显示会大片"—"；但事实保真、可回溯 |
| **B 只迁可完整承接的 47 行** | 只迁 temp_order（有数量），preOrder 留在 legacy | 0.3 人日 | 822 行仍是缺口，等于没补完 |
| **C 先补源**（推荐） | 用 `khddbh` 关联正式订单表补客户/单位，用 `khcpdm` 关联物料补单位，再迁 | 1–1.5 人日 | 需要验证关联命中率；命不中的仍要 NULL |

## 五、我的建议

★ **C**：先花半天把 `khddbh → khddml.khdm`（客户）、`khcpdm → pubclxx.jldw`（单位）的命中率算出来。
- 若命中率 ≥95%，按 C 补齐后迁，表可用；
- 若命中率低，退回 A（保真 + 留 NULL），并在页面按"数据不全"如实展示。

**无论哪个方案，都先出命中率数字，再动库。**

## 六、下一步（本任务暂停点）

`gate.py resume` 会原样打出：**先算 khddbh/khcpdm 关联命中率，报数后再定 A/B/C**。

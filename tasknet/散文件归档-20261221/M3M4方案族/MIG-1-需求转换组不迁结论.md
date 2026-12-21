# MIG-1 结论：demandConversion 组不迁（C 方案）+ 原因

> 2026-12-10 02:1x　｜　入口：`board.json` MIG-1　｜　本轮**只读分析，未写库**
> 判定依据全部是实测 SQL（库 `mes_shard_01`，租户 `11111111-1111-4111-8111-111111111111`）。

## 一、先说一个必须先纠正的口径坑

`sales_order.order_no` 存的是 **老库 `khddml.wfddbh`（内部单号）**，不是客户单号。
所以按 `khddbh` 去 join `sales_order.order_no` 会得出「11,149 张订单只有 2 张有明细」的错误结论。

正确 join 后：**`khddml` 11,149 行 → 全部有 `sales_order` 且全部有 `sales_order_line`（11,149/11,149）**。
即销售订单迁移是完整的，此前一度怀疑的「订单行大面积缺失」不存在。

## 二、两张源表的实测命中率

### temp_preOrder（822 行，客户预投单）
| 项 | 命中 | 说明 |
|---|---|---|
| 有数量 | **0 / 822** | 只有 `khcpdm / khddbh / iDate`，没有任何数量字段 |
| khcpdm → `item.code` | 822 / 822 | 客户产品码本身就是 item 编码 |
| khddbh → 老库 `khddml.khddbh` | 100 / 822（12.2%） | 大部分预投单还没落成订单 |

→ `demand_request.quantity` 是 **NOT NULL**，0 行有数量 = 建不出需求行。**不迁。**

### temp_order（47 行，临时订单）
| 项 | 命中 | 说明 |
|---|---|---|
| 有数量（`hssl`） | 47 / 47 | 齐 |
| `wlxh` → `item.code` | 47 / 47 | 齐，且 `item.primary_uom_id` 全部非空 |
| `khddbh` → 老库 `khddml` → `business_partner` | 47 / 47 | 齐 |
| **`wfddbh` 非空** | **0 / 47** | 全是空串 |
| `wfddbh` → `sales_order.order_no` | **0 / 47** | 新模型里**没有这 47 张订单** |

→ `demand_conversion.order_line_id` 是 **NOT NULL FK → `sales_order_line`**，而新模型里根本没有这 47 单的行。
**不迁**（迁了就要造订单行，等于把"临时订单"伪造成正式订单）。

## 三、为什么不选 A（只迁 47 条）或 B（先补 demand_request）

- **A 不可行**：47 条缺 `sales_order_line`（0/47），conversion 落不下去。
- **B 不可行**：`demand_request` 表 0 行不是"漏迁"，而是老库这两个表本身不是正式需求
  （一个是预投单、一个是临时订单），没有可用的正式需求源。硬建需求行会让
  「需求 → 订单」的追溯链变成伪造数据。
- 所以选 **C：不迁，留档登记**。这不是遗漏，是源不具备迁移条件。

## 四、登记为能力缺口（后续要建需求域时看这里）

若将来要建「客户需求 → 订单」的追溯，缺的不是迁移脚本，而是：

1. 正式需求源（谁提、提多少、什么时候要）——老库没有；
2. 需求单 → 订单行的关联键——老库预投单只有客户单号，没有行级关联。

## 五、复现命令（只读）

```sql
-- 口径校正：order_no = wfddbh
with k as (select doc from records_data where kind='legacy.full.khddml')
select count(*), count(*) filter (where exists(
  select 1 from sales_order so join sales_order_line l on l.order_id=so.id
   where so.order_no = btrim(k.doc->>'wfddbh'))) from k;   -- 11149 | 11149

-- temp_order 缺订单头
with t as (select doc from records_data where kind='legacy.full.temp_order')
select count(*), count(*) filter (where coalesce(btrim(doc->>'wfddbh'),'') <> ''),
       count(so.id)
  from t left join sales_order so on so.order_no = btrim(t.doc->>'wfddbh'); -- 47 | 0 | 0
```

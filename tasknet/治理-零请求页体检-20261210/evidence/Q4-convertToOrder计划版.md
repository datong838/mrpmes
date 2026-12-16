# Q4 · convertToOrder 契约化：只算计划、不落单

task: Q4

## 一、把一张卡拆成两件事

原 Q4 把两件不同性质的事捆在一起，导致一直卡着：

1. **命令没实现**（501）——这是接口层问题，可以做。
2. **要不要真写 `sales_order`**——这是业务决策（会改 31,734 行真实业务数据的表）。

拆开处理：本卡只做第 1 件，第 2 件另立 **Q11**（依赖本卡），等用户点头。

## 二、做了什么

`cloud/server/src/demand/convertToOrder/demand.convertToOrder.handler.ts` 重写为**契约形状 + 纯计算**：

- 六段入参校验（复用 `demandContractCore`）
- 从 `nativeRequest.lines` 读转换明细（取不到就留空，**不编数量**）
- 算 `planDigest`、派生 `orderRef` 与逐行 `orderLineRefs`
- `nativeResponse` 明确写：`status = 'CONVERSION_PLANNED'`、**`persisted: false`**
- 缺需求号 / 缺明细 / 某行缺 itemRef·quantity·uom → `diagnostic` 点名（含行号）
- 响应只有六字段（无 `draftContent`，这是与 reviseDraft 的关键差别）

测试重写为 10 条契约测试（原测试测的是普通 DTO + 注入 repos）。

## 三、实测

| 场景 | 结果 |
|---|---|
| 空 body | **400** `DEMAND_CONVERT_TO_ORDER_INVALID_REQUEST`（原 501） |
| 合法（2 行明细） | **201**，`status=CONVERSION_PLANNED`，`persisted=false`，`lineCount=2`，`orderRef` 派生 |
| 重放 | **201**，`orderRef` 不变 |
| 同键不同载荷 | **409** CONFLICT |

## 四、最关键的一条验收：业务表一行未增

```
sales_order      31734 → 31734
sales_order_line 29701 → 29701
```

`verify_q4_convert_to_order.sh` 在跑命令**前后各取一次真实行数**并比对——
这比"返回了 persisted:false"更硬：口号可能骗人，行数不会。

## 五、验收（gate.py check Q4 跑 2 条）

1. `vitest run src/demand` → **44 passed**（createDraft 10 / importPreview 7 / reviseDraft 8 / authorizeDraft 9 / convertToOrder 10）
2. `bash tasknet/scripts/verify_q4_convert_to_order.sh` → 6 条接口断言 + 业务表行数前后对照，全过

tsc 0。manifest 144 条，demand 家族 5 条全部可打（用 `demand.` 前缀查得 5 个）。

## 六、剩下什么（Q11）

真落单：校验需求净剩余 → 写 `sales_order` + `sales_order_line` → 写 `demand_conversion` → 回填剩余量，
跨 4 表一个事务，验收必须"写后读回"（行数 + 键一致，只看行数增加会掩盖键不一致——本项目踩过）。
这是一条会改真实业务数据的命令，**等你点头**。

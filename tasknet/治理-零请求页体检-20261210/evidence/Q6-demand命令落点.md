# Q6 · demand 4 条命令的落点核查（决策前先把成本摆出来）

task: Q6

脚本：`bash tasknet/scripts/check_demand_cmd_scope.sh`（只读）

## 一、契约：齐的

`cloud/contracts/schemas/` 下 8 个文件都在：`demand.createDraft / reviseDraft / importPreview / convertToOrder` × `request/response`。

`demand.createDraft.request` 要求 `schemaVersion / commandCode / businessIntent / source / guard / nativeRequest` 六段，
其中 `nativeRequest` 指向 `urn:mrpmes:chain436:native:12110b9c…` —— 是 436 链那套原生请求体，字段不在页面代码里，要按链上定义实现。

## 二、表：齐的，但一张都没写过

| 表 | 行数 | 说明 |
|---|---|---|
| `demand_request` | **0** | 12 列：`version / status / partner_id / kind / item_id / spec_revision_id / quantity / uom_id / source_key / authorized_until / current_revision_id` |
| `demand_request_revision` | **0** | 版本链 |
| `demand_conversion` | **0** | 转单记录 |
| `demand_closure_movement` | **0** | 关闭/冲销 |
| `sales_order` | 31,734 | 转单目标，有真实数据 |
| `sales_order_line` | 29,701 | 同上 |

即：**表结构是为这 4 条命令设计好的，但从来没人往里写。**

## 三、命令：4 条全是 501

```
demand.createDraft      HTTP 501
demand.reviseDraft      HTTP 501
demand.importPreview    HTTP 501
demand.convertToOrder   HTTP 501
```

## 四、结论：这是功能开发，不是接线

最小闭环（`createDraft` + `convertToOrder`）要落的是：

1. **createDraft**：写 `demand_request` + `demand_request_revision`（版本号、`current_revision_id` 指向、来源键唯一性）
2. **convertToOrder**：读需求净剩余 → 校验 → 写 `sales_order` + `sales_order_line` → 写 `demand_conversion` → 回填剩余量，**跨 4 张表一个事务**
3. 两条都要过 `guard`（信用、授权有效期、单位换算、客户/规格一致性）
4. 验收必须含「写后读回」（只加行数会掩盖键不一致，这是本项目踩过的坑）

这不是"页面少接一根线"，是按契约实现两条带事务的业务命令。工作量与风险都不小，且会往真实业务表写数据——
所以**必须由你定范围**，我不擅自开工。

## 五、顺手发现的一个口径问题（已另立 Q7）

`/api/tnet/production/demands` 的 780 条**不是** `demand_request` 的数据——它是从 legacy `khddnr`
按 `pmno × cpdm × khdm` 聚合出来的「订单未派工视图」。也就是说客户需求页那个「客户需求列表」页签，
名字叫客户需求，数据其实是订单行聚合。这跟 Q4 无关，是可以立刻修的口径问题，已立 Q7。

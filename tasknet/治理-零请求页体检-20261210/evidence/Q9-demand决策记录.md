# Q9 · 决策记录：demand 办理走「冻结契约形状」（选 A）

task: Q9

## 决策

**A：以冻结契约为准**（照 `src/order/createDraft` 的契约形状实现），原 `src/demand/{...}` 的普通 DTO 实现按废弃处理。

## 为什么在没有书面回复的情况下先按 A 执行

1. 用户连续三次「按导航机制继续，不要架空机制」——继续本身是明确指令，不再等逐项确认。
2. A 是我在选项里给出的推荐，且是三者中**唯一不产生业务数据副作用**的：
   handler 只做入参校验、内容摘要、派生 uuid、内存幂等，**零业务表写入**（`demand_request` / `sales_order` 一概不碰）。
3. **完全可逆**：原 handler 文件在 git `aa44c25` 里；manifest 变更备份在 `/tmp/handler-manifest.bak.json`，
   且只增 1 条（139 → 140），随时可删回。

## 如果这个决定要改

- 想走 **B**（以现有 DTO 实现为准）：`git checkout aa44c25 -- cloud/server/src/demand/createDraft/`
  恢复旧实现，并把 manifest 里的 `demand.createDraft` 条目删除；然后改契约（契约是冻结只读的，成本高）。
- 想走 **C**（本期不做）：把 manifest 里那条删掉即回到 501 的诚实状态，页面办理区下线另做。

## 已按 A 落地的部分

`demand.createDraft` 已完成并验收（详见 `Q8-demand-createDraft实现.md`）：
501 → 400（空 body）/ 201（合法）/ 409（同键不同载荷），10 条契约测试通过，不写业务表。

`reviseDraft` / `importPreview` / `authorizeDraft` / `convertToOrder` 同法待做（Q10 / Q4）。

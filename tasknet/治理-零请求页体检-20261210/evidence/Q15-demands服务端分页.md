# Q15 收口 · production/demands 也改成数据库层分页

task: Q15

> 用户定调：「你这个要一步就做成 服务端分页（数据库查询时就按照分页查询）否则后段性能问题，没必要先前端分」

## 一、改前是什么样

`GET production/demands` 的做法：把所有聚合行捞进内存（**`limit 2000` 硬编码**），在 JS 里算 view 筛选，再 `filtered.slice(start, start+pageSize)`。
页面用 `fetchAllPages` 循环取满 780 条，再在前端翻 10 条/页。

两个毛病：
1. **2000 是隐藏上限**——聚合组一旦超过 2000，后 780+ 组静默丢失（和 P7 那次「200 当全量」是同一类）。
2. 筛选（全部/未派工/已派工/逾期）在内存里做，翻页也在内存里做，数据库一点没省。

## 二、改后

- 分页下推：`limit $6 offset $7`
- 三个筛选全部下推：`view`（pending/allocated/overdue 由 SQL 条件判断，派工状态用「已派工需求键数组 = any($3::text[])」）、`keyword`、`orderNo`
- 全量口径一次聚合（不受分页影响）：`groups / totalQty / allocatedGroups / pendingGroups / overdueGroups / overdueQty`
- 去掉 2000 硬编码与内存 `slice`

实测：`total=780`；`view=pending 780 / allocated 0 / overdue 681`；`keyword=XD-03 → 38`；`orderNo=KYC → 33`；`page1 首行 |XD-03-0029`、`page2 首行 |XD-03-0022`。

## 三、顺手纠正一处「猜字段」（这次是自己的错）

第一版我按 `khddnr.khdm` 取客户码，前端显示客户下拉——**实测 19,959 行里 `khdm` 有值 0 行**：

```
select count(*) rows, count(*) filter (where coalesce(doc->>'khdm','')<>'') has_khdm ... 
→ rows=19959  has_khdm=0
```

真实可用的是 `khddbh`（客户订单号）：18,604 行有值、16,538 个不同单号。

所以改成：
- 行上给 `orderNo`（`max(khddbh)`）与 `orderCount`（`count(distinct khddbh)`）
- 页面筛选从「客户下拉」换成「客户订单号」输入（前缀匹配），下拉候选仍给 200 个但标明是单号
- 端点 `note` 写明：**本快照没有客户编码字段，按客户维度看的口径不存在**
- 页面原有的「客户归属 / 销售负责人（李伟·陈静…）」是视觉稿假设，老库没有销售归属字段 → **已删除**，不拿假人名做筛选

## 四、验收（`tasknet/scripts/verify_q15_demands_paging.sh`，六层 14 条）

```
① 分页在 SQL：total=780 本页 5 组；page1/page2 首行不同
② 三个筛选下推：pending 780 / allocated 0 / overdue 681 / keyword 38 / orderNo 33
③ 全量口径：groups=780，未派工+已派工=780；分页写法是 limit $6 offset $7，无内存 slice、无 2000 硬编码
④ 客户字段缺失如实处理：行上有 orderNo、note 写明没有客户编码字段
⑤ 页面：无 fetchAllPages、pageSize 与 view 都传给后端
⑥ 交互渲染：点「订单未派工」页签后列表正常，命中真实计数
```

第 ⑥ 层用的是本轮新增的 `tasknet/scripts/render_click.mjs`（CDP + Node 22 自带 WebSocket）：**先点一次再取正文/截图**。
这是补之前的一个验收盲区——静态 `render_check.sh` 只能看默认视图，页签里的列表、点按钮才出的结果面板，以前根本验不到（Q12 时就吃过这个亏）。

本轮它自己抓到的问题：`render_click` 首次跑不通过，因为页面上那个页签叫「订单未派工」，而列表数据要点击后才加载。

## 五、页面实测数字（截图 `/tmp/mes-render/click_page_customer_demand.png`）

```
当前条件 780 组 / 全库 780 组 · 未派工 780 · 已派工 0 · 逾期 681
合计 6,924,064 kg · 本页 10 组
表格：需求单/客户订单号 · 产品 · 数量 · 交期
第一行：|XD-03-0029 · KYC-CGDD2207088 · CS001外管 · 1159 kg · 2022-08-03 · 逾期 1590 天
```

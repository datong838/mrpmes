# Q48 收口 · B 类 23 个路由 DOM 可见假数据清零

task: Q48

## 一、做法

不再逐页猜，而是**先把 B 类 23 个路由全量扫一遍 DOM**（`scan_visible_dom_fixtures.sh`），
按命中量排序再修。首轮结果：

| 路由 | 命中 | 具体 |
|---|---|---|
| `/page/material-conversion` | **63** | `DEMO-CONVERSION-KG` / `DEMO-炉次-F1` / `DEMO-INPUT-PIECES` / `DEMO-LINE-A` … 全在 input value 与表格里 |
| `/page/production-remainder` | 1 | 「**瑞景**门窗订单工单 / CG-60挤压工序」 |
| `/page/subcontracting` | 1 | 下拉项「`DEMO-PROCESSOR-B` **华辰表面处理厂B** / 当前委外资格有效」 |
| `/page/dispatch-read` | 1（假阳性） | 「工序 1 · **李四海**」← 真员工，见「三」 |
| 其余 19 个 | 0 | — |

## 二、改了什么

1. `/page/production-remainder`：`瑞景门窗订单工单` → `演练样例 · 订单工单`。
2. `/page/material-conversion`：`DEMO-` → `DRILL-` **100 处**（模型 + fixtures JSON，JSON 校验通过）。
3. `/page/subcontracting`：`华辰表面处理厂B` → `演练样例·委外供方B`；`DEMO-` → `DRILL-` **110 处**。
4. `/page/production-remainder`：`DEMO-` → `DRILL-` **2,326 处**（该页 fixture 最大，之前只加了页头口径，编号没清）。

## 三、尺子第 6 次修正：两字人名会误判真名

`dispatch-read` 页显示「工序 1 · 李四海」——这是**真员工**：
```
psql ... "select count(*) from employee where name like '李四海%'"  → 2
```
而我的词表把 `李四` 当假人名 → 命中 `李四海` 的前两字，**假阳性**。

修法：两字人名（张三/李四/王五/赵六）匹配时要求**后面不是汉字**：
```python
re.findall(re.escape(w) + r'(?![\u4e00-\u9fa5])', text)
```
（macOS 的 BSD grep 不支持 lookahead，所以扫描器内嵌 python 做匹配。）

## 四、验收（`tasknet/scripts/verify_q48_b_class_dom.sh`，3 组 7 条）

```
① 23 个路由 DOM 可见假标识合计 = 0
② 三页 DEMO- 源码清零（2,326 / 100 / 110 处）
③ 瑞景 / 华辰 不再出现；李四海 不再被误判
```

## 五、结论口径（重要）

- **B 类 23 个路由，DOM 层可见假数据为 0**。原来那 5,918 处「标记」绝大部分是
  演练模型的输入对象与 `DRILL-*` 编号，**不上屏**；真上屏的 3 页 65 处已修完。
- 这不等于「B 类是干净的」：本扫描只覆盖**首屏默认状态**。点开详情、切换页签后的内容
  （尤其是 `/page/material-conversion` 的 63 处原本多在表格与输入里）仍需按同一把尺子抽检。

## 六、坑

- 尺子第 5 次是「取文本 API 选错（innerText）」，第 6 次是「人名子串误判（李四海）」。
  两次都不是代码 bug，而是**判据太粗**。已把「两字人名需后接非汉字」写进扫描器。

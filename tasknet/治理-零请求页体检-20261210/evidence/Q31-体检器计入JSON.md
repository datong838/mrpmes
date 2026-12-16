# Q31 收口 · 体检器把 JSON 数据源算进来（A 类榜单回到真实量级）

task: Q31

## 一、病灶：只扫代码 = 低估假数据 60 倍

Q30 实证：`correctionRecoveryVisual` 的 `.ts` 里只有 **26** 处标记，真实是 **1,596** 处
（`dataDictionary.json` 460 + `fixtures.json` 1,110 + `recoveryModel.ts` 25 + `recordIntegrity.ts` 1）。

原因：`scan_fixture_pages.py` 只统计 `*.ts/*.tsx`。而这类视觉稿移植页的运行时数据是
`decodeDictionary(dataDictionary.json)` 或 `import fixtures from './fixtures.json'` ——
**数据全在 JSON 里，代码只是读它**。只数代码等于只看钥匙不看仓库。

## 二、改了什么

`scan_fixture_pages.py` 的 `scan()` 增加 `.json` 分支：

- 目录内 `*.json` 也按 `FAKE` 统计并计入 `fake`（文件名进 `files` 便于定位）；
- `.json` **不参与** `REQ`（请求数）统计，避免把配置文件里的 `/api/...` 误算成页面取数；
- 测试/自检脚本（`*.test.ts(x)` / `*.spec.*` / `verify-*.ts` / `build*.ts`）仍单独记 `fakeInTests`。

## 三、校准前后（2026-12-10 实测）

| 口径 | 校准前（只 .ts/.tsx） | 校准后（含 .json） |
|---|---|---|
| 页面文件假数据标记总数 | 5,933 | **9,439** |
| A 类（假标记>0 且 0 请求） | 21 | 22 |
| B 类 | 22 | 22 |
| T 类（仅测试数据） | 76 | 76 |

### 新 A 类前 10（这才是真实排期顺序）

| # | 标记 | 目录 | 主来源 |
|---|---|---|---|
| 1 | **2,100** | `d/accountAccessVisual` | `dataDictionary.json` (2,096) |
| 2 | **545** | `d/configurationGovernanceVisual` | `dataDictionary.json` (545) |
| 3 | **533** | `d/qualityCaseVisual` | `fixtures.json` (514) |
| 4 | 39 | `d/qualityFull` | `sameOrderSamplingReadFixture.json` (15) |
| 5 | 13 | `d/engineeringChangeVisual` | `EngineeringChangeWorkspace.tsx` |
| 6 | 13 | `d/executionVisual` | `executionModel.ts` |
| 7 | 12 | `d/salesSettlementVisual` | `SalesSettlementWorkspace.tsx` |
| 8 | 10 | `d/expensesVisual` | `expenseModel.ts` |
| 9 | 8 | `d/productionSourcesVisual` | `ProductionSourcesWorkspace.tsx` |
| 10 | 7 | `d/terminalGovernanceVisual` | `governanceModel.ts` |

> `configurationGovernanceVisual` 在旧口径下**根本没进榜单**（代码里 0 处标记），
> 实际有 545 处 JSON 假数据且 0 请求 —— 属于「完全漏掉」的整页样例。

## 四、顺手修掉的一致性欠账

`quotationVisual/quotationModel.ts` 还留着 94 处 `DEMO-`（Q27 只清了屏幕上的可见字面量）。
本次一并改 `DRILL-`，Q27 的验收复跑仍绿。

## 五、验收（`tasknet/scripts/verify_q31_json_calibration.sh`，3 层 7 条）

```
① accountAccessVisual 计入 JSON 后 ≥ 2,000 处（原来 4 处），且标记来源含 .json
② 已收口三页（correctionRecovery / periodClose / quotation）都掉出榜单（kind=MISSING）
③ A 类必须「假标记>0 且 请求=0」；只有测试数据的归 T 类
```

## 六、诚实边界

- JSON 里 9,439 处标记**不等于** 9,439 个屏幕上的假数据：很多是展开详情里的技术标识
  （`DRILL-*` 编号）与字典表。真正要盯的是「首屏有没有假业务数字」，这靠每页渲染 `--absent` 钉。
- 榜单只用于**排期**，不能当验收：验收永远是「端点真数字 + 页面命中 + 假标识不上屏」三件套。

## 七、坑

尺子错三次了（Q13 补两次、Q29 补三次、Q31 补一次）。规律：**每次「已清干净」的结论，
都要问一句「我的统计口径覆盖了运行时真正读的那个文件吗」**。

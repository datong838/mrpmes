# data/ · 原型里的数从哪来

原型不是"页面写死几个数"，而是**可校验的一套数**。这个目录是它的单一事实源。

| 文件 | 是什么 | 要不要提交 |
|---|---|---|
| `dataset.json` | **唯一事实源**：13 集讲解稿引用的样例数（成本/铝价/结算/期初/排程/信用/工资），含 raw 输入、display 页面串、来源表字段、`status: sample \| real` | 提交 |
| `dataset-spread.csv` | 每个数值在源码里的**出现位置与上下文**（file:line:col），以及"溢出到库内其它地方"的次数 | 提交（换数时对照） |
| `dataset-diff.md` | `apply-dataset` 生成的替换计划/执行记录，**临时产物** | 不提交（已 gitignore） |

## 三个命令

```bash
node scripts/check-dataset.mjs                    # 勾稽 + 接线，66 条断言
node scripts/dataset-spread.mjs                   # 重扫影响面 → dataset-spread.csv
node scripts/apply-dataset.mjs --to <新数据集>     # 出替换计划（dry-run）
```

`apply-dataset` 的三道闸门：

1. **勾稽不过不改**：新数据集先跑 `check-dataset --no-wiring`，有一条不过就退出；
2. **只改声明过的位置**：`applySpec` 之外的（数组、句子里的数）列为"结构型，需人工"；
3. **命中次数必须等于 expect**：多一处少一处都拒绝——源码漂移了就先修规格，别硬替。

`--apply` 还要求 git 工作区干净（改坏一条 `git checkout` 回滚），并会把新数据集同步写回 `data/dataset.json`，保证源码与数据集不分叉。

## 为什么不能直接全局替换

`dataset-spread.csv` 里就能看到：`500` 在结算页出现 4 次，**库内其它地方出现 7,046 次**；`324` 在成本页只出现 1 次，库内其它地方 1,311 次。按字符串全局替换，改的一定不止业务数字。

所以替换只走"文件 + 精确字面量 + 预期次数"这条路。

## 一次换数的完整节奏

```
客户 CSV → scripts/desensitize_import.py 脱敏
        → 整理成 dataset.json（改 inputs，status 改 real）
        → check-dataset --no-wiring  （数自不自洽）
        → apply-dataset --to …        （出计划，人工过一遍）
        → apply-dataset --to … --apply
        → check-dataset + vite build + verify-merged-substates
        → 摘掉对应集稿头的"⚠ 待换真实数据"标记
```

细节与口径说明见 `docs/产品视觉交互稿讲解/00-总览/13-线上取数清单`、`14-资料索取单`、`15-数据接料与替换流程`。

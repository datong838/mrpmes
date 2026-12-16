task: F7

# F7 · `/page/master-imports` 从本地 synthetic fixture 改为只读真库

> 时间：2026-12-12 01:50–02:20 ｜ 卡：F7（deps 无，取自 C2 遗留页）
> 门禁：`gate.py check F7` 7/7、子项 3/3、`close` 通过；`audit` 五项全绿
> 校验器：`04-执行记录/check-f7.py i0..i2`（端点打真 HTTP、库用 psql 独立 count、页面用 CDP 真渲染）

## 1. 改前是什么

`pages/d/masterImportsVisual/` 四个文件：

| 文件 | 内容 |
|---|---|
| `fixtures.json` | 943 行，`"synthetic": true`，202 处演练编号；造了法人草稿、两个已批批次、期初批次、退役申请/批准、独立批准绑定 |
| `importsModel.ts` | 91 行（超长行），用 fixture 在内存里 `prepare()` 造草稿、造回执（`synthetic:true`）、造 `DRILL-ADM02-RECEIPT-*` |
| `ImportPreviewBasis.tsx` | 预览面板，读 fixture 里的 `importTemplate` |
| `MasterImportsWorkspace.tsx` | 页面本体（83 行超长行），大部分渲染读 fixture 对象 |

页面同时已经调了 `page/master-imports-summary`（真），但交互部分全在本地假对象上跑。
卡级判据 `grep -c synthetic *.json` 一直红，就是 `fixtures.json` 这一条。

## 2. 真库到底有什么（逐表实测，`mes_911_ddl_probe`，tenant `1111…1111`）

| 事实 | 实测 |
|---|---|
| `legal_entity` | **1** 行：`XIDE` 张家港旭德铝制品有限公司 / CNY / active |
| `site` | **1** 行：`XIDE-01` 旭德铝制品 / Asia/Shanghai / active |
| `business_partner` / `employee` / `label_template_revision` | 648 / 4,030 / 53 |
| `import_template_revision` | **0** —— 受控导入模板一次都没发布过 |
| `import_target_manifest_revision` / `import_target_manifest_item` | **0 / 0** |
| `legacy.full.temp_order` / `tempMjxx` / `temp_store` / `temp_sbxx` | **47 / 1,692 / 1,051 / 82**（四类暂存确有真行） |
| `records_data kind=masterImportDraft` | **2** 条（type=order，`table=temp_order`，各 1 行 `khddbh/wfddbh`） |
| `records_data kind=masterRetirement` | **1** 条（device `XD-42`，reason 联调验证-设备报废，status **pending**） |
| `cash_account_opening` | **0** 行 → 无期初批次 |

结论：**不是"库无数据"，是"有的读、没的写"** —— 正式法人/场地/暂存行/草稿/退役申请都能读，
但受控导入模板 0 条、期初批次 0 条，法人/场地草稿与批准/执行的写入端点也都没有。

## 3. 改成了什么

### 3.1 新端点 `GET /api/tnet/page/master-imports-board`

`cloud/server/src/page/master-imports-board.page.ts`（已注册到 `index.ts`）。一次返回：

- `summary`：法人/场地/伙伴/员工/标签模板/导入模板/目标清单/期初批次/导入草稿/退役申请 共 12 个 count
- `legalEntities[]`、`sites[]`：真行（代码/名称/本位币/时区/状态/版本）
- `sources[]`：四类暂存 + 真行数
- `drafts[]`：`masterImportDraft` 真草稿（含首行列名）
- `retirements[]`：`masterRetirement` 真申请
- `evidence`：把上面每个 count 拼成一句话，页面直接把这句话显示出来 —— 页面上的每个数字都能追到这条 SQL

端点里没有任何默认值兜底：表空就是 0，不补样例。

### 3.2 页面

- 保留原 UI 结构：页头 / 真库口径卡 / 待办（5 项，数字取自端点）/ 5 个 tab / 工具栏 / 左主右辅 / 例外区 / AI 区块 / 弹层（路线、条件、历史、交接）。
- 每个 tab 的正文换成真读数 + 显式空态：
  - 受控导入：四类暂存真行数表 + 已存草稿 2 条表；空态写明「模板 0 / 目标清单 0 → 预览与提交都不成立」。
  - 法人 / 场地：真正式资料表（XIDE / XIDE-01）；空态写明「无草稿写入端点，只读」。
  - 期初：`cash_account_opening 0` → 两类来源都写「未取得」。
  - 退役：真申请 1 条（XD-42 / pending）；空态写明「无批准与执行端点，待决不写成已退役」。
- 动作按钮保留位置，**统一 disabled 并写明原因**（不造草稿、不造回执）。
- 删除 `fixtures.json`（943 行）、`importsModel.ts`（内存造假逻辑）、`ImportPreviewBasis.tsx`（读 fixture 的预览面板）。
- `actions.json`（12 条命令合同，带设计附件 source+sha256、零演练编号）保留作合同参考，页面不再拿它造对象。

## 4. 判据（实测输出）

```
i0  端点 12 个数字与 psql 独立 count 全一致（含四类暂存 47/1692/1051/82）
i1  1 个 json 零 synthetic；fixtures.json / importsModel.ts / ImportPreviewBasis.tsx 已删；目录零演练编号
i2  6 个视图（默认 + 5 tab）+ 复用页 /page/configuration 都渲染真值；双端 tsc 0
```

运行时逐项：默认页读「张家港旭德铝制品有限公司」；受控导入 tab 读 `tempMjxx`；
法人 tab 读 `XIDE`；场地 tab 读 `XIDE-01`；期初 tab 显示 `cash_account_opening` 为 0；
退役 tab 读 `XD-42`；`/page/configuration` 复用同一组件（`routes/domains.tsx:1362`）同样通过。

## 5. 两个坑

1. **卡级判据本身是假红**：原判据 `grep -rc 'synthetic' …/*.json | grep -v ':0' | wc -l`。
   `grep -c` 只给一个文件时不输出文件名（输出就是 `0`），`grep -v ':0'` 匹配不到 `文件:0` 形态 →
   这行被 `wc` 数成 1，于是「零 synthetic」永远判红。改成 `grep -rl 'synthetic' … | wc -l` 后正常。
   是判据写错，不是页面没改。
2. **`gate.py item close` 会先跑子项 verify 再校验 evidence**：证据文件还没落盘就 close，会先看到一串
   ✅ 再被 evidence 拒掉（拒绝信息在 stderr，`tail` 容易漏）。所以顺序必须是：写证据 → 关子项 → 关卡。

## 6. 未做 / 移交

- 受控导入模板发布、法人/场地草稿写入、期初批次冻结、退役批准/执行，都需要后端写入端点，**本卡不造**。
  页面已把缺项写成 `import_template_revision 0` 这类可核对的事实，端点补齐后按 `ROUTES` 的 5 步办理即可。
- `/page/configuration` 复用同一组件，本次一起验过；它自身的配置类内容不在本卡范围。

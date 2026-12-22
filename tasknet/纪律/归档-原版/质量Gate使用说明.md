# 质量 Gate 使用说明（2026-12-05）

> 面向：接手这个前端治理工作的人（或下一个 agent）。
> 目的：把「189 页有没有撒谎 / 有没有把后端码摆给用户 / 筛选器是不是摆设 / 版式有没有崩」
> 变成几条可以照着跑的命令，而不是靠人肉点 189 次。
>
> 所有 Gate 都是**只读**：只发 GET、只点按钮、只在浏览器里填值，不写业务数据。

---

## 一、先决条件（顺序不能反）

| 步骤 | 命令 | 过关标志 |
|---|---|---|
| 1. 起数据库 | `/Users/ddt/pgenv18/bin/pg_ctl -D /Users/ddt/pgdata18 start` | `pg_ctl: server is running` |
| 2. 起后端（**必须走这个脚本**） | `cd mrpmes/cloud/server && npm run serve:911` | 日志出现 `listening on 8080` + 探活返回 cards |
| 3. 起前端预览 | `cd mrpmes/client/renderer && npm run dev -- --port 5173` | `http://127.0.0.1:5173/preview.html` 可开 |

**为什么必须走 `serve:911`**：本仓没有 `.env`，后端连哪个库只由 `MES_DATABASE_URL` 决定。
起错库时端口照样通、`/api` 照样有响应，只是业务接口全 500（`42P01 relation "sales_order" does not exist`）。
2026-12-04 就因为起了 `mes_shard_01_test` 而出现过「服务是好的、页面全废」的假象。
`serve911.sh` = 定库 → 验表 → 起服 → 探活，任一步不过直接非 0 退出（缺表 exit 2、`42P01` exit 5、端口占用 exit 3）。

**不要走沙箱**：长跑进程（vite / 后端 / 探针）一律 `dangerouslyDisableSandbox`，沙箱执行期到点会假故障。

---

## 二、四个 Gate（按「改完代码该跑哪个」排）

### Gate 1｜空态语义（新增，最重要）

```bash
cd mrpmes/tasknet
node probe_empty_state.js --check          # 全量 189 页，约 5.5 分钟；红则退出码 1
node probe_empty_state.js --routes=/a,/b   # 改完某几页后定点复验，约 30 秒
```

**判红三类**（其余不算红）：

| 判定 | 条件 | 为什么红 |
|---|---|---|
| `MISLEADING` | 接口 404/501 **且** 页面写着「暂无」 | 后端没契约，却说没数据 |
| `MISLEADING_5XX` | 接口 5xx **且** 写着「暂无」 | 故障说成没数据 |
| `FALSE_EMPTY` | 一次成功查询都没有（200 计数 = 0）**且** 写着「暂无」 | 没问就说没有 |

**其它判定含义**：`HAS_DATA` 有数据行 / `TRUE_EMPTY` 查过确实 0 条 / `CONTENT` 无表格行但有正文 /
`IDLE_OK` 未查询且明确说「尚未查询」/ `NO_TEXT` 纯表单页 / `HONEST_GAP` 4xx 但说了「来源缺失」。

**已知假阳性**（不用管）：`/pages`（路由索引页里本来就有 `/page/process-route-draft` 这种名字，
会被枚举检测误报）。

**结果文件**：`tasknet/probe-empty-state.json`（每页 `kinds` / `apiCalls` / `apiOk` / `emptyText` /
`idleText` / `enumLeak` / `restChars`）。看某一页到底为什么判红，直接翻这个文件。

### Gate 2｜状态码直出

同上一条命令，看结果里的 `enumLeak` 字段非空即有问题：

```bash
node -e 'const d=require("./probe-empty-state.json");console.log(d.filter(r=>r.enumLeak&&r.enumLeak.length).map(r=>r.route))'
```

显示层统一走 `client/renderer/src/lib/statusLabel.ts`：含中文原样返回、命中 70+ 词词典翻中文、
未命中原样返回（**不猜**）。新增页面时请直接用，不要再各写一张小表——同义词已经在不同页面翻得不一样过。

### Gate 3｜筛选器 / 搜索框是不是摆设

```bash
node probe_filter_effect.js                # 74 个下拉框，约 6.5 分钟
```

| 判定 | 含义 | 是否红 |
|---|---|---|
| `SENT` | 请求里带上了所选值 | 否 |
| `REFETCH` | 重新请求了但值没进 URL/body | 要看代码（可能是前端 filter） |
| `FRONT_FILTER` | 没请求但内容变了 | 否 |
| `FORM_FIELD` | 挑到的不是筛选器，是录入表单字段 | 否（脚本内有白名单 + 原因） |
| `DEAD` | 既不请求也不变化 | **红** |

**白名单**在脚本顶部 `KNOWN_FORM_SELECTS`：新遇到「表单字段被误判」时往里加一条并写原因，
不要改判据——判据一改，真正的「摆设筛选器」就漏了。

搜索框另有 `probe_search_effect.js`（输入不存在的关键字，看请求里有没有它）。

### Gate 4｜版式定点 / 全站巡检

```bash
node check_layout_routes.js /page/a,/page/b   # 定点：溢出 / pageerror / 5xx / 行数列数
node patrol_routes.js /tmp/patrol             # 全站 189 页，约 8 分钟
```

`patrol_routes.js` 过关标志：`问题 0 条`，并记录 `proto-page` 覆盖率（当前 181/189；
剩下 8 条是首页 2 / 选择器 2 / 移动端 4，本来就不是「页 + 卡片」版式，不算欠账）。

---

## 三、标准复验流程（改完一页就走这个）

```bash
# 1. 类型 + 单测（快，先跑）
cd mrpmes/client/renderer && npx tsc --noEmit -p tsconfig.json && npx vitest run

# 2. 定点看这一页（约 10 秒/页）
cd mrpmes/tasknet && node check_layout_routes.js /你改的页

# 3. 定点看空态与筛选
node probe_empty_state.js --routes=/你改的页
node probe_filter_effect.js --routes=/你改的页   # 只有下拉框的页才需要

# 4. 收工前跑一遍全量（跑一次约 20 分钟，串行别并行）
node probe_empty_state.js --check && node probe_filter_effect.js && node patrol_routes.js /tmp/patrol
```

**并发纪律**：三个探针各自开 3–4 个 headless Chromium，**不要同时跑两个**，
否则接口 1.5–2.1s 的慢页会被拖到超时，出假红。

---

## 四、其它常备探针（按需）

| 脚本 | 抓什么 | 判红条件 |
|---|---|---|
| `probe_blank_cells.js` | 表格单格纯空白（缺字段没兜底） | 空白格 > 0；`aria-hidden` 装饰性单元格（分布条形图）不算 |
| `probe_dead_columns.js` | 整列都是占位符（`—`/`来源缺失`/空）——不是缺陷，是「后端没这个字段」的信号 | 不判红；输出给后端补契约用。表头带「（老库无）/（无：…）/（评审后才有）」的列自动归入「确认无源」，不计入欠账。**2026-12-05 起改为翻页采样**（`--pages=N`，默认 4 页，按 section+列名累加，没有「下一页」就停）——修掉了「倒序页面首页全是未来空期间」的假阳性 |
| `check_field_keys.js` | 后端 `doc->>'字段'` 引用了源表不存在的键（键名写错） | 辅助检查：`--check` 有问题退出 1。**已知误报**：前端自建 kind（masterOverlay / purchaseOrder / financeWalkthroughDecision）会被函数级归属塞给 legacy 表，报出来要人工确认 |
| `probe_render_fidelity.js` | 接口给了数据但页面 0 行；整列空白 | `API_HAS_DATA_PAGE_EMPTY` / `EMPTY_COLUMN` |
| `probe_list_health.js` | 假分页、整列空、空表 | 三类任一命中 |
| `probe_pager.js` | 翻页是否真发请求、筛选条件是否被翻页丢掉 | 翻页不换内容 / 条件丢失 |
| `probe_kpi_consistency.js` | 同一指标在不同页面数字是否不同 | 需人工判语义是否相同 |
| `verify_write_guards.js` | 后端无写接口时，页面是否「明确说明 + 按钮 disabled + 零 405」 | 有 405 请求 / 按钮可点 |
| `probe_search_effect.js` | 搜索框是否接线 | `DEAD` |

这些脚本的「已知假阳性」都写在各自的文件头注释里，跑之前先读 10 行。

---

## 五、踩过的坑（省你两小时）

1. **`pkill -f "vite-node src/index.ts"` 杀不掉**：真实 cmdline 里是 `.mjs`。
   用 `lsof -nP -iTCP:8080 | awk 'NR>1{print $2}' | xargs kill`。
2. **macOS 自带 bash 3.2 没有 `mapfile`**：写脚本别用，用 `while read`。
3. **Playwright 必须指定仓库内 ffmpeg / chromium 路径**，不要用 `/tmp/pw`（重启即丢）：
   `/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core`。
4. **探针假阳性三兄弟**：不滚动就点（click timeout）、拿第一张表对比（多表页面）、
   把隐藏行当可见行（`TableAutoPager` 只隐藏不删行）。写新探针时先规避这三条。
5. **空白提示行是单格 `colSpan`**：判定「有没有数据行」要看**格子数 ≥ 2**，
   不能按文案过滤——数据行里出现「无数据」这种单元格值是合法的（`/page/planning-readiness` 质检列）。

---

## 标「老库无」之前必须做的三件事（2026-12-05 加，血泪）

这条纪律来自三次同类错误（`czrz.czr→xname`、`wlmz.lenErrScope→fixLengthError`、
`khddml.zdr→zdrdm`、`produceWorkers 无工号`）：**查一个字段得 0，就宣布「老库没有」，然后把有数据的列永久标注成无源。**

`0` 有三种含义，必须分清：

| 现象 | 真实含义 | 怎么区分 |
|---|---|---|
| 字段查出来 0/N 有值 | ① 老库真没这列 ② **键名写错了** | **先把源表键名全列出来**（第 1 步），肉眼找近似语义的键 |
| join 0 命中 | ③ 两张表的键体系不同 ④ **两段数据值域不重叠** | **把两边值域区间打出来**（min/max），区间不重叠就是「源单没导进来」，不是「没这个字段」 |
| 首页几行都是空 | 可能只是排序问题（`DESC` 默认 NULLS FIRST 把空值排在最前） | 查填充率，不要看首页 |

**三步法**：

```sql
-- 1) 列全源表键名（先看有没有近似语义的键，如 zdrdm vs zdr）
select distinct jsonb_object_keys(doc) from records_data where kind='legacy.full.XXX' limit 300;

-- 2) 填充率（不是看几行）
select count(*) total, count(nullif(btrim(doc->>'候选键'),'')) filled from records_data where kind='legacy.full.XXX';

-- 3) join 命中 + 值域区间（0 命中时打区间，看是不是数据没导全）
select count(*) total, count(y.key) hit,
       min(d.doc->>'A') a_min, max(d.doc->>'A') a_max,
       min(y.doc->>'B') b_min, max(y.doc->>'B') b_max
  from records_data d left join records_data y on ... where d.kind='legacy.full.XXX';
```

三条都做完还不成立，才允许在表头写「（老库无）」。

---

## 全量验证必须「新会话跑」（2026-12-05 加）

沙箱 broker 有**会话级记录容量上限**（8192 条）。跑全量 vitest / 全站巡检时，每个文件读取都记一条，
几百个文件必然打满，之后所有命令回报：

```
Broker record capacity exhausted for session ... (8192/8192); request was not dispatched
connect ECONNREFUSED /tmp/workbuddy-sandbox-broker-...-482.sock
```

表现容易误判：
- 全量 vitest 输出 `Test Files no tests`（不是没写测试，是**读不到文件**）；
- 分目录跑会出现 `N failed | M passed`，那 N 个是**加载失败**不是断言失败；
- Playwright 巡检脚本无输出。

**单文件测试往往还能通过**，所以这时只能得出「受影响文件绿」，不能说「全量绿」。

正确做法：

```bash
# 一条命令跑完三段（后端全量 + 前端全量 + 全站巡检）
python3 tasknet/rerun_full_verify.py
# 只想跑测试（巡检约 8 分钟）
python3 tasknet/rerun_full_verify.py --skip-patrol
```

脚本会把每段尾部输出打出来，三段都 0 退出才算通过。
**遇到 `capacity exhausted` 就重启客户端再跑**，不要在同一个会话里反复重试——每次重试都在消耗记录，越试越糟。

---

## 口径落地必须当场销账（2026-12-05 加）

《数值口径待决清单》的条目落地后，**当场回到清单上销账**（标 ✅ + 实测值 + 实现位置），
不要留在待决区。已经发生过三次（在外天数、消耗金额、盘点金额）：实现了但清单还挂着
「需你定」，用户会对着已解决的问题做决策。落地与销账是同一个动作的两半。

---

## 台账落地必须同步升 911 验收基线（2026-12-05 加）

`verify_911_A.mjs` 的快照断言原先是**固定数**（1,391,127）。第一批业务台账写入后
（工时统计 10 万行），验收必然失败——那不是数据坏了，是**基线口径过时**。
2026-12-05 已改为双口径：`承接基线（不变量 1,391,127）+ 台账增量（kind 白名单，不计入）`。

**纪律**：新增业务台账 kind 时，把 kind 名加进 `verify_911_A.mjs` 的 `LEDGER_KINDS` 白名单——
否则下一个人会看到「验收红了」，误判为数据事故。与「口径落地当场销账」同一条纪律的两面。

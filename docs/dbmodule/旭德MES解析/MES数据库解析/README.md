# MES 数据库解析成果（索引）

> 本目录**只收录"数据库打通连上之后"产出的解析材料**。
> 连库之前的所有侦察/探查类文件（网络抓包、内存扫描、客户端字符串提取、Web 端排查等）**不在此目录**，仍留在 `D:\MES\` 顶层。
>
> 建档：2026-10-09　｜　**最后更新：2026-10-10**　｜　数据源：`121.237.178.165,55310`（SQL Server 2008 R2）→ 库 `xd2025`
> ⚠️ 目录内的连接信息含**明文口令**，属敏感材料，勿外发。

---

## 目录结构

```
D:\MES\MES数据库解析\
├── README.md            ← 本文件
├── 报告文档\             ← 结论性文档（8 md + 1 html + 1 json）
├── 数据导出\             ← 从库里导出的结构化 CSV（含 cmp\ 比对结果）
├── 源码导出\             ← 全部可编程对象的完整源码（存储过程 / 视图 / 函数）
├── 集成核查\             ← ★ 2026-10-10：外部集成 + 服务层专项只读核查证据（67 CSV/TXT）
├── 脚本\                 ← 连库 / 导出 / 比对 / 字典 / 源码导出 / 只读探针
└── SQL片段\              ← 随手写的 SQL
```

---

## 一、报告文档（`报告文档\`）

| 文件 | 说明 |
|---|---|
| `MES_数据字典_xd2025.html` | **★ 全库可搜索数据字典**（183 表：字段/类型/约束/中文说明/索引/外键），浏览器直接打开，支持搜索 |
| `MES_数据库结构总览_20261008.md` | 主报告：实例信息、库清单、模块划分、存储过程体系、风险清单 |
| `MES_库对比_xd2025_vs_test_20261009.md` | xd2025 与 test 两库 16 维度结构比对（结论：差 4 处） |
| `MES_DB_连接信息.md` | 连接参数、5 种连接串、常用只读查询示例 |
| `MES_DB_连接配置.json` | 同上，机器可读格式（含 `related` 路径索引）；**所有只读脚本从此处取口令，脚本内不硬编码** |
| `MES_数据库工具选型建议_20261008.md` | 图形工具选型对比（最终选 DBeaver 便携版） |
| `DBeaver_连接MES配置指南.md` | DBeaver 安装/连接/排错（含老库 TLS 四级方案、报错对照表） |
| **`MES_外部系统集成核查_20261010.md`** | **★ 2026-10-10 新增**：核实"MES 是否与 ERP/财务打通"——**六路交叉验证全部为负**，确无自动对接通道；附三条重要发现（定时作业=本机备份、`repareFinsh` 揭示已消亡的 king2007/wlgl、**55310 公网被爆破**） |
| **`MES_服务层能力反推与记录核查_20261010.md`** | **★ 2026-10-10 新增**：从客户端调用面 + 库内落点反推**服务层（薄服务端）的全部能力**；§1–§8 为能力与证据，**§9 为认证/授权线专项核查**（认证不过服务端；`sys_czy` 无密码列；软件到期＝商务门禁） |

## 二、数据导出（`数据导出\`）

**基础结构（`DB_Structure_Dump.ps1` 产出）**

| CSV | 内容 |
|---|---|
| `databases.csv` | 库清单 |
| `tables.csv` | 183 张表（行数/大小/创建修改时间） |
| `columns.csv` | 2,571 个字段完整字典 |
| `primary_keys.csv` | 主键定义 |
| `foreign_keys.csv` | 48 条外键关系 |
| `views.csv` / `procedures.csv` | 24 视图 / 153 存储过程 |
| `server_logins.csv` | 服务器登录名 |
| `master_xdYearDatabase.csv` | 年度库指针表内容 |

**补充结构（`DB_Structure_Dump2.ps1` 产出）**

| CSV | 内容 |
|---|---|
| `indexes.csv` / `index_columns.csv` / `index_usage.csv` | 156 个索引定义、320 条索引列、使用统计 |
| `extended_properties.csv` | **64 条中文字段说明（MS_Description）** |
| `foreign_key_actions.csv` | 47 条外键的级联/更新规则 |
| `unique_constraints.csv` | 唯一约束（2 条） |
| `triggers.csv` / `default_constraints.csv` / `check_constraints.csv` | 均为空（0 个） |
| `functions.csv` / `computed_columns.csv` / `synonyms.csv` | 函数 2 个；其余为空 |
| `objects_summary.txt` / `objects_summary2.txt` | 对象数量汇总 |

**临时查询结果**：`query_2026*.csv`（`db_query.ps1` 每次查询自动落盘）

**两库比对（`数据导出\cmp\`）**

| 文件 | 内容 |
|---|---|
| `summary.csv` | 16 个维度的数量对照 |
| `differences.csv` | 逐条差异清单 |
| `dbprops.csv` | 两库库级属性对照 |
| `edit_ygxx_xd2025.sql` / `edit_ygxx_test.sql` | 定义不同的那个存储过程源码 |

## 二·A、集成核查（`集成核查\`）★ 2026-10-10 新增

回答两个问题：**① MES 与外部系统（ERP/财务）有没有打通？② 薄服务端到底提供哪些服务、有没有记录？**
全部由只读探针采集，连接串均带 `ApplicationIntent=ReadOnly`。

**`集成核查\数据导出\`（42 个）**

| 分组 | 文件 |
|---|---|
| 链接与跨库 | `linked_servers.csv`、`linked_logins.csv`、`cross_db_references.csv` |
| 作业与维护计划 | `agent_jobs.csv`、`agent_job_steps.csv`、`agent_job_schedules.csv`、`job_history.csv`、`maint_plans*.csv`、`maint_log*.csv`、`maint_subplans*.csv`、`ssis_packages_meta.csv` |
| 默认跟踪（40 天） | `traces.csv`、`trace_apps.csv`、`trace_events.csv`、`trace_backup.csv`、`trace_object_created.csv` |
| 服务器配置 | `server_config.csv`、`server_principals.csv`、`db_users.csv`、`current_sessions.csv`、`dbmail_*.csv` |
| 错误日志 | `errorlog_all.csv`、`errorlog_login*.csv` |
| 写入活动 | `table_write_activity.csv`（近 40 天逐表更新次数，用于"无人认领写入"交叉验证） |
| 关键词命中 | `name_keyword_hits_tables/columns/objects.csv`、`module_source_ext_keywords.csv`、`_source_scan.txt` |
| test 库比对 | `tables_only_in_xd2025.csv`、`tables_only_in_test.csv`、`test_db_tables.csv`、`test_db_other_objects.csv` |
| 计划缓存 | `cached_adhoc_sql.csv` |

**`集成核查\服务层\`（25 个）**

| 分组 | 文件 |
|---|---|
| 能力反推 | `svc_module_service_tokens.csv`（**0 行 = 全库无服务层指纹**）、`svc_objects_touching_file_tables.csv` |
| 文件字段用量 | `svc2_table_totals.csv`、`svc2_filecol_usage.csv`、`svc2_scan_columns.csv`、`svc2_smcs_usage.csv`、`svc_filetable_columns.csv` |
| 真实取值样本 | `svc3_wlmz_files_sample.csv`、`svc3_wlPmNo_box_sample.csv`、`svc3_file_recency.csv` |
| 登记候选表 | `svc_pubygxxFiles_stat/sample.csv`、`svc_wlQuInfo_stat/file_sample.csv`、`svc_docCata/docFileDetails/docAuditDetails/docAuditPerson.csv` |
| 操作日志分布 | `svc_czrz_by_*.csv`（模块/操作员/操作类型/系统账号） |
| 库与指针 | `svc_databases.csv`、`svc_year_pointer.csv`、`svc_tables_with_rows.csv` |

> **核心结论**：① 无链接服务器、无跨库调用（仅历史死代码 `repareFinsh`）、无外部 API/命令、40 天跟踪里**只有 `MES Plus` 客户端**连库 → **确无 ERP/财务自动对接**；② 服务层只有 4 个文件/二维码端点 + 1 个移动门户，**不读写 xd2025**；③ 库里的文件记录由**客户端代登记**，约 3,364 条，最后更新 2026-10-07。

## 三、脚本（`脚本\`）

| 脚本 | 用途 |
|---|---|
| `db_query.ps1` | **只读查询助手**：带写操作关键字拦截，结果自动导 CSV 并控制台预览 |
| `DB_Conn_Test.ps1` / `.txt` | 单次连通性测试脚本与结果 |
| `DB_Structure_Dump.ps1` | 基础结构导出（只读） |
| `DB_Structure_Dump2.ps1` | 补充结构导出（索引/触发器/扩展属性等，只读） |
| `DB_Compare.ps1` | xd2025 vs test 两库 16 维度比对 |
| `Dump_Definitions.ps1` | 导出全部可编程对象源码（179 个），口令从配置 JSON 读 |
| `build_data_dictionary.py` | 把 `数据导出\*.csv` 组装成可搜索 HTML 字典（纯本地，不连库） |
| `probe_integration.ps1` / `2` / `3` | **★ 集成核查探针**（链接服务器/跨库/作业/跟踪/错误日志/维护计划/SSIS 包） |
| `probe_service_layer.ps1` / `2` | **★ 服务层专项探针**（服务层 token 扫描、文件字段用量量化） |
| `scan_source_integration.py` | 全源码（`合并_全部源码.sql`）集成痕迹扫描（纯本地） |
| `keywords_integration.txt` | 集成关键词表（供探针/扫描器读取） |
| `add_bom.py` | 给含中文路径的 `.ps1` 补 UTF-8 BOM |

### 用法示例

```powershell
# 只读查询
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\MES\MES数据库解析\脚本\db_query.ps1" -Sql "SELECT TOP 10 * FROM dbo.wlmz"

# 重新生成数据字典（不连库）
python "D:\MES\MES数据库解析\脚本\build_data_dictionary.py"
```

> ⚠️ **编码注意**：本目录下的 `.ps1` 存为 **UTF-8 带 BOM**。因为脚本里含中文路径，而 Windows PowerShell 5.1 会把**无 BOM** 的 UTF-8 当 GBK 读、导致路径乱码。**若用记事本/编辑器改这些脚本，务必保留 BOM**。`.py` 不受影响。

## 四、SQL 片段（`SQL片段\`）

| 文件 | 内容 |
|---|---|
| `_smoke_test.sql` | 连库冒烟测试语句 |

---

## 五、源码导出（`源码导出\`）

由 `脚本\Dump_Definitions.ps1` 生成（只读查 `sys.sql_modules`）：

| 内容 | 数量 / 规模 |
|---|---|
| `存储过程\*.sql` | **153** 个 |
| `视图\*.sql` | **24** 个 |
| `函数\*.sql` | **2** 个（`fn_diagramobjects`、`fun_getPY`） |
| `触发器\` | **无此目录**（0 个触发器，已实测确认） |
| `合并_全部源码.sql` | 179 段，约 1.0 MB / 24,253 行，以 `GO` 分隔 |
| `源码清单.csv` | 每个对象的类型 / 创建时间 / 修改时间 / 参数个数 / 加密标志 / 源码字节数 |
| `约束核查.txt` | 约束与对象计数实测结果 |
| `_导出摘要.txt` | 本次导出统计 |

**关键结论：没有任何对象被加密**（`definition IS NULL` = 0），179 个对象的源码**全部可读**。

> 每个 `.sql` 文件为 UTF-8 带 BOM，第一行是 `-- 对象名 [类型] created=… modified=… params=…` 注释头，其下为原始建库脚本原文。

### 约束核查实测（回答"触发器/CHECK/默认约束是不是真的 0"）

| 项目 | 数量 |
|---|--:|
| DML 触发器 `sys.triggers` | 0 |
| 服务器级触发器 `sys.server_triggers` | 0 |
| CHECK 约束 `sys.check_constraints` | 0 |
| 默认值约束（列） `sys.default_constraints` | 0 |
| 旧式 DEFAULT 对象（type=D） | 0 |
| 旧式 RULE 对象（type=R） | 0 |
| 加密模块 | 0 |
| 用户表 / 视图 / 存储过程 / 函数 | 183 / 24 / 153 / 2 |
| 外键（非系统） | 47 |

**即：库层确实没有任何兜底约束**——业务规则与数据一致性完全由 153 个存储过程 + 客户端程序承担。

## 六、安全与边界

- 所有取数均为 **只读**（`ApplicationIntent=ReadOnly` + 脚本内写操作拦截），未对生产库做任何写操作。
- 账号 `mrp_sa` 为 `sysadmin` 高权限，且口令硬编码在客户端 —— 正式取数建议向厂商申请**只读账号**。
- 库层几乎没有兜底约束（0 触发器 / 0 CHECK / 0 默认值），一致性全靠 153 个存储过程 → **禁止直接改表**，写操作走 MES 界面。
- ⚠️ **已发现的安全问题（2026-10-10）**：`55310` 端口暴露公网并被扫到，攻击者主机名 `kali`、程序 `go-mssqldb`、来源 `185.182.194.194`，对 `sa` **爆破 870 次**（均失败）。建议做来源 IP 白名单 + 给客户端换只读最小权限账号。详见 `报告文档\MES_外部系统集成核查_20261010.md`。

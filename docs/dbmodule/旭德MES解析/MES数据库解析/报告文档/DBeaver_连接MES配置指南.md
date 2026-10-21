# DBeaver 连接 MES 数据库 · 配置指南

> 目标：图形化查看 `xd2025` 的 183 张表、写只读 SQL、导 CSV/Excel
> 原则：**只读**查询，绝不改数据（MES 的一致性靠 153 个存储过程维护，直接改表=事故）

---

## 一、启动

双击 **`D:\MES\tools\Start_DBeaver.cmd`** → 等 10~30 秒，主界面出现。

该脚本把 DBeaver 的**工作区、设置、密钥库、驱动缓存**全部固定在 `D:\MES` 内
（环境变量 `DBEAVER_DATA` / `DBEAVER_WORKSPACE` + `dbeaver.ini` 的 `-data`），
**不往 `C:\Users\...\AppData` 写任何东西**。界面为简体中文。

> **首次启动的「产品配置向导」已在 `dbeaver.ini` 里关闭**：
> `-vmargs -Dproduct.config.disable=true`
> 关掉它是因为该向导是模态对话框——主窗口要等向导点完才出现，
> 很容易被误判成"双击了没反应 / 卡住"。

**若双击 `.cmd` 后依然没窗口（排障顺序）：**

1. **等 30 秒** —— 首次启动要初始化工作区、加载 337 个插件包；
2. 看**任务栏**或按 `Alt+Tab` —— 窗口可能被 WPS/浏览器等挡在后面；
3. 直接双击 **`D:\MES\tools\dbeaver\dbeaver.exe`**（绕过 .cmd 这一层）；
4. 还不行就用 **`D:\MES\tools\dbeaver\dbeaverc.exe`** 启动 —— 它保留控制台窗口并实时打印日志，
   日志也在 `D:\MES\tools\dbeaver\workspace\.metadata\dbeaver-debug.log`。

> 历史坑（已修）：`Start_DBeaver.cmd` 原来是 UTF-8 编码且带中文注释，
> cmd.exe 按 GBK(936) 解析会乱码甚至静默失败 —— 现在脚本已改为**纯 ASCII**。

## 二、新建连接（6 个字段）

主界面左上角 **新建连接（插头图标）** → 选择 **SQL Server** → 下一步：

| 字段 | 填 |
|---|---|
| Host | `121.237.178.165` |
| Port | `55310` |
| Database | `xd2025` |
| Authentication | **SQL Server Authentication** |
| Username | `mrp_sa` |
| Password | `XdMrp12345678` |
| 保存密码 | ✔ 勾上 |

**不要**勾 "Windows 集成认证"（本机没有域身份）。

### 二·A 我们实际选的驱动：`SQL Server (Old driver, jTDS)`

在「Select a driver」里选 **`SQL Server (Old driver, jTDS)`**（不是默认的 Microsoft 那个）。
选它的理由：jTDS 是 2008 时代的老驱动，**不强制 TLS 1.2**，直连 2008 R2 最省事，天然绕开新版驱动的握手坑。

选完点「下一步」，填法如下：

| 字段 | 填 |
|---|---|
| Host / Server Host | `121.237.178.165` |
| Port | `55310` |
| Database（有的版本叫 SID/Database name） | `xd2025` |
| User name / User | `mrp_sa` |
| Password | `XdMrp12345678` |
| Authentication / 认证 | **SQL Server 身份验证**（若下拉有 Windows/NT 选项，**不要**选它） |
| Save password / 保存密码 | ✔ 勾上 |

> jTDS 的 URL 自动生成为：`jdbc:jtds:sqlserver://121.237.178.165:55310/xd2025`

**jTDS 遇到问题时**（一般不会），在「编辑驱动设置 → 属性」里加：

| 属性名 | 值 | 作用 |
|---|---|---|
| `ssl` | `off` | 关闭 SSL 协商（老库最常需要的一条） |
| `useNTLMv2` | `true` | 若报认证相关错再试 |
| `socketTimeout` | `60` | 网络慢时防超时 |

## 三、若改用 Microsoft 驱动：TLS 属性（2008 R2 的坑）

> 本节**只在没用 jTDS、改回默认 Microsoft 驱动时**才需要；用 jTDS 可跳过（顶多按二·A 加 `ssl=off`）。

点 **编辑驱动设置 / Edit Driver Settings** → **属性 / Properties** 标签 → 添加：

| 属性名 | 值 | 作用 |
|---|---|---|
| `encrypt` | `false` | 不加密，直接绕开 TLS 协商（首选） |
| `trustServerCertificate` | `true` | 兜底，信任服务器证书 |

然后点 **Test Connection / 测试连接**。

### 若仍报 SSL / TLS 握手失败（按顺序往后试）

**② 降级 TLS**：把属性 `encrypt` 改为 `true`，并新增：

| 属性名 | 值 |
|---|---|
| `sslProtocol` | `TLSv1` |

（或用连接的 **URL 模板**直接写死：
`jdbc:sqlserver://121.237.178.165:55310;databaseName=xd2025;encrypt=true;trustServerCertificate=true;sslProtocol=TLSv1`）

**③ 换驱动（最稳）**：新建连接时，Driver 下拉**不选** Microsoft，改选 **`jTDS for MS SQL Server`**，URL 用：
`jdbc:jtds:sqlserver://121.237.178.165:55310/xd2025`
若还报错再加 `;ssl=off`。

> 说明：SSMS 也是同样道理——它的加密下拉选 **Optional**（不是 Mandatory）就能连老库。你先前说的"方案①jTDS / 方案②sslProtocol=TLSv1"完全正确，本指南就是把它落成可照做的步骤。

### ④ 驱动下载不动 / 想离线用 → 用我已备好的本地 jar

DBeaver 首次连接会自动联网下驱动，国内常卡住。我已经把三个驱动放到本地了：

```
D:\MES\tools\drivers\mssql-jdbc-13.6.0.jre11.jar   ← 微软官方驱动（最新）
D:\MES\tools\drivers\mssql-jdbc-9.4.1.jre11.jar    ← 微软官方驱动（旧版，对老库更宽容）
D:\MES\tools\drivers\jtds-1.3.1.jar                ← jTDS 老驱动（兜底）
```

用法：连接窗口 → **编辑驱动设置** → **库 / Libraries** 标签 →
把默认那行 URL 删掉（或不管它），点 **添加文件 / Add File** → 选上面某个 jar → 确定 → 测试连接。

> 建议顺序：先试 `mssql-jdbc-9.4.1.jre11.jar`（对 2008 R2 最稳）→ 不行再试 13.6.0 → 再不行用 `jtds-1.3.1.jar`（记得 URL 改成 `jdbc:jtds:sqlserver://121.237.178.165:55310/xd2025`）。

## 四、⭐ 只读设置（务必开）

1. 连接属性里勾上 **Read-only connection / 只读连接**；
2. `Window → Preferences → Editors → Data Editor` → 勾 **Read-only**（防止误双击改数据）；
3. 日常只用 **SQL 编辑器**，别用"打开数据表直接改单元格"那套。

> 注：`mrp_sa` 实测是 `sysadmin`，工具层面**拦不住**你——只读全靠自律。若哪天拿到只读账号，请换掉它。

## 五、报错对照表

| 报错关键字 | 原因 | 处理 |
|---|---|---|
| `The server selected protocol version TLS10 is not accepted` | TLS 版本不匹配 | 用第三节的 ①→②→③ |
| `用户 'mrp_sa' 登录失败` | 口令错 | 用 `XdMrp12345678`（不是 INI 里的那个） |
| `The TCP/IP connection to the host ... failed` | 网络/端口不通 | 先在命令行 `Test-NetConnection 121.237.178.165 -Port 55310` |
| `驱动下载失败` | 网络慢（DBeaver 首次用需联网下 JDBC 驱动） | `Preferences → Connections → Drivers → Maven` 加阿里云源 `http://maven.aliyun.com/nexus/content/groups/public` 并移到最上 |
| `No suitable driver` (选 jTDS 后) | 驱动 jar 没加载 | 编辑驱动设置 → 库 → 添加文件 `D:\MES\tools\drivers\jtds-1.3.1.jar` |
| jTDS 报 `java.lang.NoClassDefFoundError` / 反射类错误 | jTDS(2013) 与新版 JDK 的兼容问题 | 放弃 jTDS，改用 **`mssql-jdbc-9.4.1.jre11.jar`**（本地已有，见三·④） |
| `Login failed for user 'mrp_sa'` (jTDS 英文版) | 同上，口令/认证方式不对 | 确认认证选 SQL Server 身份验证、口令 `XdMrp12345678` |
| **`无法打开登录所请求的数据库 "xd2025"。登录失败。`（错误 4060）** | **用户名/密码两栏留空** → jTDS 没用 SQL 登录身份，服务器虽认证通过但该身份在 `xd2025` 里没有用户映射 | 把 **用户名 `mrp_sa` / 密码 `XdMrp12345678`** 填上（或连接方式从 `URL` 切成 `主机` 再填）。**这不是锁号，也不是库有问题** |

## 六、上手就跑这几句

```sql
-- 1) 当前年度业务库（每年切换的关键表）
SELECT accYear, databaseName, datasetDetail, nowYear, version, serverIp
FROM master.dbo.xdYearDatabase;

-- 2) 各表行数排行
SELECT TOP 20 s.name+'.'+t.name AS tbl, p.rows, t.modify_date
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
LEFT JOIN sys.partitions p ON p.object_id=t.object_id AND p.index_id IN (0,1)
ORDER BY p.rows DESC;

-- 3) 最近 20 张客户订单
SELECT TOP 20 khddbh, wfddbh, khdm, dhsj, jhsj, zt FROM dbo.khddml ORDER BY dhsj DESC;
```

## 七、安全提醒

- 这份配置**含生产库最高权限口令**，`D:\MES` 目录不要外发、不要截图外传；
- 正式取数建议向厂商申请**只读账号**，替换 `mrp_sa`；
- 卸载：直接删 `D:\MES\tools\dbeaver` 整个文件夹即可，系统里没有任何残留。

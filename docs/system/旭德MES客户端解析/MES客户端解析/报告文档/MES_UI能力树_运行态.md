# MES UI 能力树 · 运行态

- 文档日期：2026-10-09
- 对象：正在运行的 MES 客户端 `XDAPP.exe`（PID 3064，界面当前打开「申请物料明细」）
- 方法：**只读枚举**——`EnumWindows` / `EnumChildWindows` / `GetWindowText`（Win32）+ **UI Automation**（无障碍读取）
- 红线遵守：**不发送点击/按键、不 `SendInput`、不 `PostMessage` 业务消息、不写目标进程内存**

---

## 0. 一句话结论

运行态能**看到主窗体、MDI 子窗体、业务导航窗体和它们的控件清单**，足以刻画"当前界面长什么样"。
但 **Delphi VCL 对 UI Automation 暴露有限**（导航树内容不通过无障碍接口给出）——所以**"完整功能树"以数据库 `sys_power` 为准**，运行态枚举是**补充**。

---

## 1. 顶层窗口

| 句柄 | 类名 | 可见 | 标题 |
|---:|---|:--:|---|
| 262412 | `TFRMMAIN` | 1 | `旭德MES - [申请物料明细]` |
| 131922 | `TApplication` | 1 | `旭德MES` |
| 197052 | `SoPY_Status` | 1 | （搜狗输入法状态条） |
| 328386 | `ComboLBox` | 0 | — |
| 196650 | `ADODB.AsyncEventMessenger` | 0 | —（**ADO 异步事件窗口**，印证 ADO 直连） |
| 459608 | `Afx:ba60000…` | 0 | `DROPDOWN TREE`（MFC 下拉树） |
| 132052 / 132026 | `SoPY_Hint` / `SoPY_UI` | 0 | 输入法 |
| 131924 | `IME` | 0 | Default IME |

> `TFRMMAIN` 是主窗体；`TApplication` 是 VCL 应用窗口；`ADODB.AsyncEventMessenger` 是 **ADO 连接组件**的内部窗口——**直接证实在用 ADO 直连数据库**。

---

## 2. 主窗体结构（`TFRMMAIN`）

```
TFRMMAIN  「旭德MES - [申请物料明细]」           ← MDI 主窗体
├── TMemo                    (vis=0)              隐藏的日志/调试框
├── TStatusBar               (vis=1)              状态栏
└── MDIClient                (vis=1)              MDI 客户区
    ├── Tfrmclcgsj  「申请物料明细」               ← 当前打开的业务窗体
    │   ├── TCheckBox ×11       类别/未打印/含安全库存/模具/我的申请/
    │   │                       需采购/缺物料/需要我部门审批/模糊/未领/物料：/申请部门：/期间：
    │   ├── TEdit ×3 / TBitBtn ×3
    │   ├── TComboBox / TTabSet / TScroller
    │   ├── TDateTimePicker ×2  2026-10-09 / 2026-10-02（日期区间）
    │   ├── TDBGrid              ← 数据表格（结果区）
    │   └── TCoolBar └ TToolBar「ToolBar1」
    └── Tfrmguid  「业务导航」                     ← 导航窗体
        ├── TEdit
        └── TPanel
```

**读法**：
- 业务窗体 = `TCheckBox`（筛选条件）+ `TDateTimePicker`（期间）+ `TDBGrid`（结果）+ `TToolBar`（操作按钮）的**统一范式**——每个功能界面基本都长这样。
- 窗体标题即**功能名**（「申请物料明细」）→ **运行态可直接读出"当前在哪个功能"**。
- 有一个隐藏的 `TMemo`——**可能是调试/日志输出缓存**（但程序目录无日志文件，说明不落盘）。

---

## 3. 业务导航窗体（`Tfrmguid`「业务导航」）

- 运行态可见：`Tfrmguid` 窗体 + `TEdit` + `TPanel`。
- **但 UI Automation 只暴露到这一层**——Delphi `TTreeView`/`TListView` 的**条目内容不通过无障碍接口输出**。

**为什么不去硬取？**
读取 TreeView 条目需要 `TVM_GETITEM` 消息，而该消息**要求在目标进程分配缓冲区**（`VirtualAllocEx`）——这已经属于"**向目标进程写**"。按你定的红线（不写、不影响生产），**主动放弃这条路**。

**替代方案（已采用）**：导航树的内容 = 数据库 `sys_power` 的 54 个模块 —— **从数据库只读取，等价且更权威**。

---

## 4. UI Automation 树（读取结果）

产出：`探查证据\运行态UI_UIA树.txt`

```
<Window> class=TFRMMAIN  [旭德MES - [申请物料明细]]
  <Pane> class=TStatusBar
  <Pane> class=MDIClient
    <Window> class=Tfrmclcgsj  [申请物料明细]
      <Pane> class=TBitBtn / TEdit
      <Pane> class=TCheckBox   [类别：/未打印/含安全库存/模具/我的申请/…]
      <Pane> class=TTabSet / TScroller / TComboBox
      <Pane> class=TDBGrid
      <Pane> class=TDateTimePicker [2026-10-09] [2026-10-02]
      <Pane> class=TCoolBar → TToolBar [ToolBar1]
    <Window> class=Tfrmguid  [业务导航]
      <Pane> class=TEdit / TPanel
```

> UIA 的价值：**拿到了控件级的 `Name`（控件上显示的文本）**——这对理解"界面要素"有用；对"完整菜单树"无用（受 VCL 限制）。

---

## 5. 运行态 ↔ 静态 ↔ 数据库 三方对照

| 维度 | 运行态（能看什么） | 静态（357 窗体） | 数据库（54 模块 214 项） |
|---|---|---|---|
| 当前打开的功能 | ✅ 窗体标题 | — | — |
| 界面控件构成 | ✅ 控件类名 + 文本 | — | — |
| 全部功能清单 | ❌（只能看已打开的） | ⚠️ 窗体名（实现层） | ✅ **权威** |
| 权限可见性 | ❌ | ❌ | ✅ `sys_czy.useqx` |

**结论**：**运行态用于"看现场"，数据库用于"看全貌"。** 二者组合才是完整 UI 能力树。

---

## 6. 复现方式

| 脚本 | 作用 |
|---|---|
| `脚本\enum_windows.py` | Win32 窗口 + 控件枚举（已归档） |
| `脚本\uia_tree.ps1` | UI Automation 只读遍历（本轮新增） |

运行（只读）：
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
& "D:\MES\MES客户端解析\脚本\uia_tree.ps1"
```
输出：`探查证据\运行态UI_UIA树.txt`

> 前置条件：MES 客户端**正在运行**。若未运行，脚本会写明 `XDAPP not running` 并退出。

---

*本文由对运行中客户端的只读窗口枚举与无障碍读取得出；未向客户端发送任何输入，未修改其任何状态。*

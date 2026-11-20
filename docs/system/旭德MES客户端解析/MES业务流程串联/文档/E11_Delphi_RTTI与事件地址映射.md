# E11｜Delphi RTTI / VMT 与事件处理函数地址映射（T1.2 补齐）

> 采集时点：2026-11-15 17:58:04　｜　生成器：`脚本/build_delphi_rtti.py`
> 样本：`原系统样本/客户端二进制/XDAPP.exe`　SHA256 `e0978843d1a358b6159b8f76e05bd17770f27c8bfe5ca242c3989638469fe8da`
> 安全：纯静态字节解析，**未运行样本、未连库**；不修改界面层既有成果。

## 1. 为什么做这一轮

既有 `MES客户端解析` 已完成 292/293 窗体、13,323 控件、134 菜单、214 权限，但**控件的事件处理函数名/入口地址**从未提取（E 层记为「34 待动作 + 259 待语义」、224 条「无文案动作」）。Delphi 把 published 方法（主要即 `OnClick` 等事件处理器）登记在 VMT 的 `vmtMethodTable` 里，因此可在**不运行程序、不重做 DFM** 的前提下补齐。

## 2. 方法与事实基础

| VMT 负偏移 | 含义 | 用途 |
|---|---|---|
| `-76` | `vmtSelfPtr` 自引用 | 用「段内指针 P 满足 `[P-76]==P`」定位所有 VMT，不依赖符号 |
| `-52` | `vmtMethodTable` | published 方法表（事件处理器） |
| `-44` | `vmtClassName` | ShortString 类名，用于与 293 窗体交叉 |
| `-36` | `vmtParent` | 父类 VMT，可构继承链 |

方法表条目结构：`{ Size:Word; Code:Pointer; Name:ShortString }`，`Size` 为整条记录长度。

## 3. 结果

| 指标 | 数量 |
|---|---:|
| VMT 自引用候选 | 973 |
| 成功解出类名 | 915 |
| 其中与界面层 293 窗体同名 | 267 |
| published 方法（带入口 VA/RVA/文件偏移） | 4192 |
| 其中属于已解析窗体 | 4187 |
| 命名疑似事件/动作处理器 | 1070 |

> 未解出类名的候选一律**不写入结论**；解析失败部分标「未证」，待 Ghidra 交叉确认。

## 4. 窗体 → 事件处理方法（样例，前 30 条）

| 窗体类 | 标题 | 业务域 | 方法名 | 入口 RVA | 文件偏移 |
|---|---|---|---|---|---|
| `TLoginDialog` | Database Login | ㉑ 系统/第三方组件 | `FormShow` | 0xC31D4 | 0xC25D4 |
| `TPasswordDialog` | Enter password | ㉑ 系统/第三方组件 | `EditChange` | 0xC358C | 0xC298C |
| `TPasswordDialog` | Enter password | ㉑ 系统/第三方组件 | `AddButtonClick` | 0xC3614 | 0xC2A14 |
| `TPasswordDialog` | Enter password | ㉑ 系统/第三方组件 | `RemoveButtonClick` | 0xC368C | 0xC2A8C |
| `TPasswordDialog` | Enter password | ㉑ 系统/第三方组件 | `RemoveAllButtonClick` | 0xC36FC | 0xC2AFC |
| `TPasswordDialog` | Enter password | ㉑ 系统/第三方组件 | `OKButtonClick` | 0xC371C | 0xC2B1C |
| `Tfrmfindcgsq` | 选取采购申请单 | ⑳ 通用选择器/查询弹窗 | `DBGrid1TitleClick` | 0x18750C | 0x18690C |
| `Tfrmfindcgsq` | 选取采购申请单 | ⑳ 通用选择器/查询弹窗 | `FormCreate` | 0x187570 | 0x186970 |
| `Tfrmfindcgsq` | 选取采购申请单 | ⑳ 通用选择器/查询弹窗 | `SpeedButton2Click` | 0x1876EC | 0x186AEC |
| `Tfrmfindcgsq` | 选取采购申请单 | ⑳ 通用选择器/查询弹窗 | `SpeedButton1Click` | 0x1876F4 | 0x186AF4 |
| `Tfrmfindcgsq` | 选取采购申请单 | ⑳ 通用选择器/查询弹窗 | `CheckBox1Click` | 0x188550 | 0x187950 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `FormResize` | 0x188E48 | 0x188248 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton40Click` | 0x188EF4 | 0x1882F4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton41Click` | 0x188F04 | 0x188304 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton43Click` | 0x188F14 | 0x188314 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton44Click` | 0x188F24 | 0x188324 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton39Click` | 0x188F34 | 0x188334 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton31Click` | 0x188F44 | 0x188344 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton32Click` | 0x188F54 | 0x188354 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton33Click` | 0x188F64 | 0x188364 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton34Click` | 0x188F74 | 0x188374 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton35Click` | 0x188F84 | 0x188384 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton36Click` | 0x188F94 | 0x188394 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton37Click` | 0x188FA4 | 0x1883A4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton38Click` | 0x188FB4 | 0x1883B4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton23Click` | 0x188FC4 | 0x1883C4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton25Click` | 0x188FD4 | 0x1883D4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton26Click` | 0x188FE4 | 0x1883E4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton27Click` | 0x188FF4 | 0x1883F4 |
| `Tfrmguid` | 业务导航 | ㉑ 系统/第三方组件 | `SpeedButton28Click` | 0x189004 | 0x188404 |

全量见 `数据/Delphi_published方法地址映射.csv`（每行含 SHA256 与可复核偏移）。

## 5. 事实 / 推断 / 未证

| 类型 | 内容 |
|---|---|
| **事实** | VMT 结构存在、类名字符串、方法名字符串、入口 VA/RVA/文件偏移（可字节重算） |
| **推断** | 某 published 方法即某控件的 `OnClick` 处理器；方法所属业务动作语义 |
| **未证** | 方法体逻辑、参数、调用链、SQL 拼接与事务时序 —— 待 T1.3–T1.6 反编译 |

## 6. 证据登记

| 项 | 值 |
|---|---|
| 来源 | `原系统样本/客户端二进制/XDAPP.exe`（源自 `E:\MES` 只读复制） |
| SHA256 | `e0978843d1a358b6159b8f76e05bd17770f27c8bfe5ca242c3989638469fe8da` |
| 版本/时点 | 文件编译时间戳见 `数据/逆向样本PE指纹基线.csv`；采集 2026-11-15 17:58:04 |
| 验证状态 | 静态可复核；**未做运行验证** |

---

下一步：把这些入口地址交给 Ghidra 反编译，即可把「推断」升级为「已证」，并回填 224 条无文案动作与 E 层缺口。

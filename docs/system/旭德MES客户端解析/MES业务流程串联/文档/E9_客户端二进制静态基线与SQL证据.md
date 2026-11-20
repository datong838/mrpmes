# E9｜客户端二进制静态基线与 SQL 证据（T1.1 / T1.2 首轮）

> 采集时点：2026-11-15 17:57:48　｜　生成器：`脚本/build_binary_evidence.py`
> 安全边界：样本为 `E:\MES` 的**只读副本**，全程静态解析，**未运行任何样本、未连库、未写其它目录**；口令类字符串已脱敏。

## 1. 本轮定位（不重复既有成果）

| 层 | 既有成果 | 本轮动作 |
|---|---|---|
| 界面层 | `MES客户端解析`：292/293 窗体、13,323 控件、134 菜单、DFM 值编码 | **不重做**；仅用二进制类名做交叉印证 |
| 数据库层 | 183 表、153 过程、179 对象源码、26 EXEC/13 边 | **不重读**；仅用名称清单做命中比对 |
| 实现层-客户端 | 仅抽过 ASCII/中文字符串 | **本轮补齐**：PE 指纹、结构化 SQL 模板、过程/表命中、ADO/事务 API、Delphi 类名，全部带 SHA256 + 文件偏移 |

## 2. 样本基线（20 个文件）

| 文件 | SHA256(前16) | 大小 | 类型 | 编译时间戳(UTC) | 签名 | Delphi特征 |
|---|---|---:|---|---|---|---|
| CellCtrl5.ocx | `f6c35be6e4b6150e` | 385,536 | I386(32位) | 2005-01-13 04:10:39 | 无 | 否 |
| Chart10.dll | `7238b39062fa6a6d` | 774,144 | I386(32位) | 2004-11-27 00:41:22 | 无 | 否 |
| HAdo.dll | `afa33d38cf5b990b` | 57,344 | I386(32位) | 2003-12-02 02:40:53 | 无 | 否 |
| HBarCode.dll | `6c59843e963b6bc4` | 348,160 | I386(32位) | 2005-01-13 04:06:07 | 无 | 否 |
| HCommon.dll | `e184b7fc025fdd09` | 151,552 | I386(32位) | 2005-01-13 04:05:45 | 无 | 否 |
| HGUI.dll | `56b03cb7d42db4c4` | 212,992 | I386(32位) | 2005-01-13 04:06:18 | 无 | 否 |
| HGrid.dll | `03f48941ddd14b0a` | 605,184 | I386(32位) | 2005-01-13 04:09:25 | 无 | 否 |
| HGrid3x.dll | `8dc10b804c78b6c7` | 356,352 | I386(32位) | 2005-01-13 04:10:02 | 无 | 否 |
| HImage.dll | `53de2ca85dfd2c53` | 90,112 | I386(32位) | 2005-01-13 04:06:23 | 无 | 否 |
| HRecordSet.dll | `38acd335221bc3bb` | 110,592 | I386(32位) | 2004-12-07 05:39:25 | 无 | 否 |
| HScript.dll | `45028d5664b32d44` | 98,304 | I386(32位) | 2004-11-29 05:21:39 | 无 | 否 |
| HZip.dll | `c304c665a110afc7` | 45,056 | I386(32位) | 2005-01-13 04:06:31 | 无 | 否 |
| RWXls.ocx | `e1643dc706b22465` | 389,120 | I386(32位) | 2004-12-20 02:05:20 | 无 | 否 |
| SRWXls.ocx | `db50cbb19ea5ddc3` | 618,496 | I386(32位) | 2004-12-20 02:01:20 | 无 | 否 |
| XDAPP.exe | `e0978843d1a358b6` | 12,017,664 | I386(32位) | 1992-06-19 22:22:17 | 无 | 是 |
| cell53.exe | `c39947e679f4acdb` | 19,123,494 | I386(32位) | 2006-05-25 15:46:08 | 无 | 否 |
| dbclient.dll | `8395c8f23c50d220` | 210,032 | I386(32位) | 2017-12-09 18:06:44 | 有 | 是 |
| loadApp.exe | `9b7b4c4a6560ae04` | 1,155,072 | I386(32位) | 1992-06-19 22:22:17 | 无 | 是 |
| midas.dll | `2722740b787ad13c` | 293,376 | I386(32位) | 2001-05-22 20:00:01 | 无 | 是 |
| qtintf.dll | `897c240c8ee4e239` | 4,142,592 | I386(32位) | 2001-05-22 20:11:25 | 无 | 是 |

完整字段（节区摘要、导入 DLL/函数数、版本资源）见 `数据/逆向样本PE指纹基线.csv`。

## 3. 静态证据统计

| 指标 | 数量 |
|---|---:|
| 结构化证据行 | 5557 |
| SQL 模板 / 片段 | 3748 |
| 命中数据库对象名（去重计数按文件累加） | 90 |
| 命中数据库表名（去重计数按文件累加） | 146 |
| 过程名常量 | 154 |
| ADO或事务API | 382 |
| Delphi类名或窗体名 | 1200 |
| 中文界面/提示文本 | 0 |
| 连接串或配置 | 73 |

逐文件分布见 `数据/客户端二进制证据汇总.csv`；逐条证据见 `数据/客户端二进制SQL与对象命中证据.csv`（含文件偏移与 RVA，可重算复核）。

## 4. 高频命中的数据库对象（与 E7 台账交叉）

| 对象 | 证据条数 | E7 主干 | 归位方式 | 48 语义 |
|---|---:|---|---|---|
| `View_ygdm_audit` | 4 | S2 | 推断 | 员工部门前缀匹配负责人，排除本人，部门码倒序TOP1 |
| `audit_clcgdnr` | 4 | P3 | 直接 | cgdh/cx定位，ok/bh/zf/gb分别改cgzt为01/02/03/04，并记时间/人 |
| `cacu_flow_wlGyStore` | 4 | P11 / P2 / P3 / P7 | 直接 | — |
| `edit_czqx` | 4 | S1 / S2 | 直接 | add建操作员；pow按workerid改权限串/电脑/同人映射/条码；upe只改登录名；del删除；stp停用且清同人 |
| `edit_jhfhdnr` | 4 | P7 | 直接 | 发货计划头行增改补插，订单计划发货量双口径先撤旧再加新；删撤量、空单删头或压序号 |
| `edit_khddml` | 4 | P1 | 直接 | del删订单行/头/工艺；zf整单置02、tc03、jf04；qr头置05但行只将NULL默认01或01改05 |
| `edit_mjsyjl` | 4 | P2 / P5 | 直接 | 模具使用/试模、08申请自动MAX行号；03批准可将同单08记录全改；noP删申请；liv复活原报废或恢复收货modal |
| `edit_2025xsfhdnr` | 3 | P7 | 直接 | 完整旧发货基线及全部差异：库存改36工序并加部门键；数量/长度decimal8,2，新增deliveryType |
| `edit_bjxx` | 3 | P8 / S1 | 直接 | 报价按bjdh/cx增改补插/删压序号；保存基价、各加工费、损耗、总价、时间择价策略、税标志 |
| `edit_khddnr` | 3 | P1 / P2 / P3 / P7 | 直接 | 订单50参数保存；空客户单号承接头、2000-01-01日期转NULL；priceType非0汇总双数量；每次保存交期版 |
| `edit_outDoBill` | 3 | P4 / P8 / P9 | 直接 | 应付发票来源1委外入2采购3模具4期初5调整6运输，各来源撤旧/加新开票额，保存头行及压行回总 |
| `edit_sailBill` | 3 | P8 | 直接 | 销售发票来源Y调整或结算；撤旧/加新已开票量，普通行abs金额、退货保留符号；头初始未核销按客户标志，手核保留；删行回总 |
| `edit_thjl` | 3 | P11 / P2 / P8 | 直接 | 退货记录cx1管理头、行增改补插；del取旧量价单位，压序号、无行删头，否则减头重量/件数/金额；dal整单删除 |
| `edit_2025MaterilNeed` | 2 | P2 | 直接 | 加模具标志、类别/批次/规格/孔数；删除还删/压mjNeedOtherWlxhs共模需求 |
| `edit_2025xsjsdnr` | 2 | P8 | 直接 | 旧销售结算链加币种/含税标志、decimal单价、amount/handAmount并保护NULL累计 |
| `edit_CarManage` | 2 | P7 | 直接 | 运输头行增改/补插，删除压号无行删头；所有操作后SUM明细运费/重量回写头 |
| `edit_call` | 2 | P7 | 直接 | 发信人非00000000时MAX(xid)+1插消息；否则按xxid改阅读标记 |
| `edit_carriage` | 2 | P7 | 直接 | billid/iorder新增；upe改或补插；del后同单后续行号减1 |
| `edit_clcgdnr` | 2 | P3 | 直接 | 采购计划含物料/模具/计价区间/接收库/需求源；add检查有效采购批号且可因报废豁免；upe重复检查条件与add不同；删 |
| `edit_clckdnr` | 2 | P11 / P2 / P7 | 直接 | 材料领退料头行保存，需求已领数量按returnFlag正负；改先撤旧再加新；删撤需求、压行、减头传入金额，无行删头 |
| `edit_cllb` | 2 | S1 | 推断 | 材料类别父级、层级、属性、审核人、模具标志维护 |
| `edit_clqcpdbnr` | 2 | P10 / P11 | 直接 | 盘点/期初按部门物料加工号产品标志组头行；增改删头汇总；产品且非报废撤旧加新wlGyStore |
| `edit_clxx` | 2 | S1 | 推断 | 物料主数据含单位换算、采购/库存/质量/工艺控制、费用算法等；增改删分别写czrz |
| `edit_dqxx` | 2 | S1 | 推断 | add插地区，del删地区，所有其他jj值均更新地区 |
| `edit_fjhjh_xsfhdnr` | 2 | P7 | 直接 | 独立回写发货计划实际重量/标准量；add加、upe先撤旧再加新、del撤旧；退货反号 |
| `edit_hysj` | 2 | P6 | 直接 | 按炉号lh管理rllhysj，含投料、合金成分、班组、客户批号、量重及均质/检验标记 |
| `edit_khddcpzpgx` | 2 | P1 / P2 | 直接 | 订单工序行按gyOrder删/压号，无行行gyzt回01；非del增改，新增若工序只有一设备自动选；订单头工艺状态汇总； |
| `edit_khxx` | 2 | S1 | 直接 | 客户含税币、授信、结算日、账号类型、关联企业、交付/采购联系人等维护并日志；关联企业销售员不一致返回03 |
| `edit_mjshd` | 2 | P5 | 直接 | 模具入库32参：初始化modalFlag1、modalState1、verify0、mjzt02；采购串撤旧加新；删除共 |
| `edit_modelInOut` | 2 | P5 | 直接 | 模具往来按djhm/cx增改或补插、删后压序号；2000-01-01完结日置NULL，空客户/模具码置NULL |

## 5. SQL 模板样例（脱敏，原文见 CSV）

```text
[HImage.dll @0x12680] Selected %d colors for quantization
[HRecordSet.dll @0x17C14] "Select * from Salary Where Age > " + D2,
[HRecordSet.dll @0x17CB6] "Select * from Table1 where Property = \"sample\" "
[XDAPP.exe @0xEA53C] insert into the (select %s FROM %s %s
[XDAPP.exe @0xEA794] delete the (select %s FROM %s %s
[XDAPP.exe @0xEB29C] update the (select %s FROM %s %s
[XDAPP.exe @0x18B0C0] insert into khgoodsDetails(khdm,cldm,priceCx, jldw,price,cllbPriceFlag,priceState, createDate,updateDate, makerPerson,auditPerson,iNote, priceType,prStartDate, prEndDate,prStartDateType,prEndDateType, prStartDateAdjust,p
[XDAPP.exe @0x18B24C] CONVERT(varchar(30), GETDATE(), 120)
[XDAPP.exe @0x18B28C] update khgoodsDetails set price=
[XDAPP.exe @0x18B2E8] updateDate=CONVERT(varchar(30), GETDATE(), 120)
[XDAPP.exe @0x18CEF4] select count(jldw) as sl from pubclxx where charindex(
[XDAPP.exe @0x18DBC4] select * from pubcllb order by cllbdm
[XDAPP.exe @0x18DC2C] select bmmc,bmdm from pubbmxx where (bmxz='03' or bmxz='05' or bmxz='06') order by bmdm
[XDAPP.exe @0x18E210] select id,msxx from pubdmxx where lb=
[XDAPP.exe @0x18EA4C] select * from khGoodsDetails with (UPDLOCK) where khdm=
[XDAPP.exe @0x18EAA4] delete from khGoodsDetails where khdm=
[XDAPP.exe @0x18EAF0] update khGoodsDetails set priceCx=priceCx-1 where khdm=
[XDAPP.exe @0x18F144] update khGoodsDetails set priceState='02', updateDate=CONVERT(varchar(30), GETDATE(), 120), auditPerson=
```

## 6. ADO / 事务 API 线索（对应 G-02 / G-09）

```text
[CellCtrl5.ocx @0x4B27C] recordsetWWW
[HRecordSet.dll @0x17370] HRecordSet DLL
[HRecordSet.dll @0x173EC] HRecordSet
[HRecordSet.dll @0x17530] HRecordSet Dynamic Link Library
[HScript.dll @0x14280] RecordSet
[RWXls.ocx @0x4BD28] Close(&C)
[SRWXls.ocx @0x7ED28] Close(&C)
[XDAPP.exe @0xC907A] Recordset15
[XDAPP.exe @0xC90AE] Recordset20t
[XDAPP.exe @0xC90E2] _Recordset
[XDAPP.exe @0xCDFFE] TBeginTransCompleteEvent
[XDAPP.exe @0xCE025] TADOConnection
```

> 说明：字符串层只能证明**客户端存在这些 API/SQL 文本**，不能证明它们在哪条业务路径被真正执行。
> **事务边界与动态 SQL 拼接时序属推断，待 Ghidra 反编译（T1.3–T1.5）确认，当前状态：未证。**

## 7. Delphi 类名 / 窗体名线索（与界面层交叉，不重做 DFM）

```text
TAddImage
TPrintGetSheetOpt
TN12345678901234567890PDF417
TRILLION
THOUSAND
THIRTY
THIRTEEN
TWELVE
TWENTY
TRIMMEAN
TERMINATE
TEXTREF
TIMEVALUE
TRANSPOSE
TYPELIB
```

## 8. 事实 / 推断 / 未证 边界

| 类型 | 内容 |
|---|---|
| **事实** | 样本的 SHA256、PE 结构、导入表、时间戳；某文件偏移处存在某条字符串（可重算复核） |
| **推断** | 由字符串命中推出的「客户端调用了该过程/该表」「该 SQL 在业务路径 P 上执行」 |
| **未证** | 函数体、参数传递、调用链、动态 SQL 拼接、事务边界、异常/取消/恢复路径 —— 需 T1.3–T1.6 反编译 |

## 9. 证据登记

| 项 | 值 |
|---|---|
| 来源 | `原系统样本/客户端二进制/`（源自 `E:\MES` 只读复制，源未改动） |
| 版本 | 文件自带时间戳见 §2；采集时点 2026-11-15 17:57:48 |
| SHA256 | 每个样本与每条证据均登记（见 CSV） |
| 验证状态 | 静态可复核（字节可重算）；**未做运行验证** |
| 事实/推断 | 见 §8 |
| 对标基线 | `MES数据库解析/数据导出/`、`新MES系统设计/原系统理解证据/179源码对象复核目录.csv`、`数据/对象语义台账.csv` |

---

下一步（T1.3–T1.6）：Ghidra headless 反编译关键事件处理体 → 调用链 / 动态 SQL / 事务边界 / 规则模型；本文件只做静态基线，不替代反编译结论。

# MES xd2025 · 存储过程参数契约

> 数据来源：`源码导出\合并_全部源码.sql`（179 个可编程对象，`sys.sql_modules.definition` 原文）。**纯本地解析，未连库。**

## 一、分类总览

| 类别 | 前缀 | 数量 | 说明 |
|---|---|--:|---|
| **写入类** | `edit_` `del_` `DB_` `cacu_` `audit_` `change_` `clear_` `close_` … | **106** | 改动数据（含结转/结账） |
| **读取类** | `look_` `get_` `pld_` | **40** | 只查不写 |
| 其它/工具 | `sp_` 等 | 7 | 内部工具过程 |
| 函数 | `fn_*` / `fun_*` | 2 | 标量/内联函数 |

## 二、写入类（write path）参数契约

| 过程 | 参数数 | 必填 | OUTPUT | 有默认值 | 写入目标表 |
|---|--:|--:|--:|---|---|
| `audit_clcgdnr` | 5 | 5 | 1 | N | cljhcgdnr |
| `cacu_flow_wlGyStore` | 12 | 12 | 1 | N | wlgystore |
| `cacu_khddPmDetails` | 4 | 4 | 1 | N | khddpmdetails、wlxhpmprjcata |
| `chang_fhzt` | 4 | 4 | 1 | N | fhdnr |
| `change_cpzpgx` | 7 | 7 | 1 | N | pubcpzpgxb |
| `clear_czrz` | 3 | 3 | 1 | N | czrz |
| `close_schedul` | 6 | 6 | 1 | N | khddcpzpgxb、khddml、khddnr、orderscheduldetails |
| `DB_AddCpzjd` | 14 | 14 | 2 | N | — |
| `DB_AddZJD` | 8 | 8 | 2 | N | clzj |
| `DB_AddZJXX` | 10 | 10 | 2 | N | cljhcgdml、cljhcgdnr、clshdml、clshdnr |
| `DB_CancelZJXX` | 7 | 7 | 2 | N | cljhcgdml、cljhcgdnr、clshdml、clshdnr |
| `DB_cljz` | 3 | 3 | 1 | N | clckdml、clckdnr、clrkdml、clrkdnr、kjqj、myclkcpdbml、wlpdjl、xsfhdml、xsfhdnr |
| `DB_CLPDBXX` | 3 | 3 | 1 | N | — |
| `DB_CPPDSJ` | 4 | 4 | 1 | N | — |
| `DB_DelCpzjd` | 3 | 3 | 2 | N | — |
| `DB_DelQCSHD` | 3 | 3 | 2 | N | clshdml、clshdnr |
| `DB_DelZJD` | 3 | 3 | 2 | N | cljhcgdml、cljhcgdnr、clshdml、clshdnr、clzj |
| `DB_EditCpzjd` | 10 | 10 | 2 | N | — |
| `db_fjz` | 3 | 3 | 2 | N | clckdml、clckdnr、clrkdml、clrkdnr、kjqj、myclkcpdbml、wlpdjl、xsfhdml、xsfhdnr |
| `DB_kjqj` | 4 | 4 | 0 | N | kjqj |
| `del_cpdbdml` | 3 | 3 | 1 | N | — |
| `del_cpqcpdbml` | 2 | 2 | 1 | N | — |
| `del_fhdml` | 2 | 2 | 1 | N | fhdml、fhdnr |
| `del_modal` | 3 | 3 | 1 | N | clshdnr、mjqcxx、mjsyjl |
| `edit_2024FinishDetails` | 45 | 45 | 1 | N | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_2025MaterilNeed` | 22 | 22 | 1 | N | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails、mjneedotherwlxhs |
| `edit_2025wlmz` | 55 | 55 | 1 | N | czrz、wlmz、wlpmno |
| `edit_2025xsfhdnr` | 32 | 32 | 1 | N | khddnr、wlgystore、xsfhdml、xsfhdnr |
| `edit_2025xsjsdnr` | 30 | 30 | 1 | N | xsfhdnr、xsjsdml、xsjsdnr |
| `edit_2026FinishDetails` | 48 | 48 | 1 | N | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_bjxx` | 34 | 34 | 1 | N | sailprice |
| `edit_bmxx` | 15 | 15 | 1 | N | pubbmxx |
| `edit_call` | 7 | 7 | 1 | N | inforcall |
| `edit_CarManage` | 22 | 22 | 1 | N | carmanagecata、carmanagedet |
| `edit_carriage` | 13 | 13 | 1 | N | carriage_details |
| `edit_cgsqdnr` | 18 | 18 | 1 | N | clcgsqdml、clcgsqdnr |
| `edit_clcgdml` | 3 | 3 | 1 | N | clcgsqdml、clcgsqdnr、cljhcgdnr |
| `edit_clcgdnr` | 42 | 42 | 1 | N | cljhcgdml、cljhcgdnr |
| `edit_clckdnr` | 23 | 23 | 1 | N | clckdml、clckdnr、materialneeddetails |
| `edit_cllb` | 9 | 9 | 1 | N | pubcllb |
| `edit_clqcpdb` | 10 | 10 | 1 | N | clpdbml、clpdbnr |
| `edit_clqcpdbnr` | 26 | 26 | 1 | N | clpdbml、clpdbnr、wlgystore |
| `edit_clrkd` | 28 | 28 | 1 | N | cljhcgdnr、clrkdml、clrkdnr |
| `edit_clxx` | 24 | 24 | 1 | N | czrz、pubclxx |
| `edit_cpzpgx` | 12 | 12 | 1 | N | pubcpzpgxb |
| `edit_czqx` | 11 | 11 | 1 | N | sys_czy |
| `edit_czsm` | 5 | 5 | 1 | N | pubczsm |
| `edit_dqxx` | 4 | 4 | 1 | N | pubdqxx |
| `edit_dwxx` | 8 | 8 | 1 | N | pubzcdw |
| `edit_FinishDetails` | 43 | 43 | 1 | N | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_fjhjh_xsfhdnr` | 27 | 27 | 1 | N | fhdnr |
| `edit_fkrjz` | 15 | 15 | 1 | N | fkrjz |
| `edit_hysj` | 32 | 32 | 1 | N | rllhysj |
| `edit_jhfhdnr` | 22 | 22 | 1 | N | fhdml、fhdnr、khddnr |
| `edit_khddColor` | 6 | 6 | 1 | N | khddnrcolor |
| `edit_khddcpzpgx` | 11 | 11 | 1 | N | khddcpzpgxb、khddml、khddnr |
| `edit_khddml` | 3 | 3 | 1 | N | khddcpzpgxb、khddml、khddnr |
| `edit_khddnr` | 50 | 50 | 1 | N | khddcpzpgxb、khddml、khddnr、khddnrcolor、khddnrprjdeliverydets、orderpaydet |
| `edit_khxx` | 54 | 54 | 1 | N | czrz、pubkhxx |
| `edit_MaterilNeed` | 17 | 17 | 1 | N | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails |
| `edit_mjshd` | 32 | 32 | 1 | N | cljhcgdnr、clshdml、clshdnr、czrz、mjotherwlxhs |
| `edit_mjsyjl` | 17 | 17 | 1 | N | clshdnr、mjsyjl |
| `edit_modelInOut` | 15 | 15 | 1 | N | modelinout |
| `edit_modelWhjl` | 12 | 12 | 1 | N | modelwhjl |
| `edit_new_clrkd` | 29 | 29 | 1 | N | cljhcgdnr、clrkdml、clrkdnr |
| `edit_new_gyxx` | 19 | 19 | 1 | N | pubgyxx |
| `edit_new_MaterilNeed` | 15 | 15 | 1 | N | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails |
| `edit_order_job` | 3 | 3 | 1 | N | — |
| `edit_other_sellfee` | 19 | 19 | 1 | N | other_sellfee_catalog、other_sellfee_details |
| `edit_outDoBill` | 21 | 21 | 1 | N | carmanagedet、clrkdml、clrkdnr、clshdnr、outdobillcata、outdobilldet、outdorkdcata、yfkqcye、yfwlztz |
| `edit_outDoCapactiyPrice` | 27 | 27 | 1 | N | outdocapacityprice |
| `edit_outDoCkd` | 44 | 44 | 1 | N | cljhcgdnr、khddcpzpgxb、outdockdcata、outdockdetails |
| `edit_outDoRkd` | 39 | 39 | 1 | N | cljhcgdnr、khddcpzpgxb、outdorkdcata、outdorkdetails |
| `edit_prate` | 7 | 7 | 1 | N | productionrate |
| `edit_quInfo` | 20 | 20 | 1 | N | wlquinfo |
| `edit_rkclcx` | 7 | 7 | 1 | N | — |
| `edit_rkdgj` | 6 | 6 | 1 | N | clrkdml |
| `edit_rkdpldh` | 8 | 8 | 1 | N | — |
| `edit_sailBill` | 16 | 16 | 1 | N | sailbillcat、sailbilldet、wlztz、xsjsdml、xsjsdnr |
| `edit_sbxx` | 32 | 32 | 1 | N | pubsbxx |
| `edit_scbz` | 7 | 7 | 1 | N | pubscbz |
| `edit_sccl` | 7 | 7 | 1 | N | pubcpzpgxb |
| `edit_SchedulDetails` | 23 | 23 | 2 | N | khddcpzpgxb、khddnr、orderscheduldetails、scheduletotalinfo |
| `edit_sclzfk` | 4 | 4 | 1 | N | clrkdnr |
| `edit_shd` | 25 | 25 | 1 | N | cljhcgdnr、clshdml、clshdnr |
| `edit_sheet` | 6 | 6 | 1 | N | customersheet |
| `edit_sheetuseperson` | 4 | 4 | 1 | N | customersheet |
| `edit_thjl` | 23 | 23 | 1 | N | thjlml、thjlnr |
| `edit_wastAlRk` | 20 | 20 | 1 | N | wastealrkcata、wastealrkdetails |
| `edit_wastOut` | 16 | 16 | 1 | N | wasteoutcata、wasteoutdetails |
| `edit_wjgbl` | 11 | 11 | 1 | N | wljgbl |
| `edit_wlfl` | 4 | 4 | 1 | N | clrkdnr |
| `edit_wlk` | 23 | 23 | 1 | N | hkhl、hkhlhonourdet |
| `edit_wlkqcye` | 8 | 8 | 1 | N | wlkqcye |
| `edit_wlmz` | 56 | 56 | 1 | N | czrz、wlmz、wlpmno |
| `edit_wlpd` | 12 | 12 | 1 | N | czrz、wlpdjl |
| `edit_wlxhTotalFinished` | 18 | 18 | 1 | N | wlxhfinishedquan |
| `edit_wlztz` | 12 | 12 | 1 | N | wlztz |
| `edit_xsfhdnr` | 31 | 31 | 1 | N | khddnr、wlgystore、xsfhdml、xsfhdnr |
| `edit_xsjsdnr` | 26 | 26 | 1 | N | xsfhdnr、xsjsdml、xsjsdnr |
| `edit_yfkqcye` | 13 | 13 | 1 | N | pubkhxx、yfkqcye |
| `edit_yfwlztz` | 10 | 10 | 1 | N | yfwlztz |
| `edit_ygxx` | 40 | 40 | 1 | N | czrz、pubygxx、sys_czy |
| `edit_zjd` | 7 | 7 | 1 | N | pubzjd |
| `now_clkc` | 2 | 2 | 1 | N | — |
| `repareFinsh` | 1 | 1 | 1 | N | — |

## 三、读取类（look path）

| 过程 | 参数数 | 必填 | 有默认值 |
|---|--:|--:|---|
| `get_serverdate` | 1 | 1 | N |
| `look_2024_innerStore` | 12 | 12 | N |
| `look_2024innerStore` | 12 | 12 | N |
| `look_2024new_innerStore` | 12 | 12 | N |
| `look_2025innerStore` | 12 | 12 | N |
| `look_2025khStore` | 14 | 14 | N |
| `look_2026innerStore` | 13 | 13 | N |
| `look_2027innerStore` | 13 | 13 | N |
| `look_all_mjxx` | 6 | 6 | N |
| `look_all_mjxx3` | 7 | 7 | N |
| `look_all_mjxx4` | 9 | 9 | N |
| `look_bmxhtj` | 5 | 5 | N |
| `look_cjhclxhtj` | 5 | 5 | N |
| `look_clcxfl` | 2 | 2 | N |
| `look_clfx` | 1 | 1 | N |
| `look_cljrkc` | 3 | 3 | N |
| `look_clxhtj` | 5 | 5 | N |
| `look_clxq` | 6 | 6 | N |
| `look_cpgs` | 4 | 4 | N |
| `look_interest` | 5 | 5 | N |
| `look_khddjc` | 1 | 1 | N |
| `look_khStore` | 8 | 8 | N |
| `look_mjfyjs` | 4 | 4 | N |
| `look_new_innerStore` | 8 | 8 | N |
| `look_new_yfzkmxz` | 4 | 4 | N |
| `look_new_yjzy` | 6 | 6 | N |
| `look_order_store` | 6 | 6 | N |
| `look_overMjfyjs` | 5 | 5 | N |
| `look_percoustomer_income` | 6 | 6 | N |
| `look_pldxx` | 3 | 3 | N |
| `look_wjgxx` | 2 | 2 | N |
| `look_xgkhddnr` | 2 | 2 | N |
| `look_yfkye` | 4 | 4 | N |
| `look_yfzkmxz` | 4 | 4 | N |
| `look_yjzy` | 6 | 6 | N |
| `look_yszk_2025mx` | 6 | 6 | N |
| `look_yszk_acc_mx` | 7 | 7 | N |
| `look_yszk_mx` | 6 | 6 | N |
| `look_yszk_zz` | 4 | 4 | N |
| `pld_statu` | 5 | 5 | N |

## 四、写入目标最广的过程 Top 20

| 过程 | 写入表数 | 目标表 |
|---|--:|---|
| `DB_cljz` | 9 | clckdml、clckdnr、clrkdml、clrkdnr、kjqj、myclkcpdbml、wlpdjl、xsfhdml、xsfhdnr |
| `db_fjz` | 9 | clckdml、clckdnr、clrkdml、clrkdnr、kjqj、myclkcpdbml、wlpdjl、xsfhdml、xsfhdnr |
| `edit_outDoBill` | 9 | carmanagedet、clrkdml、clrkdnr、clshdnr、outdobillcata、outdobilldet、outdorkdcata、yfkqcye、yfwlztz |
| `edit_khddnr` | 6 | khddcpzpgxb、khddml、khddnr、khddnrcolor、khddnrprjdeliverydets、orderpaydet |
| `DB_DelZJD` | 5 | cljhcgdml、cljhcgdnr、clshdml、clshdnr、clzj |
| `edit_2024FinishDetails` | 5 | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_2025MaterilNeed` | 5 | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails、mjneedotherwlxhs |
| `edit_2026FinishDetails` | 5 | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_FinishDetails` | 5 | clshdnr、producedutybm、producefinishcata、producefinishdetails、produceworkers |
| `edit_mjshd` | 5 | cljhcgdnr、clshdml、clshdnr、czrz、mjotherwlxhs |
| `edit_sailBill` | 5 | sailbillcat、sailbilldet、wlztz、xsjsdml、xsjsdnr |
| `close_schedul` | 4 | khddcpzpgxb、khddml、khddnr、orderscheduldetails |
| `DB_AddZJXX` | 4 | cljhcgdml、cljhcgdnr、clshdml、clshdnr |
| `DB_CancelZJXX` | 4 | cljhcgdml、cljhcgdnr、clshdml、clshdnr |
| `edit_2025xsfhdnr` | 4 | khddnr、wlgystore、xsfhdml、xsfhdnr |
| `edit_MaterilNeed` | 4 | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails |
| `edit_new_MaterilNeed` | 4 | materialneedbindkhdd、materialneedbindscsb、materialneedcata、materialneeddetails |
| `edit_outDoCkd` | 4 | cljhcgdnr、khddcpzpgxb、outdockdcata、outdockdetails |
| `edit_outDoRkd` | 4 | cljhcgdnr、khddcpzpgxb、outdorkdcata、outdorkdetails |
| `edit_SchedulDetails` | 4 | khddcpzpgxb、khddnr、orderscheduldetails、scheduletotalinfo |

---

*生成脚本：`MES数据库解析\脚本\` 与本目录 `脚本\parse_sp_params.py`；原始 CSV：`源码导出\proc_params.csv`。*
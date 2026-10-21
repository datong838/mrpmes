# MES xd2025 · 索引与性能缺口分析

> 数据来源：`D:\MES\MES数据库解析\数据导出\`（indexes / index_columns / primary_keys / foreign_keys / index_usage / tables，2026-10-08 16:38 采集）。**纯本地分析，未连库。**

## 一、总览

| 指标 | 数值 |
|---|---|
| 用户表 | 183 |
| 有主键 | 145 |
| **无主键** | **38** |
| **无主键且无任何索引（堆表）** | **38** |
| 无主键但有非聚集索引 | 0 |
| 主键为非聚集（表实为堆） | 0 |
| 索引总数 | 156（聚集 145 / 非聚集 11） |
| 外键总数 | 48 |
| 外键列已有索引 | 14 |
| **外键列缺索引** | **34** |
| 冷索引（0 读但有写） | 0 |
| 表总行数 | 1,311,772 |

## 二、无主键的表（38 张）

| 表 | 行数 | 大小MB | 索引数 | 非聚集 | 读 | 写 |
|---|--:|--:|--:|--:|--:|--:|
| `czrz` | 17398 | 2.07 | 0 | 0 | 0 | 0 |
| `temp_pmPricePass` | 15933 | 1.32 | 0 | 0 | 0 | 0 |
| `yearInitStoreForMegerPh` | 3235 | 0.63 | 0 | 0 | 0 | 0 |
| `temp_formalOrder` | 2958 | 0.38 | 0 | 0 | 0 | 0 |
| `tempMjxx2` | 1693 | 0.26 | 0 | 0 | 0 | 0 |
| `tempMjxx` | 1692 | 0.32 | 0 | 0 | 0 | 0 |
| `temp_store` | 1051 | 0.20 | 0 | 0 | 0 | 0 |
| `temp_yfkqc` | 844 | 0.13 | 0 | 0 | 0 | 0 |
| `temp_preOrder` | 822 | 0.13 | 0 | 0 | 0 | 0 |
| `temp_delygxx` | 256 | 0.02 | 0 | 0 | 0 | 0 |
| `kjqj` | 84 | 0.02 | 0 | 0 | 0 | 0 |
| `temp_sbxx` | 82 | 0.02 | 0 | 0 | 0 | 0 |
| `temp_color` | 34 | 0.02 | 0 | 0 | 0 | 0 |
| `pubzcdw` | 1 | 0.02 | 0 | 0 | 0 | 0 |
| `clcgsqdml` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `clcgsqdnr` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `clpdblr` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `clzj` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `customersheet` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `inforcall` | 0 | 0.01 | 0 | 0 | 0 | 0 |
| `jcyzl` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `mjqcxx` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `other_sellfee_catalog` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `other_sellfee_details` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `pass_wlGyStore` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `productionrate` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `pubcpzpgxb` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `pubczsm` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `pubjjfs` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `pubzjd` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `sbyzjl` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `sys_option` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `thjlml` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `wljgbl` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `wlpdjl` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `ygscjl` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `ywfjscs` | 0 | 0.00 | 0 | 0 | 0 | 0 |
| `zjlcd` | 0 | 0.00 | 0 | 0 | 0 | 0 |

## 三、外键列缺索引（34 条）

> 对每条外键，检查子表上是否存在**以该外键列为第一键列**的索引。缺索引会导致父表删除/更新时对子表做全表扫描，也是 JOIN 的性能黑洞。

| 外键 | 子表 | 子表列 | → 父表 | 子表行数 |
|---|---|---|---|--:|
| FK_produceWorkers_pubygxx | `produceWorkers` | workerCode | `pubygxx` | 429873 |
| FK_produceRoadMap_wlPmNo | `produceRoadMap` | pmno | `wlPmNo` | 15653 |
| FK_khddml_pubkhxx | `khddml` | khdm | `pubkhxx` | 10452 |
| FK_khddml_sys_czy | `khddml` | zdrdm | `sys_czy` | 10452 |
| FK_cljhcgdnr_pubkhxx | `cljhcgdnr` | khdm | `pubkhxx` | 8348 |
| FK_cljhcgdml_pubygxx | `cljhcgdml` | zdr | `pubygxx` | 3724 |
| FK_clshdnr_pubcllb | `clshdnr` | cllbdm | `pubcllb` | 2554 |
| FK_clshdml_pubkhxx | `clshdml` | gysdm | `pubkhxx` | 2107 |
| FK_outDoRkdCata_pubbmxx | `outDoRkdCata` | bmdm | `pubbmxx` | 1822 |
| FK_outDoRkdCata_pubkhxx | `outDoRkdCata` | gysdm | `pubkhxx` | 1822 |
| FK_outDoRkdCata_pubygxx | `outDoRkdCata` | zdrdm | `pubygxx` | 1822 |
| FK_outDoCkdCata_pubbmxx | `outDoCkdCata` | bmdm | `pubbmxx` | 1584 |
| FK_outDoCkdCata_pubkhxx | `outDoCkdCata` | gysdm | `pubkhxx` | 1584 |
| FK_outDoCkdCata_pubygxx | `outDoCkdCata` | zdrdm | `pubygxx` | 1584 |
| FK_wlPmNo_pubkhxx | `wlPmNo` | khdm | `pubkhxx` | 1366 |
| FK_pubygxx_pubbmxx | `pubygxx` | bmdm | `pubbmxx` | 1012 |
| FK_wlmz_pubsbxx | `wlmz` | firstSbdm | `pubsbxx` | 859 |
| FK_wlmz_pubsbxx1 | `wlmz` | secondSbdm | `pubsbxx` | 859 |
| FK_wlmz_pubsbxx2 | `wlmz` | thirdSbdm | `pubsbxx` | 859 |
| FK_pubkhxx_pubdqxx | `pubkhxx` | dqdm | `pubdqxx` | 564 |
| FK_pubkhxx_pubygxx | `pubkhxx` | xsy | `pubygxx` | 564 |
| FK_pubJobStation_pubbmxx | `pubJobStation` | bmdm | `pubbmxx` | 39 |
| FK_pubJobStation_pubgyxx | `pubJobStation` | gydm | `pubgyxx` | 39 |
| FK_pubscbz_pubbmxx | `pubscbz` | bmdm | `pubbmxx` | 9 |
| FK_gyBase_pubgyxx1 | `gyBase` | sonGydm | `pubgyxx` | 6 |
| FK_xsjsdml_pubkhxx | `xsjsdml` | khdm | `pubkhxx` | 2 |
| FK_mjqcxx_pubclxx | `mjqcxx` | cldm | `pubclxx` | 0 |
| FK_mjqcxx_pubkhxx | `mjqcxx` | gysdm | `pubkhxx` | 0 |
| FK_wasteAlRkCata_pubbmxx | `wasteAlRkCata` | bmdm | `pubbmxx` | 0 |
| FK_wasteAlRkCata_pubkhxx | `wasteAlRkCata` | gysdm | `pubkhxx` | 0 |
| FK_wasteAlRkCata_pubygxx | `wasteAlRkCata` | zdrdm | `pubygxx` | 0 |
| FK_wasteCata_pubbmxx | `wasteOutCata` | bmdm | `pubbmxx` | 0 |
| FK_wasteCata_pubkhxx | `wasteOutCata` | gysdm | `pubkhxx` | 0 |
| FK_wasteCata_pubygxx | `wasteOutCata` | zdrdm | `pubygxx` | 0 |

## 四、冷索引（0 读、但持续被写维护）

> ⚠️ `index_usage` 取自 `sys.dm_db_index_usage_stats`，**自上次实例重启起累计**；「0 读」只代表该时间窗内没读到，不等于历史上从未用过。**主键/唯一索引一律不可删**（唯一性约束靠它）。

其中**非主键**的冷索引 0 个（可评估）：


## 五、行数 ≥ 1000 的表的索引覆盖

| 表 | 行数 | MB | 主键 | PK类型 | 索引数 | 非聚集 |
|---|--:|--:|---|---|--:|--:|
| `produceWorkers` | 429873 | 72.32 | Y | CLUSTERED | 1 | 0 |
| `produceFinishDetails` | 286964 | 143.53 | Y | CLUSTERED | 4 | 3 |
| `sailBillDet` | 102699 | 6.84 | Y | CLUSTERED | 1 | 0 |
| `khddcpzpgxb` | 67198 | 17.91 | Y | CLUSTERED | 1 | 0 |
| `xsfhdFlow` | 41631 | 3.45 | Y | CLUSTERED | 1 | 0 |
| `produceFinishCata` | 32132 | 1.07 | Y | CLUSTERED | 1 | 0 |
| `xsfhdnr` | 29717 | 5.88 | Y | CLUSTERED | 1 | 0 |
| `clckdnr` | 29374 | 7.73 | Y | CLUSTERED | 1 | 0 |
| `fhdnr` | 23137 | 3.07 | Y | CLUSTERED | 1 | 0 |
| `fhdml` | 19768 | 1.38 | Y | CLUSTERED | 1 | 0 |
| `khddnr` | 18955 | 11.91 | Y | CLUSTERED | 4 | 3 |
| `czrz` | 17398 | 2.07 | N | — | 0 | 0 |
| `temp_pmPricePass` | 15933 | 1.32 | N | — | 0 | 0 |
| `produceRoadMap` | 15653 | 3.01 | Y | CLUSTERED | 1 | 0 |
| `khddml` | 10452 | 2.20 | Y | CLUSTERED | 1 | 0 |
| `clrkdnr` | 8968 | 2.63 | Y | CLUSTERED | 1 | 0 |
| `materialNeedDetails` | 8500 | 3.13 | Y | CLUSTERED | 1 | 0 |
| `outDoRkDetails` | 8382 | 1.38 | Y | CLUSTERED | 1 | 0 |
| `cljhcgdnr` | 8348 | 2.45 | Y | CLUSTERED | 1 | 0 |
| `orderPayDet` | 8011 | 0.76 | Y | CLUSTERED | 1 | 0 |
| `clckdml` | 7906 | 1.07 | Y | CLUSTERED | 1 | 0 |
| `wlGyStore` | 7293 | 0.51 | Y | CLUSTERED | 1 | 0 |
| `xsfhdml` | 6894 | 1.27 | Y | CLUSTERED | 2 | 1 |
| `mjsyjl` | 6747 | 1.20 | Y | CLUSTERED | 1 | 0 |
| `outDoCkDetails` | 6512 | 1.13 | Y | CLUSTERED | 1 | 0 |
| `outDoBillDet` | 5662 | 0.51 | Y | CLUSTERED | 1 | 0 |
| `mjOtherWlxhs` | 5163 | 0.63 | Y | CLUSTERED | 1 | 0 |
| `pubclxx` | 4705 | 0.76 | Y | CLUSTERED | 1 | 0 |
| `khddPmDetails` | 4589 | 2.01 | Y | CLUSTERED | 1 | 0 |
| `produceDutyBm` | 4477 | 0.32 | Y | CLUSTERED | 1 | 0 |
| `wlxhPmPrjCata` | 4418 | 1.70 | Y | CLUSTERED | 1 | 0 |
| `clrkdml` | 4242 | 0.82 | Y | CLUSTERED | 1 | 0 |
| `materialNeedCata` | 3926 | 0.57 | Y | CLUSTERED | 1 | 0 |
| `cljhcgdml` | 3724 | 0.51 | Y | CLUSTERED | 1 | 0 |
| `yearInitStoreForMegerPh` | 3235 | 0.63 | N | — | 0 | 0 |
| `clpdbnr` | 3194 | 0.88 | Y | CLUSTERED | 1 | 0 |
| `temp_pmPrice` | 3036 | 0.20 | Y | CLUSTERED | 1 | 0 |
| `temp_formalOrder` | 2958 | 0.38 | N | — | 0 | 0 |
| `cjAlPrice` | 2931 | 0.26 | Y | CLUSTERED | 1 | 0 |
| `scheduleTotalInfo` | 2901 | 0.25 | Y | CLUSTERED | 1 | 0 |
| `clpdbml` | 2557 | 0.45 | Y | CLUSTERED | 1 | 0 |
| `clshdnr` | 2554 | 1.32 | Y | CLUSTERED | 1 | 0 |
| `clshdml` | 2107 | 0.26 | Y | CLUSTERED | 1 | 0 |
| `outDoRkdCata` | 1822 | 0.57 | Y | CLUSTERED | 1 | 0 |
| `tempMjxx2` | 1693 | 0.26 | N | — | 0 | 0 |
| `tempMjxx` | 1692 | 0.32 | N | — | 0 | 0 |
| `hkhl` | 1601 | 0.58 | Y | CLUSTERED | 2 | 1 |
| `outDoCkdCata` | 1584 | 0.38 | Y | CLUSTERED | 1 | 0 |
| `wlPmNo` | 1366 | 0.70 | Y | CLUSTERED | 1 | 0 |
| `employeeStation` | 1261 | 0.13 | Y | CLUSTERED | 1 | 0 |
| `materialNeedBindScsb` | 1224 | 0.06 | Y | CLUSTERED | 1 | 0 |
| `outDoBillCata` | 1224 | 0.32 | Y | CLUSTERED | 1 | 0 |
| `mjNeedOtherWlxhs` | 1141 | 0.13 | Y | CLUSTERED | 1 | 0 |
| `mjCgjhOtherWlxhs` | 1122 | 0.13 | Y | CLUSTERED | 1 | 0 |
| `temp_store` | 1051 | 0.20 | N | — | 0 | 0 |
| `pubygxx` | 1012 | 0.38 | Y | CLUSTERED | 1 | 0 |

## 六、结论与建议（只读观察，未做任何修改）

1. **索引极稀疏**：183 张表共 156 个索引，其中 145 个还是主键聚集索引 —— 真正为查询服务的非聚集索引只有 **11 个**。
2. **38 张表完全没有主键也没有索引**：这些表上任何按条件查询都是全表扫描；其中行数最大的是 `clcgsqdml`。
3. **34 条外键的引用列没有索引**：删除/更新父表记录时会扫描子表；子表越大越痛。
4. 索引缺口集中在**明细表**（`*nr` / `*Details`）——它们行数最多、JOIN 最频繁。
5. 全部为**只读结论**，未执行任何 `CREATE INDEX`；如需优化，建议先在测试库（`test`）验证。
--@@P1|DMV 近似行数（禁止 COUNT 大表）
SELECT t.name, SUM(p.row_count) AS approx_rows
FROM sys.tables t JOIN sys.dm_db_partition_stats p ON t.object_id=p.object_id AND p.index_id IN (0,1)
WHERE t.name IN ('xsfhdml','xsfhdnr','khddnr','sailBillDet','hkhl','hkhlHonourDet','yearInitStoreForMegerPh','wlkqcye','yfkqcye','cjAlPrice','scheduleTotalInfo','orderSchedulDetails','scbzSchedule','futureDetails','futureReport','futureSpotBalance','salaryData','salaryCatalog','produceRpCostPrice','accBookDetails')
GROUP BY t.name ORDER BY t.name

--@@P2|INFORMATION_SCHEMA 字段核对（现场元数据）
SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME IN ('xsfhdml','xsfhdnr','khddnr','sailBillDet','hkhl','hkhlHonourDet','yearInitStoreForMegerPh','wlkqcye','yfkqcye','cjAlPrice','scheduleTotalInfo','orderSchedulDetails','scbzSchedule','futureDetails','futureReport','futureSpotBalance','salaryData','salaryCatalog','produceRpCostPrice','accBookDetails')
ORDER BY TABLE_NAME, ORDINAL_POSITION

--@@P3a|订单/发货/回款 时间窗内行数
SELECT
 (SELECT COUNT(*) FROM dbo.xsfhdml WITH (NOLOCK) WHERE fhrq >= '2026-10-01' AND fhrq < '2026-11-01') AS xsfhdml_oct,
 (SELECT COUNT(*) FROM dbo.xsfhdnr WITH (NOLOCK) WHERE xsfhdh IN (SELECT xsfhdh FROM dbo.xsfhdml WITH (NOLOCK) WHERE fhrq >= '2026-10-01' AND fhrq < '2026-11-01')) AS xsfhdnr_oct,
 (SELECT COUNT(*) FROM dbo.khddnr WITH (NOLOCK) WHERE jhsj >= '2026-09-01' AND jhsj < '2026-12-01') AS khddnr_window,
 (SELECT COUNT(*) FROM dbo.hkhl WITH (NOLOCK) WHERE fsrq >= '2026-10-01' AND fsrq < '2026-12-01') AS hkhl_window,
 (SELECT COUNT(*) FROM dbo.hkhlHonourDet WITH (NOLOCK)) AS honour_all

--@@P3b|期初/铝价/排程/空表 行数确认
SELECT
 (SELECT COUNT(*) FROM dbo.yearInitStoreForMegerPh WITH (NOLOCK)) AS initStore_all,
 (SELECT COUNT(*) FROM dbo.wlkqcye WITH (NOLOCK)) AS wlkqcye_all,
 (SELECT COUNT(*) FROM dbo.yfkqcye WITH (NOLOCK)) AS yfkqcye_all,
 (SELECT COUNT(*) FROM dbo.cjAlPrice WITH (NOLOCK) WHERE iDate >= '2026-08-01' AND iDate <= '2026-11-30') AS alprice_window,
 (SELECT COUNT(*) FROM dbo.scheduleTotalInfo WITH (NOLOCK) WHERE iDate >= '2026-11-02' AND iDate < '2026-11-09') AS sched_week,
 (SELECT COUNT(*) FROM dbo.scbzSchedule WITH (NOLOCK) WHERE doDate >= '2026-11-01' AND doDate < '2026-11-15') AS scbz_window,
 (SELECT COUNT(*) FROM dbo.orderSchedulDetails WITH (NOLOCK)) AS orderSched_all,
 (SELECT COUNT(*) FROM dbo.futureDetails WITH (NOLOCK)) AS futureDetails_all,
 (SELECT COUNT(*) FROM dbo.futureReport WITH (NOLOCK)) AS futureReport_all,
 (SELECT COUNT(*) FROM dbo.futureSpotBalance WITH (NOLOCK)) AS futureSpot_all,
 (SELECT COUNT(*) FROM dbo.salaryData WITH (NOLOCK)) AS salaryData_all,
 (SELECT COUNT(*) FROM dbo.salaryCatalog WITH (NOLOCK)) AS salaryCatalog_all,
 (SELECT COUNT(*) FROM dbo.produceRpCostPrice WITH (NOLOCK)) AS costPrice_all,
 (SELECT COUNT(*) FROM dbo.accBookDetails WITH (NOLOCK)) AS accBook_all

--@@P4|关键日期边界与状态样本
SELECT
 (SELECT TOP 1 CONVERT(varchar(19),fhrq,121) FROM dbo.xsfhdml WITH (NOLOCK) ORDER BY fhrq ASC) AS ship_oldest,
 (SELECT TOP 1 CONVERT(varchar(19),fhrq,121) FROM dbo.xsfhdml WITH (NOLOCK) ORDER BY fhrq DESC) AS ship_newest,
 (SELECT TOP 1 CONVERT(varchar(19),jhsj,121) FROM dbo.khddnr WITH (NOLOCK) ORDER BY jhsj DESC) AS order_newest_jhsj,
 (SELECT TOP 1 CONVERT(varchar(19),iDate,121) FROM dbo.cjAlPrice WITH (NOLOCK) ORDER BY iDate ASC) AS alprice_oldest,
 (SELECT TOP 1 CONVERT(varchar(19),iDate,121) FROM dbo.cjAlPrice WITH (NOLOCK) ORDER BY iDate DESC) AS alprice_newest,
 (SELECT TOP 1 CONVERT(varchar(19),iDate,121) FROM dbo.scheduleTotalInfo WITH (NOLOCK) ORDER BY iDate DESC) AS sched_newest

--@@P5a|铝价平台值域
SELECT TOP 20 pricePlatForm, COUNT(*) AS hits FROM dbo.cjAlPrice WITH (NOLOCK) GROUP BY pricePlatForm ORDER BY hits DESC

--@@P5b|账单 sourceType 值域
SELECT TOP 20 sourceType, COUNT(*) AS hits FROM dbo.sailBillDet WITH (NOLOCK) GROUP BY sourceType ORDER BY hits DESC

--@@P5c|发货记账状态 jzzt 值域
SELECT TOP 20 jzzt, COUNT(*) AS hits FROM dbo.xsfhdml WITH (NOLOCK) GROUP BY jzzt ORDER BY hits DESC

--@@P5d|回款票据种类/币种/审核状态值域
SELECT TOP 30 bz, pjzl, auditState, COUNT(*) AS hits FROM dbo.hkhl WITH (NOLOCK) GROUP BY bz, pjzl, auditState ORDER BY hits DESC


--@@Q0|采集时点与实例版本（不读业务表）
SELECT CONVERT(varchar(19),GETDATE(),121), @@SERVERNAME, CONVERT(varchar(30),SERVERPROPERTY('ProductVersion')), DB_NAME()

--@@Q1|近似行数（sys.dm_db_partition_stats，避免 COUNT(*) 扫大表）
SELECT t.name, SUM(p.row_count)
FROM sys.tables t
JOIN sys.dm_db_partition_stats p ON t.object_id=p.object_id AND p.index_id IN (0,1)
WHERE t.name IN ('khddml','khddnr','khddPmDetails','produceWorkers','produceFinishDetails','xsfhdml','xsfhdnr','sailBillDet','pubdmxx','pubgyxx','clczxx','sys_czy','sys_power')
GROUP BY t.name
ORDER BY t.name

--@@Q2|最近订单头 TOP12（NOLOCK）
SELECT TOP 12 wfddbh, khddbh, CONVERT(varchar(10),dhsj,121), CONVERT(varchar(10),jhsj,121), zt, gyzt, sourceType, pricePlatform, orderTaxFlag, nowCanceledWeight, hasCanceledWeight
FROM dbo.khddml WITH (NOLOCK)
ORDER BY dhsj DESC

--@@Q3|最近8张订单的订单行 TOP50（走 PK_khddnr 聚集索引 seek）
SELECT TOP 50 n.wfddbh, n.cx, n.cpdm, n.dhsl, n.hssl, CONVERT(varchar(10),n.jhsj,121), n.jhdd, n.zt, n.gyzt, n.priceType, CONVERT(varchar(19),n.prStartDate,121), CONVERT(varchar(19),n.prEndDate,121), n.dosl, n.finishsl, n.sjfhsl, n.pmno, n.mbzs, n.cutFlag
FROM dbo.khddnr n WITH (NOLOCK)
WHERE n.wfddbh IN (SELECT TOP 8 h.wfddbh FROM dbo.khddml h WITH (NOLOCK) ORDER BY h.dhsj DESC)

--@@Q4|空日期哨兵 2000-01-01（走 index_order_jhsj 等值 seek）
SELECT TOP 10 wfddbh, cx, CONVERT(varchar(10),jhsj,121), CONVERT(varchar(19),prStartDate,121), CONVERT(varchar(19),prEndDate,121)
FROM dbo.khddnr WITH (NOLOCK)
WHERE jhsj = '2000-01-01'

--@@Q5|最近完工明细 TOP15（走 IX_produceFinishDetails / finishDate）
SELECT TOP 15 flowVouId, wfddbh, CONVERT(varchar(10),finishDate,121), quantity, weight, qaState, sourceDjbh, doType, wldm
FROM dbo.produceFinishDetails WITH (NOLOCK)
WHERE finishDate >= '2026-10-01'
ORDER BY finishDate DESC

--@@Q6|报工抽样 TOP12（NOLOCK，TOP 无序即停）
SELECT TOP 12 flowVouId, flowVouCx, workerCx, checkFlag, CONVERT(varchar(19),startTime,121), CONVERT(varchar(19),endTime,121), totalWorkMin, pricePersons
FROM dbo.produceWorkers WITH (NOLOCK)

--@@Q7|最近发货头 TOP10（走 IX_xsfhdml / fhrq）
SELECT TOP 10 xsfhdh, CONVERT(varchar(10),fhrq,121), khdm, jzzt, shfs, thbs, sourceType, deliveryType, billReturned
FROM dbo.xsfhdml WITH (NOLOCK)
ORDER BY fhrq DESC

--@@Q8|最近6张发货单的发货行 TOP30（走 PK_xsfhdnr）
SELECT TOP 30 d.xsfhdh, d.cx, d.ddbh, d.ddhc, d.fhsl, d.hssl, d.fhjg, d.jzzt, d.materialFlag
FROM dbo.xsfhdnr d WITH (NOLOCK)
WHERE d.xsfhdh IN (SELECT TOP 6 h.xsfhdh FROM dbo.xsfhdml h WITH (NOLOCK) ORDER BY fhrq DESC)

--@@Q9|发票明细抽样 TOP15（NOLOCK）
SELECT TOP 15 billId, rowOrder, sourceBillId, sourceBillRowOrder, sourceType, iWeight, amount
FROM dbo.sailBillDet WITH (NOLOCK)

--@@Q10|排产明细抽样 TOP15（NOLOCK）
SELECT TOP 15 prjNo, cpdm, pmno, iState, ypcsl, ywgsl, startPmDate, finishedPmDate, createDate
FROM dbo.khddPmDetails WITH (NOLOCK)

--@@Q11|代码字典 pubdmxx 抽样 TOP20（NOLOCK）
SELECT TOP 20 id, msxx, lb, dl, stopFlag
FROM dbo.pubdmxx WITH (NOLOCK)

--@@Q12|年度/版本指针 G-03（系统视图，不读业务表）
SELECT name, CONVERT(varchar(10),create_date,121), CONVERT(varchar(10),compatibility_level)
FROM sys.databases
WHERE name LIKE 'xd%'
ORDER BY name

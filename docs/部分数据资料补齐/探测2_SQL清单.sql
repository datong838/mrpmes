--@@W1|发货单按月分布（最近24个月）
SELECT TOP 24 CONVERT(varchar(7), fhrq, 120) AS ym, COUNT(*) AS cnt
FROM dbo.xsfhdml WITH (NOLOCK) WHERE fhrq IS NOT NULL
GROUP BY CONVERT(varchar(7), fhrq, 120) ORDER BY ym DESC

--@@W2|回款按年月分布（最近24个月）
SELECT TOP 24 CONVERT(varchar(7), fsrq, 120) AS ym, COUNT(*) AS cnt
FROM dbo.hkhl WITH (NOLOCK) WHERE fsrq IS NOT NULL
GROUP BY CONVERT(varchar(7), fsrq, 120) ORDER BY ym DESC

--@@W3|铝价按年月分布（varchar 日期）
SELECT TOP 24 LEFT(iDate,7) AS ym, COUNT(*) AS cnt
FROM dbo.cjAlPrice WITH (NOLOCK) WHERE iDate IS NOT NULL
GROUP BY LEFT(iDate,7) ORDER BY ym DESC

--@@W4|排程汇总按年月分布
SELECT TOP 24 CONVERT(varchar(7), iDate, 120) AS ym, COUNT(*) AS cnt
FROM dbo.scheduleTotalInfo WITH (NOLOCK) WHERE iDate IS NOT NULL
GROUP BY CONVERT(varchar(7), iDate, 120) ORDER BY ym DESC

--@@W5|订单行计划交货日按年月分布
SELECT TOP 12 CONVERT(varchar(7), jhsj, 120) AS ym, COUNT(*) AS cnt
FROM dbo.khddnr WITH (NOLOCK) WHERE jhsj IS NOT NULL
GROUP BY CONVERT(varchar(7), jhsj, 120) ORDER BY ym DESC

--@@W6|账单 sourceBillId 样本（判断能否关联发货单）
SELECT TOP 10 billId, rowOrder, sourceBillId, sourceBillRowOrder, sourceType, iWeight, amount
FROM dbo.sailBillDet WITH (NOLOCK) ORDER BY billId DESC


--@@Q1|日志与审计类表近似行数（DMV，避免 COUNT(*) 扫表）
SELECT t.name, SUM(p.row_count) AS approx_rows
FROM sys.tables t
JOIN sys.dm_db_partition_stats p ON t.object_id=p.object_id AND p.index_id IN (0,1)
WHERE t.name IN ('czrz','mjsyjl','docAuditDetails','pubczsm','thjlml','thjlnr','qaItemRecorder','wlpdjl','clczxx','sys_czy','sys_power')
GROUP BY t.name
ORDER BY t.name

--@@Q2|czrz 操作日志最早/最新时间（TOP 1 双向取边界）
SELECT (SELECT TOP 1 CONVERT(varchar(19),xdatetime,121) FROM dbo.czrz WITH (NOLOCK) ORDER BY xdatetime ASC) AS oldest,
       (SELECT TOP 1 CONVERT(varchar(19),xdatetime,121) FROM dbo.czrz WITH (NOLOCK) ORDER BY xdatetime DESC) AS newest

--@@Q3|czrz 操作类型 czlx 值域 TOP40
SELECT TOP 40 czlx, COUNT(*) AS hits
FROM dbo.czrz WITH (NOLOCK)
GROUP BY czlx
ORDER BY hits DESC

--@@Q4|czrz 中取消/作废/删除/反记账/回滚/恢复/失败类操作类型
SELECT TOP 30 czlx, COUNT(*) AS hits
FROM dbo.czrz WITH (NOLOCK)
WHERE czlx LIKE N'%取消%' OR czlx LIKE N'%作废%' OR czlx LIKE N'%删除%' OR czlx LIKE N'%反记账%' OR czlx LIKE N'%回滚%' OR czlx LIKE N'%恢复%' OR czlx LIKE N'%失败%' OR czlx LIKE N'%错误%' OR czlx LIKE N'%冲%'
GROUP BY czlx
ORDER BY hits DESC

--@@Q5|czrz 最近 15 条操作（脱敏：不取姓名与参数列）
SELECT TOP 15 CONVERT(varchar(19),xdatetime,121) AS dt, czlx, partname
FROM dbo.czrz WITH (NOLOCK)
ORDER BY xdatetime DESC

--@@Q6|SQL Agent 作业失败历史 run_status=0（msdb 系统库）
SELECT TOP 20 j.name AS job_name, h.step_id, h.run_status, h.run_date, h.run_time, LEFT(h.message,160) AS msg
FROM msdb.dbo.sysjobhistory h WITH (NOLOCK)
JOIN msdb.dbo.sysjobs j WITH (NOLOCK) ON h.job_id=j.job_id
WHERE h.run_status=0
ORDER BY h.instance_id DESC

--@@Q7|订单头状态值域 zt × gyzt（取消态是否在数据里留痕）
SELECT TOP 30 zt, gyzt, COUNT(*) AS hits
FROM dbo.khddml WITH (NOLOCK)
GROUP BY zt, gyzt
ORDER BY hits DESC

--@@Q8|发货单退货/记账标识值域 thbs × jzzt
SELECT TOP 20 thbs, jzzt, COUNT(*) AS hits
FROM dbo.xsfhdml WITH (NOLOCK)
GROUP BY thbs, jzzt
ORDER BY hits DESC


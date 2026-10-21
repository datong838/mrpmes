-- dbo.view_produce_workerCount  [VIEW]  created=2025-05-24 15:21:03  modified=2025-05-24 15:21:06  params=0  encrypted=0
CREATE VIEW dbo.view_produce_workerCount
AS
SELECT     flowVouId, flowVouCx, COUNT(1) AS iCount
FROM         dbo.produceWorkers AS a
GROUP BY flowVouId, flowVouCx

-- dbo.view_wages_standard  [VIEW]  created=2025-04-29 23:41:22  modified=2025-05-24 15:29:21  params=0  encrypted=0
CREATE VIEW dbo.view_wages_standard
AS
SELECT     wlxh, gydm, wageManyUnit, shareWorkers, MAX(wageStandard) AS wageStandard
FROM         dbo.produceRoadMap AS a
WHERE     (ISNULL(wageStandard, 0) <> 0)
GROUP BY wlxh, gydm, wageManyUnit, shareWorkers

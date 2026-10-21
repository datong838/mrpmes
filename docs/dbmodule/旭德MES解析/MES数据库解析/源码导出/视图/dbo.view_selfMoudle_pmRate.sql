-- dbo.view_selfMoudle_pmRate  [VIEW]  created=2022-07-16 16:06:50  modified=2022-09-27 22:38:34  params=0  encrypted=0
/*view_selfMoudle_pmRate*/
CREATE VIEW dbo.view_selfMoudle_pmRate
AS
SELECT     cldm, CASE WHEN allTotalWeight = 0 THEN 0 ELSE selfWeight / allTotalWeight END AS selfRate, selfCount
FROM         (SELECT     a.cldm, SUM(a.totalWeight) AS allTotalWeight, SUM(CASE WHEN dj <> 0 THEN a.totalWeight ELSE 0 END) AS selfWeight, SUM(CASE WHEN dj <> 0 THEN a.sl ELSE 0 END) 
                                              AS selfCount
                       FROM          dbo.clshdnr AS a LEFT OUTER JOIN
                                              dbo.wlmz AS b ON a.cldm = b.wlxh
                       WHERE      (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                       GROUP BY a.cldm) AS x

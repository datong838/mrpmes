-- dbo.view_moudle_pm_Weight  [VIEW]  created=2022-07-16 16:06:19  modified=2022-07-16 16:06:19  params=0  encrypted=0
CREATE VIEW dbo.view_moudle_pm_Weight
AS
SELECT     cldm, iCount, amount, totalWeight, CASE WHEN isnull(y.wastWeight, 0) > isnull(y.allWeight, 0) THEN y.wastWeight ELSE y.allWeight END AS avgPmWeight
FROM         (SELECT     cldm, SUM(wastWeight) AS wastWeight, SUM(allWeight) AS allWeight, SUM(iCount) AS iCount, SUM(amount) AS amount, SUM(totalWeight) AS totalWeight
                       FROM          (SELECT     a.cldm, AVG(a.totalWeight) AS wastWeight, 0 AS allWeight, 0 AS iCount, 0.00 AS amount, 0.000 AS totalWeight
                                               FROM          dbo.clshdnr AS a LEFT OUTER JOIN
                                                                      dbo.wlmz AS b ON a.cldm = b.wlxh
                                               WHERE      (a.modalState = 0) AND (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                                               GROUP BY a.cldm
                                               UNION ALL
                                               SELECT     a.cldm, 0 AS wastWeight, AVG(a.totalWeight) AS allWeight, COUNT(1) AS iCount, SUM(a.dj) AS amount, SUM(a.totalWeight) AS totalWeight
                                               FROM         dbo.clshdnr AS a LEFT OUTER JOIN
                                                                     dbo.wlmz AS b ON a.cldm = b.wlxh
                                               WHERE     (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                                               GROUP BY a.cldm) AS x
                       GROUP BY cldm) AS y

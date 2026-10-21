-- dbo.view_pmDetailsStartDate  [VIEW]  created=2022-07-01 13:18:02  modified=2024-11-08 21:11:39  params=0  encrypted=0
/*18view_pmDetailsStartDate*/
CREATE VIEW dbo.view_pmDetailsStartDate
AS
SELECT     prjNo, pmno, cpdm, materialFlag, gydm, MIN(rowCx) AS rowCx
FROM         dbo.khddPmDetails AS a
WHERE     (ISNULL(ywgsl, 0) < ISNULL(ypcsl, 0))
GROUP BY prjNo, pmno, cpdm, materialFlag, gydm

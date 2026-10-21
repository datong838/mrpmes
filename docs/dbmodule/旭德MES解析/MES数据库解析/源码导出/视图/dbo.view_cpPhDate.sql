-- dbo.view_cpPhDate  [VIEW]  created=2024-12-31 12:49:07  modified=2024-12-31 12:49:56  params=0  encrypted=0
CREATE VIEW dbo.view_cpPhDate
AS
SELECT     x.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN x.pmno ELSE ISNULL(c.samePmno, '') END AS pmno, x.ph, MAX(x.finishDate) AS idate
FROM         (SELECT     wldm, pmno, ph, finishDate
                       FROM          dbo.produceFinishDetails AS a
                       WHERE      (cataImportBmdm = '020501') AND (cataImportBmdm <> cataOutputBmdm)
                       UNION ALL
                       SELECT     cldm, pmno, ph, '2024-08-01' AS Expr1
                       FROM         dbo.clpdbnr AS a
                       WHERE     (bmdm = '020501') AND (produceFlag = 1)) AS x LEFT OUTER JOIN
                      dbo.wlPmNo AS c ON x.wldm = c.wlxh AND x.pmno = CASE WHEN c.pmNO = 'normalPmno' THEN '' ELSE c.pmNO END
GROUP BY x.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN x.pmno ELSE ISNULL(c.samePmno, '') END, x.ph

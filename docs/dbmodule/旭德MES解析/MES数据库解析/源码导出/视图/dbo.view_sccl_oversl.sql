-- dbo.view_sccl_oversl  [VIEW]  created=2022-07-01 13:17:38  modified=2025-01-22 20:53:59  params=0  encrypted=0
/*17view_sccl_oversl*/
CREATE VIEW dbo.view_sccl_oversl
AS
SELECT     cpdm, pmno, gydm, quantity
FROM         (SELECT     cpdm, pmno, gydm, SUM(ISNULL(totalYwgsl, 0) - ISNULL(ywgsl, 0)) AS quantity
                       FROM          (SELECT     a.cpdm, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.gydm, 0 AS totalYwgsl, SUM(a.ywgsl) AS ywgsl
                                               FROM          dbo.khddPmDetails AS a LEFT OUTER JOIN
                                                                      dbo.wlPmNo AS h WITH (nolock) ON a.cpdm = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                                               WHERE      (a.materialFlag = 0)
                                               GROUP BY a.prjNo, a.cpdm, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END, a.gydm
                                               UNION ALL
                                               SELECT     a.wlxh, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.gydm, SUM(a.quantity) AS totalYwgsl, 0 AS ywgsl
                                               FROM         dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                                                     dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                                               GROUP BY a.wlxh, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END, a.gydm) AS x_1
                       GROUP BY cpdm, pmno, gydm) AS x
WHERE     (quantity <> 0)

-- dbo.View_pm_details_forGZK2  [VIEW]  created=2025-04-08 18:53:01  modified=2025-04-12 00:47:12  params=0  encrypted=0
/*View_pm_details_forGZK2*/
CREATE VIEW dbo.View_pm_details_forGZK2
AS
SELECT     TOP (100) PERCENT finishDate, flowVouId, flowVouCx, wldm, pmno, quantity, ph, prjNo, pmRowCx
FROM         (SELECT     a.finishDate, a.flowVouId, a.flowVouCx, a.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN a.pmno ELSE c.samePmno END AS pmno, a.quantity, a.ph, ISNULL(a.prjNo, '') AS prjNo, 
                                              ISNULL(a.pmRowCx, - 1) AS pmRowCx
                       FROM          dbo.produceFinishDetails AS a WITH (nolock) LEFT OUTER JOIN
                                              dbo.pubgyxx AS b WITH (nolock) ON a.gydm = b.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS c WITH (nolock) ON a.wldm = c.wlxh AND a.pmno = CASE WHEN c.pmNO = 'normalPmno' THEN '' ELSE c.pmNO END
                       WHERE      (b.zylx = '00') AND (a.gydm = a.importGydm) AND (a.wldm <> 'ZGZL') AND (ISNULL(a.qaState, 0) = 0)
                       UNION ALL
                       SELECT     c.fsrq AS finishDate, a.djbh AS flowVouId, a.cx AS flowVouCx, a.cpdm AS wldm, CASE WHEN ISNULL(b.samePmno, '') = '' THEN a.pmno ELSE b.samePmno END AS pmno, 
                                             a.iQuantity AS quantity, a.ph, '' AS prjNo, - 1 AS pmRowCx
                       FROM         dbo.outDoRkDetails AS a WITH (nolock) LEFT OUTER JOIN
                                             dbo.outDoRkdCata AS c WITH (nolock) ON a.djbh = c.djbh LEFT OUTER JOIN
                                             dbo.wlPmNo AS b WITH (nolock) ON a.cpdm = b.wlxh AND a.pmno = CASE WHEN b.pmNO = 'noralPmno' THEN '' ELSE b.pmNO END LEFT OUTER JOIN
                                             dbo.pubgyxx AS d WITH (nolock) ON a.gydm = d.gydm
                       WHERE     (ISNULL(d.zylx, '') = '00') AND (ISNULL(a.scrapFlag, 0) = 0)) AS x
WHERE     EXISTS
                          (SELECT     s1.prjNo
                            FROM          dbo.khddPmDetails AS s1 LEFT OUTER JOIN
                                                   dbo.wlPmNo AS s2 ON s1.cpdm = s2.wlxh AND s1.pmno = CASE WHEN s2.pmNO = 'normalPmno' THEN '' ELSE s2.pmNO END
                            WHERE      (x.wldm = s1.cpdm) AND (x.pmno = CASE WHEN isnull(s2.samePmno, '') = '' THEN s1.pmno ELSE s2.samePmno END) AND (s1.createDate <= x.finishDate))
ORDER BY finishDate, flowVouId, flowVouCx

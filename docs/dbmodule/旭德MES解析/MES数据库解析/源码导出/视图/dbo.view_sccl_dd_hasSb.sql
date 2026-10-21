-- dbo.view_sccl_dd_hasSb  [VIEW]  created=2022-07-01 13:16:26  modified=2025-01-22 20:52:35  params=0  encrypted=0
/*15view_sccl_dd_hasSb
view_sccl_dd_hasSb*/
CREATE VIEW dbo.view_sccl_dd_hasSb
AS
SELECT     wlxh, pmno, gydm, sbdm, ISNULL(SUM(quantity), 0) AS quantity
FROM         (SELECT     a.wlxh, CASE WHEN isnull(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.sbdm, ISNULL(e.sonGydm, a.gydm) AS gydm, a.quantity
                       FROM          dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                              dbo.gyBase AS e ON a.gydm = e.fatherGydm INNER JOIN
                                              dbo.wlmz AS c ON a.wlxh = c.wlxh INNER JOIN
                                              dbo.pubgyxx AS d ON a.gydm = d.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                       WHERE      (RTRIM(a.sbdm) <> '') AND (a.quantity <> 0)) AS x
GROUP BY wlxh, pmno, gydm, sbdm

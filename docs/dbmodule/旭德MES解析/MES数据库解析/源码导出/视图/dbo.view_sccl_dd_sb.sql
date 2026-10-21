-- dbo.view_sccl_dd_sb  [VIEW]  created=2022-07-01 13:17:10  modified=2025-01-22 20:53:08  params=0  encrypted=0
/*16view_sccl_dd_sb
view_sccl_dd_sb*/
CREATE VIEW dbo.view_sccl_dd_sb
AS
SELECT     wlxh, pmno, gydm, sbdm, ISNULL(SUM(quantity), 0) AS quantity
FROM         (SELECT     a.wlxh, CASE WHEN isnull(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, ISNULL(e.sonGydm, a.gydm) AS gydm, 
                                              CASE WHEN a.quantity >= 0 THEN CASE WHEN (isnull(a.sbdm, '') = '') OR
                                              NOT EXISTS
                                                  (SELECT     *
                                                    FROM          khddPmDetails s1
                                                    WHERE      s1.sbdm = a.sbdm) THEN 'all' ELSE a.sbdm END ELSE isnull(c.firstSbdm, a.sbdm) END AS sbdm, a.quantity
                       FROM          dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                              dbo.gyBase AS e ON a.gydm = e.fatherGydm INNER JOIN
                                              dbo.wlmz AS c ON a.wlxh = c.wlxh INNER JOIN
                                              dbo.pubgyxx AS d ON a.gydm = d.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END) AS x
GROUP BY wlxh, pmno, gydm, sbdm

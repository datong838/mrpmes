-- dbo.view_pm_forBm  [VIEW]  created=2024-09-09 22:45:35  modified=2024-11-16 21:19:21  params=0  encrypted=0
CREATE VIEW dbo.view_pm_forBm
AS
SELECT     a.bmdm, a.wlxh, a.pmno, SUM(a.quantity) AS quantity,
                          (SELECT     TOP (1) s1.gydm
                            FROM          dbo.produceRoadMap AS s1 WITH (NOLOCK) INNER JOIN
                                                   dbo.pubgyxx AS s2 WITH (NOLOCK) ON s1.gydm = s2.gydm
                            WHERE      (a.pmno = CASE WHEN s1.pmno = 'normalPmno' THEN '' ELSE s1.pmno END) AND (a.wlxh = s1.wlxh) AND (s2.bmGroupCode = b.bmGroupCode)
                            ORDER BY s1.gycx DESC) AS gydm
FROM         dbo.wlGyStore AS a WITH (NOLOCK) INNER JOIN
                      dbo.pubgyxx AS b WITH (NOLOCK) ON a.gydm = b.gydm
WHERE     (a.bmdm <> '020504')
GROUP BY b.bmGroupCode, a.bmdm, a.wlxh, a.pmno

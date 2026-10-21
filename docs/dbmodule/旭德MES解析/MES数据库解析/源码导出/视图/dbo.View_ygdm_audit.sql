-- dbo.View_ygdm_audit  [VIEW]  created=2024-12-05 19:27:10  modified=2024-12-12 02:07:22  params=0  encrypted=0
CREATE VIEW dbo.View_ygdm_audit
AS
SELECT     a.ygdm,
                          (SELECT     TOP (1) s2.ygdm
                            FROM          dbo.pubbmxx AS s1 WITH (nolock) INNER JOIN
                                                   dbo.pubygxx AS s2 WITH (nolock) ON s1.bmfzr = s2.ygdm AND s1.bmdm = s2.bmdm
                            WHERE      (s2.ygdm <> a.ygdm) AND (a.bmdm LIKE s2.bmdm + '%')
                            ORDER BY s2.bmdm DESC) AS auditYgdm
FROM         dbo.pubygxx AS a WITH (nolock) LEFT OUTER JOIN
                      dbo.pubbmxx AS b WITH (nolock) ON a.bmdm = b.bmdm

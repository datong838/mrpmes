-- dbo.view_outDoSbKh  [VIEW]  created=2022-07-12 12:55:45  modified=2022-07-12 12:55:45  params=0  encrypted=0
/*view_outDoSbKh*/
CREATE VIEW dbo.view_outDoSbKh
AS
SELECT     a.sbdm, a.khdm, b.gydm
FROM         dbo.pubsbxx AS a INNER JOIN
                      dbo.pubsbGy AS b ON a.sbdm = b.sbdm
WHERE     (a.khdm IS NOT NULL) AND (a.khdm <> '')

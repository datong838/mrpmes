-- dbo.view_okModalCount  [VIEW]  created=2021-08-13 09:17:27  modified=2022-07-24 20:31:26  params=0  encrypted=0
CREATE VIEW dbo.view_okModalCount
AS
SELECT     cldm AS wldm, COUNT(1) AS iCount
FROM         dbo.clshdnr
WHERE     (ISNULL(modalState, 0) = 1) AND (ph LIKE cldm + '%')
GROUP BY cldm

-- dbo.view_khdd_sale  [VIEW]  created=2023-12-17 14:57:39  modified=2023-12-17 14:57:42  params=0  encrypted=0
CREATE VIEW dbo.view_khdd_sale
AS
SELECT     c.wfddbh, c.cx, SUM(CASE WHEN c.iLength = b.iLength THEN floor(isnull(b.hssl, 0)) WHEN c.iLength > b.iLength THEN isnull(b.hssl, 0) * round(b.iLength / c.iLength, 2) 
                      WHEN c.iLength < b.iLength THEN isnull(b.hssl, 0) * FLOOR(b.iLength / c.iLength) END * CASE WHEN a.thbs = '0' THEN 1 ELSE (- 1) END) AS hssl, 
                      SUM(b.fhsl * CASE WHEN a.thbs = '0' THEN 1 ELSE (- 1) END) AS fhsl
FROM         dbo.xsfhdml AS a LEFT OUTER JOIN
                      dbo.xsfhdnr AS b ON a.xsfhdh = b.xsfhdh LEFT OUTER JOIN
                      dbo.khddnr AS c ON b.ddbh = c.wfddbh AND b.ddhc = c.cx
GROUP BY c.wfddbh, c.cx

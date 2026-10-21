-- dbo.view_khdd_payDate  [VIEW]  created=2022-07-01 13:12:46  modified=2022-07-01 13:12:47  params=0  encrypted=0
/*08增加试图 view_khdd_payDate*/
CREATE VIEW dbo.view_khdd_payDate
AS
SELECT     wfddbh, cx, MIN(row) AS row
FROM         dbo.orderPayDet
WHERE     (jhsj IS NOT NULL)
GROUP BY wfddbh, cx

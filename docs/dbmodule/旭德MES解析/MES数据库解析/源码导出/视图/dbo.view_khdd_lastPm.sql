-- dbo.view_khdd_lastPm  [VIEW]  created=2022-08-31 15:03:40  modified=2022-09-01 08:34:26  params=0  encrypted=0
CREATE VIEW dbo.view_khdd_lastPm
AS
SELECT     wfddbh, ddhc, gydm, wldm, MAX(finishDate) AS finishDate
FROM         (SELECT     wfddbh, ddhc, gydm, wldm, finishDate
                       FROM          dbo.produceFinishDetails AS a
                       WHERE      (ddhc > 0) AND (finishDate > '2022-08-01') AND (quantity <> 0) AND (gydm = importGydm)
                       UNION ALL
                       SELECT     s3.wfddbh, s3.ddcx, s3.gydm, s3.cpdm, s2.fsrq
                       FROM         dbo.outDoRkdCata AS s2 INNER JOIN
                                             dbo.outDoRkDetails AS s3 ON s2.djbh = s3.djbh
                       WHERE     (s2.fsrq >= '2022-08-01') AND (s3.ddcx > 0)) AS x
GROUP BY wfddbh, ddhc, gydm, wldm

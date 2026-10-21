-- dbo.view_minPmRowCx  [VIEW]  created=2022-07-23 08:51:14  modified=2023-12-30 14:52:25  params=0  encrypted=0
/*view_minPmRowCx*/
CREATE VIEW dbo.view_minPmRowCx
AS
SELECT     a.wfddbh, a.ddhc, a.gyOrder, a.gydm, a.cpdm, MIN(a.rowCx) AS rowcx
FROM         dbo.khddPmDetails AS a INNER JOIN
                      dbo.khddcpzpgxb AS b ON a.wfddbh = b.wfddbh AND a.ddhc = b.ddhc AND a.gyOrder = b.gyOrder AND a.gydm = b.gydm AND a.cpdm = b.cpdm INNER JOIN
                      dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx INNER JOIN
                      dbo.pubsbxx AS d ON a.sbdm = d.sbdm
WHERE     (a.iState IS NULL OR
                      a.iState = '01') AND (b.iState IS NULL OR
                      b.iState = '01') AND (c.zt IN ('05')) AND (ISNULL(a.ywgsl, 0) < ISNULL(a.ypcsl, 0)) AND (d.khdm IS NULL OR
                      d.khdm = '') AND (CASE WHEN EXISTS
                          (SELECT     *
                            FROM          produceFinishDetails s1
                            WHERE      s1.wfddbh = a.wfddbh AND s1.finishDate > CAST('2023-12-29' AS date) AND s1.ddhc = a.ddhc AND s1.wldm = a.cpdm AND (s1.gydm = a.gydm OR
                                                   EXISTS
                                                       (SELECT     *
                                                         FROM          gybase s2
                                                         WHERE      s1.gydm = s2.fatherGydm AND s2.sonGydm = a.gydm)) AND CASE WHEN s1.finishDate > '2023-12-29' THEN DATEDIFF(DAY, s1.finishDate, GETDATE()) ELSE - 1 END = 0) 
                      THEN iSNULL(a.ywgsl, 0) ELSE CASE WHEN EXISTS
                          (SELECT     *
                            FROM          khddPmDetails s3, pubsbxx s4
                            WHERE      s3.wfddbh = a.wfddbh AND s3.ddhc = a.ddhc AND s3.gydm = a.gydm AND s3.cpdm = a.cpdm AND s3.gyOrder = a.gyOrder AND (s3.ywgsl IS NULL OR
                                                   s3.ywgsl = 0) AND s3.sbdm = s4.sbdm AND (s4.khdm IS NULL OR
                                                   s4.khdm = '')) THEN 0 ELSE iSNULL(a.ywgsl, 0) END END = ISNULL(a.ywgsl, 0))
GROUP BY a.wfddbh, a.ddhc, a.gyOrder, a.gydm, a.cpdm

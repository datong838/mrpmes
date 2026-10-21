-- dbo.view_saleAndNoCloseOrderQuan  [VIEW]  created=2022-07-16 16:05:35  modified=2024-07-11 00:01:25  params=0  encrypted=0
CREATE VIEW dbo.view_saleAndNoCloseOrderQuan
AS
SELECT     x.wldm, sum(saleWeight) saleWeight
FROM         (SELECT     a.wldm, a.fhsl * CASE WHEN b.thbs = '1' THEN - 1 ELSE 1 END saleWeight
                       FROM          xsfhdnr a, xsfhdml b
                       WHERE      a.xsfhdh = b.xsfhdh
                       UNION ALL
                       SELECT     b.cpdm, b.dhsl / b.hssl * ISNULL(c.ywgsl, 0) - CASE WHEN b.syjl = '01' THEN isnull(b.sjfhsl, 0) ELSE b.dhsl / b.hssl * isnull(b.sjfhsl, 0) END noSaleWeight
                       FROM         khddml a, khddnr b LEFT JOIN
                                             khddcpzpgxb c ON b.wfddbh = c.wfddbh AND b.cx = c.ddhc AND c.gydm = '01'
                       WHERE     a.wfddbh = b.wfddbh AND a.zt = '05' AND b.zt = '05' AND CASE WHEN b.syjl = '01' THEN isnull(b.sjfhsl, 0) ELSE b.dhsl / b.hssl * isnull(b.sjfhsl, 0) 
                                             END < b.dhsl / b.hssl * ISNULL(c.ywgsl, 0)
                       UNION ALL
                       SELECT     a.cpdm, a.iWeight * (- 1) saleWeight
                       FROM         outDoRkDetails a
                       WHERE     gydm = '01') x
GROUP BY x.wldm

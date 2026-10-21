-- dbo.view_innerStore_forOrder  [VIEW]  created=2024-04-29 12:47:46  modified=2024-04-29 12:47:46  params=0  encrypted=0
CREATE VIEW dbo.view_innerStore_forOrder
AS
SELECT     TOP (100) PERCENT x.wfddbh, x.ddhc, x.wlxh AS wldm, x.iLength, ISNULL(x.iColor, '') AS iColor, ISNULL(x.storePosition, '') AS station, x.khdm, SUM(x.initQuantity) AS initQuantity, SUM(x.inQuantity) 
                      AS inQuantity, SUM(x.outQuantity) AS outQuantity, SUM(x.initQuantity + x.inQuantity - x.outQuantity) AS lastQuantity, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE ROUND(SUM(x.iWeight) / SUM(x.initQuantity + inQuantity - x.outQuantity), 3) END AS singleWeight, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE round(SUM(x.iWeight), 2) END AS lastWeight, '039' AS bmdm, d.khjc, b.wlmc, c.cllbmc, d.khjc AS bmmc
FROM         (SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                              CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                              a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM          dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                              dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                              dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE      (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                              (ISNULL(a.sourcePosition, '') = '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.sourcePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END * - 1 AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity * (- 1) ELSE 0 END AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN a.quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.cataOutputBmdm, '') = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuanity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.cataImportBmdm, '') 
                                             = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(d.iColor, a.iColor) AS Expr1, ISNULL(e.storePosition, '') AS station, ISNULL(b.khdm, c.khdm) AS khdm, 
                                             CASE WHEN c.fhrq < '2024-04-24' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS initQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND
                                              c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE 0 END ELSE 0 END AS inQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 0 THEN 1 ELSE 0 END ELSE 0 END AS outQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.fhsl, a.fhsl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS iWeight, a.ddbh, a.ddhc
                       FROM         dbo.xsfhdnr AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.ddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.xsfhdml AS c ON a.xsfhdh = c.xsfhdh LEFT OUTER JOIN
                                             dbo.khddnr AS d ON a.ddbh = d.wfddbh AND a.ddhc = d.cx LEFT OUTER JOIN
                                             dbo.xsfhdFlow AS e ON a.xsfhdh = e.xsfhdh AND a.cx = e.cx
                       WHERE     (c.bmdm = '039') AND (c.fhrq >= '2024-04-24') AND (ISNULL(e.storePosition, '') <> '') AND (ISNULL(e.storePosition, '') <> '车间-直发')) AS x LEFT OUTER JOIN
                      dbo.pubkhxx AS d ON x.khdm = d.khdm INNER JOIN
                      dbo.wlmz AS b ON x.wlxh = b.wlxh INNER JOIN
                      dbo.pubcllb AS c ON b.wllb = c.cllbdm
WHERE     (ISNULL(x.iLength, 0) <> 1)
GROUP BY x.wfddbh, x.ddhc, x.wlxh, x.iLength, x.khdm, d.khjc, b.wlmc, c.cllbmc, ISNULL(x.iColor, ''), ISNULL(x.storePosition, '')
ORDER BY LEN(x.wlxh), wldm, x.iLength, x.khdm

-- dbo.View_pm_befFinishQuan2  [VIEW]  created=2025-04-08 19:39:11  modified=2025-04-08 21:12:52  params=0  encrypted=0
CREATE VIEW dbo.View_pm_befFinishQuan2
AS
SELECT     finishDate, flowVouId, flowVouCx, prjNo, pmRowCx, wldm, pmno, quantity, ph, ISNULL
                          ((SELECT     SUM(quantity) AS Expr1
                              FROM         dbo.View_pm_details_forGZK2 AS s1
                              WHERE     (wldm = a.wldm) AND (pmno = a.pmno) AND (finishDate < a.finishDate) OR
                                                    (wldm = a.wldm) AND (pmno = a.pmno) AND (flowVouId < a.flowVouId) OR
                                                    (wldm = a.wldm) AND (pmno = a.pmno) AND (flowVouId = a.flowVouId) AND (flowVouCx < a.flowVouCx)), 0) + quantity AS befQuantity
FROM         dbo.View_pm_details_forGZK2 AS a

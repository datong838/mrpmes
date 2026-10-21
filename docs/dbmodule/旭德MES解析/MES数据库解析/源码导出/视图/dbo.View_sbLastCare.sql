-- dbo.View_sbLastCare  [VIEW]  created=2022-11-22 12:52:38  modified=2022-11-22 12:52:38  params=0  encrypted=0
CREATE VIEW dbo.View_sbLastCare
AS
SELECT     sbdm, MAX(dealDate) AS dealDate
FROM         dbo.sbRepairCata AS a
WHERE     (dealType = '保养') AND (jobState = '处理完成') AND (dealDate IS NOT NULL)
GROUP BY sbdm

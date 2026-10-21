-- dbo.VIEW_hszl  [VIEW]  created=2015-09-17 09:48:09  modified=2016-04-06 10:58:23  params=0  encrypted=0



CREATE VIEW [dbo].[VIEW_hszl]
AS
SELECT cpdm, SUM(dhsl) / SUM(hssl) AS mzzl
FROM dbo.khddnr
WHERE (dhsl <> 0) AND (hssl <> 0)
GROUP BY cpdm






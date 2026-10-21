SELECT TOP 5
  s.name + '.' + t.name AS tbl,
  SUM(CASE WHEN p.index_id IN (0,1) THEN p.rows ELSE 0 END) AS rows_,
  t.modify_date
FROM sys.tables t
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.partitions p ON p.object_id = t.object_id
GROUP BY s.name, t.name, t.modify_date
ORDER BY rows_ DESC

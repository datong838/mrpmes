# -*- coding: utf-8 -*-
"""只读：扫描 MES 全部存储过程/视图源码，寻找"外部系统集成"痕迹。"""
import re, os, json, collections

ROOT = r"D:\MES\MES数据库解析\源码导出"
SRC = os.path.join(ROOT, "合并_全部源码.sql")
src = open(SRC, encoding="utf-8").read()
print("源码总字符:", len(src))

TOKENS = ["erp", "ERP", "Erp", "kingdee", "金蝶", "用友", "ufdata", "UFDATA",
          "sap", "SAP", "oracle", "接口", "中间表", "导入", "导出", "上传", "下载",
          "http", "ftp", "openrowset", "opendatasource", "openquery", "xp_cmdshell",
          "sp_oa", "bulk insert", "xls", "excel", "Excel", "EXCEL", "邮箱", "邮件",
          "sms", "短信", "微信", "远程", "linkedserver", "sp_addlinkedserver",
          "king2007", "wlgl", "旧系统", "老系统", "迁移"]
print("\n=== 命中统计 ===")
for t in TOKENS:
    n = src.count(t)
    if n:
        print("%-18s %6d" % (t, n))

print("\n=== 含 http/ftp/盘符路径/Excel 的行 (最多60条) ===")
pat = re.compile(r"(?i)(https?://|ftp://|[A-Za-z]:\\|\.xls)")
hits = 0
for i, line in enumerate(src.splitlines(), 1):
    if pat.search(line):
        print("%6d | %s" % (i, line.strip()[:200]))
        hits += 1
        if hits >= 60:
            break
print("(小计 %d)" % hits)

print("\n=== 含 '接口' / '导入' / '导出' 的行 (最多60条) ===")
hits = 0
for i, line in enumerate(src.splitlines(), 1):
    if ("接口" in line) or ("导入" in line) or ("导出" in line):
        print("%6d | %s" % (i, line.strip()[:200]))
        hits += 1
        if hits >= 60:
            break
print("(小计 %d)" % hits)

print("\n=== 跨库/三部分命名引用 (含 db.schema.table 形态) ===")
pat2 = re.compile(r"(?i)\b(?!dbo\b)([A-Za-z_][A-Za-z0-9_]{1,30})\.dbo\.")
c = collections.Counter(pat2.findall(src))
for k, v in c.most_common(30):
    print("  %-20s %d" % (k, v))

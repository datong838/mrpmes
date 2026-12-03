# ============================================================
#  fix_empty_headers.py  --  本地补齐 0 行表的 CSV 表头（不连库）
#  用本地 columns.csv 元数据，为 72 张 0 行表生成仅含表头的 CSV
#  列名严格=库内真实列名（排除 LOB 列），与原执行器 Get-ColumnNames 一致
# ============================================================
import csv, os

base = r'D:/MES/MES数据库解析/数据导出'
data_dir = r'D:/MES/线上数据/数据'

# LOB 列排除（text/ntext/image/xml 类型，以及明确排除的列）
LOB_COLS = {
    'customersheet': {'sheetsql'},
    'inforcall': {'lr'},
    'lblSetDetails': {'modalTmpl'},
    'pubczsm': {'mrpczsm'},
    'pubzjd': {'zjdlr'},
}
LOB_TYPES = {'text', 'ntext', 'image', 'xml'}

# 读 tables 确定 0 行表
with open(os.path.join(base, 'tables.csv'), 'r', encoding='utf-8-sig') as f:
    tables = list(csv.DictReader(f))
zero_tables = sorted([r['table_name'] for r in tables
                      if r['table_name'] != 'sysdiagrams' and int(r['row_count']) == 0])

# 读 columns
with open(os.path.join(base, 'columns.csv'), 'r', encoding='utf-8-sig') as f:
    all_cols = list(csv.DictReader(f))

# 按表组织列（按 column_id 升序，排除 LOB 和计算列）
col_map = {}
for c in all_cols:
    t = c['table_name']
    col_map.setdefault(t, []).append(c)
for t in col_map:
    col_map[t].sort(key=lambda c: int(c['column_id']))

def get_header(table):
    cols = col_map.get(table, [])
    lob = LOB_COLS.get(table, set())
    names = []
    for c in cols:
        cn = c['column_name']
        dt = (c['data_type'] or '').lower()
        if cn in lob:
            continue
        if dt in LOB_TYPES:
            continue
        names.append(cn)
    return names

def csv_escape(val):
    s = str(val)
    if any(ch in s for ch in [',', '"', '\r', '\n']):
        s = s.replace('"', '""')
        return '"' + s + '"'
    return s

os.makedirs(data_dir, exist_ok=True)
written = 0
for t in zero_tables:
    header = get_header(t)
    path = os.path.join(data_dir, t + '.csv')
    # 用 BOM + UTF-8 写表头
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        f.write(','.join(csv_escape(h) for h in header) + '\r\n')
    written += 1

print(f'已补齐 {written} 张 0 行表的表头（共 {len(zero_tables)} 张）')

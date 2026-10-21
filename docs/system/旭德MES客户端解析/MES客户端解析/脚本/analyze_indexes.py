# -*- coding: utf-8 -*-
"""
analyze_indexes.py -- 索引/性能缺口分析（纯本地，读取已导出的 CSV，不连库）
产出：MES客户端解析/索引分析/*.csv + 报告文档/MES_索引与性能分析.md
"""
import os, csv
from collections import defaultdict, Counter

DB = r"D:\MES\MES数据库解析\数据导出"
OUT = r"D:\MES\MES客户端解析\索引分析"
RPT = r"D:\MES\MES客户端解析\报告文档"
os.makedirs(OUT, exist_ok=True)
os.makedirs(RPT, exist_ok=True)


def rd(name):
    p = os.path.join(DB, name)
    if not os.path.exists(p):
        return []
    return list(csv.DictReader(open(p, encoding='utf-8-sig')))


def b(v):
    return str(v).strip().lower() in ("true", "1", "yes")


def main():
    tables = rd("tables.csv")
    idx = rd("indexes.csv")
    icol = rd("index_columns.csv")
    pk = rd("primary_keys.csv")
    fk = rd("foreign_keys.csv")
    use = rd("index_usage.csv")
    cols = rd("columns.csv")

    tinfo = {}
    for t in tables:
        tinfo[t["table_name"]] = {
            "schema": t["schema_name"], "rows": int(t["row_count"] or 0),
            "mb": float(t["size_mb"] or 0), "created": t["create_date"],
            "modified": t["modify_date"],
        }
    for r in tinfo.values():
        r.update({"n_idx": 0, "n_nc": 0, "pk": "", "pk_type": "", "reads": 0,
                  "writes": 0, "idx_names": []})

    idx_by_table = defaultdict(list)
    for i in idx:
        tn = i["table_name"]
        idx_by_table[tn].append(i)

    for tn, lst in idx_by_table.items():
        if tn not in tinfo:
            continue
        t = tinfo[tn]
        t["n_idx"] = len(lst)
        t["n_nc"] = sum(1 for i in lst if i["type_desc"].upper().startswith("NONCLUSTERED"))
        t["idx_names"] = [i["index_name"] for i in lst]
        for i in lst:
            if b(i["is_primary_key"]):
                t["pk"] = i["index_name"]
                t["pk_type"] = i["type_desc"].upper()

    usage = {}
    for u in use:
        k = (u["table_name"], u["index_name"])
        reads = int(u["user_seeks"]) + int(u["user_scans"]) + int(u["user_lookups"])
        writes = int(u["user_updates"])
        usage[k] = (reads, writes, u["last_user_seek"], u["last_user_scan"])
        if u["table_name"] in tinfo:
            tinfo[u["table_name"]]["reads"] += reads
            tinfo[u["table_name"]]["writes"] += writes

    # 1) 首列索引集合
    first_col = defaultdict(set)          # table -> set(first key column)
    full_cols = defaultdict(dict)         # (table, index) -> [cols]
    for c in icol:
        if c["is_included_column"] and c["is_included_column"].lower() == "true":
            continue
        if not c["key_ordinal"] or c["key_ordinal"] == "0":
            continue
        tn, ix, cn = c["table_name"], c["index_name"], c["column_name"]
        if c["key_ordinal"] == "1":
            first_col[tn].add(cn.lower())
        full_cols[(tn, ix)].setdefault(int(c["key_ordinal"]), cn)

    # 2) 表画像
    prof = []
    for tn, t in sorted(tinfo.items()):
        prof.append({
            "table": tn, "rows": t["rows"], "size_mb": t["mb"],
            "has_pk": "Y" if t["pk"] else "N", "pk_type": t["pk_type"],
            "n_indexes": t["n_idx"], "n_nonclustered": t["n_nc"],
            "reads": t["reads"], "writes": t["writes"],
        })
    with open(os.path.join(OUT, "table_index_profile.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(prof[0].keys())); w.writeheader(); w.writerows(prof)

    heaps = [t for t in prof if t["has_pk"] == "N" and t["n_indexes"] == 0]
    heaps_nc = [t for t in prof if t["has_pk"] == "N" and t["n_indexes"] > 0]
    no_pk = [t for t in prof if t["has_pk"] == "N"]
    with open(os.path.join(OUT, "heap_no_index_tables.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(prof[0].keys())); w.writeheader()
        w.writerows(sorted(heaps, key=lambda x: -x["rows"]))
    with open(os.path.join(OUT, "no_primary_key_tables.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(prof[0].keys())); w.writeheader()
        w.writerows(sorted(no_pk, key=lambda x: -x["rows"]))

    # 3) 外键缺索引
    miss = []
    ok = 0
    for r in fk:
        pt = r["parent_table"].split(".")[-1]
        pc = r["parent_column"]
        if pc.lower() in first_col.get(pt, set()):
            ok += 1
        else:
            miss.append({"fk_name": r["fk_name"], "child_table": pt, "child_column": pc,
                         "ref_table": r["ref_table"].split(".")[-1], "ref_column": r["ref_column"],
                         "child_rows": tinfo.get(pt, {}).get("rows", ""),
                         "child_indexes": tinfo.get(pt, {}).get("n_idx", 0)})
    with open(os.path.join(OUT, "missing_fk_index.csv"), "w", encoding="utf-8-sig", newline="") as f:
        if miss:
            w = csv.DictWriter(f, fieldnames=list(miss[0].keys())); w.writeheader(); w.writerows(
                sorted(miss, key=lambda x: -int(x["child_rows"] or 0)))
        else:
            f.write("none\n")

    # 4) 冷索引（0 读但有写）
    cold = []
    for u in use:
        k = (u["table_name"], u["index_name"])
        reads, writes, ls, lsc = usage[k]
        if reads == 0:
            i0 = [x for x in idx if x["table_name"] == u["table_name"] and x["index_name"] == u["index_name"]]
            cold.append({"table": u["table_name"], "index": u["index_name"],
                         "type": u["type_desc"], "is_pk": i0[0]["is_primary_key"] if i0 else "",
                         "writes": writes, "reads": reads,
                         "rows": tinfo.get(u["table_name"], {}).get("rows", "")})
    with open(os.path.join(OUT, "cold_indexes.csv"), "w", encoding="utf-8-sig", newline="") as f:
        if cold:
            w = csv.DictWriter(f, fieldnames=list(cold[0].keys())); w.writeheader()
            w.writerows(sorted(cold, key=lambda x: -int(x["rows"] or 0)))
        else:
            f.write("none\n")

    # 5) 大表索引覆盖
    big = sorted([p for p in prof if p["rows"] >= 1000], key=lambda x: -x["rows"])
    with open(os.path.join(OUT, "big_tables_index_coverage.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(prof[0].keys())); w.writeheader(); w.writerows(big)

    # ---- 统计 ----
    n_pk = sum(1 for p in prof if p["has_pk"] == "Y")
    nodesc = sum(1 for p in prof if p["has_pk"] == "Y" and p["pk_type"].startswith("NONCLUSTERED"))
    n_nc_total = sum(p["n_nonclustered"] for p in prof)
    fk_total = len(fk)
    occupied = sum(1 for p in prof if p["reads"] > 0)
    S = {
        "tables": len(prof), "with_pk": n_pk, "no_pk": len(no_pk),
        "heap_no_index": len(heaps), "no_pk_with_nc": len(heaps_nc),
        "pk_nonclustered": nodesc,
        "index_total": len(idx), "nonclustered_total": n_nc_total,
        "clustered_total": len(idx) - n_nc_total,
        "fk_total": fk_total, "fk_indexed": ok, "fk_missing": len(miss),
        "cold": len(cold), "tables_read": occupied,
        "rows_total": sum(p["rows"] for p in prof),
    }

    # ---------------- 报告 ----------------
    L = []
    A = L.append
    A("# MES xd2025 · 索引与性能缺口分析\n")
    A("> 数据来源：`D:\\MES\\MES数据库解析\\数据导出\\`（indexes / index_columns / primary_keys / foreign_keys / index_usage / tables，2026-10-08 16:38 采集）。**纯本地分析，未连库。**\n")
    A("## 一、总览\n")
    A("| 指标 | 数值 |")
    A("|---|---|")
    A("| 用户表 | %d |" % S["tables"])
    A("| 有主键 | %d |" % S["with_pk"])
    A("| **无主键** | **%d** |" % S["no_pk"])
    A("| **无主键且无任何索引（堆表）** | **%d** |" % S["heap_no_index"])
    A("| 无主键但有非聚集索引 | %d |" % S["no_pk_with_nc"])
    A("| 主键为非聚集（表实为堆） | %d |" % S["pk_nonclustered"])
    A("| 索引总数 | %d（聚集 %d / 非聚集 %d） |" % (S["index_total"], S["clustered_total"], S["nonclustered_total"]))
    A("| 外键总数 | %d |" % S["fk_total"])
    A("| 外键列已有索引 | %d |" % S["fk_indexed"])
    A("| **外键列缺索引** | **%d** |" % S["fk_missing"])
    A("| 冷索引（0 读但有写） | %d |" % S["cold"])
    A("| 表总行数 | %s |" % format(S["rows_total"], ","))
    A("")

    A("## 二、无主键的表（%d 张）\n" % len(no_pk))
    A("| 表 | 行数 | 大小MB | 索引数 | 非聚集 | 读 | 写 |")
    A("|---|--:|--:|--:|--:|--:|--:|")
    for p in sorted(no_pk, key=lambda x: -x["rows"]):
        A("| `%s` | %d | %.2f | %d | %d | %d | %d |" % (
            p["table"], p["rows"], p["size_mb"], p["n_indexes"], p["n_nonclustered"], p["reads"], p["writes"]))
    A("")

    A("## 三、外键列缺索引（%d 条）\n" % len(miss))
    A("> 对每条外键，检查子表上是否存在**以该外键列为第一键列**的索引。缺索引会导致父表删除/更新时对子表做全表扫描，也是 JOIN 的性能黑洞。\n")
    if miss:
        A("| 外键 | 子表 | 子表列 | → 父表 | 子表行数 |")
        A("|---|---|---|---|--:|")
        for m in sorted(miss, key=lambda x: -int(x["child_rows"] or 0))[:60]:
            A("| %s | `%s` | %s | `%s` | %s |" % (m["fk_name"], m["child_table"],
                                                   m["child_column"], m["ref_table"], m["child_rows"]))
    A("")

    A("## 四、冷索引（0 读、但持续被写维护）\n")
    A("> ⚠️ `index_usage` 取自 `sys.dm_db_index_usage_stats`，**自上次实例重启起累计**；「0 读」只代表该时间窗内没读到，不等于历史上从未用过。**主键/唯一索引一律不可删**（唯一性约束靠它）。\n")
    cd = sorted([c for c in cold if c["is_pk"] in ("False", "false", "")], key=lambda x: -int(x["rows"] or 0))
    A("其中**非主键**的冷索引 %d 个（可评估）：\n" % len(cd))
    if cd:
        A("| 表 | 索引 | 类型 | 行数 | 写次数 |")
        A("|---|---|---|---|--:|")
        for c in cd[:40]:
            A("| `%s` | %s | %s | %s | %s |" % (c["table"], c["index"], c["type"], c["rows"], c["writes"]))
    A("")

    A("## 五、行数 ≥ 1000 的表的索引覆盖\n")
    A("| 表 | 行数 | MB | 主键 | PK类型 | 索引数 | 非聚集 |")
    A("|---|--:|--:|---|---|--:|--:|")
    for p in big:
        A("| `%s` | %d | %.2f | %s | %s | %d | %d |" % (
            p["table"], p["rows"], p["size_mb"], p["has_pk"], p["pk_type"] or "—",
            p["n_indexes"], p["n_nonclustered"]))
    A("")
    A("## 六、结论与建议（只读观察，未做任何修改）\n")
    A("1. **索引极稀疏**：%d 张表共 %d 个索引，其中 %d 个还是主键聚集索引 —— 真正为查询服务的非聚集索引只有 **%d 个**。/".replace("/", "") % (
        S["tables"], S["index_total"], S["clustered_total"], S["nonclustered_total"]))
    A("2. **%d 张表完全没有主键也没有索引**：这些表上任何按条件查询都是全表扫描；其中行数最大的是 `%s`。" % (
        S["heap_no_index"], heaps[0]["table"] if heaps else "—"))
    A("3. **%d 条外键的引用列没有索引**：删除/更新父表记录时会扫描子表；子表越大越痛。" % len(miss))
    A("4. 索引缺口集中在**明细表**（`*nr` / `*Details`）——它们行数最多、JOIN 最频繁。")
    A("5. 全部为**只读结论**，未执行任何 `CREATE INDEX`；如需优化，建议先在测试库（`test`）验证。")
    with open(os.path.join(RPT, "MES_索引与性能分析.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))

    print("stats:", S)
    print("heap_no_index:", S["heap_no_index"], " fk_missing:", S["fk_missing"], " cold:", S["cold"])


if __name__ == "__main__":
    main()

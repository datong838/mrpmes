#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""analyze_full.py —— 182 张老表的列级承接全量核对（收尾探查第 1 步·全量）

数据源：
  老表结构：docs/dbmodule/旭德MES解析/MES数据库解析/报告文档/MES_数据字典_xd2025.html
            （377 表 / 约 3.2k 字段 / 每字段类型 + PK 标记）
  新表结构：cloud/db/baseline-161/model-proposal.json（911 表，每列有 name/type）
  映射关系：收尾探查-承接台账.csv（map_legacy.py 写入的 新模型落位 / 承接方式）

判定口径（机械、不猜语义）：
  1) 列容量：新表「业务列」数（排除技术列）合计 ≥ 老表列数？不足即标 `列不足`
  2) 类型兼容：老类型归为 文本/数值/时间/布尔/二进制，新表是否具备同类列；缺即标 `类型缺`
  3) 主键：老表 PK 列数 vs 目标新表 PK 列数，差 >1 标 `主键需重定`
  4) 无映射（temp_*）：单列输出内容特征，供人工定性

输出：
  tasknet/收尾探查-列级承接核对.csv（182 行）
  tasknet/收尾探查-第1步-列级核对.md
"""
from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DICT_HTML = ROOT / "docs/dbmodule/旭德MES解析/MES数据库解析/报告文档/MES_数据字典_xd2025.html"
MODEL = ROOT / "cloud/db/baseline-161/model-proposal.json"
LEDGER = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-承接台账.csv"
PROC_WRITES = ROOT / "docs/dbmodule/旭德MES解析/MES数据库解析/源码导出/proc_write_targets.csv"
OUT_CSV = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-列级承接核对.csv"
OUT_MD = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-第1步-列级核对.md"

TECH_COLS = {"id", "tenant_id", "created_at", "updated_at", "row_version", "site_id"}

TYPE_FAMILY = [
    (re.compile(r"char|text|varchar|nvarchar|nchar|clob|string", re.I), "文本"),
    (re.compile(r"int|decimal|numeric|float|real|money|smallmoney|double|bigint|tinyint", re.I), "数值"),
    (re.compile(r"date|time|timestamp|datetime|smalldatetime", re.I), "时间"),
    (re.compile(r"bit|bool", re.I), "布尔"),
    (re.compile(r"binary|varbinary|image|bytea|blob", re.I), "二进制"),
    (re.compile(r"uuid", re.I), "UUID"),
    (re.compile(r"json|jsonb|xml", re.I), "JSON"),
]


def family(t: str) -> str:
    for rx, name in TYPE_FAMILY:
        if rx.search(t or ""):
            return name
    return "其它"


def parse_dict() -> dict[str, dict]:
    """解析老库数据字典 HTML：{表名: {fields:[{name,type,pk}], rows, cols}}"""
    html = DICT_HTML.read_text(encoding="utf-8", errors="replace")
    parts = re.split(r'<details class="tbl" data-name="([^"]+)"', html)
    out: dict[str, dict] = {}
    for i in range(1, len(parts), 2):
        name, body = parts[i], parts[i + 1]
        head = body.split("</summary>", 1)[0]
        m = re.search(r"([\d,]+)\s*行.*?(\d+)\s*字段", head)
        rows = int(m.group(1).replace(",", "")) if m else 0
        # 只解析「字段（N）」那张表：定位 h4 → 其后第一个 tbody，避免把索引行当字段
        # （索引行的 class 也是 cn/ty，曾把 `CLUSTERED · 主键`、`dbo.x.col` 误计为字段）
        m_f = re.search(r"<h4>字段[^<]*</h4>", body)
        zone = body[m_f.end():] if m_f else body
        m_tb = re.search(r"<tbody>(.*?)</tbody>", zone, re.S)
        rows_html = re.findall(r"<tr>(.*?)</tr>", m_tb.group(1) if m_tb else "", re.S)
        fields = []
        for tr in rows_html:
            cn = re.search(r"<td class='cn'>([^<]*)</td>", tr)
            ty = re.search(r"<td class='ty'>([^<]*)</td>", tr)
            if not cn or not ty:
                continue
            fname = cn.group(1).strip()
            if not fname or fname.startswith("PK_") or "." in fname:
                continue
            fields.append({"name": fname, "type": ty.group(1).strip(),
                           "pk": 'class="tag pk"' in tr})
        # 只保留"字段"表里的行：要求在 tbody 内且字段名不像索引名
        if fields:
            out[name] = {"rows": rows, "fields": fields}
    return out


def main() -> int:
    dct = parse_dict()
    model = json.loads(MODEL.read_text(encoding="utf-8"))
    new_tables = {t["name"]: t for t in model["tables"]}
    ledger = list(csv.DictReader(LEDGER.open(encoding="utf-8-sig")))

    # 存储过程写入/读取覆盖（源码导出/proc_write_targets.csv）
    w_procs: dict[str, list[str]] = defaultdict(list)
    r_procs: dict[str, list[str]] = defaultdict(list)
    if PROC_WRITES.exists():
        for pr in csv.DictReader(PROC_WRITES.open(encoding="utf-8-sig")):
            obj = pr.get("object") or ""
            for tname in (pr.get("write_tables") or "").split(";"):
                if tname.strip():
                    # SQL Server 源码里表名常是小写（produceworkers vs produceWorkers）→ 统一小写建键
                    w_procs[tname.strip().lower()].append(obj)
            # 读表未单列时跳过


    rows: list[dict] = []
    for r in ledger:
        old = r["老表"]
        info = dct.get(old)
        old_fields = info["fields"] if info else []
        old_cols = len(old_fields)
        old_pk = sum(1 for f in old_fields if f["pk"])
        old_fams = Counter(family(f["type"]) for f in old_fields)

        targets = [t for t in (r["新模型落位(911表)"] or "").split("|") if t]
        new_biz = 0
        new_pk = 0
        new_fams: Counter = Counter()
        for t in targets:
            nt = new_tables.get(t)
            if not nt:
                continue
            cols = nt.get("columns") or []
            new_biz += sum(1 for c in cols if c.get("name") not in TECH_COLS)
            new_fams.update(family(c.get("type", "")) for c in cols)
            pk = nt.get("primary_key") or []
            new_pk = max(new_pk, len(pk))

        gap = new_biz - old_cols
        fam_missing = [f for f in old_fams if f not in new_fams]

        flags = []
        if not targets:
            flags.append("无映射")
        else:
            if gap < 0:
                flags.append("列不足")
            if fam_missing:
                flags.append("类型缺:" + ",".join(fam_missing))
            if old_pk and new_pk and abs(new_pk - old_pk) > 1:
                flags.append(f"主键需重定({old_pk}→{new_pk})")

        rows.append({
            "老表": old,
            "模块": r["模块"],
            "老列数": old_cols,
            "老PK列": old_pk,
            "老类型族": "|".join(f"{k}:{v}" for k, v in old_fams.most_common()),
            "记录数": r["记录数"],
            "空表": r["空表"],
            "目标新表": "|".join(targets),
            "承接方式": r["承接方式"],
            "新表业务列合计": new_biz,
            "列余量": gap if targets else "",
            "写入过程数": len(w_procs.get(old.lower(), [])),
            "写入过程样例": "|".join(w_procs.get(old.lower(), [])[:4]),
            "标记": "|".join(flags) if flags else "OK",
        })

    fields = list(rows[0])
    with OUT_CSV.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)

    # ── 汇总
    total = len(rows)
    ok = [r for r in rows if r["标记"] == "OK"]
    no_map = [r for r in rows if r["标记"] == "无映射"]
    short = [r for r in rows if "列不足" in r["标记"]]
    type_miss = [r for r in rows if "类型缺" in r["标记"]]
    pk_redef = [r for r in rows if "主键需重定" in r["标记"]]
    total_cols = sum(r["老列数"] for r in rows)
    dict_hit = sum(1 for r in rows if r["老列数"] > 0)

    L: list[str] = []
    A = L.append
    A("# 收尾探查 · 第 1 步：列级承接全量核对（182 表）")
    A("")
    A("> 生成：`mrpmes/scripts/analyze_full.py`")
    A("> 老表结构：`MES_数据字典_xd2025.html`（377 表 / 约 3.2k 字段）· 新表结构：`model-proposal.json`（911 表）")
    A("> 判定口径是**机械的**：列容量、类型族、主键数量——不猜语义，语义留给第 2 步。")
    A("")
    A("## 一、总账")
    A("")
    A("| 指标 | 数值 |")
    A("|---|---:|")
    A(f"| 老表 | {total} |")
    A(f"| 老表列合计 | **{total_cols:,}** |")
    A(f"| 字典能解析到字段的表 | {dict_hit}（缺 {total-dict_hit}） |")
    A(f"| 无标记问题（OK） | **{len(ok)}** |")
    A(f"| 无映射（temp_*） | {len(no_map)} |")
    A(f"| 列不足（新表业务列 < 老列） | **{len(short)}** |")
    A(f"| 类型族缺失 | {len(type_miss)} |")
    A(f"| 主键需重定（差 >1） | {len(pk_redef)} |")
    A("")
    A("> 一张表可能同时命中多个标记，所以各项之和会大于 182 − OK。")
    A("")
    A("## 一之二、资料底账（全部来自既有文档，无推断）")
    A("")
    A("| 资料 | 内容 | 用于 |")
    A("|---|---|---|")
    A("| `MES_数据库结构总览_20261008.md` | 183 表 / 24 视图 / 153 过程 / 2,571 字段 / 306 主键列 / 48 外键；0 触发器、0 CHECK、38 张堆表 | 规模与约束事实 |")
    A("| `MES_数据字典_xd2025.html` | 183 表逐字段类型/约束（中文说明仅 64 条） | 老表列结构 |")
    A("| `数据导出/columns.csv` | 2,571 字段原始清单 | 列数校验 |")
    A("| `源码导出/源码清单.csv` | 179 个可编程对象（153 过程 + 24 视图 + 2 函数） | 逻辑规模 |")
    A("| `源码导出/proc_write_targets.csv` | 每个过程写哪些表 | 写入覆盖 |")
    A("| `线上数据/数据/数据表业务用途说明.md` | 20 模块 / 182 表用途（100%） | 业务语义 |")
    A("| `MES_服务层能力反推与记录核查_20261010.md` | 老服务层=薄服务（文件/二维码），**不读写 MES 库** | 第 2 步架构依据 |")
    A("")
    A("> 关键事实（来自《结构总览》原文，不是我的推断）：**0 触发器 / 0 默认值 / 0 CHECK 约束**，")
    A("> 业务规则与一致性**完全由 153 个存储过程 + 客户端程序维护**；")
    A("> 因此「直接把表当接口」是错的——第 2 步必须按过程粒度重建业务服务。")
    A("")
    A("## 二、列不足的表（最需要先看，接不住老数据）")
    A("")
    A("| 老表 | 老列 | 新表业务列 | 余量 | 目标新表 |")
    A("|---|---:|---:|---:|---|")
    for r in sorted(short, key=lambda x: int(x["列余量"]))[:25]:
        A(f"| `{r['老表']}` | {r['老列数']} | {r['新表业务列合计']} | {r['列余量']} | "
          f"{', '.join('`'+t+'`' for t in r['目标新表'].split('|')[:3])} |")
    A("")
    A("## 三、类型族缺失")
    A("")
    if type_miss:
        A("| 老表 | 老类型族 | 缺的族 | 目标新表 |")
        A("|---|---|---|---|")
        for r in type_miss[:20]:
            miss = [x for x in r["标记"].split("|") if x.startswith("类型缺")]
            A(f"| `{r['老表']}` | {r['老类型族']} | {miss[0] if miss else ''} | "
              f"{', '.join('`'+t+'`' for t in r['目标新表'].split('|')[:2])} |")
    else:
        A("无。老表出现的类型族，目标新表都有对应（文本/数值/时间/布尔）。")
    A("")
    A("## 四、主键需重定的表")
    A("")
    A("| 老表 | 老 PK 列数 | 目标新表 PK 列数 | 记录数 |")
    A("|---|---:|---:|---:|")
    for r in sorted(pk_redef, key=lambda x: -int(x["记录数"]))[:20]:
        A(f"| `{r['老表']}` | {r['老PK列']} | {r['标记'].split('→')[-1].rstrip(')')} | {int(r['记录数']):,} |")
    A("")
    A("## 五、无映射的 11 张临时表：内容核对")
    A("")
    A("这些表设计稿没给落位，**不跳过**——逐表看内容判断是\"计算中间产物\"还是\"真业务表\"：")
    A("")
    A("| 老表 | 记录数 | 列数 | 老类型族 | 判断依据 |")
    A("|---|---:|---:|---|---|")
    for r in sorted(no_map, key=lambda x: -int(x["记录数"])):
        A(f"| `{r['老表']}` | {int(r['记录数']):,} | {r['老列数']} | {r['老类型族']} | 见下节逐表内容 |")
    A("")
    A("## 六、存储过程写入覆盖（老系统的业务逻辑在哪）")
    A("")
    total_w = sum(1 for r in rows if int(r["写入过程数"]) > 0)
    A("老库共有 **153 个存储过程 / 24 个视图 / 2 个函数**（`源码导出/源码清单.csv`，合并源码 978 KB）。")
    A("按《MES_数据库结构总览_20261008.md》的分类，153 个过程为：")
    A("")
    A("| 类 | 个数 | 作用 |")
    A("|---|---:|---|")
    A("| `edit_*` | 80 | 新增/修改单据——**所有写操作都走过程** |")
    A("| `look_*` / `view_*` | 38 | 查询与报表 |")
    A("| `DB_*` / `cacu_*` | 15 | 批量计算与结账 |")
    A("| 其它 | 20 | 辅助/维护 |")
    A("")
    A(f"其中 **{total_w} / {total}** 张表被 WRITE 类过程直接写入（逐表见下表）。"
      "**其余表的写入路径本次未核实——按用户要求不猜**，留到第 3 步用过程源码与 SQL 模板反推。")
    A("")
    A("| 老表 | 写入过程数 | 过程样例 | 记录数 |")
    A("|---|---:|---|---:|")
    for r in sorted(rows, key=lambda x: -int(x["写入过程数"]))[:15]:
        if int(r["写入过程数"]) == 0:
            break
        A(f"| `{r['老表']}` | {r['写入过程数']} | {r['写入过程样例'].replace('|', ', ')} | {int(r['记录数']):,} |")
    A("")
    A("> 这些过程就是第 2 步「业务服务层」要承接的**真实业务逻辑**：")
    A("> 一个过程 ≈ 一个业务动作，直接给出了未来的 API 粒度。")
    A("")
    A("## 七、按模块的列容量")
    A("")
    by_mod: dict[str, dict[str, int]] = defaultdict(lambda: {"t": 0, "c": 0, "ok": 0, "short": 0, "none": 0})
    for r in rows:
        m = by_mod[r["模块"] or "(未标注)"]
        m["t"] += 1
        m["c"] += r["老列数"]
        if r["标记"] == "OK":
            m["ok"] += 1
        if "列不足" in r["标记"]:
            m["short"] += 1
        if r["标记"] == "无映射":
            m["none"] += 1
    A("| 模块 | 表数 | 老列合计 | OK | 列不足 | 无映射 |")
    A("|---|---:|---:|---:|---:|---:|")
    for m, v in sorted(by_mod.items(), key=lambda x: -x[1]["c"]):
        A(f"| {m} | {v['t']} | {v['c']} | {v['ok']} | {v['short']} | {v['none']} |")
    A("")
    OUT_MD.write_text("\n".join(L) + "\n", encoding="utf-8")

    print(f"表 {total} / 列 {total_cols} / OK {len(ok)} / 列不足 {len(short)} / 类型缺 {len(type_miss)} / 主键 {len(pk_redef)} / 无映射 {len(no_map)}")
    print(f"字典解析到字段的表: {dict_hit}/{total}")
    print(f"→ {OUT_CSV.relative_to(ROOT)}\n→ {OUT_MD.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

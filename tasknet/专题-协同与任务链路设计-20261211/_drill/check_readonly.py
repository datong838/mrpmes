#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""只读闸：研究阶段不许改前后端源码、不许写库。

两道对比都基于首次建立的基线 `_drill/baseline.json`：
  ① 源码指纹：client/renderer/src 与 cloud/server/src 全部文件的 sha256；
  ② 数据库：mes_shard_01 的 records_data 行数、public 表数、
     pg_stat_user_tables 的 insert/update/delete 累计计数（任何写入都会变）。

用法：
  python3 check_readonly.py --init    # 首次建基线（只在 GOV-02 开工时做一次）
  python3 check_readonly.py           # 对比当前状态；有变化 → 非零退出（显性红）
"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
ROOT = BASE.parent.parent
BASELINE = HERE / "baseline.json"
SRC_DIRS = ["client/renderer/src", "cloud/server/src"]
PSQL = shutil.which("psql") or "/Users/ddt/pgenv18/bin/psql"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"


def src_hashes():
    out = {}
    for d in SRC_DIRS:
        root = ROOT / d
        if not root.is_dir():
            raise SystemExit(f"❌ 源码目录不存在：{root}")
        for f in sorted(root.rglob("*")):
            if f.is_file():
                h = hashlib.sha256(f.read_bytes()).hexdigest()
                out[str(f.relative_to(ROOT))] = h
    return out


def query(sql):
    p = subprocess.run([PSQL, DSN, "-Atc", sql], capture_output=True, text=True, timeout=60)
    if p.returncode != 0:
        raise SystemExit(f"❌ 数据库查询失败（显性红，不跳过）：{p.stderr.strip()[:300]}")
    return p.stdout.strip()


def db_snapshot():
    records = int(query("select count(*) from records_data"))
    tables = int(query(
        "select count(*) from information_schema.tables where table_schema='public'"))
    stats_txt = query(
        "select relname,coalesce(n_tup_ins,0),coalesce(n_tup_upd,0),coalesce(n_tup_del,0) "
        "from pg_stat_user_tables where schemaname='public' order by relname")
    stats = {}
    for ln in stats_txt.splitlines():
        parts = ln.split("|")
        if len(parts) == 4:
            stats[parts[0]] = [int(parts[1]), int(parts[2]), int(parts[3])]
    return {"records_data": records, "public_tables": tables, "tuple_stats": stats}


def init_baseline(baseline_path=BASELINE):
    baseline_path = Path(baseline_path)
    snap = {
        "created_at": datetime.now().replace(microsecond=0).isoformat(),
        "src": src_hashes(),
        "db": db_snapshot(),
    }
    baseline_path.write_text(json.dumps(snap, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✅ 只读基线已建立：{baseline_path.name}")
    print(f"   源码 {len(snap['src'])} 文件；records_data={snap['db']['records_data']}；"
          f"public 表={snap['db']['public_tables']}；"
          f"元组统计表={len(snap['db']['tuple_stats'])}")
    return 0


def check(baseline_path=BASELINE):
    baseline_path = Path(baseline_path)
    if not baseline_path.exists():
        print(f"❌ 基线不存在：{baseline_path}（先 --init）")
        return 2
    old = json.loads(baseline_path.read_text(encoding="utf-8"))
    new_src = src_hashes()
    old_src = old["src"]
    changed = [p for p in old_src if new_src.get(p) != old_src[p]]
    added = [p for p in new_src if p not in old_src]
    deleted = [p for p in old_src if p not in new_src]
    new_db = db_snapshot()
    old_db = old["db"]
    db_issues = []
    if new_db["records_data"] != old_db["records_data"]:
        db_issues.append(f"records_data {old_db['records_data']} → {new_db['records_data']}")
    if new_db["public_tables"] != old_db["public_tables"]:
        db_issues.append(f"public 表数 {old_db['public_tables']} → {new_db['public_tables']}")
    for t, old_v in old_db["tuple_stats"].items():
        nv = new_db["tuple_stats"].get(t)
        if nv != old_v:
            db_issues.append(f"表 {t} 写统计 {old_v} → {nv}")
    for t in new_db["tuple_stats"]:
        if t not in old_db["tuple_stats"]:
            db_issues.append(f"新增表 {t}")

    if changed or added or deleted or db_issues:
        print("❌ 只读闸未过（研究阶段禁止改源码/写库）：")
        for p in changed[:10]:
            print(f"  - 源码已改：{p}")
        for p in added[:10]:
            print(f"  - 源码新增：{p}")
        for p in deleted[:10]:
            print(f"  - 源码删除：{p}")
        for d in db_issues[:15]:
            print(f"  - 数据库变化：{d}")
        if len(changed) + len(added) + len(deleted) + len(db_issues) > 35:
            print("  …… 其余省略")
        return 1
    print(f"✅ 只读闸通过：源码 {len(new_src)} 文件指纹一致；"
          f"records_data={new_db['records_data']}；public 表={new_db['public_tables']}；"
          f"元组统计无变化")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--init", action="store_true")
    ap.add_argument("--baseline", default=str(BASELINE), help="基线文件路径（默认 _drill/baseline.json）")
    args = ap.parse_args()
    return init_baseline(args.baseline) if args.init else check(args.baseline)


if __name__ == "__main__":
    sys.exit(main())

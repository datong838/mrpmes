# -*- coding: utf-8 -*-
"""开发准备包导出：把 RAG 库里的契约/字段/任务/模块导出为开发可直接消费的制品。

产物（全部落 docs/system/新MES系统设计/开发准备包/）：
  contracts.csv        595契约总表（api_id/kind/module/status/design_ref）
  fields.csv           10047字段级定义（contract/field/type/required/comment）
  tasks.csv            595开发任务（task/module/title/design_ref/验收标准）
  modules.csv          18模块+依赖
  openapi_lite.json    契约的轻量 OpenAPI 风格汇总（service 可据此建 stub 契约）
  README.md            准备包使用说明 + 边界

只导出，不生成任何可运行产品代码。
"""
import csv
import json
from pathlib import Path

import config
import db

OUT = config.MES_DIR / "开发准备包"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    conn = db.connect()

    # 1) 契约总表
    contracts = conn.execute(
        "SELECT a.api_id,a.kind,a.module_id,a.status,a.design_ref,a.link_method,"
        "COALESCE(al.parent_module,'UNMAPPED') biz, COALESCE(al.confidence,'') conf "
        "FROM api_contracts a LEFT JOIN module_alias al ON al.alias_module=a.module_id "
        "ORDER BY biz,a.api_id").fetchall()
    with open(OUT / "contracts.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["api_id", "kind", "biz_module", "prefix_module", "map_confidence",
                    "status", "design_ref", "link_method"])
        for r in contracts:
            w.writerow([r[0], r[1], r[6], r[2], r[7], r[3], r[4], r[5]])

    # 2) 字段级
    fields = conn.execute(
        "SELECT table_name,column_name,data_type,nullable,default_val,comment,design_ref "
        "FROM data_models ORDER BY table_name,column_name").fetchall()
    with open(OUT / "fields.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["contract", "field", "type", "required", "default", "comment", "design_ref"])
        for r in fields:
            w.writerow([r[0], r[1], r[2], "N" if r[3] else "Y", r[4], r[5], r[6]])

    # 3) 任务
    tasks = conn.execute(
        "SELECT task_id,module_id,title,description,acceptance_criteria,design_ref,status "
        "FROM dev_tasks ORDER BY module_id,task_id").fetchall()
    with open(OUT / "tasks.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["task_id", "module_id", "title", "description", "acceptance_criteria", "design_ref", "status"])
        for r in tasks:
            w.writerow([r[0], r[1], r[2], r[3], r[4], r[5], r[6]])

    # 4) 模块 + 依赖
    mods = conn.execute("SELECT module_id,name,responsibility,status FROM modules ORDER BY module_id").fetchall()
    deps = conn.execute("SELECT from_module,to_module,dep_type,detail FROM module_deps").fetchall()
    with open(OUT / "modules.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["module_id", "name", "responsibility", "status"])
        for r in mods:
            w.writerow([r[0], r[1], r[2], r[3]])
    with open(OUT / "module_deps.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["from_module", "to_module", "dep_type", "detail"])
        for r in deps:
            w.writerow([r[0], r[1], r[2], r[3]])

    # 5) 轻量 OpenAPI 风格汇总（仅契约骨架，不含实现）
    paths = {}
    for r in contracts:
        api_id = r[0]
        entry = {
            "operationId": api_id,
            "tags": [r[6] or "unassigned"],
            "x-status": r[3],
            "x-designRef": r[4],
            "x-kind": r[1],
        }
        paths.setdefault("/" + api_id.replace(".", "/"), {})["post"] = entry
    lite = {
        "openapi": "3.0.0-lite",
        "info": {
            "title": "新MES 设计契约（轻量骨架）",
            "version": "MEM-0525",
            "description": ("仅设计契约骨架，供开发建 stub 与接口对账；"
                            "不是可运行实现，字段级见 fields.csv。"),
        },
        "paths": paths,
    }
    (OUT / "openapi_lite.json").write_text(json.dumps(lite, ensure_ascii=False, indent=2), encoding="utf-8")

    # 6) 统计
    from collections import Counter
    bymod = Counter(r[6] for r in contracts)
    print(f"开发准备包导出 → {OUT}")
    print(f"  contracts.csv  {len(contracts)} 行")
    print(f"  fields.csv     {len(fields)} 行")
    print(f"  tasks.csv      {len(tasks)} 行")
    print(f"  modules.csv    {len(mods)} 行 + deps {len(deps)}")
    print(f"  openapi_lite.json  {len(paths)} paths")
    print(f"  模块分布: {dict(bymod)}")
    conn.close()


if __name__ == "__main__":
    main()

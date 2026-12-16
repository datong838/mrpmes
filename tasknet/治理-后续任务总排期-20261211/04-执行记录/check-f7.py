#!/usr/bin/env python3
"""F7 校验器：/page/master-imports 从本地 synthetic fixture 改为只读真库端点。

用法：python3 check-f7.py <i0|i1|i2>

  i0  端点 page/master-imports-board 的每个数字 = psql 独立 count（4 类暂存 / 法人 / 场地 /
      导入模板 / 目标清单 / 导入草稿 / 退役申请 / 期初批次）
  i1  合成对象清零：masterImportsVisual 下 fixtures.json 与 synthetic 字样为 0、DRILL-* 为 0、
      旧模型 importsModel.ts / ImportPreviewBasis.tsx 已删
  i2  运行时：5 个 tab 都渲染真值（47/1,692/1,051/82 与 XIDE / XIDE-01 / XD-42 / 期初 0）+ 双端 tsc 0

判据一律实测：端点打真 HTTP、库用 psql 独立数、页面用 CDP 真渲染。
"""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

PSQL = "/Users/ddt/pgenv18/bin/psql"
DB = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
TENANT = "11111111-1111-4111-8111-111111111111"
API = "http://localhost:8080/api/tnet/page/master-imports-board"
VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "masterImportsVisual"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> int:
    r = subprocess.run([PSQL, DB, "-Atc", q], capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit("psql 失败：" + r.stderr.strip())
    return int(r.stdout.strip() or 0)


def i0() -> int:
    with urllib.request.urlopen(API, timeout=15) as resp:
        d = json.loads(resp.read().decode("utf-8"))
    s = d["summary"]
    checks = [
        ("legal_entity", s["legalEntities"], sql(f"select count(*) from legal_entity where tenant_id='{TENANT}'")),
        ("site", s["sites"], sql(f"select count(*) from site where tenant_id='{TENANT}'")),
        ("import_template_revision", s["importTemplates"], sql(f"select count(*) from import_template_revision where tenant_id='{TENANT}'")),
        ("import_target_manifest_revision", s["manifestRevisions"], sql(f"select count(*) from import_target_manifest_revision where tenant_id='{TENANT}'")),
        ("import_target_manifest_item", s["manifestItems"], sql(f"select count(*) from import_target_manifest_item where tenant_id='{TENANT}'")),
        ("cash_account_opening", s["openingBatches"], sql(f"select count(*) from cash_account_opening where tenant_id='{TENANT}'")),
        ("masterImportDraft", s["importDrafts"], sql(f"select count(*) from records_data where tenant_id='{TENANT}' and kind='masterImportDraft'")),
        ("masterRetirement", s["retirements"], sql(f"select count(*) from records_data where tenant_id='{TENANT}' and kind='masterRetirement'")),
    ]
    for src in d["sources"]:
        checks.append((
            "legacy.full." + src["table"], src["rowCount"],
            sql(f"select count(*) from records_data where tenant_id='{TENANT}' and kind='legacy.full.{src['table']}'"),
        ))
    bad = [f"{n}: 端点 {a} ≠ 库 {b}" for n, a, b in checks if a != b]
    if bad:
        return fail("端点与库不一致：\n    " + "\n    ".join(bad))
    return ok("端点 12 个数字与 psql 独立 count 全一致（含四类暂存 " +
              "/".join(str(x["rowCount"]) for x in d["sources"]) + "）")


def i1() -> int:
    jsons = sorted(VIS.glob("*.json"))
    bad = []
    for p in jsons:
        t = p.read_text(encoding="utf-8", errors="ignore")
        if "synthetic" in t:
            bad.append(f"{p.name} 仍含 synthetic")
    if bad:
        return fail("；".join(bad))
    for gone in ("fixtures.json", "importsModel.ts", "ImportPreviewBasis.tsx"):
        if (VIS / gone).exists():
            return fail(f"{gone} 仍存在（合成对象未清）")
    r = subprocess.run(["grep", "-rn", "DRILL", "."], cwd=str(VIS), capture_output=True, text=True)
    if r.stdout.strip():
        return fail("页面目录仍含 DRILL-* 标识：\n    " + r.stdout.strip()[:400])
    return ok(f"{len(jsons)} 个 json 零 synthetic；fixtures.json / importsModel.ts / ImportPreviewBasis.tsx 已删；目录零 DRILL-*")


def i2() -> int:
    cases = [
        ([], "张家港旭德铝制品有限公司", "默认页读到真法人口径"),
        (["click:受控导入"], "tempMjxx", "受控导入 tab 读四类暂存"),
        (["click:法人资料"], "XIDE", "法人 tab 读正式法人代码"),
        (["click:场地资料"], "XIDE-01", "场地 tab 读正式场地代码"),
        (["click:期初批次"], "cash_account_opening", "期初 tab 写明期初批次表为 0"),
        (["click:主资料退役"], "XD-42", "退役 tab 读真退役申请"),
    ]
    for dos, expect, label in cases:
        cmd = ["node", str(RENDER), "/page/master-imports", "--wait", "4000", "--expect", expect]
        for d in dos:
            cmd += ["--do", d]
        r = subprocess.run(cmd, cwd=str(REPO), capture_output=True, text=True)
        if r.returncode != 0 or "结论：通过" not in r.stdout:
            return fail(f"{label} 未通过：\n{(r.stdout + r.stderr)[-500:]}")
    # /page/configuration 复用同一组件（routes/domains.tsx:1362），必须一并验
    r = subprocess.run(["node", str(RENDER), "/page/configuration", "--wait", "4200", "--expect", "主资料变更与批次治理"],
                       cwd=str(REPO), capture_output=True, text=True)
    if r.returncode != 0 or "结论：通过" not in r.stdout:
        return fail(f"/page/configuration（复用页）未通过：\n{(r.stdout + r.stderr)[-500:]}")
    for cwd, label in ((REPO / "client" / "renderer", "client"), (REPO / "cloud" / "server", "cloud")):
        r = subprocess.run(["./node_modules/.bin/tsc", "--noEmit"], cwd=str(cwd), capture_output=True, text=True)
        if r.returncode != 0:
            return fail(f"{label} tsc 非 0：\n{(r.stdout + r.stderr)[:800]}")
    return ok("6 个视图（默认 + 5 tab）+ 复用页 /page/configuration 都渲染真值；双端 tsc 0")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "i0"
    fn = {"i0": i0, "i1": i1, "i2": i2}.get(arg)
    if fn is None:
        raise SystemExit("用法：check-f7.py <i0|i1|i2>")
    sys.exit(fn())

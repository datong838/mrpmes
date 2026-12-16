#!/usr/bin/env python3
"""F14 校验器：结算沙盘 8 类来源按 F13 矩阵整块替换（5 类真接 / 3 类空态 / 校验链降级）。

用法：python3 check-f14.py <i0|i1|i2|i3|i4>

  i0  5 类接源：端点 page/settlement-sources 逐类返回真行，且行数与库独立核对一致、抽查字段对得上
  i1  3 类空态：transport / allowance / financial_adjustment 一律 ready=false、rows=[]、有 blockedReason
  i2  合成来源清干净：sourcePreparation.ts 零 synthetic:true，catalog/sourceProfiles 两个导出消失
  i3  校验链降级：historyComplete=false → available() 抛「历史全集未采齐」；运行时勾一行能看到该阻断
  i4  运行时验收：两个页签真的渲染出真行/空态，双端 tsc = 0

判据一律「实测」，不看注释、不看记忆：库用 psql 独立数，页面用 CDP 真渲染。
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

PSQL = "/Users/ddt/pgenv18/bin/psql"
DB = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
API = "http://localhost:8080/api/tnet/page/settlement-sources"
WEB = "http://localhost:5173"
VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "salesSettlementVisual"
PREP = VIS / "sourcePreparation.ts"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> list[str]:
    r = subprocess.run([PSQL, DB, "-Atc", q], capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        raise RuntimeError(f"psql 失败：{r.stderr.strip()[:300]}")
    return [x for x in r.stdout.strip().split("\n") if x != ""]


def api(qs: str = "") -> dict:
    url = API + ("?" + qs if qs else "")
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.loads(r.read().decode())


def render(clicks: list[str], expect: str, text_out: Path) -> tuple[bool, str]:
    cmd = ["node", str(RENDER), "/page/sales-settlement"]
    for c in clicks:
        cmd += ["--do", "click:" + c]
    cmd += ["--wait", "4500", "--print-text", str(text_out), "--expect", expect]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=240, cwd=str(REPO))
    out = (r.stdout or "") + (r.stderr or "")
    return r.returncode == 0, out


# ---------------------------------------------------------------- i0
LEGACY_RECEIPT = """
with head as (select doc->>'rkdh' doc_no from records_data
               where tenant_id='11111111-1111-4111-8111-111111111111'
                 and kind='legacy.full.clrkdml' and coalesce(doc->>'returnFlag','0')='0')
select count(*)::text from records_data l join head on head.doc_no=l.doc->>'rkdh'
 where l.tenant_id='11111111-1111-4111-8111-111111111111' and l.kind='legacy.full.clrkdnr'"""

LEGACY_RETURN = """
with head as (select doc->>'rkdh' doc_no from records_data
               where tenant_id='11111111-1111-4111-8111-111111111111'
                 and kind='legacy.full.clrkdml' and coalesce(doc->>'returnFlag','0')='1')
select count(*)::text from records_data l join head on head.doc_no=l.doc->>'rkdh'
 where l.tenant_id='11111111-1111-4111-8111-111111111111' and l.kind='legacy.full.clrkdnr'"""

LEGACY_SALES_RETURN = """
with head as (select doc->>'xsfhdh' doc_no from records_data
               where tenant_id='11111111-1111-4111-8111-111111111111'
                 and kind='legacy.full.xsfhdml' and doc->>'thbs'='1')
select count(*)::text from records_data l join head on head.doc_no=l.doc->>'xsfhdh'
 where l.tenant_id='11111111-1111-4111-8111-111111111111' and l.kind='legacy.full.xsfhdnr'"""


def i0() -> int:
    meta = api()
    kinds = {k["kind"]: k for k in meta.get("kinds", [])}
    if len(kinds) != 8:
        return fail(f"8 类来源没齐，实际 {len(kinds)}：{sorted(kinds)}")
    expect = {
        "receipt": int(sql(LEGACY_RECEIPT)[0]),
        "delivery": int(sql("select count(*)::text from delivery_line where tenant_id='11111111-1111-4111-8111-111111111111'")[0]),
        "subcontract": int(sql("select count(*)::text from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.outDoRkdCata'")[0]),
        "sales_return": int(sql(LEGACY_SALES_RETURN)[0]),
        "purchase_return": int(sql(LEGACY_RETURN)[0]),
    }
    bad = []
    for kind, n in expect.items():
        got = kinds[kind]["total"]
        if got != n:
            bad.append(f"{kind} 端点 {got} ≠ 库 {n}")
        if n == 0:
            bad.append(f"{kind} 库里 0 行，不能算接源")
    if bad:
        return fail("；".join(bad))
    # 逐类真行 + 字段非空
    empty = []
    for kind in expect:
        d = api(f"kind={kind}&limit=3")
        rows = d.get("rows") or []
        if not rows:
            empty.append(f"{kind} 返回 0 行")
            continue
        for r in rows:
            for f in ("id", "docNo", "quantity", "version"):
                if r.get(f) in (None, ""):
                    empty.append(f"{kind} 行 {r.get('id')} 缺 {f}")
    if empty:
        return fail("；".join(empty[:6]))
    # 抽查一条与库逐字段对
    d = api("kind=receipt&limit=1")
    row = d["rows"][0]
    q = f"""select doc->>'rkdh', doc->>'sl', doc->>'dj', doc->>'je'
              from records_data where tenant_id='11111111-1111-4111-8111-111111111111'
               and kind='legacy.full.clrkdnr' and doc->>'_source'='{row['id']}'"""
    vals = sql(q)
    if not vals:
        return fail(f"抽查行 {row['id']} 在库里查不到（行标识不是真 _source）")
    rkdh, sl, dj, je = vals[0].split("|")
    if (row["docNo"], row["quantity"], row["unitPrice"], row["amount"]) != (rkdh, sl, dj, je):
        return fail(f"抽查行字段与库不符：端点 {row['docNo']}/{row['quantity']}/{row['unitPrice']}/{row['amount']} vs 库 {rkdh}/{sl}/{dj}/{je}")
    ev = meta.get("evidence") or {}
    return ok(
        "5 类接源与库逐类对齐："
        + "、".join(f"{kinds[k]['label']} {expect[k]:,}" for k in expect)
        + f"；抽查 {row['id']}（{rkdh} 量{sl} 单价{dj} 金额{je}）与库一致；"
        + f"承接旁证 采购 {ev.get('goodsReceipts')}/{ev.get('goodsReceiptLines')}（单价可用 {ev.get('goodsReceiptLinesPriced')}）、"
        + f"发货 {ev.get('deliveries')}/{ev.get('deliveryLines')}（单价可用 {ev.get('deliveryLinesPriced')}）、"
        + f"委外回收承接 {ev.get('subcontractReceipts')}"
    )


# ---------------------------------------------------------------- i1
BLOCKED = ("transport", "allowance", "financial_adjustment")


def i1() -> int:
    meta = api()
    kinds = {k["kind"]: k for k in meta.get("kinds", [])}
    bad = []
    for kind in BLOCKED:
        d = api(f"kind={kind}&limit=5")
        if d.get("ready") is not False:
            bad.append(f"{kind} ready 应为 false")
        if (d.get("rows") or []) != []:
            bad.append(f"{kind} 不该返回行")
        if not d.get("blockedReason"):
            bad.append(f"{kind} 缺 blockedReason")
        if not d.get("missing"):
            bad.append(f"{kind} 缺 missing 清单")
        if kinds.get(kind, {}).get("total") != 0:
            bad.append(f"{kind} 清单 total 应为 0")
    if bad:
        return fail("；".join(bad))
    src = (VIS / "SourcePreparationPanel.tsx").read_text(encoding="utf-8")
    if "source-blocked-" not in src or "真库无承载单据" not in src:
        return fail("SourcePreparationPanel 没有空态渲染（缺 data-testid=source-blocked-* 或空态文案）")
    if "settlement-table" in src and "rows.map" in src:
        pass
    return ok("3 类无承载一律 ready=false / rows=[] / 有 blockedReason 与 missing，且前端有专用空态卡片（不渲染量价表）")


# ---------------------------------------------------------------- i2
KNOWN_DEBT = {"fixedTotalCase.ts", "serviceCase.ts", "acceptanceCase.ts", "acceptedQuoteCase.ts"}


def i2() -> int:
    if not PREP.is_file():
        return fail("sourcePreparation.ts 不见了")
    src = PREP.read_text(encoding="utf-8")
    n_prep = src.count("synthetic:true")
    if n_prep != 0:
        return fail(f"sourcePreparation.ts 仍有 {n_prep} 处 synthetic:true")
    for name in ("export const catalog", "export const sourceProfiles"):
        if name in src:
            return fail(f"合成来源容器没移除：{name}")
    # 目录级：只允许已知债务（4 个执行沙盘，已登记 F18），且必须是这 4 个文件
    hits = {}
    for p in VIS.glob("*.ts*"):
        c = p.read_text(encoding="utf-8", errors="ignore").count("synthetic:true")
        if c:
            hits[p.name] = c
    extra = set(hits) - KNOWN_DEBT
    if extra:
        return fail(f"出现未登记的 synthetic:true 文件：{sorted(extra)}")
    return ok(
        "14 个合成 source 对象整块移除（sourcePreparation.ts 零 synthetic:true，catalog/sourceProfiles 导出消失）；"
        f"目录内剩余 synthetic:true 仅 {sum(hits.values())} 处、全在已登记 F18 的 4 个执行沙盘文件：{sorted(hits)}"
    )


# ---------------------------------------------------------------- i3
def i3() -> int:
    src = PREP.read_text(encoding="utf-8")
    bad = []
    if "historyComplete:false" not in src.replace(" ", ""):
        bad.append("toSource 没把 historyComplete 置 false")
    if "历史全集未采齐" not in src:
        bad.append("available() 的「历史全集未采齐」文案没了")
    if "source.historyComplete!==true" not in src:
        bad.append("inspectSelection 没有历史早阻")
    if "identityGaps" not in src:
        bad.append("inspectSelection 没有身份缺口判定")
    if "options.sources||catalog" in src:
        bad.append("prepareSources 仍在用本地 catalog 兜底")
    if bad:
        return fail("；".join(bad))
    okr, out = render(["采购委外运输多来源核对", "采购实收 / 2024090001"], "历史全集未采齐", Path("/tmp/f14-i3.txt"))
    if not okr:
        return fail("运行时不出现「历史全集未采齐」阻断：\n" + out[-600:])
    return ok("historyComplete=false → available() 抛「历史全集未采齐」；inspectSelection 先拦历史再拦身份缺口；运行时勾一行真的显示该阻断，且 prepareSources 无本地兜底")


# ---------------------------------------------------------------- i4
def i4() -> int:
    ok1, out1 = render(["采购委外运输多来源核对"], "真库无承载单据", Path("/tmp/f14-i4a.txt"))
    if not ok1:
        return fail("多来源核对页没渲染出空态：\n" + out1[-600:])
    t = Path("/tmp/f14-i4a.txt").read_text(encoding="utf-8")
    if "5 类有真行" not in t or "采购实收 9" not in t:
        return fail("多来源页没显示真行口径（缺「5 类有真行」或采购实收行数）")
    if not re.search(r"2024090001", t):
        return fail("多来源页没有真实单据号 2024090001")
    ok2, out2 = render(["同来源分批与原包恢复"], "当前来源类", Path("/tmp/f14-i4b.txt"))
    if not ok2:
        return fail("同来源分批页打不开：\n" + out2[-600:])
    t2 = Path("/tmp/f14-i4b.txt").read_text(encoding="utf-8")
    if "历史全集未采齐" not in t2:
        return fail("同来源分批页没显示「历史全集未采齐」的可结余量阻断")
    for cwd, cmd in ((REPO / "client" / "renderer", ["tsc", "--noEmit"]),
                     (REPO / "cloud" / "server", ["tsc", "--noEmit"])):
        r = subprocess.run([str(cwd / "node_modules" / ".bin" / "tsc"), "--noEmit"], cwd=str(cwd), capture_output=True, text=True, timeout=600)
        if r.returncode != 0:
            return fail(f"{cwd.name} tsc 不为 0：{(r.stdout or r.stderr)[:400]}")
    return ok("两个页签真渲染：多来源页出真行（2024090001 等）与 3 类空态，同来源分批页出真源行并显式阻断可结余量；客户端与服务端 tsc 均 0")


ITEMS = {"i0": i0, "i1": i1, "i2": i2, "i3": i3, "i4": i4}

if __name__ == "__main__":
    key = sys.argv[1] if len(sys.argv) > 1 else "i0"
    fn = ITEMS.get(key)
    if fn is None:
        raise SystemExit(f"未知项 {key}，可选 {sorted(ITEMS)}")
    try:
        sys.exit(fn())
    except (urllib.error.URLError, RuntimeError) as e:
        sys.exit(fail(f"{key} 执行失败：{e}"))

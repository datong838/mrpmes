#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""911 唯一键冲突决策包（只读，不写任何业务表）

为什么需要它：36 张阻塞表卡在唯一键冲突上，这属于「数据归属」决策，不是脚本 bug。
本脚本把冲突量化到「哪个唯一键、多少组、多少行多余、样例值」，让业务一次拍板。

做法：
  1) 逐表按窗口切片调用 load_911.mjs --dry-run --conflict-raw（本机内存只够 ~6 万行/进程）
  2) 把各窗口的「键值→次数」合并，统计每个唯一键的撞键组数与多余行数
  3) 输出 CSV + Markdown 决策表

纪律：
  - 只跑 --dry-run，绝不写库
  - 撞键统计不做抽样外推：所有窗口全量合并后才算数
  - 不给业务结论下判断，只给「三选一」的量化后果
"""
import argparse
import collections
import csv
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
LOADER = os.path.join(ROOT, "tasknet/scripts/load_911.mjs")
LEDGER = os.path.join(ROOT, "tasknet/911-承接验证台账.csv")
MODEL = os.path.join(ROOT, "cloud/db/baseline-161/model-proposal.json")

WINDOW = 20000
HEAP = 1024


def run_window(table, offset, limit, raw_path, log_path, seq_state):
    cmd = [
        "node", LOADER,
        "--tables", table,
        "--offset", str(offset),
        "--limit", str(limit),
        "--dry-run",
        "--fk-policy", "placeholder",
        "--conflict-raw", raw_path,
        "--conflict-csv", os.path.join(os.path.dirname(raw_path), "_win.csv"),
        "--seq-state", seq_state,
    ]
    env = dict(os.environ)
    env["NODE_OPTIONS"] = f"--max-old-space-size={HEAP}"
    env.setdefault("DATABASE_URL", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
    env.setdefault("TENANT_ID", "11111111-1111-4111-8111-111111111111")
    with open(log_path, "w", encoding="utf-8") as lf:
        r = subprocess.run(cmd, cwd=ROOT, env=env, stdout=lf, stderr=subprocess.STDOUT)
    return r.returncode


PLACEHOLDER = {"——", "-", "—", "", "N/A", "/", "--"}
PLACEHOLDER_LEDGER = os.path.join(ROOT, "tasknet/911-占位主数据台账.csv")


def placeholder_uuids():
    """占位主数据台账里登记过的 UUID → (目标表, 占位代码)"""
    ph = {}
    if not os.path.exists(PLACEHOLDER_LEDGER):
        return ph
    with open(PLACEHOLDER_LEDGER, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            u = (r.get("UUID") or "").strip()
            if u:
                ph[u] = (r.get("目标表", ""), r.get("占位代码", ""))
    return ph


def placeholder_scan(raw, ph):
    """按 (实体表, 唯一键) 统计：键里有多少行含占位父键，以及哪个列位是占位"""
    stat = collections.defaultdict(lambda: {"rows": 0, "ph": 0, "pos": collections.defaultdict(set)})
    for line in open(raw, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) != 5:
            continue
        src, ent, cols, key, n = p
        n = int(n)
        parts = key.split(chr(1))
        s = stat[(ent, cols)]
        s["rows"] += n
        hit = False
        for i, v in enumerate(parts):
            if v in ph:
                s["pos"][i].add(v)
                hit = True
        if hit:
            s["ph"] += n
    return stat


def col_profile(raw, want_srcs, want_ent):
    """某实体表的「业务键最后一列」取值分布；want_srcs 可为单表名或「；」分隔的多表名"""
    want = set(want_srcs.split("；")) if isinstance(want_srcs, str) else set(want_srcs)
    counter = collections.Counter()
    for line in open(raw, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) != 5:
            continue
        src, ent, cols, key, n = p
        if src in want and ent == want_ent:
            counter[key.split(chr(1))[-1]] += int(n)
    return counter


def main():
    global HEAP
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/conf911")
    ap.add_argument("--out-csv", default=os.path.join(ROOT, "tasknet/911-冲突决策包.csv"))
    ap.add_argument("--out-md", default=os.path.join(ROOT, "tasknet/911-冲突决策包.md"))
    ap.add_argument("--window", type=int, default=WINDOW)
    ap.add_argument("--heap", type=int, default=HEAP)
    ap.add_argument("--from-raw", action="store_true",
                    help="跳过跑数，直接用已有 raw.tsv 重渲染（改报告格式时用，几分钟变几秒）")
    args = ap.parse_args()
    HEAP = args.heap
    os.makedirs(args.work, exist_ok=True)
    raw = os.path.join(args.work, "raw.tsv")
    if os.path.exists(raw) and not args.from_raw:
        os.remove(raw)   # --from-raw 时必须保留，否则复用分支永远走不到

    with open(LEDGER, encoding="utf-8-sig") as f:
        blocked = [r for r in csv.DictReader(f) if r["状态"] == "待业务确认"]

    model = json.load(open(MODEL, encoding="utf-8"))
    tables = {t["name"]: t for t in model["tables"]}

    # 窗口切片跑数
    plan = []
    for r in blocked:
        total = int(r["全量源行数"] or 0)
        if total == 0:
            plan.append((r["老表"], 0, 0))
            continue
        for off in range(0, total, args.window):
            plan.append((r["老表"], off, min(args.window, total - off)))
    fails = []
    if args.from_raw and os.path.exists(raw):
        plan = []          # 复用已有原始计数，不重跑
        print(f"复用 {raw}（{os.path.getsize(raw)/1e6:.1f} MB），跳过跑数", flush=True)
    print(f"待跑窗口 {len(plan)} 个（{len(blocked)} 张表，窗口 {args.window} 行）", flush=True)
    seq_state = {}
    for i, (t, off, lim) in enumerate(plan, 1):
        if t not in seq_state:
            # 每张表首次进入时清空行号状态，窗口之间必须续接（坑 66）
            p = os.path.join(args.work, f"seq_{t}.json")
            if os.path.exists(p):
                os.remove(p)
            seq_state[t] = p
        if lim == 0:
            continue
        rc = run_window(t, off, lim, raw, os.path.join(args.work, f"{t}_{off}.log"), seq_state[t])
        if rc != 0:
            fails.append((t, off, rc))
            print(f"  [{i}/{len(plan)}] {t}@{off} 退出码 {rc}", flush=True)
        elif i % 10 == 0 or i == len(plan):
            print(f"  [{i}/{len(plan)}] {t}@{off} ok", flush=True)

    # 合并
    # 关键：唯一键是「实体表级」约束，冲突发生在所有来源表之间。
    # 必须按 (实体表, 唯一键列) 聚合；按 (老表, 实体表, 列) 聚合会漏掉跨表撞键
    # ——product_spec_revision 单表内部 0 重复，却被 9 张老表同时写入，一撞就是 9 次。
    agg = collections.defaultdict(lambda: collections.Counter())
    srcmap = collections.defaultdict(set)
    if os.path.exists(raw):
        with open(raw, encoding="utf-8") as f:
            for line in f:
                parts = line.rstrip("\n").split("\t")
                if len(parts) != 5:
                    continue
                src, ent, cols, key, n = parts
                agg[(ent, cols)][key] += int(n)
                srcmap[(ent, cols)].add(src)

    rows = []
    for (ent, cols), counter in agg.items():
        srcs = sorted(srcmap[(ent, cols)])
        dups = [(k, n) for k, n in counter.items() if n > 1]
        if not dups:
            continue
        dups.sort(key=lambda x: -x[1])
        sample = " ； ".join(f"{k.replace(chr(1), ' | ')} ×{n}" for k, n in dups[:3])
        involved = sum(n for _, n in dups)
        # 性质判定：单组包揽全部重复行，通常不是"业务重号"而是父键缺失（多行落到同一占位父记录）
        if len(dups) == 1 and dups[0][1] == involved:
            nature = "疑似父键全落同一占位（需业务给父键）"
        elif "revision_no" in cols:
            nature = "版本号全为同一值（需定版本口径）"
        elif "lot_no" in cols:
            nature = "批次号跨对象重号（需定批次唯一口径）"
        elif "code" in cols:
            nature = "主数据代码重号（需定权威来源）"
        else:
            nature = "业务重号（需定权威来源）"
        rows.append({
            "老表": "；".join(srcs) if len(srcs) <= 4 else f"{srcs[0]} 等 {len(srcs)} 张",
            "来源表数": len(srcs),
            "来源表": "；".join(srcs),
            "实体表": ent,
            "唯一键": cols,
            "键总数": len(counter),
            "撞键组数": len(dups),
            "涉及行数": sum(n for _, n in dups),
            "多余行数": sum(n - 1 for _, n in dups),
            "最大重复次数": dups[0][1],
            "冲突性质": nature,
            "样例": sample,
        })
    rows.sort(key=lambda x: -x["多余行数"])

    with open(args.out_csv, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["老表"])
        w.writeheader()
        for r in rows:
            w.writerow(r)

    # Markdown 决策表
    total_extra = sum(r["多余行数"] for r in rows)
    by_entity = collections.Counter()
    for r in rows:
        by_entity[r["实体表"]] += r["多余行数"]
    L = ["# 911 唯一键冲突决策包（只读产出）", ""]
    L.append("> 数据来源：36 张阻塞表全量 dry-run（窗口切片全量合并，未抽样），库未写入任何行。")
    L.append("> 统计口径：**实体表级唯一键**。唯一键是表级约束，冲突发生在全部来源表之间，因此按 `(实体表, 唯一键)` 聚合，")
    L.append("> 不按「老表」拆开——否则跨表撞键会被漏掉（`product_spec_revision` 单表内部 0 重复，却被 9 张表同时写入，一撞 9 次）。")
    L.append("> 生成器：`tasknet/scripts/gen_911_conflict_pack.py`（可重跑覆盖，`--from-raw` 秒级重渲染）")
    L.append("")
    L.append(f"- 冲突唯一键组合：**{len(rows)}** 组")
    L.append(f"- 撞键组数：**{sum(r['撞键组数'] for r in rows):,}** 组")
    L.append(f"- 多余行数（超出唯一键允许的行）：**{total_extra:,}** 行")
    if fails:
        L.append(f"- ⚠️ 有 {len(fails)} 个窗口未跑成功，数字可能偏低：{fails[:5]}")
    L.append("")
    L.append("## 1. 按实体表汇总")
    L.append("")
    L.append("| 实体表 | 唯一键 | 来源表数 | 撞键组 | 多余行数 |")
    L.append("|---|---|---:|---:|---:|")
    for r in rows:
        L.append(f"| {r['实体表']} | `{r['唯一键']}` | {r['来源表数']} | {r['撞键组数']:,} | {r['多余行数']:,} |")
    L.append("")
    L.append("## 2. 逐键明细")
    L.append("")
    L.append("| 实体表 | 唯一键 | 来源表 | 撞键组 | 多余行 | 最大重复 | 冲突性质 |")
    L.append("|---|---|---|---:|---:|---:|---|")
    for r in rows[:30]:
        L.append(f"| {r['实体表']} | `{r['唯一键']}` | {r['老表']} | {r['撞键组数']:,} | "
                 f"{r['多余行数']:,} | {r['最大重复次数']} | {r['冲突性质']} |")
    L.append("")
    # ---- 性质判定：区分「映射错」与「真重复」 ----
    by_nature = collections.Counter()
    extra_by_nature = collections.Counter()
    for r in rows:
        by_nature[r["冲突性质"]] += 1
        extra_by_nature[r["冲突性质"]] += r["多余行数"]
    L.append("## 3. 性质判定：哪些是「数据脏」，哪些是「口径错配」")
    L.append("")
    _verdict = {
        "批次号跨对象重号（需定批次唯一口径）": "❌ 不能，先修字段语义",
        "主数据代码重号（需定权威来源）": "❌ 不能，先修列映射",
        "版本号全为同一值（需定版本口径）": "❌ 不能，先修版本语义",
        "业务重号（需定权威来源）": "✅ 可以",
        "疑似父键全落同一占位（需业务给父键）": "❌ 不能，先补父键",
    }
    _cant = sum(extra_by_nature[k] for k in _verdict if _verdict[k].startswith("❌"))
    L.append(f"拍板前必须先看这一节：{total_extra:,} 条多余行里，**{_cant:,} 条（{_cant/total_extra*100:.0f}%）"
             "不是重复数据，是字段语义套错了**，用去重解决只会把数据做错。")
    L.append("")
    L.append("| 冲突性质 | 组数 | 多余行 | 能否直接用下面的三选一 |")
    L.append("|---|---:|---:|---|")
    for nature, cnt in by_nature.most_common():
        L.append(f"| {nature} | {cnt} | {extra_by_nature[nature]:,} | {_verdict.get(nature, '待判断')} |")
    L.append("")

    if os.path.exists(raw):
        # 3.0 父键占位率——最根本的原因，放最前
        ph_uuid = placeholder_uuids()
        if ph_uuid:
            scan = placeholder_scan(raw, ph_uuid)
            L.append("### 3.0 ⚠️ 父键占位率：这才是撞键的总根源")
            L.append("")
            L.append(f"占位主数据台账登记了 **{len(ph_uuid):,}** 个占位 UUID。逐表核对唯一键的每一段：")
            L.append("")
            L.append("| 实体表 | 键行数 | 含占位行 | 占比 | 占位列（不同取值数） |")
            L.append("|---|---:|---:|---:|---|")
            dirty = [(k, v) for k, v in scan.items() if v["ph"]]
            clean = [(k, v) for k, v in scan.items() if not v["ph"]]
            for (ent, cols), s in sorted(dirty, key=lambda x: (-x[1]["ph"] / x[1]["rows"], -x[1]["rows"])):
                cl = cols.split("+")
                desc = "、".join(f"`{cl[i]}`（{len(s['pos'][i])} 种）" for i in sorted(s["pos"]))
                L.append(f"| {ent} | {s['rows']:,} | {s['ph']:,} | {s['ph']/s['rows']*100:.0f}% | {desc} |")
            L.append("")
            if clean:
                L.append(f"父键干净（0% 占位）的表：{'、'.join(sorted({k[0] for k, _ in clean}))}")
                L.append("")
            L.append("> **怎么读**：占比 100% 意味着该表唯一键里有个维度**全表只有一个值**（占位锚点）。")
            L.append("> 一个恒定值放进唯一键，等于这个维度不参与去重——表看起来「撞键」，实际是**父键没建成**。")
            L.append(">")
            L.append("> 典型：`product_spec_revision.spec_id` 全表只有 1 种取值（`LEGACY_DEFAULT_product_spec`），")
            L.append("> `material_lot.site_id`、`sales_order.site_id`、`production_order.site_id` 同理，全部指向 `LEGACY_DEFAULT_site`。")
            L.append("> 而演练库 `site` 表实有 **0 行**（台账记「未落地」）——这些外键指向的是不存在的行。")
            L.append(">")
            L.append("> **因此：先补主数据，再谈唯一键。顺序反了，选 A/B/C 都是错的。**")
            L.append("")

        # 3.1 批次号
        lot_rows = [r for r in rows if "lot_no" in r["唯一键"]]
        if lot_rows:
            L.append("### 3.1 `material_lot`：7 张表把不同语义的编号都当成 `lot_no`")
            L.append("")
            L.append("| 老表 | 源行数 | 不同 lot_no | 行/键 | 空占位行 | 最高频取值 |")
            L.append("|---|---:|---:|---:|---:|---|")
            for r in sorted(lot_rows, key=lambda x: -x["多余行数"]):
                for src in r["来源表"].split("；"):
                    cp = col_profile(raw, src, r["实体表"])
                    if not cp:
                        continue
                    rows_n = sum(cp.values())
                    keys_n = len(cp)
                    ph = sum(v for k, v in cp.items() if k.strip() in PLACEHOLDER)
                    top_k, top_n = cp.most_common(1)[0]
                    L.append(f"| {src} | {rows_n:,} | {keys_n:,} | {rows_n/keys_n:.1f} | {ph:,} | `{top_k[:20]}` ×{top_n} |")
            L.append("")
            L.append("> 读法：「行/键」若在几十到几百，说明该列在源表里根本不是唯一标识。")
            L.append("> `produceFinishDetails` 的 `20260206B` 是日期+班次，不是批次实体；")
            L.append("> `outDoRk/outDoCk` 的 `20251218D` 是出库批次号；`clshdnr` 的 `XD-RS005-NG-1` 是模具/产品编号形态。")
            L.append("> **7 张表各用各的编号语义灌同一张 `material_lot`，这才是撞键的根因——不是数据重，是口径不统一。**")
            L.append("")

        # 3.2 主数据代码
        code_rows = [r for r in rows if r["唯一键"].endswith("code") and r["实体表"] == "product_spec"]
        if code_rows:
            L.append("### 3.2 `product_spec`：`khddnr.code` 的取值是规格代号，不是物料编码")
            L.append("")
            for r in code_rows:
                for src in r["来源表"].split("；"):
                    cp = col_profile(raw, src, r["实体表"])
                    if not cp:
                        continue
                    tops = "、".join(f"`{k[:12]}`×{v}" for k, v in cp.most_common(5))
                    L.append(f"- `{src}` → `product_spec`：不同 code **{len(cp):,}** 个，取值 TOP5 = {tops}")
            L.append("")
            L.append("> 若取值形如 `0102` / `A` / `0101` / `B`，这是**规格/等级代号**而非物料编码，")
            L.append("> 属列映射错误。强行灌入会凭空造出上万条伪产品规格。**应先从映射表剔除该列**，而不是去重。")
            L.append(">")
            L.append("> 注意区分：`wlPmNo` 的取值是 `XD-01-0296` 形态（真物料编码），可作为 `product_spec` 的权威来源候选；`khddnr` 则完全不可用。")
            L.append("")

        # 3.3 版本号
        rev_rows = [r for r in rows if "revision_no" in r["唯一键"]]
        if rev_rows:
            L.append("### 3.3 `product_spec_revision`：老数据没有「版本」概念，9 张表各写一条 `revision_no=1`")
            L.append("")
            L.append("| 老表 | 源行数 | 不同 revision_no | 行/键 |")
            L.append("|---|---:|---:|---:|")
            for r in sorted(rev_rows, key=lambda x: -x["多余行数"]):
                for src in r["来源表"].split("；"):
                    cp = col_profile(raw, src, r["实体表"])
                    if not cp:
                        continue
                    L.append(f"| {src} | {sum(cp.values()):,} | {len(cp):,} | {sum(cp.values())/len(cp):.1f} |")
            L.append("")
            L.append("> 根因：`revision_no` 在 911 契约里是「版本序号」，但老系统没有版本管理，所有行都是 1。")
            L.append("> 9 张表都为同一 `spec_id` 生成一条 `revision_no=1`，于是每张表贡献一条、撞 8 次。")
            L.append("> **这不是重复数据，是「版本」这一维度在源数据里不存在。**")
            L.append("")

        # 3.4 占位父键
        ph_rows = [r for r in rows if "占位" in r["冲突性质"]]
        if ph_rows:
            L.append("### 3.4 占位父键：这几组按三选一去重会直接丢数据")
            L.append("")
            L.append("| 实体表 | 来源表 | 撞键组 | 涉及行 | 最大重复 |")
            L.append("|---|---|---:|---:|---:|")
            for r in sorted(ph_rows, key=lambda x: -x["多余行数"]):
                L.append(f"| {r['实体表']} | {r['老表']} | {r['撞键组数']} | {r['涉及行数']:,} | {r['最大重复次数']} |")
            L.append("")
            L.append("> 特征：撞键组往往只有 1 组，且「最大重复 ≈ 涉及行数」——即**所有行挤在同一个键上**。")
            L.append("> 这不是业务重号，是父键（员工 / 工单 / 库存流水）在映射时没解析到真实记录，全落到了同一个占位锚点。")
            L.append("> ⚠️ **若按 A/C 去重，这些行会被压成 1 条。必须先补真实父键，不能去重。**")
            L.append("")

    L.append("## 4. 通用三选一（仅适用于「业务重号」那一类）")
    L.append("")
    L.append("| 口径 | 做法 | 优点 | 代价 |")
    L.append("|---|---|---|---|")
    L.append("| **A 指定权威来源** | 每个唯一键选一张权威老表，其余老表同键行转旁表 | 业务干净，符合 911 唯一性设计，⑥ 无需去重 | 需逐键确认谁是权威（部分键需业务判断） |")
    L.append("| **B 加区分键** | 唯一键补「来源」维度（如 `lot_no` → `lot_no#源表`） | 数据 1 行不丢 | 需改 911 冻结契约的唯一键定义（**不建议**）；或产生业务重复版本，⑥ 要去重 |")
    L.append("| **C 转旁表** | 冲突行整体退到 `legacy.attribute`，实体表只留第一行 | 最稳、改动最小 | 丢结构化查询能力，等业务确认后要二次搬 |")
    L.append("")
    L.append("> 说明：B 的「改唯一键」会动冻结契约，按你定的口径不做；如需保真只能走「加来源维度到业务键」并在 ⑥ 去重，成本最高。")
    L.append("")

    # ---- 5. 按老表归属：36 张阻塞表各自牵连哪个实体表 ----
    if os.path.exists(raw):
        src_attr = collections.defaultdict(collections.Counter)
        for line in open(raw, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if len(p) != 5:
                continue
            src, ent, cols, key, n = p
            src_attr[src][(ent, cols)] += int(n)
        extra_of = {(r["实体表"], r["唯一键"]): r["多余行数"] for r in rows}
        L.append("## 5. 按老表归属：每张阻塞表牵连哪个实体表")
        L.append("")
        L.append("| 老表 | 主写实体表 | 该表源行数 | 该实体表多余行（全来源合计） |")
        L.append("|---|---|---:|---:|")
        flat = []
        for src, ents in src_attr.items():
            tot = sum(ents.values())
            main_ent, _ = ents.most_common(1)[0]
            flat.append((tot, src, main_ent[0], extra_of.get(main_ent, 0), len(ents)))
        for tot, src, ent, extra, nent in sorted(flat, reverse=True):
            suffix = f" 等 {nent} 张" if nent > 1 else ""
            L.append(f"| {src} | {ent}{suffix} | {tot:,} | {extra:,} |")
        L.append("")
        L.append("> 「该实体表多余行」是全来源合计，不能按行精确拆分到单张老表——跨表撞键是按唯一键整体计的。")
        L.append("")
    with open(args.out_md, "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")
    print(f"决策包：{args.out_csv}（{len(rows)} 行）、{args.out_md}")
    print(f"多余行合计 {total_extra:,}")


if __name__ == "__main__":
    main()

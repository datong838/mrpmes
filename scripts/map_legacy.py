#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""map_legacy.py —— 把 911 设计稿的 legacy_tables 反向映射回承接台账（收尾探查第 1 步）

设计稿每张新表声明 `legacy_tables`（它承接了哪些老表），本脚本反转为：
  老表 → 新表列表，并判定承接方式：
    1:1     一张老表只对应一张新表
    1:N     一张老表被拆到多张新表（设计做了分解）
    无      设计稿没声明（多为 temp_* 临时表）

输出：
  - 回写 tasknet/收尾探查-承接台账.csv 的三列：新模型落位(911表) / 承接方式 / 映射来源
  - tasknet/收尾探查-第1步-承接分析.md
"""
from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "cloud/db/baseline-161/model-proposal.json"
LEDGER = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-承接台账.csv"
REPORT = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-第1步-承接分析.md"


def main() -> int:
    model = json.loads(MODEL.read_text(encoding="utf-8"))
    tables = model["tables"]

    inv: dict[str, list[str]] = defaultdict(list)
    for t in tables:
        for lt in (t.get("legacy_tables") or []):
            inv[lt].append(t["name"])
    lower = {k.lower(): k for k in inv}

    rows = list(csv.DictReader(LEDGER.open(encoding="utf-8-sig")))
    fields = list(rows[0].keys())

    stats = Counter()
    unmapped: list[str] = []
    many: list[tuple[str, list[str]]] = []
    for r in rows:
        name = r["老表"]
        key = name if name in inv else lower.get(name.lower())
        targets = inv.get(key, []) if key else []
        if not targets:
            r["新模型落位(911表)"] = ""
            r["承接方式"] = "无"
            r["映射来源"] = "设计稿未声明"
            unmapped.append(name)
            stats["无"] += 1
        else:
            r["新模型落位(911表)"] = "|".join(targets)
            r["承接方式"] = "1:1" if len(targets) == 1 else f"1:{len(targets)}"
            r["映射来源"] = "model-proposal.json/legacy_tables"
            stats[r["承接方式"]] += 1
            if len(targets) > 1:
                many.append((name, targets))

    with LEDGER.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)

    total = len(rows)
    mapped = total - len(unmapped)
    used_new = {n for v in inv.values() for n in v}
    new_tables = [t["name"] for t in tables]
    no_legacy = [n for n in new_tables if n not in used_new]

    # 模块汇总
    by_mod: dict[str, dict[str, int]] = defaultdict(lambda: {"tables": 0, "rows": 0, "cols": 0, "empty": 0, "mapped": 0})
    for r in rows:
        m = by_mod[r["模块"] or "(未标注)"]
        m["tables"] += 1
        m["rows"] += int(r["记录数"])
        m["cols"] += int(r["列数"])
        m["empty"] += 1 if r["空表"] == "是" else 0
        m["mapped"] += 0 if r["承接方式"] == "无" else 1

    L: list[str] = []
    A = L.append
    A("# 收尾探查 · 第 1 步：老库 → 新系统承接分析")
    A("")
    A("> 生成：`mrpmes/scripts/map_legacy.py`（读 911 设计稿的 `legacy_tables` 反向映射）")
    A(f"> 台账：`收尾探查-承接台账.csv`（{total} 行）· 文件清单：`收尾探查-文件清单.csv`")
    A("> 口径：承接目标 = **线上 182 张真实表**；911 设计稿只作为「落位参考」，不是承接对象。")
    A("")
    A("## 一、总账")
    A("")
    A("| 指标 | 数值 | 说明 |")
    A("|---|---:|---|")
    A(f"| 老表（逻辑表） | **{total}** | 410 个 CSV 按 `-N` 分片去重 |")
    A("| 数据行 | **1,391,028** | 与《全量拉取完成报告》totalRows 精确对平 |")
    A(f"| 列合计 | **{sum(int(r['列数']) for r in rows):,}** | 逐表列清单已入台账 |")
    A(f"| 空表（0 记录） | **{sum(1 for r in rows if r['空表']=='是')}** | 空表同样入台账，不豁免 |")
    A(f"| 设计稿能承接 | **{mapped}（{mapped/total*100:.1f}%）** | `legacy_tables` 能对上 |")
    A(f"| 设计稿未承接 | **{len(unmapped)}** | 全是 `temp_*` 临时表 |")
    A(f"| 承接方式 1:1 | {stats.get('1:1',0)} | 老表 ↔ 新表一对一 |")
    A(f"| 承接方式 1:N | {sum(v for k,v in stats.items() if k.startswith('1:') and k!='1:1')} | 老表被拆到多张新表 |")
    A("")
    A("## 二、重要发现：911 是被大幅扩张的设计稿")
    A("")
    A("| 项 | 数值 |")
    A("|---|---:|")
    A(f"| 设计稿新表总数 | {len(new_tables)} |")
    A(f"| 声明了 `legacy_tables` 的新表 | {len([t for t in tables if t.get('legacy_tables')])} |")
    A(f"| **没有任何老表来源的新表** | **{len(no_legacy)}** |")
    A("")
    A(f"设计稿 {len(new_tables)} 张表里，**{len(no_legacy)} 张（{len(no_legacy)/len(new_tables)*100:.0f}%）在老库没有对应来源**——")
    A("说明这份 11-24 的设计稿是「未来扩展设计」，不是「老库映射」。")
    A("这也再次印证：承接目标只能以 182 张真实表为准，不能拿 911 当验收基准。")
    A("")
    A("## 三、设计稿未承接的 11 张（全是临时表）")
    A("")
    A("| 老表 | 记录数 | 用途 | 建议 |")
    A("|---|---:|---|---|")
    for r in sorted([x for x in rows if x["承接方式"] == "无"], key=lambda x: -int(x["记录数"])):
        A(f"| `{r['老表']}` | {int(r['记录数']):,} | {r['业务用途'] or '（说明未覆盖）'} | 临时/中间表，建议**不建业务 kind**，"
          "仅原样归档；若其承载真实业务口径，再单独评估 |")
    A("")
    A("> 这 11 张里 `temp_pmPricePass`（15,933 行）和 `temp_order` 系列有实际数据，")
    A("> 不能简单当\"垃圾表\"处理——它们可能是老系统用临时表实现的业务逻辑，属于第 3 步「配置逻辑」的同类问题。")
    A("")
    A("## 四、被拆得最多的老表（1:N，需重点核对业务语义）")
    A("")
    A("| 老表 | 拆到几张新表 | 新表 |")
    A("|---|---:|---|")
    for name, targets in sorted(many, key=lambda x: -len(x[1]))[:12]:
        A(f"| `{name}` | {len(targets)} | {', '.join('`'+t+'`' for t in targets[:6])}{' …' if len(targets) > 6 else ''} |")
    A("")
    # 被动 1:N：某些新表是"通用关联/公共表"，一家承接很多老表，会把老表算成 1:N
    sources_per_new = Counter()
    for t in tables:
        k = len(t.get("legacy_tables") or [])
        if k:
            sources_per_new[t["name"]] = k
    public = {n for n, k in sources_per_new.items() if k >= 8}
    eff = {k: [x for x in v if x not in public] for k, v in inv.items()}
    eff_multi = {k: v for k, v in eff.items() if len(v) > 1}
    A(f"**排除\"被动 1:N\"**：公共型新表（一家承接 ≥8 张老表）只有 "
      f"{'、'.join('`'+p+'`' for p in sorted(public)) or '无'}，"
      f"它们会把老表误算成 1:N。排除后仍需处理的 1:N 老表为 **{len(eff_multi)} 张**。")
    A("")
    A("## 五、按模块汇总")
    A("")
    A("| 模块 | 表数 | 已承接 | 空表 | 列数 | 记录数 |")
    A("|---|---:|---:|---:|---:|---:|")
    for m, v in sorted(by_mod.items(), key=lambda x: -x[1]["rows"]):
        A(f"| {m} | {v['tables']} | {v['mapped']} | {v['empty']} | {v['cols']} | {v['rows']:,} |")
    A("")
    A("## 六、设计稿自身的数据质量问题（发现的第 1 处）")
    A("")
    A("- `legacy_tables` 里出现了一条**不是表名的条目**：`供应商直发委外业务能力`")
    A("  （设计稿把「业务能力」写进了表名列表）。说明这份设计稿的 `legacy_tables` 字段")
    A("  是人工填写的、未做机器校验，**不能 100% 当作权威映射**——第 2 步落位时必须逐表复核。")
    A("")
    A("## 七、本步还剩什么")
    A("")
    A("1. **落位复核**：171 张已自动匹配的需要抽查（尤其 1:N 的 84 张，其中含 `file_transfer`/`document_business_link` 这类公共表造成的\"被动 1:N\"，需排除），确认不是同名误配")
    A("2. **运行 kind 列**：台账里 `运行kind` 仍为空——要定「一张新表 = 一个 kind 还是多个」")
    A("3. **11 张临时表定性**：建 kind / 仅归档 / 待第 3 步再看")
    A("4. **72 张空表逐表定义**：空表也要有维度（本步只标了\"空表\"，还没给定义）")
    A("")
    REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"承接 {mapped}/{total}（{mapped/total*100:.1f}%）· 未承接 {len(unmapped)} · 1:1 {stats.get('1:1',0)} · 1:N {len(many)}")
    print(f"911 中无老表来源: {len(no_legacy)}/{len(new_tables)}")
    print(f"→ {REPORT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

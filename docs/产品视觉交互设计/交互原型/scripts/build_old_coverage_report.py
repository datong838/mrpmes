#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""老 MES 业务功能对账报告（基于逐条人工判定，不看相似度）。

数据来源
  old_coverage_final.json —— 逐条判定：{verdict:{窗体:[route|gap, 说明]}, gap_type, order, domain}
  老窗体清单：docs/system/旭德MES客户端解析/MES客户端解析/窗体解析/form_catalogue.csv

输出
  执行/老MES业务功能对账-<YYYYMMDD>.md

用法
  python3 scripts/build_old_coverage_report.py [YYYYMMDD]
"""
import json
import sys
from collections import Counter, OrderedDict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT.parent.parent
OUT_DIR = DOCS / "产品视觉交互设计" / "执行"


def main():
    stamp = sys.argv[1] if len(sys.argv) > 1 else date.today().strftime("%Y%m%d")
    data = json.loads((ROOT / "old_coverage_final.json").read_text(encoding="utf-8"))
    V, T = data["verdict"], data["gap_type"]
    order = [k for k in data["order"] if k in V]
    dom = data["domain"]
    gaps = [k for k in order if V[k][0] == "gap"]
    cov = [k for k in order if V[k][0] != "gap"]
    c = Counter(T.get(k, "单据动作") for k in gaps)

    L = [f"# 老 MES → 新交互原型 业务功能对账（{stamp}）", "",
         "老侧：`docs/system/旭德MES客户端解析/MES客户端解析`（293 窗体）。新侧：`docs/产品视觉交互设计/交互原型`（346 路由）。", "",
         "> 原则：**新系统重新设计了 UI，\"像不像\"不作判据**。只比「UI 背后的业务功能」——这个窗体让人做成了哪件事，新系统有没有等价的入口、数据与动作。",
         "> 形态差异（日历/台账/目录/弹窗 变成页面区块）不算缺口，只有**能力缺失**才算。", "",
         "## 一、结论", "",
         f"- 参与判定的业务窗体 **{len(order)}** 个（另有 48 个选择器弹窗、27 个运行时/第三方窗体、1 个运维工具，见第四节）。",
         f"- **有承载 {len(cov)} 个（{len(cov)/len(order):.0%}）**，**缺口 {len(gaps)} 个（{len(gaps)/len(order):.0%}）**。",
         f"- 缺口分布：报表账表 {c.get('报表账表',0)}、单据动作 {c.get('单据动作',0)}、主数据 {c.get('主数据',0)}、视图形态 {c.get('视图形态',0)}。", "",
         f"## 二、缺口清单（{len(gaps)}）", "",
         "| # | 缺口 | 职能域 | 类型 | 老系统里人用它做什么 |", "| --- | --- | --- | --- | --- |"]
    for i, k in enumerate(gaps, 1):
        L.append(f"| {i} | {k} | {dom.get(k,'')} | {T.get(k,'')} | {V[k][1]} |")
    L += ["", "## 三、逐域对账（老窗体 → 新承载）", ""]
    by = OrderedDict()
    for k in order:
        by.setdefault(dom.get(k, ""), []).append(k)
    for dm, items in by.items():
        L += [f"### {dm}（{len(items)}）", "", "| 老窗体 | 判定 | 新承载 / 缺口说明 |", "| --- | --- | --- |"]
        for k in items:
            route, note = V[k]
            L.append(f"| {k} | ❌ 缺口 | [{T.get(k,'')}] {note} |" if route == "gap" else f"| {k} | ✅ 覆盖 | `#{route}` — {note} |")
        L.append("")
    L += ["## 四、未计入判定的窗体", "",
          "| 类别 | 数量 | 为什么不逐个比 |", "| --- | --- | --- |",
          "| 通用选择器弹窗（⑳） | 48 | 老系统每个字段弹一个选择窗；新系统改成 6 个统一选择页 + 页内选择器，能力等价、形态合并 |",
          "| 运行时/第三方窗体（㉑） | 27 | QuickReport 打印、Database Login、TStringGridEx 等 Delphi 运行时对话框，非业务功能 |",
          "| 运维工具 | 1 | 「数据修改工具」表级直改，新系统用受控流程替代 |", "",
          "## 五、建议补齐顺序", "",
          "**第一批**：作业令汇总、库位设置、操作日志、期初类（发货/应收/应付/库存）、单据锁定解锁。",
          "**第二批**：物料序时明细帐、部门物料消耗统计、产品流转平衡表、材质统计、现货平衡表、材料差异分类明细。",
          "**第三批**：铝锭价格维护、期货交易目录/流水、套保收盘整理。",
          "**可并入现有页**：订单/产量/材质/色质日历、批量调整定价、统计小助手。", ""]
    out = OUT_DIR / f"老MES业务功能对账-{stamp}.md"
    out.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"写入 {out.name}：判定 {len(order)}，覆盖 {len(cov)}，缺口 {len(gaps)}")


if __name__ == "__main__":
    main()

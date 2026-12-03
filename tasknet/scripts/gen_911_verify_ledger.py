#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
汇总 911 承接验证台账（只读日志，不碰数据库）。

用法：
  python3 gen_911_verify_ledger.py --log /tmp/911_full20.log --mode full
  python3 gen_911_verify_ledger.py --log /tmp/911_sample50c.log --mode sample50

输出：
  tasknet/911-承接验证台账.csv   一行一表：状态 / 实体行 / 旁表行 / 失败分类 / 冲突对象
  tasknet/911-承接验证报告.md    汇总 + 失败分类 + 下一步

口径（坑 42）：
  - 状态 ok 且实体行 > 0 → 「已结构化承接」
  - 状态 ok 但实体行 = 0 → 「仅旁表承接」（数据不丢，但未进实体表）
  - 状态 fail → 「待业务确认」，按错误分类
  dry-run 的「实体 > 0」只是理论可写，不能当结论；以实跑日志为准。
"""
import argparse
import csv
import os
import re
import collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
OUT_CSV = os.path.join(ROOT, "tasknet/911-承接验证台账.csv")
OUT_MD = os.path.join(ROOT, "tasknet/911-承接验证报告.md")

OK_RE = re.compile(r"^\[ok\] (\S+): 源 (\d+) / 实体 (\d+) / 旁表 (\d+) / 未映射 (\d+)$")
FAIL_RE = re.compile(r"^\[FAIL\] (\S+): (.*)$")
DRY_RE = re.compile(r"^\[dry\] (\S+): 源 (\d+) / 主表 (\S+) / 实体 (\d+) / 旁表 (\d+) / 未映射 (\d+)$")


def classify(msg):
    if "duplicate key value violates unique constraint" in msg:
        m = re.search(r'unique constraint "([^"]+)"', msg)
        return "唯一键冲突", (m.group(1) if m else "")
    if "violates check constraint" in msg:
        m = re.search(r'check constraint "([^"]+)"', msg)
        return "CHECK 约束", (m.group(1) if m else "")
    if "violates not-null constraint" in msg:
        m = re.search(r'null value in column "([^"]+)"', msg)
        return "非空缺值", (m.group(1) if m else "")
    if "no partition" in msg:
        return "分区缺失", "created_at"
    if "does not exist" in msg:
        return "结构不兼容", ""
    return "其它", msg[:80]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--log", required=True, action="append",
                    help="可多次传入：后传日志覆盖先传（用于「50 行失败 → 全量重验」的收敛）")
    ap.add_argument("--mode", default="")
    ap.add_argument("--dry-log", default=os.path.join(ROOT, "tasknet/911-全量干跑.log"))
    args = ap.parse_args()

    dry = {}
    if os.path.exists(args.dry_log):
        for line in open(args.dry_log, encoding="utf-8"):
            m = DRY_RE.match(line.strip())
            if m:
                dry[m.group(1)] = {"full_rows": int(m.group(2)), "main": m.group(3)}

    rows = {}
    for log in args.log:
        if not os.path.exists(log):
            print("[warn] 日志不存在，跳过", log)
            continue
        for line in open(log, encoding="utf-8"):
            m = OK_RE.match(line.strip())
            if m:
                src, n, ent, attr, unm = m.groups()
                rows[src] = {"老表": src, "状态": "已结构化承接" if int(ent) > 0 else "仅旁表承接",
                             "源行数": int(n), "实体行": int(ent), "旁表行": int(attr),
                             "未映射行": int(unm), "失败分类": "", "冲突对象": "",
                             "全量源行数": dry.get(src, {}).get("full_rows", 0)}
                continue
            m = FAIL_RE.match(line.strip())
            if m:
                src, msg = m.groups()
                kind, obj = classify(msg)
                rows[src] = {"老表": src, "状态": "待业务确认", "源行数": 0, "实体行": 0, "旁表行": 0,
                             "未映射行": 0, "失败分类": kind, "冲突对象": obj,
                             "全量源行数": dry.get(src, {}).get("full_rows", 0)}

    out = sorted(rows.values(), key=lambda x: (x["状态"] != "已结构化承接", -x["全量源行数"]))
    with open(OUT_CSV, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()) if out else
                           ["老表", "状态", "源行数", "实体行", "旁表行", "未映射行", "失败分类", "冲突对象", "全量源行数"])
        w.writeheader(); w.writerows(out)

    c = collections.Counter(x["状态"] for x in out)
    fc = collections.Counter((x["失败分类"], x["冲突对象"]) for x in out if x["失败分类"])
    struct_rows = sum(x["实体行"] for x in out if x["状态"] == "已结构化承接")
    attr_rows = sum(x["旁表行"] for x in out if "承接" in x["状态"])

    lines = [
        "# 911 承接验证报告（%s）" % (args.mode or os.path.basename(args.log)),
        "",
        "> 演练库 `mes_911_ddl_probe`，正式库 `mes_shard_01` 未动。",
        "> 状态口径：实体行 > 0 才算「已结构化承接」；实体行 = 0 仅旁表，数据不丢但未进实体表。",
        "",
        "## 结论",
        "",
        "| 状态 | 表数 |",
        "|---|---:|",
    ]
    for k, n in c.most_common():
        lines.append("| %s | %d |" % (k, n))
    lines += ["", "| 指标 | 数值 |", "|---|---:|",
              "| 实体表写入行 | %d |" % struct_rows,
              "| 旁表写入行 | %d |" % attr_rows, ""]
    lines += ["## 已结构化承接", "", "| 老表 | 源行数 | 实体行 | 旁表行 |", "|---|---:|---:|---:|"]
    for x in out:
        if x["状态"] == "已结构化承接":
            lines.append("| %s | %d | %d | %d |" % (x["老表"], x["源行数"], x["实体行"], x["旁表行"]))
    lines += ["", "## 仅旁表承接（数据保留、未进实体表）", "", "| 老表 | 源行数 | 旁表行 |", "|---|---:|---:|"]
    for x in out:
        if x["状态"] == "仅旁表承接":
            lines.append("| %s | %d | %d |" % (x["老表"], x["源行数"], x["旁表行"]))
    lines += ["", "## 待业务确认（失败分类）", "", "| 分类 | 冲突对象 | 表数 |", "|---|---|---:|"]
    for (k, obj), n in fc.most_common(20):
        lines.append("| %s | %s | %d |" % (k, obj, n))
    lines += ["", "## 下一步", "",
              "1. 已结构化承接表：可在正式库执行（需单独确认）。",
              "2. 仅旁表承接表：查为何实体行为 0（多为非空列缺口），按缺口清单补码值后再承接。",
              "3. 唯一键冲突表：属业务归属/数据质量问题，**不猜**，需逐域确认权威来源或清洗老数据。"]
    with open(OUT_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("状态", c.most_common(), "实体行", struct_rows, "旁表行", attr_rows)
    print("输出", OUT_CSV, OUT_MD)


if __name__ == "__main__":
    main()

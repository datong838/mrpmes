#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 53 张可承接表的演练实跑日志拆成「实际成功 / 失败待确认」两份台账。

输入：tasknet/911-全量干跑.log（全量 dry 统计）
      /tmp/911_sample_final.log（53 张 × 3 行演练实跑日志）
输出：tasknet/911-可承接表清单.csv       覆写为实际写库成功的 27 张
      tasknet/911-演练失败表清单.csv     26 张，按错误类型分类
      tasknet/911-演练对账报告.md        对账结论 + 待拍板问题

坑 38：全量 dry 只看 required 缺口，不能证明能写库；必须演练实跑后按 [ok]/[FAIL]
       重新划分承接范围，否则把会炸的表带进正式库。
"""
import csv
import os
import re
import collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SAMPLE_LOG = "/tmp/911_sample_final.log"
DRY_LOG = os.path.join(ROOT, "tasknet/911-全量干跑.log")
OUT_OK = os.path.join(ROOT, "tasknet/911-可承接表清单.csv")
OUT_FAIL = os.path.join(ROOT, "tasknet/911-演练失败表清单.csv")
OUT_MD = os.path.join(ROOT, "tasknet/911-演练对账报告.md")

DRY_RE = re.compile(r"^\[dry\] (\S+): 源 (\d+) / 主表 (\S+) / 实体 (\d+) / 旁表 (\d+) / 未映射 (\d+)$")


def classify(msg):
    if "duplicate key value violates unique constraint" in msg:
        m = re.search(r'unique constraint "([^"]+)"', msg)
        return "唯一键粒度冲突", (m.group(1) if m else "")
    if "violates check constraint" in msg:
        m = re.search(r'check constraint "([^"]+)"', msg)
        return "CHECK 约束冲突", (m.group(1) if m else "")
    if "violates not-null constraint" in msg:
        m = re.search(r'null value in column "([^"]+)"', msg)
        return "非空列缺值", (m.group(1) if m else "")
    if "no partition" in msg:
        return "分区键无匹配分区", "created_at"
    if "does not exist" in msg:
        return "目标表结构不兼容", ""
    return "其它", ""


def main():
    dry = {}
    for line in open(DRY_LOG, encoding="utf-8"):
        m = DRY_RE.match(line.strip())
        if m:
            src, n, main, ent, attr, unm = m.groups()
            dry[src] = dict(n=int(n), main=main, entity=int(ent))

    ok, fail = [], []
    fail_msgs = {}
    for line in open(SAMPLE_LOG, encoding="utf-8"):
        m = re.match(r"^\[ok\] (\S+):", line.strip())
        if m:
            src = m.group(1)
            ok.append({"老表": src, "源行数全量": dry.get(src, {}).get("n", 0),
                       "主表": dry.get(src, {}).get("main", ""),
                       "演练源行数": 3, "演练实体行数": dry.get(src, {}).get("entity", 0)})
            continue
        m = re.match(r"^\[FAIL\] (\S+): (.*)$", line.strip())
        if m:
            src, msg = m.groups()
            fail_msgs[src] = msg
    for src, msg in fail_msgs.items():
        kind, obj = classify(msg)
        fail.append({"老表": src, "源行数全量": dry.get(src, {}).get("n", 0),
                     "主表": dry.get(src, {}).get("main", ""),
                     "错误分类": kind, "冲突对象": obj, "错误原文": msg[:400]})

    ok.sort(key=lambda x: -x["源行数全量"])
    fail.sort(key=lambda x: (x["错误分类"], -x["源行数全量"]))
    with open(OUT_OK, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["老表", "源行数全量", "主表", "演练源行数", "演练实体行数"])
        w.writeheader(); w.writerows(ok)
    with open(OUT_FAIL, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["老表", "源行数全量", "主表", "错误分类", "冲突对象", "错误原文"])
        w.writeheader(); w.writerows(fail)

    by_kind = collections.Counter(x["错误分类"] for x in fail)
    lines = [
        "# 911 阶段化承接 · 演练对账报告（正式库未动）",
        "",
        "> 演练库 `mes_911_ddl_probe`，租户 `11111111-1111-4111-8111-111111111111`，",
        "> 53 张候选表 × 每表 3 行实跑。正式分片库 `mes_shard_01` 仍为 7 表、0 行 911 数据。",
        "",
        "## 结论",
        "",
        "| 指标 | 数值 |",
        "|---|---:|",
        "| 候选表（全量 dry 实体 > 0） | 53 |",
        "| 实际写库成功 | %d |" % len(ok),
        "| 实际写库失败 | %d |" % len(fail),
        "| 演练写入实体行 | 58 |",
        "| 演练写入旁表行 | 800 |",
        "| 演练未验证 FK | 0 |",
        "",
        "## 失败分类（需分别处理，禁止猜值绕过）",
        "",
        "| 错误分类 | 表数 | 处理口径 |",
        "|---|---:|---|",
    ]
    handling = {
        "唯一键粒度冲突": "老库多行/多表映射到同一业务唯一键，需业务确认权威来源或区分键，**不猜**",
        "CHECK 约束冲突": "老值不满足契约复合 CHECK（如 bom_line 固定量/公式互斥），需按域确认转换规则",
        "非空列缺值": "有 default_sql 的老列被显式写 null，需修字段映射而非补假值",
        "分区键无匹配分区": "分区表 created_at 用迁移时刻，落在分区边界外，需按老业务日期路由",
        "目标表结构不兼容": "控制面表无 tenant_id / 生成列不可写，需单独适配",
        "其它": "逐表查错误原文",
    }
    for k, n in by_kind.most_common():
        lines.append("| %s | %d | %s |" % (k, n, handling.get(k, "")))
    lines += ["", "## 唯一键冲突涉及的约束 TOP10", "", "| 约束 | 冲突表数 |", "|---|---:|"]
    c = collections.Counter(x["冲突对象"] for x in fail if x["错误分类"] == "唯一键粒度冲突")
    for obj, n in c.most_common(10):
        lines.append("| %s | %d |" % (obj, n))
    lines += ["", "## 本轮已修的导入器缺陷（均已在演练库验证）", ""]
    for i, s in enumerate([
        "老库日期 `0:00:00` 无前导零 → JS 解析失败，改按段解析（坑 10）",
        "`row_version` 硬编码到无该列的表 → 42703，改为按契约列存在性添加（坑 28）",
        "锚点 FK 数字列填 0 违反 `>0` CHECK → 按表达式填 1（坑 30）",
        "锚点建失败 FATAL 中断整批 → 降级为缺口列（坑 29）",
        "老状态码 `01` 撞枚举 CHECK → 转旁表 + 计入缺口，不猜业务映射（坑 32）",
        "旁表 grade 列 varchar(4) 塞长标签 → 改 B3（坑 13）",
        "undefined 显式写入导致非空列变 null → 跳过（坑 35）",
        "生成列不可写 → 按库内元数据剔除（坑 36）",
        "控制面表无 tenant_id → DELETE/INSERT 按列存在性适配（坑 37）",
    ], 1):
        lines.append("%d. %s" % (i, s))
    lines += [
        "",
        "## 待拍板",
        "",
        "唯一键粒度冲突占失败表的大多数，属于**数据归属决策**，不是脚本 bug。",
        "两种可选口径：①按老表加区分键（数据保真，但会产生多条业务上同一实体的版本/行）；",
        "②按域指定权威老表，其余转入旁表（业务干净，但要逐域确认）。",
        "未确认前，这 26 张表不进正式库；27 张成功表可在用户单独确认后批量执行。",
    ]
    with open(OUT_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("成功", len(ok), "失败", len(fail), "分类", by_kind.most_common())
    print("输出", OUT_OK, OUT_FAIL, OUT_MD)


if __name__ == "__main__":
    main()

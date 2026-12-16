#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""节点研究报告门禁：结构 + 形态判定 + 证据块。

检查对象 = 每张研究卡 N01–N71 对应的报告。口径来自 00-专题研究大纲 §7.0 与
00-研究纪律与执行规程；不检查结论对错（那要靠复核），只拦「缺结构 / 缺证据 / 空话」。

用法：
  python3 check_report.py --task N01 --file <path>
  python3 check_report.py --selftest
"""
import argparse
import re
import sys
import tempfile
from pathlib import Path

FORMS = ["台账/清单型", "办理/表单型", "配置/规则型", "看板/统计型", "说明/口径型", "协同/待办型"]
VERDICTS = ["符合形态", "无表", "有表无端面", "有端面错位", "状态链断", "真无源"]
QUERY_TOKENS = ("select ", "information_schema", "records_data", "pg_stat", "psql",
                "curl ", "grep ", "rg ", "ls ", "find ", "node ")


def _section(text, pat):
    """取 `## ...` 标题匹配 pat 的那一节正文（到下一个 `## ` 为止）。"""
    m = re.search(pat, text, re.M)
    if not m:
        return None
    start = m.start()
    nxt = re.search(r"^##\s+", text[m.end():], re.M)
    end = m.end() + nxt.start() if nxt else len(text)
    return text[start:end]


def check_text(text, task_id):
    errs = []
    head = "\n".join(text.splitlines()[:20])
    if not re.search(r"^\s*task\s*[:：]\s*" + re.escape(task_id) + r"\s*$", head, re.M):
        errs.append(f"前 20 行缺 `task: {task_id}`")

    secs = {
        "0 形态判定": r"^##\s*0[.、]?\s*形态判定",
        "① 表与数据": r"^##\s*①",
        "② 页面符合形态": r"^##\s*②",
        "③ 前序→本节点": r"^##\s*③",
        "④ 本节点→后节点": r"^##\s*④",
        "⑤ 定性+方案": r"^##\s*⑤",
        "证据": r"^##\s*证据",
    }
    got = {}
    for name, pat in secs.items():
        s = _section(text, pat)
        if s is None:
            errs.append(f"缺章节「{name}」")
        else:
            got[name] = s
            body = re.sub(r"^##[^\n]*\n?", "", s).strip()
            if len(body) < 12:
                errs.append(f"章节「{name}」内容过短（{len(body)} 字）")

    s0 = got.get("0 形态判定", "")
    compact = re.sub(r"\s+", "", s0)
    if s0 and not any(f in compact for f in FORMS):
        errs.append("形态判定未落到 6 类之一（台账/清单型…协同/待办型）")

    s5 = got.get("⑤ 定性+方案", "")
    if s5 and not any(v in re.sub(r"\s+", "", s5) for v in VERDICTS):
        errs.append("⑤ 未给定性（符合形态/无表/有表无端面/有端面错位/状态链断/真无源）")

    se = got.get("证据", "")
    if se:
        if "```" not in se:
            errs.append("证据节没有代码块（必须贴真实命令+输出）")
        if "$ " not in se and "> " not in se:
            errs.append("证据节没有命令行（$ / > 提示符）")
        low = se.lower()
        if not any(tok in low for tok in QUERY_TOKENS):
            errs.append("证据节未见真实查询/探测命令（select/information_schema/records_data/curl/grep/ls…）")
        body_len = len(re.sub(r"\s+", "", se))
        if body_len < 80:
            errs.append(f"证据节太短（{body_len} 字符），不足以便复核")

    if re.search(r"\bTODO\b|待填写|占位符", text):
        errs.append("仍有 TODO/待填写/占位符")
    return errs


SAMPLE_OK = """task: N99
# SAL-02 报价编制与审价 研究报告

## 0. 形态判定
- 形态：办理/表单型
- 判断依据：单笔报价审价办理，列表只作选对象入口。

## ① 有没有数据表/数据
records_data 里 legacy.full.sailprice 74 条；customer_quote 0 行。

## ② 页面是否符合该形态
页面 quotation 目前未接到上述数据。

## ③ 前序→本节点状态衔接
上一节点 SAL-01 结束态为需求审定；本节点未见对应字段。

## ④ 本节点→后节点结束态
本节点办完应产出报价版本号供 SAL-03 消费；当前无。

## ⑤ 定性 + 方案
- 定性：有表无端面
- 方案：第一步只读探针核字段；第二步给端点方案；成本 0.5 人日；验证：查 74 条能出列表。
- 待用户决策：无

## 证据
```text
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%sailprice%' group by 1"
legacy.full.sailprice|74
$ psql ... -Atc "select count(*) from customer_quote"
0
```
"""

SAMPLE_BAD = """task: N99
# 缺证据样例

## 0. 形态判定
- 形态：办理/表单型

## ①
无

## ②
无

## ③
无

## ④
无

## ⑤ 定性 + 方案
定性：有表无端面

## 证据
TODO 还没查
"""


def selftest():
    e1 = check_text(SAMPLE_OK, "N99")
    e2 = check_text(SAMPLE_BAD, "N99")
    ok = (not e1) and bool(e2)
    print(f"{'✅' if ok else '❌'} selftest：合格样例 {'通过' if not e1 else '误拒 ' + str(e1)}；"
          f"缺证据样例 {'拦住 ' + str(len(e2)) + ' 条' if e2 else '漏放'}")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--task", default="")
    ap.add_argument("--file", default="")
    ap.add_argument("--selftest", action="store_true")
    args = ap.parse_args()
    if args.selftest:
        return selftest()
    if not args.task or not args.file:
        print("用法：check_report.py --task N01 --file <报告路径> | --selftest", file=sys.stderr)
        return 2
    p = Path(args.file)
    if not p.is_absolute():
        # 先按 cwd 找，再按仓库根找
        if not p.exists():
            cand = Path(__file__).resolve().parents[3] / args.file
            if cand.exists():
                p = cand
    if not p.exists() or p.stat().st_size == 0:
        print(f"❌ 报告不存在或为空：{args.file}")
        return 1
    errs = check_text(p.read_text(encoding="utf-8"), args.task)
    if errs:
        print(f"❌ {args.task} 报告未过门禁（{len(errs)} 条）：")
        for e in errs:
            print("  - " + e)
        return 1
    print(f"✅ {args.task} 报告结构+证据门禁通过：{p.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

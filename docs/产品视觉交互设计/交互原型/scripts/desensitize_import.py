#!/usr/bin/env python3
"""外部数据脱敏换算：把客户给的真实表转成可进原型的脱敏表。

五条规则（与 `外部输入-导入模板与脱敏规则.md` 一致）：
  1. name  名称替换（客户/供应商/人员 → 客户A/B…），同一实体前后一致
  2. amount 金额 × 系数，保留 2 位
  3. price  价格 + 常数（平移，不乘系数：差值要保住）
  4. date   整批平移 N 天（保持周内相对关系）
  5. id     单号加前缀（保持顺序与关联）

用法：
  python3 scripts/desensitize_import.py 原始.csv --rules 规则.json --dry-run
  python3 scripts/desensitize_import.py 原始.csv --rules 规则.json --out 脱敏.csv
  python3 scripts/desensitize_import.py --demo          # 自检，不读外部文件

边界：脚本不联网、不写库、--dry-run 不落文件；输出文件只有脱敏值。
"""
import argparse
import csv
import json
import sys
from datetime import date, timedelta
from pathlib import Path


def load_rules(path):
    r = json.loads(Path(path).read_text(encoding="utf-8"))
    r.setdefault("names", {})
    r.setdefault("columns", {})
    return r


def apply_name(v, names, unmapped):
    if v in names:
        return names[v]
    if v.strip():
        unmapped.add(v)
    return v


def apply_amount(v, scale):
    try:
        return f"{round(float(v) * scale, 2):.2f}"
    except (TypeError, ValueError):
        return v


def apply_price(v, shift):
    try:
        return f"{round(float(v) + shift, 2):.2f}"
    except (TypeError, ValueError):
        return v


def apply_date(v, days):
    for fmt in ("%Y-%m-%d", "%Y/%m/%d"):
        try:
            from datetime import datetime
            d = datetime.strptime(v.strip(), fmt).date()
            return (d + timedelta(days=days)).isoformat()
        except (ValueError, AttributeError):
            continue
    return v


def run(rows, header, rules):
    names = rules["names"]
    cols = rules["columns"]
    unmapped = set()
    counts = {"name": 0, "amount": 0, "price": 0, "date": 0, "id": 0}
    out = []
    for row in rows:
        new = {}
        for key, val in row.items():
            rule = cols.get(key)
            if not rule:
                new[key] = val
                continue
            t = rule.get("type")
            if t == "name":
                new[key] = apply_name(val, names, unmapped)
                counts["name"] += 1
            elif t == "amount":
                new[key] = apply_amount(val, rule.get("scale", 1))
                counts["amount"] += 1
            elif t == "price":
                new[key] = apply_price(val, rule.get("shift", 0))
                counts["price"] += 1
            elif t == "date":
                new[key] = apply_date(val, rule.get("shift_days", 0))
                counts["date"] += 1
            elif t == "id":
                prefix = rule.get("prefix", "")
                new[key] = val if val.startswith(prefix) else prefix + val
                counts["id"] += 1
            else:
                new[key] = val
        out.append(new)
    return out, header, counts, unmapped


def summarize(rows, header, counts, unmapped, rules):
    print(f"  行数 {len(rows)} ｜ 列 {len(header)}")
    print(f"  替换：名称 {counts['name']} 次、金额 {counts['amount']}、价格 {counts['price']}、日期 {counts['date']}、单号 {counts['id']}")
    amt_cols = [c for c, r in rules["columns"].items() if r.get("type") == "amount"]
    for c in amt_cols:
        total = sum(float(r[c] or 0) for r in rows if r.get(c) not in (None, ""))
        print(f"  {c} 合计（脱敏后）：{total:,.2f}")
    date_cols = [c for c, r in rules["columns"].items() if r.get("type") == "date"]
    for c in date_cols:
        vals = sorted(r[c] for r in rows if r.get(c))
        if vals:
            print(f"  {c} 范围（平移后）：{vals[0]} → {vals[-1]}")
    if unmapped:
        print(f"  ⚠ 有 {len(unmapped)} 个名称没在规则里，已原样保留：{sorted(unmapped)[:5]}")


def demo():
    """自检：虚构两行，验证五类规则都生效，且不改不该改的列。"""
    header = ["客户名称", "客户单号", "单据日期", "客户金额", "是否含税", "单价", "数量"]
    rows = [
        {"客户名称": "华辰制造", "客户单号": "DN-1001", "单据日期": "2026-10-06", "客户金额": "22600", "是否含税": "是", "单价": "21850", "数量": "3.2"},
        {"客户名称": "宏建门窗", "客户单号": "DN-1002", "单据日期": "2026-10-07", "客户金额": "15000", "是否含税": "否", "单价": "21400", "数量": "1.8"},
    ]
    rules = {
        "names": {"华辰制造": "客户A", "宏建门窗": "客户B"},
        "columns": {
            "客户名称": {"type": "name"},
            "客户金额": {"type": "amount", "scale": 0.37},
            "单价": {"type": "price", "shift": -320},
            "单据日期": {"type": "date", "shift_days": -7},
            "客户单号": {"type": "id", "prefix": "DEMO-"},
        },
    }
    out, hdr, counts, unmapped = run(rows, header, rules)
    print("自检：")
    summarize(out, hdr, counts, unmapped, rules)

    checks = [
        ("名称替换", out[0]["客户名称"] == "客户A" and out[1]["客户名称"] == "客户B"),
        ("金额缩放 22600×0.37=8362.00", out[0]["客户金额"] == "8362.00"),
        ("价格平移 21850−320=21530.00", out[0]["单价"] == "21530.00"),
        ("日期平移 10-06−7=09-29", out[0]["单据日期"] == "2026-09-29"),
        ("单号加前缀", out[0]["客户单号"] == "DEMO-DN-1001"),
        ("不改不该改的列（数量）", out[0]["数量"] == "3.2"),
        ("不改不该改的列（是否含税）", out[0]["是否含税"] == "是"),
    ]
    bad = [n for n, ok in checks if not ok]
    for n, ok in checks:
        print(f"  {'✓' if ok else '✗'} {n}")
    if bad:
        print(f"\n自检失败：{bad}")
        return 1
    print("\n自检通过：五类规则生效，非规则列原样保留。")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source", nargs="?", help="原始 CSV")
    ap.add_argument("--rules", help="规则 JSON")
    ap.add_argument("--out", help="输出 CSV（不给则只打印摘要）")
    ap.add_argument("--dry-run", action="store_true", help="只看效果，不写文件")
    ap.add_argument("--demo", action="store_true", help="内置虚构样例自检")
    a = ap.parse_args()

    if a.demo:
        return demo()
    if not a.source or not a.rules:
        ap.print_help()
        return 2

    src = Path(a.source)
    if not src.exists():
        print(f"文件不存在：{src}")
        return 2
    rules = load_rules(a.rules)
    with src.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        header = reader.fieldnames or []
        rows = list(reader)

    out, hdr, counts, unmapped = run(rows, header, rules)
    print(f"处理 {src.name}（{', '.join(hdr[:4])}…）")
    summarize(out, hdr, counts, unmapped, rules)

    if a.dry_run or not a.out:
        print("\n未写文件（--dry-run 或未给 --out）。")
        return 0
    with open(a.out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=hdr)
        w.writeheader()
        w.writerows(out)
    print(f"\n已写 {a.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

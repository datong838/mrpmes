#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""526 采用包核对：清点 §3 候选对象/命令/读取族，并与数据库基线做命名冲突核查。

用途
  防止"文档写 14 个对象、表里其实 18 个"这类口径漂移；每次改 §3 表后重跑一次。

用法
  python3 526-采用包核对.py            # 清点 + 冲突核查
  python3 526-采用包核对.py --strict    # 数量与 526-1 声明不一致时返回 1（可进 CI）

不做什么
  不读向量、不做相似度打分；只做表名精确比对与前缀近似提示。
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOC = ROOT / "526-老MES缺口能力补齐设计.md"
PACK = ROOT / "526-1-C2采用提交包.md"
MODEL = ROOT.parent.parent / "dbmodule" / "新MES数据库模型方案" / "model.json"

# 已判定为「扩展 / 复用」的候选，不计入新增表
REUSE = {
    "location_merge": "扩展 location（加 location_kind/capacity/attributes/merged_into_id）",
    "operation_audit": "复用 audit_event（补来源与可读摘要）",
    "person_attachment": "复用 document + document_business_link(purpose)",
    "commission_settlement": "复用 commission_run + commission_line",
}


def parse_section3(text):
    start = text.index("| 组 | 候选对象 | 候选命令 | 读取族 |")
    end = text.index("合计候选对象")
    lines = [l for l in text[start:end].splitlines() if l.startswith("|") and "---" not in l][1:]
    objects, commands, reads = [], [], []
    for line in lines:
        cells = [c.strip() for c in line.strip("|").split("|")]
        if len(cells) < 4:
            continue
        objects += re.findall(r"`([a-z][a-z_]+)`", cells[1])
        for token in re.findall(r"`([a-z][A-Za-z.]*(?:/[A-Za-z]+)*)`", cells[2]):
            if "/" not in token:          # 单条命令，如 cost.materialVariance.freeze
                commands.append(token)
                continue
            prefix, rest = token.split(".", 1)
            parts = rest.split("/")
            # 形如 a.b.c/d/e：后段共享第一个点之前的路径
            head = parts[0].rsplit(".", 1)[0] if "." in parts[0] else ""
            for part in parts:
                if "." in part or not head:
                    commands.append(f"{prefix}.{part}")
                else:
                    commands.append(f"{prefix}.{head}.{part}")
        for token in re.findall(r"`([a-z][A-Za-z.]*(?:\([^)]*\))?)`", cells[3]):
            token = token.split("(")[0]
            if not token.endswith(".read") and not token.endswith(".list") \
                    and not token.endswith(".effective") and not token.endswith(".diff"):
                continue
            if token not in reads:
                reads.append(token)
    return objects, commands, reads


def baseline_tables():
    if not MODEL.exists():
        return [], 0
    data = json.loads(MODEL.read_text(encoding="utf-8"))
    tables = data.get("tables", [])
    return [t["name"] for t in tables], sum(len(t.get("columns", [])) for t in tables)


def main():
    text = DOC.read_text(encoding="utf-8")
    objects, commands, reads = parse_section3(text)
    names, fields = baseline_tables()

    new_tables = [o for o in objects if o not in REUSE]
    reuse = [o for o in objects if o in REUSE]
    exact = [o for o in objects if o in names]
    near = {o: [n for n in names if o.split("_")[0] in n][:4] for o in objects}
    near = {k: v for k, v in near.items() if v and k not in names}

    print(f"§3 清点：对象 {len(objects)} / 命令 {len(commands)} / 读取族 {len(reads)}")
    print(f"  新增表 {len(new_tables)} · 扩展或复用 {len(reuse)}")
    for key, note in REUSE.items():
        if key in objects:
            print(f"    - {key}: {note}")
    print(f"基线：{MODEL.name} · {len(names)} 表 / {fields} 列")
    print(f"  表名精确冲突：{len(exact)}" + (f" -> {exact}" if exact else ""))
    for key, hits in near.items():
        print(f"  近似：{key} → {hits}")

    # 与提交包声明比对
    declared = None
    if PACK.exists():
        m = re.search(r"候选对象 \| 18", PACK.read_text(encoding="utf-8"))
        declared = bool(m)
    problems = []
    if len(objects) != 18:
        problems.append(f"对象数 {len(objects)} ≠ 提交包声明的 18")
    if len(commands) != 31:
        problems.append(f"命令数 {len(commands)} ≠ 提交包声明的 31")
    if len(reads) != 18:
        problems.append(f"读取族 {len(reads)} ≠ 提交包声明的 18")
    if len(new_tables) != 14:
        problems.append(f"新增表 {len(new_tables)} ≠ 提交包声明的 14")
    if exact:
        problems.append(f"存在重名：{exact}")
    if not declared:
        problems.append("提交包缺失或在 §0 未写明 18 个对象")

    if problems:
        print("\n不一致：")
        for p in problems:
            print(f"  ✗ {p}")
        return 1 if "--strict" in sys.argv else 0
    print("\n一致：清点数、新增表数、提交包声明与基线冲突核查全部对得上。")
    return 0


if __name__ == "__main__":
    sys.exit(main())

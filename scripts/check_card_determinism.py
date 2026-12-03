#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
确定性扫描（第6轮）：
  在五关结构校验之上，检查每张卡的任务描述是否"准确无歧义"——
  worker 不看方案文档也能知道：做什么、放哪里、做到什么程度算完。

判据分七类（全部可机检，不靠主观）：
  A. accept 模糊量词：出现"一些/若干/相关/等/优化/完善/尽量/适当"且无具体清单
  B. verify_cmd 非"结论行模式"：必须是 test -s <产物> && ... && echo VERIFY-PASS，
     路径必须与 deliverables 精确一致（不是前缀匹配就是全集关系）
  C. deliverables 含通配/歧义路径：结尾 ** 或 * 或含"待定/TBD"
  D. write_set 与 deliverables 关系不闭合：产物路径必须落在写域内（或显式契约目录）
  E. dep_interfaces 引用了不存在的卡或空卡（依赖接口虚指）
  F. api_id 不符合 <module>.<name> 命名（无法映射到端点/模块）
  G. 同名同域重复卡（两张卡描述同一个产物）

用法：
  python3 scripts/check_card_determinism.py            # 扫描+报告
  python3 scripts/check_card_determinism.py --json     # 机读输出
幂等：只读不改。
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NET = ROOT / "tasknet" / "mes-project.json"

# A: 模糊词（在 accept 里出现即标记，除非同行有数字锚点兜住）
VAGUE = re.compile(r"(一些|若干|相关需求|等等|之类的|尽量|适当|酌情|进一步优化|完善后|必要时|按需|如有可能|尽量多)")
# 锚点兜底：同句出现具体数字/清单/表名（视为已量化）
ANCHOR = re.compile(r"(\d+\s*(张|条|个|表|字段|种|类|轮|行|ms|条/秒)|\b\d{2,}\b)")

FUZZY_PATH = re.compile(r"(\*\*|\*|TBD|待定|TODO)")


def load():
    return json.loads(NET.read_text(encoding="utf-8"))


def check_accept_vague(card):
    """A: accept 模糊量词（无锚点兜底才算问题）。"""
    a = card.get("accept") or ""
    m = VAGUE.search(a)
    if not m:
        return None
    # 取模糊词前后 60 字窗口，看有没有数字锚点
    s = max(0, m.start() - 60)
    ctx = a[s:m.end() + 60]
    if ANCHOR.search(ctx):
        return None
    return f"A模糊词'{m.group(0)}'无量化锚点"


def check_verify_shape(card):
    """B: verify_cmd 结论行模式 + 产物路径精确一致。"""
    v = card.get("verify_cmd") or ""
    if not v:
        return "B空verify_cmd"
    if not v.strip().startswith("set -e;"):
        return "B非结论行模式开头"
    if "VERIFY-PASS" not in v:
        return "B缺VERIFY-PASS结论行"
    # 提取 verify 里的产物路径（剥离引号、归一化 ./ 前缀）
    vpaths = {x.strip("\"'") for x in re.findall(r"test -s (\S+)", v)}
    vpaths = {x[2:] if x.startswith("./") else x for x in vpaths}
    dpaths = set(card.get("deliverables") or [])
    if vpaths != dpaths:
        miss = vpaths - dpaths
        extra = dpaths - vpaths
        why = []
        if miss:
            why.append(f"verify查非产物路径:{sorted(miss)[:2]}")
        if extra:
            why.append(f"产物没被verify:{sorted(extra)[:2]}")
        return "B产物/验收路径不一致(" + ";".join(why) + ")"


def check_deliverable_paths(card):
    """C: 产物路径通配/占位。"""
    for p in card.get("deliverables") or []:
        if FUZZY_PATH.search(p):
            return f"C产物路径含通配/占位:{p}"


def check_write_set_covers(card):
    """D: deliverables 落在 write_set 内（支持目录 ** 与文件名 glob 语义）。"""
    import fnmatch
    ws = card.get("write_set") or []
    for p in card.get("deliverables") or []:
        hit = False
        for w in ws:
            if w.endswith("/**"):
                if p.startswith(w[:-2]):          # dir/** 覆盖 dir 下任意层级
                    hit = True; break
            elif w.endswith("/*"):
                if p.startswith(w[:-2]):          # dir/* 覆盖 dir 下第一层
                    hit = True; break
            elif "*" in w:
                if fnmatch.fnmatch(p, w):          # 文件名 glob（xxx.handler.*）
                    hit = True; break
            elif p == w:
                hit = True; break
        if not hit:
            return f"D产物不在写域内:{p}"


def check_dep_interfaces(card, by_id):
    """E: dep_interfaces 引用的接口/卡必须存在。"""
    deps = card.get("dep_interfaces") or []
    for dep in deps:
        # dep 形如 'T-xxx: <接口说明>'
        target = dep.split(":")[0].strip()
        if target and target not in by_id:
            return f"E依赖接口虚指:{target}"


def check_api_id(card):
    """F: api_id 命名规范 <module>.<name>（名称允许连字符，阶段线卡如 X0.ddl-gen 合法）。"""
    a = card.get("api_id") or ""
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_-]*)+", a):
        return f"F非标准api_id:{a}"


def main():
    as_json = "--json" in sys.argv
    d = load()
    cards = d["cards"]
    by_id = {c["card_id"]: c for c in cards}

    # G: 重复产物归属（先建产物->卡索引）
    prod_owner = {}
    for c in cards:
        for p in c.get("deliverables") or []:
            prod_owner.setdefault(p, []).append(c["card_id"])

    import subprocess as _sp
    findings = []
    for c in cards:
        cid = c["card_id"]
        # H: verify_cmd 必须是 bash 语法合法的命令
        v0 = c.get("verify_cmd") or ""
        if v0 and _sp.run(["bash", "-n", "-c", v0], capture_output=True).returncode != 0:
            findings.append((cid, "H验收命令bash语法错误"))
        for fn in (check_accept_vague, check_verify_shape,
                   check_deliverable_paths, check_write_set_covers):
            r = fn(c)
            if r:
                findings.append((cid, r))
        r = check_dep_interfaces(c, by_id)
        if r:
            findings.append((cid, r))
        r = check_api_id(c)
        if r:
            findings.append((cid, r))
        for p in c.get("deliverables") or []:
            owners = prod_owner.get(p, [])
            if len(owners) > 1 and cid == owners[0]:
                findings.append((cid, f"G产物多卡归属:{p}->{owners}"))

    if as_json:
        print(json.dumps({"cards": len(cards), "findings": len(findings),
                          "detail": findings}, ensure_ascii=False))
        return 0

    # 分级汇总
    from collections import Counter
    cat = Counter(r[0] for _cid, r in findings if isinstance(r, str))
    cats = Counter(r[0] for _cid, r in findings)
    print(f"卡总数 {len(cards)}，确定性问题 {len(findings)} 处，涉及 {len(set(f[0] for f in findings))} 张卡")
    for k, n in sorted(cats.items()):
        print(f"  {k}: {n} 处")
    print()
    # 每类前 5 个样例
    seen = Counter()
    for cid, r in findings:
        k = r[0]
        seen[k] += 1
        if seen[k] <= 5:
            print(f"  [{k}] {cid}: {r[:150]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

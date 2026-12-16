#!/usr/bin/env python3
"""F2 校验器：类自证文案逐条判（49 文件 / 56 行命中，二选一：业务边界保留、免责自证删改）。

用法：python3 check-f2.py <i0|i1|i2>

  i0  判定表在盘：49 行 pages/d 逐条判定 + 附录 A/B/C 齐 + 全文无待办标记
  i1  免责自证清零：以下为本页业务资料=0、不代表实际批准或发布=0、未用示例数据顶替=0、
      样例数据=0、示例数据=0、非真实=0（pages/d，排除 *.test.ts）
  i2  真边界没被误删 + 运行时：不代表实际 >= 13 行、演示/演练注释仍在；
      4 个删免责页渲染通过且不含该句；3 个保留页仍能读到原句；双端 tsc = 0

判据一律实测：grep 真文件、CDP 真渲染，不看注释、不看记忆。
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

SRC = REPO / "client" / "renderer" / "src"
PAGES = SRC / "pages" / "d"
TABLE = REPO / "tasknet" / "治理-后续任务总排期-20261211" / "自证文案判定表.md"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def grep_lines(word: str) -> list[str]:
    r = subprocess.run(
        ["grep", "-rn", word, "--include=*.ts", "--include=*.tsx", "pages/d"],
        cwd=str(SRC), capture_output=True, text=True,
    )
    return [l for l in r.stdout.splitlines() if ".test." not in l]


def count_rows(doc: str) -> int:
    return sum(1 for l in doc.splitlines() if l.startswith("| pages/d/"))


def i0() -> int:
    if not TABLE.is_file():
        return fail(f"判定表不存在：{TABLE}")
    doc = TABLE.read_text(encoding="utf-8")
    rows = count_rows(doc)
    if rows != 49:
        return fail(f"判定表 pages/d 行数 {rows} ≠ 49（卡定义口径 49 文件）")
    if "待核" in doc:
        return fail("判定表仍含未决标记")
    for sec in ("附录 A", "附录 B", "附录 C"):
        if sec not in doc:
            return fail(f"判定表缺 {sec}")
    if "F19" not in doc:
        return fail("附录 C 未指向 F19（数据层）")
    return ok(f"判定表 49 行；附录 A/B/C 齐；全文无未决标记（{TABLE.name}）")


def i1() -> int:
    checks = ["以下为本页业务资料", "不代表实际批准或发布", "未用示例数据顶替",
              "样例数据", "示例数据", "非真实"]
    bad = []
    for w in checks:
        hits = grep_lines(w)
        if hits:
            bad.append(f"{w} → {len(hits)} 行（例：{hits[0][:110]}）")
    if bad:
        return fail("免责自证未清零：\n    " + "\n    ".join(bad))
    return ok("6 类免责自证串在 pages/d 全部为 0 行")


def i2() -> int:
    # ① 真边界没被误删
    keep = grep_lines("不代表实际")
    if len(keep) < 13:
        return fail(f"「不代表实际」只剩 {len(keep)} 行（改前 13 行业务边界，疑似误删）")
    demo = grep_lines("演示")
    drill = grep_lines("演练")
    if len(demo) < 10 or len(drill) < 5:
        return fail(f"注释类残留异常：演示 {len(demo)}（应≥10）/ 演练 {len(drill)}（应≥5）")
    # ② 删免责的 4 页：渲染通过 + 不含该句 + 有正文
    deleted = [
        ("drawing-spec", "查看图纸与规格参数"),
        ("engineering-bom", "工序路线与用料组成"),
        ("engineering-impact-review", "变更影响"),
        ("engineering-journey", "从客户要求到生产准备"),
    ]
    for path, expect in deleted:
        r = subprocess.run(
            ["node", str(RENDER), f"/page/{path}", "--wait", "3200",
             "--absent", "不代表实际批准或发布", "--expect", expect],
            cwd=str(REPO), capture_output=True, text=True,
        )
        if r.returncode != 0 or "结论：通过" not in r.stdout:
            return fail(f"/page/{path} 运行时未通过：\n{(r.stdout + r.stderr)[-600:]}")
    # ③ 保留的页：原句仍在（证明只删自证、没删业务边界）
    #    前 2 句是常显提示，用运行时断言；盘点那句只在"未勾选就提交"的分支里出现，运行时到不了该状态，
    #    改为源码断言（静态 JSX 串），并在输出里写明口径。
    kept = [
        ("cash-forecast-review", "计划金额不代表实际收付"),
        ("fund-plan-preview", "计划金额不代表实际到账或付款"),
    ]
    for path, expect in kept:
        r = subprocess.run(
            ["node", str(RENDER), f"/page/{path}", "--wait", "3200", "--expect", expect],
            cwd=str(REPO), capture_output=True, text=True,
        )
        if r.returncode != 0 or "结论：通过" not in r.stdout:
            return fail(f"/page/{path} 业务边界句未读到「{expect}」：\n{(r.stdout + r.stderr)[-600:]}")
    stock = SRC / "pages" / "d" / "stocktakeVisual" / "StocktakeWorkspace.tsx"
    if "勾选不代表实际测量或独立批准" not in stock.read_text(encoding="utf-8"):
        return fail("stocktake 的「勾选不代表实际测量或独立批准」被误删")
    # ④ 双端 tsc
    for cwd, label in ((REPO / "client" / "renderer", "client"), (REPO / "cloud" / "server", "cloud")):
        r = subprocess.run(["./node_modules/.bin/tsc", "--noEmit"], cwd=str(cwd),
                           capture_output=True, text=True)
        if r.returncode != 0:
            return fail(f"{label} tsc 非 0：\n{(r.stdout + r.stderr)[:800]}")
    return ok("真边界 13 行保留；4 页删免责通过；3 处边界句仍在（2 处运行时 + 1 处源码）；双端 tsc 0")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "i0"
    fn = {"i0": i0, "i1": i1, "i2": i2}.get(arg)
    if fn is None:
        raise SystemExit("用法：check-f2.py <i0|i1|i2>")
    sys.exit(fn())

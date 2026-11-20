# -*- coding: utf-8 -*-
"""一键全量构建：按正确顺序跑完所有步骤，可重复执行（幂等）。

顺序很重要：
  1) init       建表
  2) ingest     方案正文 → chunks/vec/fts（检索层）
  3) contracts  契约层：manifest→api_contracts, 模块, 别名
  4) linkref    设计回指（design_ref=manifest准确 + design_hint推断）
  5) dev        代码符号 → code_symbols/code_calls；生成 dev_tasks

用法：
  python3 build_all.py            # 完整构建（不含近2万附件）
  python3 build_all.py --full     # 含附件（很慢，慎用）
  python3 build_all.py --skip-code# 跳过代码扫描
"""
import argparse
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def run(args, desc):
    print(f"\n>>> {desc}")
    print("    $ python3 " + " ".join(args))
    r = subprocess.run([sys.executable] + args, cwd=str(HERE))
    if r.returncode != 0:
        print(f"!! 步骤失败：{desc} (exit {r.returncode})", file=sys.stderr)
        sys.exit(r.returncode)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--full", action="store_true", help="含近2万附件")
    ap.add_argument("--skip-code", action="store_true", help="跳过代码符号扫描")
    args = ap.parse_args()

    run(["ingest.py", "init"], "① 建表")
    ing = ["ingest.py", "ingest"] + (["--full"] if args.full else [])
    run(ing, "② 方案正文入库（检索层）")
    run(["contracts.py", "manifests"], "③a 契约入库（manifest→api_contracts）")
    run(["contracts.py", "modules"], "③b 模块导入（520→modules）")
    run(["contracts.py", "aliases"], "③c 契约前缀→业务模块 别名映射")
    run(["contracts.py", "linkref"], "④ 设计回指（准确manifest + 正文hint）")
    run(["contracts_extend.py"], "④b 契约扩展（方案580command → 595契约）")
    if not args.skip_code:
        run(["dev.py", "symbols"], "⑤a 代码符号扫描 → code_symbols/code_calls")
    run(["dev.py", "tasks"], "⑤b 开发任务生成（强制 design_ref + 验收标准）")
    if not args.skip_code:
        pass
    run(["export_devpack.py"], "⑥ 导出开发准备包")

    print("\n" + "=" * 56)
    run(["ingest.py", "status"], "检索层统计")
    run(["contracts.py", "status"], "契约层统计")
    run(["dev.py", "status"], "开发层统计")
    print("\n构建完成。试试：")
    print("  python3 q.py plan \"一致性策略怎么设计的\"")
    print("  python3 q.py api rule.credit.createDraft --table")
    print("  python3 q.py impact credit")
    print("  python3 q.py trace rule.credit.createDraft")


if __name__ == "__main__":
    main()

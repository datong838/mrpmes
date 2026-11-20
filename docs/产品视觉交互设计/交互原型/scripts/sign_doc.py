#!/usr/bin/env python3
"""签字页生成与版本锚定。

为什么需要这个：文档评审的"签字"最怕的不是没签名，是**签完文档又被改了**——
签的那个版本和最后落地的版本不是一份，签字就失效了。
所以签字页必须带被签文档的 sha256：改一个字，指纹就变，旧签字页自动作废。

关于"手签还是电子确认"（见 526-6）：
  - 内部评审：文档页尾填姓名 + 日期 + 结论即可，不需要手写；
  - 需要"像签名"：生成签字页 → 打印签或手机签 → 拍/扫回来，文件名带短码；
  - 需要法务效力：走电子签章平台（法大大/e签宝），不在本脚本范围。

用法：
  python3 scripts/sign_doc.py ../system/新MES系统设计/526-5-签字前落地草案.md
      → 生成同目录 `526-5-签字前落地草案-签字页.md`（含指纹与签字格）
  python3 scripts/sign_doc.py 某文档.md --check
      → 校验已有签字页的指纹是否仍与文档一致（改过就报"作废"）
"""
import argparse
import hashlib
import sys
from datetime import datetime
from pathlib import Path

ROLES = [
    ("方案", "18 个对象的业务语义、复用/新增判定"),
    ("数据库模型（139/850）", "三处改判与 9 列扩列在 850 上是否可行"),
    ("岗位与权限（25 岗）", "新增表命令归属（U21/U22）与读取权（U24）"),
]


def sha256_of(path):
    h = hashlib.sha256()
    h.update(Path(path).read_bytes())
    return h.hexdigest()


def sign_page(target):
    target = Path(target)
    if not target.exists():
        print(f"文件不存在：{target}")
        return 2
    digest = sha256_of(target)
    short = digest[:12]
    text = target.read_text(encoding="utf-8")
    out = target.with_name(target.stem + "-签字页.md")
    now = datetime.now().strftime("%Y-%m-%d %H:%M")

    L = [
        f"# 签字页 · {target.name}",
        "",
        "> 这张纸只签一件事：**确认这一版**。文档改一个字，下面的指纹就变，本页作废。",
        "",
        "| 项 | 值 |",
        "|---|---|",
        f"| 被签文档 | `{target.name}` |",
        f"| 版本指纹（sha256） | `{digest}` |",
        f"| 短码（手写/文件名用） | **{short}** |",
        f"| 文档字数 | {len(text):,} |",
        f"| 签字页生成时间 | {now} |",
        "",
        "## 签字（三栏各签各的，不代签）",
        "",
        "| 角色 | 签的是 | 姓名 | 日期 | 结论（同意 / 有条件同意 / 不同意） |",
        "|---|---|---|---|---|",
    ]
    for role, scope in ROLES:
        L.append(f"| {role} | {scope} |  |  |  |")
    L += [
        "",
        "## 怎么签（三种，按需要选）",
        "",
        "| 方式 | 适用 | 做法 | 效力 |",
        "|---|---|---|---|",
        "| **电子确认（推荐）** | 内部设计评审 | 直接在表格里填姓名与日期，文档提交人核对指纹后归档 | 团队内部有效，可追溯 |",
        "| 打印签 / 手机签 | 需要「像签名」的场合（对外、体系审核） | 打印本页 → 手签 → 拍照或扫描，文件名用 `{短码}-签字页.pdf` | 有手迹，配合指纹可证版本 |",
        "| 电子签章平台 | 合同、对外承诺 | 法大大 / e签宝，走 CA 证书 | 有法律效力 |",
        "",
        "> 电脑没有触摸屏不影响：**内部评审不需要手写**。「填名字」和「手写签名」的差别是仪式感，",
        "> 真正决定效力的是「签的是哪一版」——这正是上面那串 sha256 的作用。",
        "",
        "## 签完怎么验",
        "",
        "```bash",
        f"python3 scripts/sign_doc.py {target.name} --check",
        "```",
        "",
        "指纹一致 → 签的就是现在这一版；不一致 → 文档在签后被改过，本页作废、需重签。",
        "",
    ]
    out.write_text("\n".join(L), encoding="utf-8")
    print(f"已生成 {out.name}")
    print(f"  指纹 {digest}")
    print(f"  短码 {short}")
    print(f"  签字页：{out}")
    return 0


def check(target):
    target = Path(target)
    page = target.with_name(target.stem + "-签字页.md")
    if not page.exists():
        print(f"没有签字页：{page.name}（先跑一次不带 --check）")
        return 1
    content = page.read_text(encoding="utf-8")
    digest = sha256_of(target)
    ok = digest in content
    print(f"文档 {target.name}")
    print(f"  当前指纹 {digest}")
    print(f"  签字页指纹 {'一致' if ok else '不一致'}")
    print("结论：" + ("✅ 签的就是现在这一版" if ok else "❌ 文档在签后被改过，签字页作废，需重签"))
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("target", help="被签文档")
    ap.add_argument("--check", action="store_true", help="校验已有签字页是否仍有效")
    a = ap.parse_args()
    return check(a.target) if a.check else sign_page(a.target)


if __name__ == "__main__":
    sys.exit(main())

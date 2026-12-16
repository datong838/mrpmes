#!/usr/bin/env python3
"""门禁演练：把 gate.py 的**每一道闸**在合成板上真跑一遍，验证"该拦的拦、该放的放"。

为什么有它：`gate.py audit` 原来引用 `_drill/audit_board.py`，但本板从来没有 `_drill/`，
等于门禁从未被自测（2026-12-11 23:13 用户问「有没有演练」时实测）。本脚本补这个缺口。

口径（23:15 用户定）：**卡是粗粒度，门禁是细粒度** ——
  卡级闸（WIP/依赖/停滞/status/evidence）与子项闸（items/prog）都要被验到。

23:30 用户令「演练输出和你自己一个一个的检查一下看是不是对的」，据此做了三件事：
  1. 每条断言额外打印**门禁的真实回复行**（DRILL_VERBOSE=1 时连通过的也打），
     用命中行证明它拦的是"这道闸"，而不是别的闸碰巧含同一个词；
  2. 补齐 19 条此前**从未演练**的闸（WIP 上限 / 依赖未完成 / 停滞 / done 卡再 start /
     pause 空话 / check 非进行中 / 空证据文件 / item --force 无 note / item 无判据 /
     未知子项 / update 非法字段 / update 依赖不存在 / audit 四条能红 / 活档预算超限 / resume）；
  3. 断言自动编号（插入新条目不再需要重排编号）。

用法：python3 gate.py drill                  （本板，安静模式）
      DRILL_VERBOSE=1 python3 gate.py drill  （打印每条的真实理由）
不碰真 board：所有操作都在 _drill/tmp/ 下，开跑先清空、跑完（无论成败）再清空。
"""
import itertools
import json
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
GATE = HERE.parent / "gate.py"
TMP = HERE / "tmp"
ROOT = HERE / "fixture_root"
BOARD = TMP / "board.json"

PASS, FAIL = [], []
SEQ = itertools.count(1)
VERBOSE = os.environ.get("DRILL_VERBOSE") == "1"


def run(*argv, board=None):
    """跑一条 gate 命令，返回 (rc, 合并输出)。

    注意 --board 必须放在子命令**之后**（它是各 subparser 的 parent 参数）。
    """
    p = subprocess.run(
        [sys.executable, str(GATE), *argv, "--board", str(board or BOARD)],
        capture_output=True, text=True, cwd=str(HERE.parent), timeout=180,
    )
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def ok(name, cond, detail=""):
    """detail = 门禁的**真实回复行**；DRILL_VERBOSE=1 时连通过的也打出来。

    否则只能看到绿点，无法判断"关键字是否只是碰巧命中"（23:30 用户要求逐条核对）。
    """
    n = next(SEQ)
    (PASS if cond else FAIL).append(f"{n:02d} {name}")
    show = detail if (detail and (VERBOSE or not cond)) else ""
    print(f"  {'✅' if cond else '❌'} {n:02d} {name}" + (f"   ← {show}" if show else ""))


def last(out):
    lines = [x for x in out.strip().splitlines() if x.strip()]
    return lines[-1] if lines else "空输出"


def hit_line(out, keyword):
    """命中关键字的那一行 —— 证明拦的是"这道闸"，不是别的闸碰巧也含这个词。"""
    for ln in out.strip().splitlines():
        if keyword and keyword in ln:
            return ln.strip()
    return last(out)


def expect_reject(name, argv, keyword, board=None):
    """必须失败，且失败理由里含 keyword（= 拦对了闸）。"""
    rc, out = run(*argv, board=board)
    good = rc != 0 and keyword in out
    ok(name, good,
       f"rc={rc}｜{hit_line(out, keyword)}" if good
       else f"rc={rc} 未见「{keyword}」；{last(out)}")


def expect_pass(name, argv, keyword="", board=None):
    rc, out = run(*argv, board=board)
    good = rc == 0 and (keyword in out if keyword else True)
    ok(name, good,
       f"rc={rc}｜{(hit_line(out, keyword) if keyword else last(out))}" if good
       else f"rc={rc}；{last(out)}")


def write_board(path, tasks, **meta):
    m = {"name": "门禁演练板", "repo_root": str(ROOT), "active_docs": [],
         "exempt_docs": [], "max_active_lines": 300, "wip_limit": 1, "stall_days": 2}
    m.update(meta)
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps({"meta": m, "tasks": tasks}, ensure_ascii=False, indent=1),
                          encoding="utf-8")


def card(cid, title="卡", deps=None, verify=None, status="pending", **kw):
    c = {"id": cid, "title": title, "batch": "演练", "deps": deps or [],
         "status": status, "plan": "", "next_action": "按演练脚本走",
         "verify": verify if verify is not None else
         [{"cmd": "echo OK", "expect": "regex:^OK$", "timeout_sec": 10}]}
    c.update(kw)
    return c


OK_F1 = [{"cmd": "test -f f1.txt && echo OK", "expect": "regex:^OK$", "timeout_sec": 10}]
OK_ECHO = [{"cmd": "echo OK", "expect": "regex:^OK$", "timeout_sec": 10}]
BAD = [{"cmd": "test -f nope.txt && echo OK", "expect": "regex:^OK$", "timeout_sec": 10}]


def setup():
    """合成板：D1 正常 / D2 必败 / D3 数字进度 / D4 子项 / D5 挂起 /
    D6 依赖未完成 / D7 WIP 争用。"""
    if TMP.exists():
        shutil.rmtree(TMP)
    TMP.mkdir(parents=True)
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / "f1.txt").write_text("v1\n", encoding="utf-8")
    (TMP / "raw.txt").write_text("evidence\n", encoding="utf-8")
    (TMP / "empty.txt").write_bytes(b"")          # 0 字节证据：存在但为空

    write_board(BOARD, [
        card("D1", "正常卡（可过）", verify=OK_F1),
        card("D2", "判据必败卡", verify=BAD),
        card("D3", "子项进度卡", verify=OK_ECHO),
        card("D4", "细粒度子项卡", verify=OK_ECHO, items=[
            {"id": "i1", "title": "子项一", "status": "pending", "verify": OK_F1},
            {"id": "i2", "title": "子项二（判据必败）", "status": "pending", "verify": BAD},
            {"id": "i3", "title": "子项三（无判据）", "status": "pending", "verify": []},
        ]),
        card("D5", "挂起卡（无 verify）", status="blocked_user", verify=[]),
        card("D6", "依赖未完成卡", deps=["D1"]),
        card("D7", "WIP 争用卡"),
    ])


def main():
    print("=== 门禁演练（合成板 _drill/tmp/board.json）===")
    setup()

    # ── 一、结构闸：audit 五条检查一条都不能是摆设
    rc, out = run("audit")
    ok("audit 通过（rc=0）", rc == 0, f"rc={rc}；{last(out)}")
    for sub, cn in [("id 唯一", "id 唯一"), ("deps 全部可解析", "deps 可解析"),
                    ("可派卡均有 verify", "可派卡有判据"), ("文档 task 标注全部在板", "文档标注在板")]:
        ok(f"audit 子项「{cn}」有结论", sub in out, hit_line(out, sub))

    # ── 二、start 的四道闸
    expect_reject("close 未 start 的卡 → 拒", ["close", "D1", "--evidence", "raw.txt"], "不是进行中")
    expect_reject("start 依赖未完成的卡 → 拒", ["start", "D6"], "依赖未完成")
    expect_pass("start D1", ["start", "D1"], "已启动 D1")
    expect_reject("WIP 上限：已有进行中再 start → 拒", ["start", "D7"], "WIP 上限")

    # ── 三、check / 时点闸 / 证据闸
    expect_reject("未 check 直接 close → 拒", ["close", "D1", "--evidence", "raw.txt"], "未通过 check")
    expect_pass("check D1 通过", ["check", "D1"], "全部通过")
    time.sleep(1.1)                                # 保证 mtime 真的变（秒级精度）
    (ROOT / "f1.txt").write_text("v2 changed\n", encoding="utf-8")
    expect_reject("check 后改了被判文件 → close 拒（须重跑 check）",
                  ["close", "D1", "--evidence", "raw.txt"], "已过期")
    expect_pass("重跑 check D1", ["check", "D1"], "全部通过")
    expect_reject("无 --evidence → close 拒", ["close", "D1"], "evidence")
    expect_reject("证据文件不存在 → close 拒", ["close", "D1", "--evidence", "not-exist.md"], "证据不存在")
    expect_reject("证据文件 0 字节 → close 拒", ["close", "D1", "--evidence", "empty.txt"], "证据不存在或为空")
    expect_pass("check 绿 + 证据在盘 → close 成功", ["close", "D1", "--evidence", "raw.txt"], "已关闭 D1")
    expect_reject("start 已 done 的卡 → 拒", ["start", "D1"], "只能启动")

    # ── 四、判据必败 / pause 的话术闸
    expect_pass("start D2", ["start", "D2"], "已启动 D2")
    rc, out = run("check", "D2")
    ok("check 必败卡 → 非零退出", rc != 0, f"rc={rc}｜{last(out)}")
    expect_reject("判据失败的卡 close → 拒", ["close", "D2", "--evidence", "raw.txt"], "未通过 check")
    expect_reject("pause 不给 --next → 拒", ["pause", "D2"], "--next")
    expect_reject("pause --next 太空（<6 字）→ 拒", ["pause", "D2", "--next", "好了"], "太空")
    expect_pass("pause 正常 → 让出 WIP", ["pause", "D2", "--next", "等修好 nope.txt 再继续"], "已暂停 D2")

    # ── 五、数字型子项进度闸（prog）
    expect_pass("start D3", ["start", "D3"], "已启动 D3")
    expect_reject("prog 不给 total → 拒（等于没进度）", ["prog", "D3", "--done", "4"], "必须给 --total")
    expect_pass("prog 记 4/10", ["prog", "D3", "--done", "4", "--total", "10", "--unit", "行"], "4/10")
    expect_reject("prog done>total → 拒", ["prog", "D3", "--done", "11", "--total", "10"], "> total")
    expect_pass("check D3 通过", ["check", "D3"], "全部通过")
    expect_reject("子项没做完就 close → 拒", ["close", "D3", "--evidence", "raw.txt"], "子项未完成")
    expect_pass("prog 补到 10/10", ["prog", "D3", "--done", "10", "--total", "10"], "10/10")
    expect_pass("子项满 + check 绿 → close 成功", ["close", "D3", "--evidence", "raw.txt"], "已关闭 D3")

    # ── 六、细粒度 items（卡粗 / 门禁细）
    expect_pass("start D4", ["start", "D4"], "已启动 D4")
    rc, out = run("check", "D4")
    ok("items 有必败子项 → 整卡 check 判失败", rc != 0 and "i2" in out, f"rc={rc}｜{hit_line(out, 'i2')}")
    expect_reject("items 未全 done → close 拒", ["close", "D4", "--evidence", "raw.txt"], "子项未完成 0/3")
    expect_reject("item close 判据未过的子项 → 拒",
                  ["item", "D4", "close", "i2", "--evidence", "raw.txt"], "判据未通过")
    expect_reject("item 未知子项 id → 拒", ["item", "D4", "close", "zzz"], "没有子项")
    expect_reject("item 无判据又不用 --force → 拒", ["item", "D4", "close", "i3"], "没有判据")
    rc, out = run("item", "D4", "list")
    ok("item list 列出 3 个子项及进度", rc == 0 and all(x in out for x in ("i1", "i2", "i3"))
       and "子项 0/3" in out, f"rc={rc}｜{hit_line(out, '子项')}")
    expect_pass("item close 判据已过的子项 i1", ["item", "D4", "close", "i1"], "i1")
    expect_reject("还有子项未完成 → 仍不能 close", ["close", "D4", "--evidence", "raw.txt"], "子项未完成")
    expect_reject("item --force 不写 --note → 拒", ["item", "D4", "close", "i2", "--force"], "--note")
    expect_pass("item --force --note 记处置（i2）",
                ["item", "D4", "close", "i2", "--force", "--note", "演练：无源改空态"], "i2")
    expect_pass("item --force --note 记处置（i3）",
                ["item", "D4", "close", "i3", "--force", "--note", "演练：该子项无判据"], "i3")
    expect_pass("子项全 done 后重跑 check", ["check", "D4"], "全部通过")
    expect_pass("items 全 done + 卡判据绿 → close 成功", ["close", "D4", "--evidence", "raw.txt"], "已关闭 D4")

    # ── 七、check 的状态闸 + update 的字段白名单
    expect_reject("check 非进行中的卡 → 拒", ["check", "D5"], "无法 check")
    expect_pass("update 合法字段（title）", ["update", "D5", "--json", '{"title":"改过的标题XZ"}'], "已更新")
    expect_reject("update 改 status → 拒（绕过 start/close）",
                  ["update", "D5", "--json", '{"status":"done"}'], "不允许改")
    expect_reject("update 依赖指向不存在的卡 → 拒",
                  ["update", "D5", "--json", '{"deps":["NOPE"]}'], "依赖 NOPE 不存在")
    board_md = TMP / "BOARD.md"
    ok("update 后 BOARD.md 标题已刷新",
       board_md.exists() and "改过的标题XZ" in board_md.read_text(encoding="utf-8"),
       "标题已刷新" if board_md.exists() else "BOARD.md 不存在")
    # 01 时 BOARD.md 还不存在 → audit 第⑤条是"跳过"的；这里补绿路径：必须真跑一致才绿
    rc, out = run("audit")
    ok("audit 第⑤条（BOARD 行数）在绿路径真跑而非跳过",
       rc == 0 and "BOARD.md 与 board 一致" in out, f"rc={rc}｜{hit_line(out, 'BOARD.md')}")

    # ── 八、audit 自己必须能红（否则"绿灯"没有意义）
    write_board(TMP / "m1" / "board.json", [card("X", "重1"), card("X", "重2")])
    # 实测：id 重复在 load_board 就被拒（rc=2），audit 内置的「id 重复」分支永远走不到；
    # 断言按真实拦截层命名，不冒充 audit 检查。
    expect_reject("audit：id 重复 → 红（load_board 层先拦）", ["audit"], "id 重复",
                  board=TMP / "m1" / "board.json")

    write_board(TMP / "m2" / "board.json", [card("A"), card("B", deps=["ZZ"])])
    expect_reject("audit：deps 指向不存在的卡 → 红", ["audit"], "deps 指向不存在",
                  board=TMP / "m2" / "board.json")

    write_board(TMP / "m3" / "board.json", [card("C", verify=[])])
    expect_reject("audit：可派卡缺 verify → 红", ["audit"], "可派卡缺 verify",
                  board=TMP / "m3" / "board.json")

    write_board(TMP / "m4" / "board.json", [card("P"), card("Q")])
    (TMP / "m4" / "BOARD.md").write_text("| id | 批次 |\n|---|---|\n| P | 演练 |\n", encoding="utf-8")
    expect_reject("audit：BOARD.md 行数 ≠ 卡数 → 红", ["audit"], "视图滞后",
                  board=TMP / "m4" / "board.json")

    # ── 八·补、check 的「无判据」分支（在真板上会被 audit 先拦，故用独立合成板）
    write_board(TMP / "m7" / "board.json", [card("V", status="in_progress", verify=[])])
    expect_reject("check 卡无 verify 也无 items → 拒", ["check", "V"], "没有登记 verify",
                  board=TMP / "m7" / "board.json")

    # ── 九、活档预算闸（close 时强制）
    write_board(TMP / "m5" / "board.json",
                [card("X", status="in_progress",
                      last_check={"ts": datetime.now().isoformat(), "pass": True, "results": []})],
                active_docs=["big.md"], max_active_lines=3)
    (TMP / "m5" / "big.md").write_text("1\n2\n3\n4\n5\n", encoding="utf-8")
    (TMP / "m5" / "raw.txt").write_text("evidence\n", encoding="utf-8")
    expect_reject("活档超预算 → close 拒", ["close", "X", "--evidence", "raw.txt"], "超预算",
                  board=TMP / "m5" / "board.json")

    # ── 十、停滞闸（wip_limit=2 才可能走到，否则先被 WIP 挡）
    old = (datetime.now() - timedelta(days=3)).isoformat()
    write_board(TMP / "m6" / "board.json",
                [card("S1", status="in_progress", started_at=old), card("S2")], wip_limit=2)
    expect_reject("有停滞卡时 start 新卡 → 拒", ["start", "S2"], "停滞",
                  board=TMP / "m6" / "board.json")

    # ── 十一、audit 的软提示（挂起卡无判据要能被点名）
    rc, out = run("audit")
    ok("audit 提示挂起卡无判据", "挂起卡无判据" in out, hit_line(out, "挂起卡无判据"))

    # ── 十二、resume 把交接原样打出来
    rc, out = run("resume")
    ok("resume 打出上次交接（D2 的 --next）", rc == 0 and "等修好 nope.txt 再继续" in out,
       f"rc={rc}｜{hit_line(out, '等修好')}")

    # ── 十三、unblock（12-12 00:05 新增命令：blocked_user 原本无正规解挂路径）
    write_board(TMP / "u1" / "board.json", [card("U1")], )
    expect_reject("unblock 非 blocked_user 卡 → 拒", ["unblock", "U1", "--note", "试一下解挂"],
                  "只有 blocked_user", board=TMP / "u1" / "board.json")

    write_board(TMP / "u2" / "board.json", [card("U2", status="blocked_user", verify=["true"])])
    expect_reject("unblock 不写依据 → 拒", ["unblock", "U2"], "必须写明决定依据",
                  board=TMP / "u2" / "board.json")
    expect_reject("unblock 依据过短（<6 字）→ 拒", ["unblock", "U2", "--note", "同意"],
                  "必须写明决定依据", board=TMP / "u2" / "board.json")

    rc, out = run("unblock", "U2", "--note", "用户 12-12 00:03 同意五类分法", board=TMP / "u2" / "board.json")
    b_u2 = json.loads((TMP / "u2" / "board.json").read_text(encoding="utf-8"))
    u2 = [x for x in b_u2["tasks"] if x["id"] == "U2"][0]
    ok("unblock 成功 → pending + blocked_on=none + 记依据",
       rc == 0 and u2["status"] == "pending" and u2.get("blocked_on") == "none"
       and "五类分法" in (u2.get("unblocked_note") or ""),
       f"rc={rc}｜status={u2['status']}｜note={u2.get('unblocked_note')}")

    print(f"\n通过 {len(PASS)} / 失败 {len(FAIL)}")
    # 沙盒必须收拾干净（23:28 残留 _drill/tmp/BOARD.md → 被 status 算成孤儿）
    shutil.rmtree(TMP, ignore_errors=True)
    shutil.rmtree(ROOT, ignore_errors=True)
    if FAIL:
        print("❌ 演练未过：")
        for f in FAIL:
            print(f"   · {f}")
        return 1
    print(f"✅ 门禁演练全绿（{len(PASS)}/{len(PASS)}）")
    return 0


if __name__ == "__main__":
    sys.exit(main())

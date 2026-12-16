#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gate.py — 单事实源门禁（方案：01-总览与结论/23-单事实源与门禁方案.md）

用途：把"做到哪了"从散文里抽出来，放进 board.json；用退出码强制约束，
      使"没验收 / 没证据 / 想同时干两件 / 中断不留交接"这四种情况**无法通过**。

命令：
  resume                        会话第一条：上次停在哪 / 进行中 / 停滞 / 下一件 / 等用户
  start   <id>                  启动（WIP=1、依赖必须 done、有停滞未清则拒）
  check   <id>                  跑任务登记的 verify 命令；全绿才算通过
  close   <id> --evidence P     收工（必须 check 通过 + 证据存在且非空）
  pause   <id> --next "..."     合法中断（next 必填，且不能是空话）
  status                        看板 + 停滞 + 孤儿文档 + 预算
  render                        生成 BOARD.md 与 04-执行记录/日志-YYYY-MM.md
  archive --days N [--dry-run]  归档已关闭任务的文档 + 生成 _archive/INDEX.md

退出码：0 通过 / 1 被门禁拒绝 / 2 脚本或数据错误
"""
import argparse
import csv
import fcntl
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_BOARD = HERE / "board.json"

# 视为"空话"的 next_action，pause 时拒绝
BAD_NEXT = {"继续", "继续做", "接着做", "待定", "todo", "todo:", "完成", "往下做", "看着办"}


# ─────────────────────────── 基础 ───────────────────────────

def now():
    return datetime.now().replace(microsecond=0)


def now_iso():
    return now().isoformat()


def parse_ts(s):
    if not s:
        return None
    try:
        return datetime.fromisoformat(str(s))
    except (ValueError, TypeError):
        return None


def die(msg, code=2):
    print(f"⛔ 错误：{msg}", file=sys.stderr)
    sys.exit(code)


def reject(msg):
    print(f"❌ 门禁拒绝：{msg}", file=sys.stderr)
    sys.exit(1)


def load_board(path):
    p = Path(path)
    if not p.exists():
        die(f"board 不存在：{p}")
    try:
        b = json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        die(f"board.json 不是合法 JSON：{e}")
    for k in ("meta", "tasks"):
        if k not in b:
            die(f"board.json 缺少字段 {k}")
    if not isinstance(b["tasks"], list):
        die("board.tasks 必须是数组")
    ids = [t.get("id") for t in b["tasks"]]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        die(f"board 里 id 重复：{sorted(dup)}")
    return b


def save_board(b, path):
    """写盘前加独占锁，避免多进程同时 close 互相覆盖。"""
    path = Path(path)
    b["meta"]["updated_at"] = now_iso()
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(b, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lock = path.with_name(path.name + ".lock")
    with open(lock, "w") as lf:
        try:
            fcntl.flock(lf, fcntl.LOCK_EX)
            os.replace(tmp, path)
        finally:
            fcntl.flock(lf, fcntl.LOCK_UN)


def ledger_path(board_path):
    return Path(board_path).parent / "ledger.jsonl"


def append_ledger(board_path, entry):
    entry = dict(entry)
    entry.setdefault("ts", now_iso())
    with open(ledger_path(board_path), "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def read_ledger(board_path):
    p = ledger_path(board_path)
    if not p.exists():
        return []
    out = []
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            out.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return out


def find_task(b, tid):
    for t in b["tasks"]:
        if t.get("id") == tid:
            return t
    return None


def need_task(b, tid):
    t = find_task(b, tid)
    if t is None:
        die(f"board 里没有任务 {tid}")
    return t


def deps_missing(b, t):
    done = {x["id"] for x in b["tasks"] if x.get("status") == "done"}
    return [d for d in (t.get("deps") or []) if d not in done]


def repo_root(b):
    r = (b["meta"].get("repo_root") or "").strip()
    if not r:
        die("board.meta.repo_root 未配置")
    p = Path(r)
    if not p.is_dir():
        die(f"repo_root 不存在：{p}")
    return p


def touch_time(board_path, t):
    """任务的最后一次'动过'时间：started_at / last_check / ledger 里该 id 的最新事件。"""
    times = []
    st = parse_ts(t.get("started_at"))
    if st:
        times.append(st)
    lc = t.get("last_check") or {}
    lt = parse_ts(lc.get("ts"))
    if lt:
        times.append(lt)
    for e in read_ledger(board_path):
        if e.get("id") == t.get("id"):
            et = parse_ts(e.get("ts"))
            if et:
                times.append(et)
    return max(times) if times else None


def age_days(ts):
    """距今天的自然日差，负值按 0 处理（board 里写了未来时间时不显示 -0.0）。"""
    if ts is None:
        return 999.0
    return max(0.0, (now() - ts).total_seconds() / 86400.0)


def stalled(board_path, b):
    days = float(b["meta"].get("stall_days", 2))
    out = []
    for t in b["tasks"]:
        if t.get("status") != "in_progress":
            continue
        age = age_days(touch_time(board_path, t))
        if age >= days:
            out.append((t, age))
    return out


def eval_expect(expect, rc, out):
    """expect 规则：exit0 / contains:XXX / regex:PATTERN"""
    expect = (expect or "exit0").strip()
    if expect == "exit0":
        return rc == 0, f"exit={rc}"
    if expect.startswith("contains:"):
        s = expect[len("contains:"):]
        ok = s in out
        return ok, f"{'找到' if ok else '未找到'} {s!r}"
    if expect.startswith("regex:"):
        pat = expect[len("regex:"):]
        ok = bool(re.search(pat, out, re.M))
        return ok, f"regex {pat!r} {'匹配' if ok else '未匹配'}"
    return False, f"未知 expect 规则 {expect!r}"


# ─────────────────────────── resume ───────────────────────────

def cmd_resume(args):
    b = load_board(args.board)
    led = read_ledger(args.board)

    print(f"=== {b['meta'].get('project')} · 开工检查 ===")

    if led:
        last = led[-1]
        print(f"上次事件：{last.get('ts')}  {last.get('id')}  {last.get('event')}")
        if last.get("event") == "pause" and last.get("next"):
            print(f"          上次留的下一步：{last['next']}")
    else:
        print("上次事件：无（首次开工）")

    running = [t for t in b["tasks"] if t.get("status") == "in_progress"]
    if running:
        for t in running:
            age = age_days(touch_time(args.board, t))
            print(f"进行中：{t['id']}  {t.get('title')}（已 {age:.1f} 天未动）")
            print(f"        下一步：{t.get('next_action') or '（未填）'}")
    else:
        print("进行中：无")

    rc = 0
    st = stalled(args.board, b)
    if st:
        limit = float(b["meta"].get("stall_days", 2))
        print(f"\n⛔ 停滞告警（超过 {limit:g} 天未动，先处理才能开新任务）：")
        for t, age in sorted(st, key=lambda x: -x[1]):
            print(f"   - {t['id']}  {age:.1f} 天：{t.get('next_action') or '（未填）'}")
        print("   → 二选一：继续做，或 gate.py pause <id> --next \"...\"")
        rc = 1

    paused = [t for t in b["tasks"] if t.get("status") == "paused"]
    if paused:
        print("\n已暂停（可恢复）：")
        for t in paused:
            print(f"   - {t['id']} → {t.get('next_action') or '（未填）'}")

    blocked = [t for t in b["tasks"] if t.get("status") == "blocked_user"]
    if blocked:
        print("\n等你决定：")
        for t in blocked:
            print(f"   - {t['id']}  {t.get('title')}")

    cands = [
        t for t in b["tasks"]
        if t.get("status") == "pending"
        and (t.get("blocked_on") or "none") == "none"
        and not deps_missing(b, t)
    ]
    if running:
        nxt = cands[0] if cands else None
        print(f"\n⚠️ 已有进行中 {running[0]['id']}（WIP=1）："
              + (f"下一件 {nxt['id']} 需先 close 或 pause 当前任务才能启动。" if nxt else "先收尾当前任务。"))
    elif cands:
        nxt = cands[0]
        print(f"\n下一件可做：{nxt['id']}  {nxt.get('title')}")
        print(f"  下一步：{nxt.get('next_action') or '（未填）'}")
    else:
        print("\n下一件可做：无（依赖未满足，或已全部结束）")

    total = len(b["tasks"])
    done = sum(1 for t in b["tasks"] if t.get("status") == "done")
    print(f"\n进度：{done}/{total} done，{len(running)} 进行中，{len(cands)} 可开工")

    # 每次开工顺带做结构对账：结构一破立刻发现，不用等人提醒
    audit_script = Path(__file__).resolve().parent / "_drill" / "audit_board.py"
    if audit_script.exists():
        r = subprocess.run([sys.executable, str(audit_script)], capture_output=True, text=True)
        if r.returncode != 0:
            print("\n❌ 结构对账未通过（gate.py audit 可看完整输出）：")
            for line in (r.stdout or "").strip().splitlines()[-6:]:
                print("  " + line)
            rc = 1

    print("结论：" + ("先处理上面的问题，再开新任务。" if rc else "可以开工。"))
    sys.exit(rc)


# ─────────────────────────── start ───────────────────────────

def cmd_start(args):
    b = load_board(args.board)
    t = need_task(b, args.id)

    if t.get("status") not in ("pending", "paused"):
        reject(f"{t['id']} 当前状态是 {t.get('status')}，只能启动 pending/paused 的任务")

    running = [x for x in b["tasks"] if x.get("status") == "in_progress" and x["id"] != t["id"]]
    limit = int(b["meta"].get("wip_limit", 1))
    if len(running) >= limit:
        reject(f"已有 {len(running)} 个进行中任务（WIP 上限 {limit}）。先 close 或 pause，再启动新的")

    miss = deps_missing(b, t)
    if miss:
        reject(f"{t['id']} 依赖未完成：{miss}")

    st = [x for x, _ in stalled(args.board, b) if x["id"] != t["id"]]
    if st:
        reject(f"存在停滞任务 {[x['id'] for x in st]}，先处理再开新任务")

    t["status"] = "in_progress"
    t["started_at"] = now_iso()
    save_board(b, args.board)
    append_ledger(args.board, {"id": t["id"], "event": "start"})

    print(f"✅ 已启动 {t['id']}  {t.get('title')}")
    print(f"   下一步：{t.get('next_action') or '（未填，先补）'}")


# ─────────────────────────── check ───────────────────────────

def cmd_check(args):
    b = load_board(args.board)
    t = need_task(b, args.id)

    if t.get("status") != "in_progress":
        reject(f"{t['id']} 不是进行中（当前 {t.get('status')}），无法 check")

    verify = t.get("verify") or []
    if not verify:
        reject(f"{t['id']} 没有登记 verify 命令。无验收命令 = 不能 check，也不能 close")

    root = repo_root(b)
    results = []
    all_pass = True
    print(f"=== check {t['id']} · {len(verify)} 条验收命令（cwd={root}）===")

    for v in verify:
        cmd = v.get("cmd", "")
        expect = v.get("expect", "exit0")
        if not cmd:
            reject("verify 里有空命令")
        # 每条 verify 可自带 timeout_sec（全量复跑要 70 分钟，默认 600s 永远超时）；
        # 命令行 --timeout 只作全局下限覆盖，单条设置优先。
        v_to = int(v.get("timeout_sec") or args.timeout)
        try:
            p = subprocess.run(
                cmd, shell=True, cwd=str(root),
                capture_output=True, text=True, timeout=v_to,
            )
            rc, out = p.returncode, (p.stdout or "") + (p.stderr or "")
        except subprocess.TimeoutExpired:
            rc, out = -1, f"TIMEOUT（>{v_to}s）"
        ok, detail = eval_expect(expect, rc, out)
        results.append({"cmd": cmd, "expect": expect, "pass": ok, "detail": detail, "rc": rc})
        print(f"{'✅' if ok else '❌'} {cmd}")
        print(f"     → {detail}")
        if not ok:
            all_pass = False
            tail = out.strip().splitlines()[-3:]
            if tail:
                print("     输出末尾：" + " | ".join(x.strip() for x in tail))

    t["last_check"] = {"ts": now_iso(), "pass": all_pass, "results": results}
    save_board(b, args.board)
    append_ledger(args.board, {
        "id": t["id"], "event": "check", "pass": all_pass,
        "passed": sum(1 for r in results if r["pass"]), "total": len(results),
    })

    if not all_pass:
        failed = [r["cmd"] for r in results if not r["pass"]]
        print(f"\n❌ check 未通过（{len(failed)}/{len(results)} 条失败），不能 close。")
        sys.exit(1)

    print(f"\n✅ check 全部通过（{len(results)}/{len(results)}），可以 close。")


# ─────────────────────────── close ───────────────────────────

def latest_acceptance_csv(here):
    """取"最近一次生成"的验收 CSV（按 mtime），而不是按文件名。

    因为单页验收 `verify-pages.cjs --filter=x` 会写当天同名的 .csv，
    只含被抓的页；必须用最新那份，才能反映刚跑的验收。
    """
    d = Path(here).parent / "数据契约卡"
    if not d.is_dir():
        return None
    cand = [p for p in d.glob("验收-有请求页-*.csv")]
    return max(cand, key=lambda p: p.stat().st_mtime) if cand else None


def runtime_gate(b, t, here):
    """任务登记了 runtime_check 时，close 前必须证明这些页在最新验收里真有请求。

    静态 grep 证明不了"运行时是否真发请求"（product-specification 有 useEffect 仍 0 请求），
    所以 A 方案各批一律以真实请求数为准。
    """
    rc = t.get("runtime_check")
    if not rc:
        return
    routes = rc.get("routes") or []
    mn = int(rc.get("min", 1))
    csvp = latest_acceptance_csv(here)
    if csvp is None:
        reject("找不到 验收-有请求页-*.csv，无法做运行时校验（先跑 verify-pages.cjs）")

    calls = {}
    with open(csvp, encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            p = row.get("页面") or ""
            n = int((row.get("业务请求数") or "0") or 0)
            calls[p] = max(calls.get(p, 0), n)

    missing = [p for p in routes if p not in calls]
    zero = [p for p in routes if p in calls and calls[p] < mn]
    if missing:
        reject(f"这些页不在最新验收 CSV（{csvp.name}）里：{missing}"
               f"。先重跑 verify-pages.cjs --filter=<关键字> 再 close")
    if zero:
        detail = "，".join(f"{p}={calls.get(p, 0)} 次" for p in zero)
        reject(f"运行时闸门未过（{csvp.name}）：{detail}（要求 ≥{mn} 次）。"
               f"先接真服务并重跑 verify-pages.cjs")
    print(f"运行时闸门：{len(routes)} 页均 ≥{mn} 次请求（{csvp.name}）")


def budget_report(b, here, enforce=True):
    docs = b["meta"].get("active_docs") or []
    limit = int(b["meta"].get("max_active_lines", 300))
    if not docs:
        print("（活档预算未启用：meta.active_docs 为空，跳过）")
        return
    total, rows = 0, []
    for d in docs:
        p = here / d
        n = sum(1 for _ in p.open(encoding="utf-8")) if p.exists() else 0
        total += n
        rows.append((d, n))
    over = total > limit or len(docs) > 6
    print(f"活档预算：{len(docs)} 份 / {total} 行（上限 6 份 / {limit} 行）"
          + ("  ❌ 超限" if over else "  ✅"))
    if over and enforce:
        reject(f"活档超预算（{len(docs)} 份 / {total} 行），先合并或归档再 close")


def cmd_close(args):
    b = load_board(args.board)
    t = need_task(b, args.id)

    if t.get("status") != "in_progress":
        reject(f"{t['id']} 不是进行中（当前 {t.get('status')}），不能 close")

    lc = t.get("last_check") or {}
    if not lc or not lc.get("pass"):
        reject(f"{t['id']} 未通过 check。先跑 gate.py check {t['id']}，全绿才能 close")

    ev = [e for e in (args.evidence or []) if e.strip()]
    if not ev:
        reject("close 必须用 --evidence 提供产出物路径（没有证据 = 不算完成）")

    root = repo_root(b)
    bad = []
    for e in ev:
        p = Path(e)
        cand = [p] if p.is_absolute() else [root / e, Path(args.board).parent / e]
        hit = next((c for c in cand if c.exists() and c.stat().st_size > 0), None)
        if hit is None:
            bad.append(e)
    if bad:
        reject(f"证据不存在或为空：{bad}")

    runtime_gate(b, t, Path(args.board).parent)
    budget_report(b, Path(args.board).parent)

    t["status"] = "done"
    t["closed_at"] = now_iso()
    t["evidence"] = ev
    save_board(b, args.board)
    append_ledger(args.board, {
        "id": t["id"], "event": "close",
        "evidence": ev, "checks": f"{sum(1 for r in lc.get('results', []) if r.get('pass'))}/{len(lc.get('results', []))}",
    })

    print(f"✅ 已关闭 {t['id']}  {t.get('title')}")
    print(f"   证据：{ev}")

    # 关闭后立刻刷新看板，避免 BOARD.md 停在旧状态（"过期当现状"的老坑）
    do_render(b, args.board, quiet=True)
    print("   BOARD.md 已自动刷新")


# ─────────────────────────── pause ───────────────────────────

def cmd_pause(args):
    b = load_board(args.board)
    t = need_task(b, args.id)

    if t.get("status") != "in_progress":
        reject(f"{t['id']} 不是进行中（当前 {t.get('status')}），无需 pause")

    nxt = (args.next or "").strip()
    if not nxt:
        reject("pause 必须用 --next 写清'下一步唯一动作'，否则中断后就会丢")
    if nxt in BAD_NEXT or len(nxt) < 6:
        reject(f"--next 太空（{nxt!r}）：要写可执行的单步，例如「出 3 段区块→端点字段对齐表」")

    t["status"] = "paused"
    t["next_action"] = nxt
    t["paused_at"] = now_iso()
    save_board(b, args.board)
    append_ledger(args.board, {"id": t["id"], "event": "pause", "next": nxt})

    print(f"✅ 已暂停 {t['id']}，交接已记：{nxt}")
    print("   （resume 时会把这句话原样打出来）")


# ─────────────────────────── status ───────────────────────────

def scan_orphans(b, here):
    ids = {t["id"] for t in b["tasks"]}
    exempt = set()
    for e in b["meta"].get("exempt_docs", []):
        try:
            exempt.add((here / e).resolve())
        except OSError:
            pass
    orphans = []
    for p in sorted(here.rglob("*.md")):
        rp = p.resolve()
        if rp in exempt or "_archive" in p.parts:
            continue
        # 生成物不算孤儿：BOARD.md 已在 exempt；月日志是 render 产物
        if re.match(r"日志-\d{4}-\d{2}\.md$", p.name):
            continue
        head = "\n".join(p.read_text(encoding="utf-8", errors="ignore").splitlines()[:20])
        m = re.search(r"^\s*task(?:_id)?\s*[:：]\s*([A-Za-z0-9\-_]+)", head, re.M)
        if not m:
            orphans.append((p, "无 task 标注"))
        elif m.group(1) not in ids:
            orphans.append((p, f"task={m.group(1)} 不在 board"))
    return orphans


def cmd_status(args):
    b = load_board(args.board)
    here = Path(args.board).parent
    tasks = b["tasks"]

    print(f"=== BOARD · {b['meta'].get('project')} ===（{now_iso()}）")

    batches = {}
    for t in tasks:
        batches.setdefault(t.get("batch") or "未分组", []).append(t)

    print("\n批次进度：")
    for name, ts in batches.items():
        done_n = sum(1 for t in ts if t.get("status") == "done")
        run_n = sum(1 for t in ts if t.get("status") == "in_progress")
        print(f"  {name:<6} {done_n}/{len(ts)} done" + (f"，{run_n} 进行中" if run_n else ""))

    gov = [t for t in tasks if t["id"].startswith("GOV")]
    dev = [t for t in tasks if not t["id"].startswith("GOV")]
    print(f"  两行口径：机制 {sum(1 for t in gov if t.get('status') == 'done')}/{len(gov)}"
          f"｜开发 {sum(1 for t in dev if t.get('status') == 'done')}/{len(dev)}")

    print("\n任务：")
    icon = {"pending": "·", "in_progress": "▶", "paused": "⏸", "blocked_user": "⛔", "done": "✅"}
    for t in tasks:
        dep = ",".join(t.get("deps") or []) or "-"
        print(f"  {icon.get(t.get('status'), '?')} {t['id']:<9} {t.get('status'):<13} deps={dep:<14} {t.get('title')}")

    st = stalled(args.board, b)
    print("\n停滞：" + ("无" if not st else ""))
    for t, age in sorted(st, key=lambda x: -x[1]):
        print(f"  ⛔ {t['id']} {age:.1f} 天未动 → {t.get('next_action')}")

    blocked = [t for t in tasks if t.get("status") == "blocked_user"]
    print("\n等你决定：" + ("无" if not blocked else ""))
    for t in blocked:
        print(f"  ⛔ {t['id']} {t.get('title')}")

    print()
    budget_report(b, here, enforce=False)

    orphans = scan_orphans(b, here)
    print(f"\n孤儿文档（无 task 标注 / task 不在 board）：{len(orphans)} 份")
    for p, why in orphans[:30]:
        print(f"  - {p.relative_to(here)}  （{why}）")
    if len(orphans) > 30:
        print(f"  …… 其余 {len(orphans) - 30} 份省略")
    print("\n（孤儿文档不是错误，但说明'整理了没被引用'；归档后应为 0）")


# ─────────────────────────── render ───────────────────────────

def do_render(b, board_path, quiet=False):
    led = read_ledger(board_path)
    here = Path(board_path).parent
    tasks = b["tasks"]

    total = len(tasks)
    done = sum(1 for t in tasks if t.get("status") == "done")
    run = [t for t in tasks if t.get("status") == "in_progress"]

    gov = [t for t in tasks if t["id"].startswith("GOV")]
    dev = [t for t in tasks if not t["id"].startswith("GOV")]
    gov_done = sum(1 for t in gov if t["status"] == "done")
    dev_done = sum(1 for t in dev if t["status"] == "done")
    hist_done = sum(1 for t in dev if t["status"] == "done" and t["id"].startswith("H-"))

    lines = [
        "# BOARD（自动生成，勿手改）",
        "",
        f"> 由 `gate.py render` 生成于 {now_iso()}。**唯一执行入口是 `board.json`**，本文件只是视图。",
        "",
        "进度（分两类，别混着看）：",
        "",
        f"- **机制**（GOV-*）：**{gov_done}/{len(gov)}** done",
        f"- **开发**（其余）：**{dev_done}/{len(dev)}** done —— 历史已办 {hist_done} 项，本次待办 {len(dev) - dev_done} 项，{len(run)} 进行中",
        "",
        f"> 合计 {done}/{total}。机制做完不等于业务做完。",
        "",
        "| id | 批次 | 状态 | 标题 | 下一步 | 依赖 |",
        "|---|---|---|---|---|---|",
    ]
    for t in tasks:
        lines.append(
            f"| {t['id']} | {t.get('batch')} | {t.get('status')} | {t.get('title')} | "
            f"{(t.get('next_action') or '—')} | {','.join(t.get('deps') or []) or '—'} |"
        )

    st = stalled(board_path, b)
    lines += ["", "## 停滞", ""]
    lines += ["- 无"] if not st else [f"- ⛔ {t['id']} {a:.1f} 天：{t.get('next_action')}" for t, a in st]

    lines += ["", "## 最近事件", ""]
    for e in led[-10:]:
        lines.append(f"- {e.get('ts')} · {e.get('id')} · {e.get('event')}"
                     + (f" · pass={e.get('pass')}" if "pass" in e else "")
                     + (f" · {e.get('next')}" if e.get("next") else ""))

    (here / "BOARD.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    if not quiet:
        print(f"✅ 已生成 {here / 'BOARD.md'}")

    bymonth = {}
    for e in led:
        m = (e.get("ts") or "")[:7] or "unknown"
        bymonth.setdefault(m, []).append(e)

    logdir = here / "04-执行记录"
    logdir.mkdir(parents=True, exist_ok=True)
    for m, es in sorted(bymonth.items()):
        out = [f"# 执行日志 {m}（自动生成，勿手改）", "",
               f"> 由 `gate.py render` 从 `ledger.jsonl` 生成于 {now_iso()}。按月分卷，按 id 查。", "",
               "| 时间 | 任务 | 事件 | 结果 | 备注 |", "|---|---|---|---|---|"]
        for e in es:
            res = ""
            if "pass" in e:
                res = "通过" if e["pass"] else "失败"
            note = e.get("next") or ""
            if e.get("evidence"):
                note = "; ".join(e["evidence"])
            out.append(f"| {e.get('ts')} | {e.get('id')} | {e.get('event')} | {res} | {note} |")
        f = logdir / f"日志-{m}.md"
        f.write_text("\n".join(out) + "\n", encoding="utf-8")
        if not quiet:
            print(f"✅ 已生成 {f}")


def cmd_render(args):
    b = load_board(args.board)
    do_render(b, args.board)


# ─────────────────────────── archive ───────────────────────────

def cmd_archive(args):
    b = load_board(args.board)
    here = Path(args.board).parent
    root = repo_root(b)
    cutoff = now() - timedelta(days=args.days)

    targets = []
    for t in b["tasks"]:
        if t.get("status") != "done":
            continue
        ct = parse_ts(t.get("closed_at"))
        if not ct or ct > cutoff:
            continue
        for e in (t.get("evidence") or []):
            if not e.endswith(".md"):
                continue
            cand = [Path(e)] if Path(e).is_absolute() else [here / e, root / e]
            hit = next((c for c in cand if c.exists()), None)
            if hit and here in hit.resolve().parents:
                targets.append((t["id"], hit, ct))

    seen = set()
    uniq = []
    for tid, p, ct in targets:
        if p in seen:
            continue
        seen.add(p)
        uniq.append((tid, p, ct))

    print(f"归档候选：{len(uniq)} 份（closed_at ≤ {cutoff.isoformat(sep=' ')}）")
    for tid, p, ct in uniq:
        print(f"  - [{tid}] {p.relative_to(here)}  （closed {ct.date()}）")

    if args.dry_run:
        print("\n--dry-run：不移动任何文件。")
        return

    index_rows = []
    for tid, p, ct in uniq:
        dest_dir = here / "_archive" / f"{ct.year}-{ct.month:02d}"
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest = dest_dir / f"{tid}__{p.name}"
        if dest.exists():
            dest.unlink()
        shutil.move(str(p), str(dest))
        index_rows.append((tid, dest))
        print(f"✅ 已移动 → {dest.relative_to(here)}")

    idx = here / "_archive" / "INDEX.md"
    old = idx.read_text(encoding="utf-8").splitlines() if idx.exists() else [
        "# 归档索引（自动生成）", "",
        "> 按 task id 查，不按时间顺读。", "",
        "| task | 文档 |", "|---|---|",
    ]
    for tid, dest in index_rows:
        old.append(f"| {tid} | {dest.relative_to(here)} |")
    idx.parent.mkdir(parents=True, exist_ok=True)
    idx.write_text("\n".join(old) + "\n", encoding="utf-8")
    print(f"✅ 已更新 {idx.relative_to(here)}")


# ─────────────────────────── main ───────────────────────────

def cmd_add(args):
    """新增任务：用 --json 传定义，避免手工改 board.json 出错。"""
    b = load_board(args.board)
    try:
        t = json.loads(args.json)
    except json.JSONDecodeError as e:
        die(f"--json 不是合法 JSON：{e}")
    if not isinstance(t, dict):
        die("--json 必须是对象")
    for k in ("id", "title"):
        if not t.get(k):
            die("新增任务必须含 id 与 title")
    if find_task(b, t["id"]):
        die(f"任务 {t['id']} 已存在（改定义请直接编辑 board 或用 log 查）")

    base = {"batch": "未分组", "deps": [], "status": "pending", "started_at": None,
            "closed_at": None, "verify": [], "evidence": [], "plan": "",
            "next_action": "", "blocked_on": "none", "note": "", "last_check": None}
    base.update(t)
    for d in base.get("deps") or []:
        if not find_task(b, d):
            die(f"依赖 {d} 不存在，先加它")
    for v in base.get("verify") or []:
        if not v.get("cmd"):
            die("verify 里有空命令")

    b["tasks"].append(base)
    save_board(b, args.board)
    append_ledger(args.board, {"id": base["id"], "event": "add"})
    print(f"✅ 已新增 {base['id']}  {base['title']}")
    print(f"   依赖 {base.get('deps') or '无'}｜验收 {len(base.get('verify') or [])} 条")


def cmd_log(args):
    """查单个任务的事件链：什么时候 start / check / pause / close，中途留了什么话。"""
    b = load_board(args.board)
    t = need_task(b, args.id)
    print(f"=== {t['id']} · {t.get('title')} ===")
    print(f"状态 {t.get('status')}｜started {t.get('started_at')}｜closed {t.get('closed_at')}")
    if t.get("next_action"):
        print(f"下一步：{t['next_action']}")
    if t.get("evidence"):
        print(f"证据：{t['evidence']}")
    if t.get("last_check"):
        lc = t["last_check"]
        print(f"最近 check：{lc.get('ts')} {'通过' if lc.get('pass') else '失败'}")

    evs = [e for e in read_ledger(args.board) if e.get("id") == t["id"]]
    print(f"\n事件链（{len(evs)} 条）：")
    for e in evs:
        extra = ""
        if e.get("event") == "check":
            extra = f"  {e.get('passed')}/{e.get('total')} 通过"
        elif e.get("event") == "pause":
            extra = f"  next={e.get('next')}"
        elif e.get("event") == "close":
            extra = f"  checks={e.get('checks')}"
        print(f"  {e.get('ts')}  {e.get('event')}{extra}")


def cmd_update(args):
    """改任务定义（deps/verify/plan/next…），免手工改 board.json。"""
    b = load_board(args.board)
    t = need_task(b, args.id)
    try:
        patch = json.loads(args.json)
    except json.JSONDecodeError as e:
        die(f"--json 不是合法 JSON：{e}")
    allow = {"title", "batch", "deps", "verify", "plan", "next_action",
             "blocked_on", "note", "runtime_check", "pages"}
    bad = [k for k in patch if k not in allow]
    if bad:
        die(f"这些字段不允许改：{bad}（status 由 start/close 管）")
    for d in patch.get("deps", []) or []:
        if d != t["id"] and not find_task(b, d):
            die(f"依赖 {d} 不存在")
    t.update(patch)
    save_board(b, args.board)
    append_ledger(args.board, {"id": t["id"], "event": "update", "fields": sorted(patch)})
    print(f"✅ 已更新 {t['id']}：{', '.join(sorted(patch))}")


FILE_RE = re.compile(r"['\"]([^'\"]+\.(?:md|csv|json|ts|tsx|py|sh|js))['\"]")
DIR_RE = re.compile(r"(?:^|[\s='\"])((?:client|cloud|tasknet)/[^\s'\"]*)")


def cmd_preflight(args):
    """verify 路径预检。

    父目录不存在 = 路径写错（执行时必假红，P3 踩过）
    文件不存在但父目录在 = 产出物还没生成（正常）
    """
    b = load_board(args.board)
    root = repo_root(b)
    here = Path(args.board).parent
    problems, checked = [], 0

    for t in b["tasks"]:
        for v in t.get("verify") or []:
            cmd = v.get("cmd", "")
            for m in FILE_RE.finditer(cmd):
                p = m.group(1)
                checked += 1
                cands = [Path(p)] if Path(p).is_absolute() else [root / p, here / p]
                if any(c.exists() for c in cands):
                    continue
                if not any(c.parent.exists() for c in cands):
                    problems.append(f"{t['id']}: 父目录不存在 → {p}")
            for m in DIR_RE.finditer(cmd):
                p = m.group(1).rstrip("/")
                if Path(p).suffix:
                    continue  # 文件路径，已在上面检查
                checked += 1
                if not any((x / p).is_dir() for x in (root, here)):
                    problems.append(f"{t['id']}: 目录不存在 → {p}")

    print(f"verify 路径预检：{checked} 条")
    if problems:
        for x in problems:
            print("  ❌ " + x)
        print(f"\n❌ {len(problems)} 处路径写错（父目录/目录不存在，执行时必假红）")
        sys.exit(1)
    print("✅ 路径父目录都在（产出物可以还没生成）")


def cmd_audit(args):
    """把文档 ↔ board 的结构对账挂进门禁：结构一破就报红。"""
    script = Path(__file__).resolve().parent / "_drill" / "audit_board.py"
    if not script.exists():
        die(f"找不到对账脚本：{script}")
    p = subprocess.run([sys.executable, str(script)], capture_output=True, text=True)
    sys.stdout.write(p.stdout)
    if p.returncode != 0:
        sys.stderr.write(p.stderr)
        sys.exit(1)


def main():
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--board", default=str(DEFAULT_BOARD), help="board.json 路径")

    ap = argparse.ArgumentParser(prog="gate.py", description="单事实源门禁")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sp = sub.add_parser("resume", parents=[common], help="开工检查")
    sp.set_defaults(func=cmd_resume)

    sp = sub.add_parser("start", parents=[common], help="启动任务")
    sp.add_argument("id")
    sp.set_defaults(func=cmd_start)

    sp = sub.add_parser("check", parents=[common], help="跑验收命令")
    sp.add_argument("id")
    sp.add_argument("--timeout", type=int, default=600)
    sp.set_defaults(func=cmd_check)

    sp = sub.add_parser("close", parents=[common], help="关闭任务")
    sp.add_argument("id")
    sp.add_argument("--evidence", nargs="+", default=[])
    sp.set_defaults(func=cmd_close)

    sp = sub.add_parser("pause", parents=[common], help="暂停并交接")
    sp.add_argument("id")
    sp.add_argument("--next", dest="next", default="")
    sp.set_defaults(func=cmd_pause)

    sp = sub.add_parser("status", parents=[common], help="看板")
    sp.set_defaults(func=cmd_status)

    sp = sub.add_parser("render", parents=[common], help="生成 BOARD.md 与月日志")
    sp.set_defaults(func=cmd_render)

    sp = sub.add_parser("archive", parents=[common], help="归档已关闭任务文档")
    sp.add_argument("--days", type=int, default=14)
    sp.add_argument("--dry-run", action="store_true")
    sp.set_defaults(func=cmd_archive)

    sp = sub.add_parser("audit", parents=[common], help="文档 ↔ board 结构对账")
    sp.set_defaults(func=cmd_audit)

    sp = sub.add_parser("add", parents=[common], help="新增任务（--json）")
    sp.add_argument("--json", required=True)
    sp.set_defaults(func=cmd_add)

    sp = sub.add_parser("log", parents=[common], help="查单任务事件链")
    sp.add_argument("id")
    sp.set_defaults(func=cmd_log)

    sp = sub.add_parser("update", parents=[common], help="改任务定义（--json）")
    sp.add_argument("id")
    sp.add_argument("--json", required=True)
    sp.set_defaults(func=cmd_update)

    sp = sub.add_parser("preflight", parents=[common], help="verify 路径预检")
    sp.set_defaults(func=cmd_preflight)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""check_board_hygiene.py —— 防架空闸门（G-A / G-B / G-C）通用检查

为什么有这个脚本：
  2026-12-10 用户指出「机制被架空，不是机制没用」。实测三种架空形态：
    A 新建板绕过唯一入口 → 原板 WIP/依赖/停滞全失效
    B 直接改 json 标 done  → done 无 check 无证据，假绿
    C 假 verify            → expect 写成 `total=136` 之类，真跑 check 必失败
  本脚本把三条做成可跑检查，任何板都能查，不依赖某个板专属的 audit_board.py。

判据：
  G-A 单执行板    ：status≠archived 的板只能有 1 个
  G-B done 有据   ：每个 done 必须有实时 close 事件（backfilled:true 不算）
  G-C verify 合法 ：expect 必须是 exit0 / contains: / regex:

用法：
  python3 tasknet/scripts/check_board_hygiene.py            # 查 tasknet 下所有板
  python3 tasknet/scripts/check_board_hygiene.py --board <path/board.json>
退出码：0 全过；1 有违规
"""
import json
import sys
import glob
import os

VALID = ('exit0', 'contains:', 'regex:')
# 纪律生效时间：早于此时间完成的 done 无实时 close，记为「历史欠账」不计硬违规；
# 晚于此时刻仍是 backfilled / 无 close，就是**新违规**。
# 依据：2026-12-10 09:10 用户定「机制被架空≠机制没用」，四条闸门自此生效。
HYGIENE_SINCE = '2026-12-10T09:00:00'


def load_board(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def load_ledger(board_path):
    lp = os.path.join(os.path.dirname(board_path), 'ledger.jsonl')
    ev = {}
    if not os.path.exists(lp):
        return ev, False
    with open(lp, encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                e = json.loads(line)
            except Exception:
                continue
            ev.setdefault(e.get('id'), []).append(e)
    return ev, True


def check(board_path, active_count, verbose=True):
    b = load_board(board_path)
    name = os.path.basename(os.path.dirname(board_path))
    ev, has_ledger = load_ledger(board_path)
    fails = []
    # 显式豁免（必须写原因，不隐藏）：meta.grandfathered = [{ids:[...], reason:"...", at:"..."}]
    grand = set()
    for g in (b.get('meta', {}).get('grandfathered') or []):
        grand.update(g.get('ids') or [])

    # G-C verify 白名单
    bad_verify = []
    for t in b.get('tasks', []):
        for v in (t.get('verify') or []):
            e = (v.get('expect') or 'exit0').strip()
            if not e.startswith(VALID):
                bad_verify.append((t.get('id'), e[:40]))
    if bad_verify:
        fails.append(f"G-C 假 verify {len(bad_verify)} 条：{bad_verify[:5]}")

    # G-B done 必须有实时 close
    done = [t for t in b.get('tasks', []) if t.get('status') == 'done']
    legacy, no_close, backfilled, grandfathered = [], [], [], []
    for t in done:
        tid = t.get('id')
        closed_at = (t.get('closed_at') or '')[:19]
        is_legacy = closed_at and closed_at < HYGIENE_SINCE
        events = ev.get(tid, [])
        closes = [e for e in events if e.get('event') == 'close']
        real = [e for e in closes if not e.get('backfilled')]
        if real:
            continue
        if tid in grand:
            grandfathered.append(tid)
        elif is_legacy:
            legacy.append(tid)
        elif not closes:
            no_close.append(tid)
        else:
            backfilled.append(tid)
    if no_close:
        fails.append(f"G-B done 无任何 close 事件（纪律生效后）{len(no_close)} 个：{no_close[:6]}")
    if backfilled:
        fails.append(f"G-B done 只有 backfilled close（纪律生效后）{len(backfilled)} 个：{backfilled[:6]}")

    # 附加：WIP
    inprog = [t.get('id') for t in b.get('tasks', []) if t.get('status') == 'in_progress']
    if len(inprog) > 1:
        fails.append(f"WIP>1：{inprog}")

    if verbose:
        mark = '✅' if not fails else '❌'
        print(f"{mark} {name}: 任务 {len(b.get('tasks', []))} / done {len(done)}"
              f" / ledger {'有' if has_ledger else '**无**'}")
        if legacy:
            print(f"     （历史欠账 {len(legacy)} 个，早于纪律生效时间，不计硬违规：{legacy[:6]}）")
        if grandfathered:
            print(f"     （已登记豁免 {len(grandfathered)} 个，原因见 meta.grandfathered：{grandfathered[:8]}）")
        for f in fails:
            print(f"     {f}")
    return fails


def main():
    args = sys.argv[1:]
    if '--board' in args:
        p = args[args.index('--board') + 1]
        boards = [p]
    else:
        here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        boards = sorted(glob.glob(os.path.join(here, '*/board.json')))

    # G-A 单执行板
    active = []
    for p in boards:
        b = load_board(p)
        if b.get('meta', {}).get('archived'):
            continue
        if any(t.get('status') in ('pending', 'in_progress') for t in b.get('tasks', [])):
            active.append(os.path.basename(os.path.dirname(p)))

    print(f"参与检查的板：{len(boards)} 个\n")
    total = []
    for p in boards:
        total += check(p, len(active))

    print()
    if len(active) > 1:
        print(f"⚠ G-A 多板同时活跃 {len(active)} 个：{active}")
        print("   处置：新工作应加进当前执行板的批次，不新建板；")
        print("   若确实要切板，先把旧板 meta.archived=true 并写理由。")
    else:
        print(f"✅ G-A 单执行板：{active or '（无活跃板）'}")

    hard = [f for f in total if f.startswith(('G-B', 'G-C', 'WIP'))]
    if hard:
        print(f"\n❌ 硬违规 {len(hard)} 项（G-B/G-C/WIP），必须修")
        sys.exit(1)
    print("\n✅ 硬闸门全过（G-B / G-C / WIP）")
    sys.exit(0)


if __name__ == '__main__':
    main()

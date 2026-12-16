#!/usr/bin/env python3
"""F12 校验器：12 个 IM 协作群真的建齐、成员与配置一致、前端群名不漂移。

用法：python3 check-f12.py [<项>|all]
  groups   12 群都有 groupId 且 IM 侧可查（/api/im/groups）
  members  12 群实际成员与 pilot-groups.json 期望完全相等（缺/多都判红）
  names    前端 chatGroupName 的 12 个值与配置里的群名逐字一致
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")
CLOUD_IM = REPO / "cloud" / "im" / "group"
CONFIG = CLOUD_IM / "pilot-groups.json"
STATE = CLOUD_IM / "group-map.json"
RCG = REPO / "client" / "renderer" / "src" / "components" / "chainNav" / "roleChatGroup.ts"
TSX = REPO / "cloud" / "server" / "node_modules" / ".bin" / "tsx"


def ok(m: str) -> int:
    print("PASS"); print("  " + m); return 0


def fail(m: str) -> int:
    print("FAIL"); print("  " + m); return 1


def cfg() -> dict:
    return json.loads(CONFIG.read_text(encoding="utf-8"))


def state() -> dict:
    return json.loads(STATE.read_text(encoding="utf-8"))


def check_groups() -> int:
    c, s = cfg(), state()
    gs = c.get("groups") or []
    if len(gs) != 12:
        return fail(f"配置只有 {len(gs)} 群，应为 12")
    off = [g["key"] for g in gs if not g.get("enabled")]
    if off:
        return fail(f"仍有未启用群：{off}")
    missing = [g["key"] for g in gs if not (s.get("groups", {}).get(g["key"]) or {}).get("groupId")]
    if missing:
        return fail(f"group-map 缺 groupId：{missing}")
    # IM 侧实际可查
    try:
        with urllib.request.urlopen("http://localhost:8080/api/im/groups", timeout=15) as r:
            body = json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
        return fail(f"/api/im/groups 打不通：{e}")
    live = body.get("groups") or (body.get("data") or {}).get("groups") or []
    if len(live) != 12:
        return fail(f"/api/im/groups 只回 {len(live)} 群，应为 12")
    live_ids = {g.get("groupId") for g in live}
    want_ids = {(s["groups"][g["key"]])["groupId"] for g in gs}
    if live_ids != want_ids:
        return fail(f"IM 侧群与 group-map 不一致：缺 {sorted(want_ids - live_ids)} 多 {sorted(live_ids - want_ids)}")
    return ok(f"12 群全部有 groupId，IM 侧实查 {len(live)} 群一致")


def check_members() -> int:
    p = subprocess.run(
        [str(TSX), "im/group/provision-pilot.ts", "--verify"],
        cwd=str(REPO / "cloud"), capture_output=True, text=True, timeout=240,
    )
    if p.returncode != 0:
        return fail("provision-pilot --verify 执行失败：" + (p.stderr or "")[:200])
    bad = []
    seen = 0
    for line in p.stdout.splitlines():
        m = re.match(r"\s*(\S.+?):\s*(@TGS#\S+)\s*成员=(\d+)\s*缺=\[([^\]]*)\]\s*多=\[([^\]]*)\]", line)
        if not m:
            continue
        seen += 1
        name, _gid, cnt, miss, extra = m.groups()
        if miss.strip() or extra.strip():
            bad.append(f"{name}(缺={miss}|多={extra})")
    if seen != 12:
        return fail(f"verify 只覆盖 {seen} 群，应为 12")
    if bad:
        return fail(f"{len(bad)} 个群成员与配置不符：{bad[:4]}")
    return ok("12 群实际成员与配置完全一致（缺=[] 多=[]）")


def check_names() -> int:
    c = cfg()
    src = RCG.read_text(encoding="utf-8")
    blk = re.search(r"export const chatGroupName = \{(.*?)\};", src, re.S)
    if not blk:
        return fail("roleChatGroup.ts 里找不到 chatGroupName")
    front = dict(re.findall(r"(\w+)\s*:\s*'([^']+)'", blk.group(1)))
    diff = []
    for g in c["groups"]:
        k = g["key"]
        if front.get(k) != g.get("name"):
            diff.append(f"{k}: 前端「{front.get(k)}」≠ 配置「{g.get('name')}」")
    if diff:
        return fail("前端群名与真实群名漂移：" + "；".join(diff))
    return ok(f"前端 chatGroupName {len(front)} 个键与配置群名逐字一致")


def main() -> int:
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    fn = {"groups": check_groups, "members": check_members, "names": check_names}
    if what in fn:
        return fn[what]()
    rc = 0
    for k in ("groups", "members", "names"):
        rc |= fn[k]()
    return rc


if __name__ == "__main__":
    sys.exit(main())

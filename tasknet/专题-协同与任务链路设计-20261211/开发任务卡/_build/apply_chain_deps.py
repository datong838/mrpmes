#!/usr/bin/env python3
"""按业务链权威顺序为剩余卡补依赖（保留既有依赖，只增不减；加完做无环/可达校验）。

依据：client/renderer/src/components/chainNav/businessChainMap.ts flowDefinitions.pages
+ 用户 2026-12-17 令「把依赖关系理顺」。只补同链直接前驱；跨链交接只取链定义里明确的前段。
不改状态/verify/证据；只改 deps，并回写 cards/<id>.md 的「依赖卡」行。
"""
from __future__ import annotations
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
BOARD = CARD_DIR / "board.json"

# 业务码 → 卡号（多卡节点按执行序）。来自 board.json title 提取，人工确认。
CODE_CARDS = {
    "SAL-01": ["N01", "N02"], "SAL-02": ["N03"], "SAL-03": ["N04"], "SAL-04": ["N05"],
    "SAL-05": ["N06"], "SAL-06": ["N07"],
    "ENG-01": ["N08"], "ENG-02": ["N09", "N10"], "ENG-03": ["N11"],
    "PLN-01": ["N12"], "PLN-02": ["N13", "N14"], "PLN-03": ["N15", "N66", "N67"], "PLN-04": ["N16"],
    "SHOP-01": ["N17"], "SHOP-02": ["N18", "N61"], "SHOP-03": ["N19"],
    "MOLD-01": ["N20"], "MOLD-02": ["N21"], "MOLD-03": ["N22"],
    "EQ-01": ["N23"], "EQ-02": ["N24"], "EQ-03": ["N25"],
    "ENE-01": ["N26"], "ENE-02": ["N27"],
    "WH-01": ["N28"], "WH-02": ["N29"], "WH-03": ["N30"], "WH-04": ["N31"], "WH-05": ["N32"],
    "QLT-01": ["N33"], "QLT-02": ["N34"], "QLT-03": ["N35", "N36"], "QLT-04": ["N37"],
    "BUY-01": ["N38"], "BUY-02": ["N39"], "BUY-03": ["N40", "N41"], "BUY-04": ["N69"],
    "FIN-01": ["N43"], "FIN-02": ["N44"], "FIN-03": ["N46"], "FIN-04": ["N45"],
    "FIN-05": ["N47", "N48"], "FIN-06": ["N42"],
    "HR-01": ["N49"], "HR-02": ["N50"], "HR-03": ["N51"],
    "DOC-01": ["N52"], "DOC-02": ["N53"], "DOC-03": ["N54", "N65"],
    "ADM-01": ["N55", "N68", "N70"], "ADM-02": ["N56", "N57", "N58", "N59"], "ADM-03": ["N60"],
    "MGT-01": ["N62"], "MGT-02": ["N63"], "MGT-03": ["N64"],
}

# 权威链顺序（同 flowDefinitions.pages；support 不进依赖，避免过约束）
CHAINS = {
    "sales": ["SAL-01", "SAL-02", "SAL-05", "SAL-03", "SAL-04", "SAL-06"],
    "engineering": ["ENG-01", "ENG-02", "ENG-03"],
    "planning": ["PLN-01", "BUY-01", "PLN-02", "PLN-03", "SHOP-01", "PLN-04"],
    "production": ["SHOP-01", "SHOP-02", "QLT-02", "QLT-03", "WH-02", "SHOP-03"],
    "quality": ["QLT-01", "QLT-02", "QLT-03", "QLT-04"],
    "mold": ["MOLD-01", "MOLD-02", "MOLD-03"],
    "procurement": ["BUY-01", "BUY-02", "WH-01", "QLT-03", "FIN-01", "FIN-03"],
    "subcontract": ["BUY-03", "WH-02", "WH-01", "FIN-01"],
    "warehouse": ["WH-01", "WH-02", "WH-03", "WH-04", "WH-05"],
    "finance": ["FIN-01", "FIN-02", "FIN-04", "FIN-03", "FIN-05", "FIN-06"],
    "people": ["HR-01", "HR-02", "HR-03"],
    "equipment": ["EQ-01", "EQ-02", "EQ-03"],
    "energy": ["ENE-01", "ENE-02", "FIN-05"],
    "platform": ["DOC-01", "DOC-02", "DOC-03", "ADM-02", "ADM-01", "ADM-03"],
    "improvement": ["MGT-01", "MGT-03", "MGT-02"],
    "correction": ["SHOP-02", "QLT-03", "WH-03", "FIN-05", "HR-02", "FIN-06"],
}
# 同一业务码多卡（如 DOC-03 = N54/N65）按卡号顺序串成节点内小链。
CHAIN_OF = {}
for chain, codes in CHAINS.items():
    for code in codes:
        CHAIN_OF.setdefault(code, []).append(chain)


def last_card(code):
    cards = CODE_CARDS.get(code, [])
    return cards[-1] if cards else None


def first_card(code):
    cards = CODE_CARDS.get(code, [])
    return cards[0] if cards else None


def compute_additions(byid):
    """返回 {cid: [要新增的前驱...]}；只补同链前一节点最后一张卡。"""
    add = {}
    # 业务链之间互相引用（如 procurement 的 WH-01→QLT-03 与 production 的 QLT-03→WH-02→WH-01）
    # 会把节点串成环，故「跨业务码交接」只取白名单：主干相邻 + planning 派工→现场。
    # 其余链内顺序仍保留（同一条链内 prev→cur 不会成环）。
    CROSS_OK = {
        ("PLN-03", "SHOP-01"),   # planning：派工→现场执行（用户本轮关心的一条）
        ("WH-05", "FIN-01"),     # main：交付→结算
        ("SHOP-02", "QLT-03"),   # production：报工→质量
        ("BUY-01", "BUY-02"),    # procurement：请购→采购签发
        ("WH-02", "WH-03"),      # warehouse：库存→盘点
    }
    # 业务链之间互指造成的双向边：剔除「回指」方向，只保留主线方向。
    # procurement/subcontract 的 WH-01→QLT-03 与 production 的 QLT-03→WH-02→WH-01 冲突 → 剔前者；
    # subcontract 的 WH-02→WH-01 与 warehouse 的 WH-01→WH-02 冲突 → 剔前者（WH 域按 warehouse 主线）。
    SKIP_EDGE = {("N28", "N35"), ("N29", "N28")}
    for chain, codes in CHAINS.items():
        for i in range(1, len(codes)):
            prev_code, cur_code = codes[i - 1], codes[i]
            # 同一条链里若节点码属于不同业务域，需要白名单才跨；同域（前缀）直接允许
            same_domain = prev_code.split("-")[0] == cur_code.split("-")[0]
            if not same_domain and (prev_code, cur_code) not in CROSS_OK:
                continue
            prev = first_card(prev_code)
            cur = first_card(cur_code)
            if not prev or not cur or prev == cur or cur not in byid or prev not in byid:
                continue
            # 保留业务链真实方向 prev→cur；反向冲突由 SKIP_EDGE 显式剔除，不再全局按卡号升序
            if (prev, cur) in SKIP_EDGE:
                continue
            add.setdefault(cur, [])
            if prev not in add[cur]:
                add[cur].append(prev)
    # 同码多卡内部串行（执行顺序：N13→N14 / N40→N41 / N54→N65 等）
    for code, cards in CODE_CARDS.items():
        for a, b in zip(cards, cards[1:]):
            if a in byid and b in byid:
                add.setdefault(b, [])
                if a not in add[b]:
                    add[b].append(a)
    # 补登/X 卡：沿主链定位（X-01 BUY-04 属 subcontract 分支 → 挂 BUY-03 尾；X-02 挂 ADM-01；X-03 挂 FIN-05）
    for cid, anchor in {"N69": "N41", "N70": "N55", "N61": "N18"}.items():
        if cid in byid and anchor in byid:
            add.setdefault(cid, [])
            if anchor not in add[cid]:
                add[cid].append(anchor)
    return add


def no_cycle(byid, add):
    graph = {cid: list(dict.fromkeys(list(c.get("deps") or []) + add.get(cid, []))) for cid, c in byid.items()}
    state = {}

    def dfs(n):
        if state.get(n) == 1:
            return [n]
        if state.get(n) == 2:
            return []
        state[n] = 1
        for d in graph.get(n, []):
            if d not in graph:
                return [n, d]
            cyc = dfs(d)
            if cyc:
                return [n] + cyc
        state[n] = 2
        return []

    for cid in graph:
        cyc = dfs(cid)
        if cyc:
            return cyc
    return None


def update_card_md(cid, deps):
    p = CARD_DIR / "cards" / f"{cid}.md"
    if not p.is_file():
        return False
    txt = p.read_text(encoding="utf-8")
    pat = re.compile(r"^(\| 依赖卡 \|).*?(\|)\s*$", re.M)
    new, n = pat.subn(lambda m: f"{m.group(1)} {', '.join(deps)} {m.group(2)}", txt, count=1)
    if n != 1:
        return False
    p.write_text(new, encoding="utf-8")
    return True


def main():
    import sys
    dry = "--dry" in sys.argv
    b = json.loads(BOARD.read_text(encoding="utf-8"))
    byid = {c["id"]: c for c in b["cards"]}
    add = compute_additions(byid)
    # 已 done 卡不改依赖（历史事实，保持证据一致）；只对 pending/paused 生效
    add = {cid: ds for cid, ds in add.items() if byid[cid]["status"] in ("pending", "paused")}
    cyc = no_cycle(byid, add)
    if cyc:
        print("✗ 依赖成环，拒绝写入：" + " → ".join(cyc))
        return 1
    changed = 0
    for cid, ds in sorted(add.items()):
        c = byid[cid]
        old = list(c.get("deps") or [])
        merged = list(dict.fromkeys(old + ds))
        if merged == old:
            continue
        c["deps"] = merged
        ok = True if dry else update_card_md(cid, merged)
        print(f"  {cid}: {old} → {merged}" + ("  (dry)" if dry else ("  (md✓)" if ok else "  (md未改!)")))
        changed += 1
    if changed and not dry:
        BOARD.write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{'干跑' if dry else '✓ 依赖理顺完成'}：{changed} 张卡新增业务链前驱；无环；未改状态/verify。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

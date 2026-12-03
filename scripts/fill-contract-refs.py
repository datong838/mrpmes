#!/usr/bin/env python3
"""fill-contract-refs.py -- 给 contract_refs 空的卡补方案出处（演习前完整性核对），幂等。

2026-11-26 23:35 核对：1099 卡 15 个核心字段全在，但 35 张卡 contract_refs 空
（验收自包含但追溯不到方案依据）。按卡型分组补对应方案文档引用，格式沿用已有卡。
用法：python3 scripts/fill-contract-refs.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

# 分组引用（路径均经核对存在）
R = {
 "live": [
   "方案: 缺口1和3拆卡方案.md（缺口3 系统活的：L1 一键起 / L2 活体冒烟 / L3 常驻）",
   "方案: 三阶段依赖图与分批演习方案.md（门2 真数据→活体、门3 服务就绪）",
 ],
 "shell": [
   "方案: 缺口1和3拆卡方案.md（缺口1 前端交互：端壳/共享框架）",
   "方案: 授权模块划分.md（未授权端整端不可进）",
 ],
 "dcap": [
   "方案: 缺口1和3拆卡方案.md（缺口1 D 端能力：文件/打印/离线/设备桥/通知）",
 ],
 "iam": [
   "方案: 授权模块划分.md（module 白名单/菜单过滤/路由守卫）",
   "方案: 缺口1和3拆卡方案.md（前端权限模型）",
 ],
 "shard": [
   "方案: 30-U20租户分片跨节点事务与扩容迁移设计.md（一租户同分片/控制面/写栅栏/整租户迁移/备份恢复）",
 ],
 "partition": [
   "方案: 21-时间分区预留与历史数据治理.md（暂不启用≠不设计/P01-P10）",
   "方案: 29-U20逐表分区全时间身份与引用设计.md（锚/复合键/原地 ATTACH）",
 ],
 "key": [
   "方案: 21-时间分区预留与历史数据治理.md §3（查询契约带 tenant+时间范围）",
   "方案: 29-U20逐表分区全时间身份与引用设计.md §3/§6（三种合法读路径）",
   "方案: 30-U20租户分片跨节点事务与扩容迁移设计.md §1（不提供无 tenant 跨租户查）",
 ],
}

def classify(c):
    cid = c["card_id"]
    if cid.startswith("T-L1-") or cid.startswith("T-L2-") or cid.startswith("T-L3-"): return "live"
    if cid in ("T-W1-shell", "T-H1-shell", "T-M1-shell", "T-N1-shell", "T-U1-shell"): return "shell"
    if cid.startswith("T-D4-"): return "dcap"
    if cid.startswith("T-D3-"): return "iam"
    if cid.startswith("T-G3-shard-"): return "shard"
    if cid in ("T-G3-key-contract", "T-G3-key-guard"): return "key"
    if cid.startswith("T-G3-partition-"): return "partition"
    return None

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    filled, missed = [], []
    for c in data["cards"]:
        if c.get("contract_refs"):
            continue
        grp = classify(c)
        if not grp:
            missed.append(c["card_id"]); continue
        c["contract_refs"] = list(R[grp])
        filled.append(f"{c['card_id']}←{grp}")
    data["total_cards"] = len(data["cards"])
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in data["cards"]), 1)
    print(f"补 contract_refs {len(filled)} 张")
    for f in filled: print("   ", f)
    if missed:
        print("未分类(空contract_refs):", missed)
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")
    if a.dry_run:
        print("--dry-run：未写盘"); return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

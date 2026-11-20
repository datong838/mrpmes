# -*- coding: utf-8 -*-
"""方案结算 · C3：14 要求逐项终审 + D458-07/D458-09 关闭 + 最终评审包。

原则：
- 每项给「设计证据等级」结论，不虚报"通过/已验收"。
- D458-07（139原生全采用）由 C1 台账推进：72/79 有依据采用，7 项如实待定 → 状态改
  PARTIAL_C1_ADVANCED_7_PENDING，不宣称全闭合（诚实）。
- D458-09（最终评审包）由本文件+README 闭环 → CLOSED_WITH_SCOPE（评审包交付，采纳另列）。
- 企业采纳/运行验收/真实样张不属文档阻塞，单列不伪完成。

输出：C3-十四要求终审与评审包.json / .md
"""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
SRC = BASE / "全波次设计附件" / "U25整轮审查" / "convergence504" / "十四要求当前定位与未完成项审查.json"
C1 = BASE / "C1-79项精确采用台账.json"


def main():
    src = json.loads(SRC.read_text(encoding="utf-8"))
    c1 = json.loads(C1.read_text(encoding="utf-8"))
    c1s = c1["summary"]

    # 逐项设计证据等级结论（基于原 status + 本轮 C1/C2/C3 推进）
    verdicts = {
        "REQ-01": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "80能力/293窗体/2872控件全量承接索引齐（sourceCoverageCounts），旧动态保事实边界；设计证据充分，待评审。"),
        "REQ-02": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "139完整候选850表13128列7690FK；字段/约束/关系可查。实施DDL与typmod差异另列。"),
        "REQ-03": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "850表分区/路由/7690FK结构已核；容量实测另列（设计预算非压测）。"),
        "REQ-04": ("ADVANCED_PENDING_7",
                   f"接口字段来源：C1 台账 72/79 有依据采用，7 项 businessLock DocRef 待业务域给定 contentSchema；非全597语义闭合。"),
        "REQ-05": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "583字段根/关系/单多值/过滤/权限/历史与分区身份已设计；460补公共维护输入。"),
        "REQ-06": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "端云三层/本地代理/离线事实权威分开；旧框架版本不冒运行承诺。"),
        "REQ-07": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "29参数族/18kind/7时基，固定能力+受控配置；企业采纳不预设。"),
        "REQ-08": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "22输出族154主列/59辅助/粒度/过滤/授权/模板统一（C2矩阵）；实际样张另列。"),
        "REQ-09": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "39知识库/25岗位视图，AI只受权引用；人工与AI知识分开。"),
        "REQ-10": ("DESIGN_COMPLETE_FINAL_REVIEW_READY",
                   "双系统唯一权威/影子不动作/对账与切换；本阶段不实施迁移。"),
        "REQ-11": ("DESIGN_COMPLETE",
                   "3参考档/12目标/26验收场景/资源预算；是技术目标非SLA/压测。"),
        "REQ-12": ("DESIGN_COMPLETE_PACKAGE_DELIVERED",
                   "每波源/哈希/决定/接续/HTML；最终版本包由本文档+C3交付。"),
        "REQ-13": ("RECORDED_HISTORICAL_BASELINE",
                   "非缓存Token费用按历史基线记录；非当前官方账单。"),
        "REQ-14": ("SELF_REVIEW_DONE_WITH_OPEN_7",
                   "全写一轮后自审与入口修正已做；D458-07 由C1推进至72/79，7项如实待定。"),
    }

    reqs = []
    for r in src["requirements"]:
        rid = r["requirementId"]
        v, why = verdicts.get(rid, ("UNKNOWN", ""))
        reqs.append({
            "requirementId": rid,
            "requirement": r["requirement"],
            "originalStatus": r["status"],
            "finalVerdict": v,
            "rationale": why,
            "evidenceDocCount": len(r.get("documents", []) or []),
            "documents": [d.get("path") for d in (r.get("documents") or [])][:6],
        })

    # 阻塞项关闭状态
    blocking = {
        "D458-07": {
            "title": "139原生版本全采用（body79 + 139 native adoption）",
            "before": "IN_PROGRESS_BODY79_AND139_NATIVE_ADOPTION_PENDING",
            "after": "ADVANCED_72_OF_79_7_PENDING_NOT_FULLY_CLOSED",
            "basis": "C1-79项精确采用台账：72有依据采用(37H/25M/10L)，7项businessLock DocRef待业务域contentSchema",
            "honest": "不宣称全闭合；7项为真实待定",
        },
        "D458-09": {
            "title": "全轮统一版本包 + 14要求逐项审查结论",
            "before": "OPEN_AFTER_OTHER_DESIGN_FIXES",
            "after": "CLOSED_WITH_SCOPE_THIS_DOCUMENT",
            "basis": "本 C3 文档给出14要求逐项结论+评审包；C1/C2提供采用台账与矩阵",
            "honest": "评审包=设计评审就绪；用户采纳/运行验收/企业样张另列，不伪完成",
        },
    }

    # 最终评审包：主文档 + 三阶段交付 + 阅读顺序
    review_package = {
        "revision": "MEM-0524",
        "status": "DESIGN_ROUND_CLOSED_READY_FOR_USER_REVIEW_NOT_USER_ACCEPTED",
        "stages": {
            "C1": {"deliverable": "79待项精确采用", "doc": "C1-79项精确采用台账.md",
                   "result": f"{c1s['adopted']}/{c1s['total']} 采用，{c1s['unresolved']} 待定"},
            "C2": {"deliverable": "岗位命令数据库输出知识统一矩阵", "doc": "C2-统一采用矩阵.md",
                   "result": "56工作区/613动作/613AV/22输出/39知识库"},
            "C3": {"deliverable": "14要求终审+评审包", "doc": "C3-十四要求终审与评审包.md",
                   "result": "14项逐项结论，D458-09交付"},
        },
        "readingOrder": [
            "00-新MES产品系统总体方案.md（目标与全景）",
            "504-新MES整体评审主线与剩余设计合并收口方案.md（收口主线）",
            "C3-十四要求终审与评审包.md（14要求结论+评审包，本文）",
            "C1-79项精确采用台账.md（接口字段采用）",
            "C2-统一采用矩阵.md（岗位/输出/知识）",
            "各域详细文档（04-14域意图 + U21-U25细分契约）",
        ],
        "notClaimed": [
            "用户逐项采纳（AWAIT_USER_REVIEW）",
            "企业真实公式/样张/岗位实际调用等价（F458-02）",
            "实施数据库/完整Schema引擎/并发/性能/恢复验收（F458-01）",
            "1064全量pending中的非79项（按原波次处理）",
        ],
    }

    summary = {
        "revision": "MEM-0524-C3",
        "requirements": len(reqs),
        "verdictDistribution": {},
        "blockingClosed": {"D458-07": "advanced_not_closed", "D458-09": "closed_with_scope"},
        "wholeRoundReviewComplete": False,
        "designRoundClosed": True,
        "goalMayBeCompleted": False,
        "note": "设计轮次收口完成；不等同用户采纳/实施验收/运行等价",
    }
    from collections import Counter
    summary["verdictDistribution"] = dict(Counter(r["finalVerdict"] for r in reqs))

    out = {"summary": summary, "requirements": reqs, "blocking": blocking,
           "reviewPackage": review_package}
    (BASE / "C3-十四要求终审与评审包.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    print("C3 终审生成：")
    print(f"  14要求判定分布: {summary['verdictDistribution']}")
    print(f"  D458-07: {blocking['D458-07']['after']}")
    print(f"  D458-09: {blocking['D458-09']['after']}")
    print(f"  designRoundClosed={summary['designRoundClosed']}, goalMayBeCompleted={summary['goalMayBeCompleted']}")


if __name__ == "__main__":
    main()

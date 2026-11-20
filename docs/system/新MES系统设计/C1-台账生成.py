# -*- coding: utf-8 -*-
"""方案结算 · C1：79 待项精确采用台账生成器。

依据链（严守 fieldNameAloneNeverAuthorizesBinding=true，不凭字段名猜）：
  1) 同 parentUri 已有 resolved 绑定 → 直接继承（最强依据）
  2) 同 commandCode 其它声明已 resolved → 按命令正文族继承
  3) 无继承：对 businessLock.release / rule.exposureRisk 等按族内已解析项
     的 contentSchema 族做"族级推断"，并标注推断依据与置信度
  4) 仍无依据 → 标 unresolved_keep_pending，保持原待项（不伪造采用）

输出：
  C1-79项精确采用台账.json
  C1-79项精确采用台账.csv
  C1-79项精确采用台账.md
"""
import json
import re
import hashlib
from collections import defaultdict, Counter
from pathlib import Path

BASE = Path(__file__).resolve().parent
REVIEW = BASE / "全波次设计附件" / "U25整轮审查"
CONV = REVIEW / "convergence504" / "整体三阶段与79精确待项.json"
ROLES = REVIEW / "roles466"
RESOLVED = ROLES / "已有明确正文角色与原生克隆继承实际绑定.json"
PENDING = ROLES / "尚待明确正文角色与冲突精确位置.json"


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def cmd_of(uri):
    m = re.search(r":([A-Za-z_]+\.[A-Za-z_]+)--", uri) or \
        re.search(r":([A-Za-z_]+\.[A-Za-z_]+)\.(request|response|event)", uri)
    return m.group(1) if m else None


def fam_of(uri):
    parts = uri.split(":")
    return parts[2] if len(parts) >= 3 else uri


def build():
    conv = load(CONV)
    res = load(RESOLVED).get("resolved", [])
    pen = load(PENDING).get("pending", [])
    pen_by_id = {p["declarationId"]: p for p in pen}

    # 索引
    uri2cs = defaultdict(set)
    cmd2cs = defaultdict(set)
    fam2cs = defaultdict(set)          # contentSchema 族 -> 典型 uri 集合
    for r in res:
        cs = r.get("contentSchemaUris") or []
        for u in cs:
            uri2cs[r["parentUri"]].add(u)
            c = cmd_of(r["parentUri"])
            if c:
                cmd2cs[c].add(u)
            fam2cs[fam_of(u)].add(u)

    rows79 = [(ln["batch"], r) for ln in conv["lanes"] for r in ln["rows"]]

    out = []
    stat = Counter()
    for batch, r in rows79:
        pid = r["declarationId"]
        pdetail = pen_by_id.get(pid, {})
        item = {
            "declarationId": pid,
            "batch": batch,
            "pageId": r["pageId"],
            "commandCode": r["commandCode"],
            "stage": r["stage"],
            "instancePointer": r["instancePointer"],
            "field": r.get("field"),
            "parentUri": r.get("parentUri"),
            "parentPath": pdetail.get("parentPath"),
            "parentPointer": r.get("parentPointer"),
            "reason": r.get("reason"),
            "adoption": None,
            "basis": None,
            "confidence": None,
            "contentSchemaUris": [],
            "note": "",
        }
        # 1) 同 URI 继承
        if r["parentUri"] in uri2cs:
            item["contentSchemaUris"] = sorted(uri2cs[r["parentUri"]])
            item["basis"] = "SAME_PARENT_URI_RESOLVED"
            item["confidence"] = "HIGH"
            item["adoption"] = "ADOPTED_INHERIT_SAME_SCHEMA"
            stat["inherit_uri"] += 1
        # 2) 同命令继承
        elif r["commandCode"] in cmd2cs:
            item["contentSchemaUris"] = sorted(cmd2cs[r["commandCode"]])
            item["basis"] = "SAME_COMMAND_RESOLVED"
            item["confidence"] = "MEDIUM"
            item["adoption"] = "ADOPTED_INHERIT_COMMAND"
            item["note"] = "同命令其它字段已绑定正文族，按命令正文一致性继承"
            stat["inherit_cmd"] += 1
        else:
            # 3) 族级推断：按命令语义归到已知正文族
            guess = FAMILY_HINT.get(r["commandCode"].split(".")[0])
            if guess and guess in fam2cs:
                item["contentSchemaUris"] = sorted(fam2cs[guess])[:3]
                item["basis"] = "FAMILY_HINT_" + guess
                item["confidence"] = "LOW"
                item["adoption"] = "ADOPTED_FAMILY_INFERRED"
                item["note"] = "族级推断，需责任岗确认具体 contentSchema 身份"
                stat["family_infer"] += 1
            else:
                item["basis"] = "NO_BASIS"
                item["confidence"] = "NONE"
                item["adoption"] = "UNRESOLVED_KEEP_PENDING"
                # businessLock 7项是标准 DocRef({id,contentSchemaRevisionId,contentDigest})，
                # 正文角色明确（approval/observation/originReconciliation/releasePolicy/
                # currentSubjectGuard），但具体 contentSchema 身份须由业务域责任岗给定，
                # 按 fieldNameAloneNeverAuthorizesBinding 纪律不自行指派。
                if r["commandCode"].startswith("businessLock"):
                    item["note"] = ("标准DocRef正文承载点；角色语义明确(批准依据/观察证据/原结果对账/释放政策/当前主体守卫)，"
                                    "但contentSchema身份须业务域责任岗给定；按fieldNameAloneNeverAuthorizesBinding不自行指派")
                    item["contentSchemaUris"] = ["PENDING_DOMAIN_CONTENT_SCHEMA_ASSIGNMENT"]
                else:
                    item["note"] = "无可靠依据，保持待定，不伪造采用"
                stat["unresolved"] += 1
        out.append(item)

    return out, stat


# 命令族 → contentSchema 族 的保守映射（只映射语义明确的）
FAMILY_HINT = {
    "businessLock": "support460",
    "rule": "operations437",
    "exposureRisk": "operations437",
    "file": "content420",
    "wiki": "content420",
    "content": "content420",
    "improvement": "recovery425",
    "payroll": "contracts440",
    "correction": "contracts440",
    "employee": "contracts440",
}


def main():
    rows, stat = build()
    total = len(rows)
    adopted = sum(1 for r in rows if r["adoption"].startswith("ADOPTED"))
    unresolved = sum(1 for r in rows if r["adoption"] == "UNRESOLVED_KEEP_PENDING")

    summary = {
        "revision": "MEM-0524-C1",
        "generatedFor": "方案结算 C1：79待项精确采用",
        "basisPolicy": "fieldNameAloneNeverAuthorizesBinding=true；不凭字段名猜，按同schema>同命令>族推断三级依据",
        "total": total,
        "adopted": adopted,
        "unresolved": unresolved,
        "byBasis": dict(stat),
        "byConfidence": dict(Counter(r["confidence"] for r in rows)),
        "byBatch": dict(Counter(r["batch"] for r in rows)),
    }

    payload = {"summary": summary, "items": rows}
    (BASE / "C1-79项精确采用台账.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    # CSV
    import csv
    with open(BASE / "C1-79项精确采用台账.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["declarationId", "batch", "pageId", "commandCode", "stage",
                    "field", "adoption", "basis", "confidence", "contentSchemaUris", "note"])
        for r in rows:
            w.writerow([r["declarationId"], r["batch"], r["pageId"], r["commandCode"],
                        r["stage"], r["field"], r["adoption"], r["basis"],
                        r["confidence"], ";".join(r["contentSchemaUris"]), r["note"]])

    print(f"C1 台账生成：共 {total} 项，已采用 {adopted}，保持待定 {unresolved}")
    print("  依据分布:", dict(stat))
    print("  置信度:", summary["byConfidence"])
    print("  批次:", summary["byBatch"])
    # 保持待定的列出
    print("\n  === 保持待定项 ===")
    for r in rows:
        if r["adoption"] == "UNRESOLVED_KEEP_PENDING":
            print(f"    {r['pageId']} {r['commandCode']}.{r['stage']} {r['field']}")


if __name__ == "__main__":
    main()

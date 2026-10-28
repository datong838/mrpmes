from pathlib import Path
import json, hashlib
ROOT = next(p for p in Path(__file__).resolve().parents if (p / ".git").exists())
HERE = Path(__file__).resolve().parent
SOURCE = next(HERE.glob("01-*-f4f634ff-616a-441c-88df-f69d360cb08c"))
checks = []
def check(label, condition):
    checks.append({"label": label, "pass": bool(condition)})
    if not condition:
        raise AssertionError(label)
def digest(raw): return hashlib.sha256(raw).hexdigest()
def canonical(value): return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
data = json.loads((SOURCE / "02-independent-results.json").read_text())
a = data["artifacts"]; o = a["periodObservation"]; plan = o["plan"]
bindings = json.loads((SOURCE / "bindings-complete.json").read_text())
check("79 fixed artifacts retain bytes", len(bindings) == 79 and all(digest(Path(x["frozen"]).read_bytes()) == x["sha256"] for x in bindings))
check("independent actual groups no error", data["error"] is None and len(data["checks"]) == 10 and all(x["pass"] for x in data["checks"]))
model_path = ROOT / "docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json"
raw = model_path.read_bytes(); model = json.loads(raw)
check("selected model exact original", digest(raw) == "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63")
definition = json.loads((SOURCE / "frozen/041-corePurchaseFirstUnapprovedPeriodPolicy.json").read_text())
for col in definition["applicability"]["allApprovedFieldsRule"]["columns"]:
    found = model
    for key in col["modelPointer"].strip("/").split("/"):
        found = found[int(key)] if isinstance(found, list) else found[key]
    check("original model column " + col["name"], all(found.get(k) == col[k] for k in ("name", "type", "nullable", "ref")))
check("six original leaves no seventh", definition["periodLeaves"] == ["inventory","receivable","payable","payroll","cost","general_ledger"])
for source in definition["provenance"]["sources"]:
    check("policy original provenance " + Path(source["path"]).name, digest((ROOT / source["path"]).read_bytes()) == source["sha256"])
check("LOCAL definition is not original published enterprise policy", definition["provenance"]["notAnOriginalPublishedPolicy"] is True)
check("captured typed candidate and no live authority flags", o["kind"] == "policy_verified_no_period_effect" and o["completeness"] == "complete" and all(o[k] is False for k in ["nativeBindingSatisfied","productionExecutionAuthorized","approvalAuthorized","periodOpenProven"]))
check("plan nonempty nine strict NULL", bool(plan["plannedLines"]) and all(all(k["name"] in line["fields"] and line["fields"][k["name"]] is None for k in definition["applicability"]["allApprovedFieldsRule"]["columns"]) for line in plan["plannedLines"]))
check("candidate cannot execute and rows not existing", plan["executionAvailable"] is False and plan["nativeRowsAlreadyExist"] is False)
check("candidate plan digest independent", digest(canonical({k:v for k,v in plan.items() if k != "planDigest"}).encode()) == plan["planDigest"])
for q in o["sourceQueries"]:
    rows = [row for page in q["pages"] for row in page["rows"]]
    check("query actual counts " + q["collection"], q["terminal"] is True and q["totalCount"] == q["returnedCount"] == len(rows) and digest(canonical(rows).encode()) == q["rowSetDigest"])
writer = next(q for q in o["sourceQueries"] if q["collection"] == "enabled_writers")["pages"][0]["rows"][0]
check("only old create/revise directory, materialization disabled", writer["enabledActions"] == ["create","revise"] and "ordinary_materialization" in writer["disabledPaths"])
for label, doc in a["originals"].items():
    check("actual original digest " + label, digest(doc["bodyBytes"].encode()) == doc["original"]["contentDigest"] and doc["original"] == a["actualReport"]["documents"][label])
for doc in a["periodActualState"]["documents"]:
    check("actual policy/calendar/decision digest " + doc["kind"], digest(doc["bodyBytes"].encode()) == doc["original"]["contentDigest"])
L = json.loads(a["originals"]["logical"]["bodyBytes"])
R = json.loads(a["actualReport"]["originalResponseBytes"])
check("original action is validate, not submit", R["receipt"]["commandCode"] == "draft.validateCurrent" and R["receipt"]["commandCode"] != definition["command"]["code"])
check("original key and request digest bind actual original L", R["receipt"]["idempotencyKey"] == L["idempotencyKey"] and R["receipt"]["requestDigest"] == digest(a["originals"]["logical"]["bodyBytes"].encode()))
check("original result bytes preserved", a["actualReport"]["originalResponseBytes"] == a["originals"]["response"]["bodyBytes"] and a["actualReport"]["originalNativeResponseBytes"] == a["originals"]["nativeResponse"]["bodyBytes"])
check("result was valid at completion only, not now-authorized", R["result"]["result"]["completedAt"] < R["result"]["result"]["expiresAt"])
check("single algorithm and state epoch", a["checkerFinal"]["algorithmExecutions"] == 1 and a["finalReportState"]["stateEpoch"] == "1")
result = {"scope":"root independent saved body/raw model recomputation; not new runtime, current source permission, Browser, SQL or submit installation", "checks":checks,"count":len(checks),"allPassed":all(x["pass"] for x in checks),"noCompleteTaskIncrease":True}
(HERE / "根实际原文与准确模型独立重算.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"allPassed":result["allPassed"],"checks":len(checks)}))

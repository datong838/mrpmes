#!/usr/bin/env bash
# verify_q12_page_wiring.sh —— Q12 验收：客户需求页办理区真的调了 5 条命令
#
# 为什么不能只靠截图：结果面板要点了按钮才渲染，静态截图拍不到。
# 所以验两层：
#   ① 静态接线：提交时必须调 runCommand、结果面板必须显示「命令实际返回」、不能再只有 dispatch
#   ② 契约可用：**按页面 buildCmdPayload 拼出的同一份载荷**打后端，5 条命令都要被接受（201）
#      —— 这一层才是关键：页面拼的 payload 后端不认，接线就是假的。
set -u
cd "$(dirname "$0")/../.." || exit 1
SRC="client/renderer/src/pages/d/customerDemand/CustomerDemandWorkspace.tsx"
fail=0

echo "=== ① 静态接线 ==="
grep -q "const runCommand = (key)" "$SRC" && echo "  ✅ 有 runCommand 实现" || { echo "  ❌ 没有 runCommand"; fail=1; }
grep -q "runCommand(selectedAction)" "$SRC" && echo "  ✅ 提交时调 runCommand(selectedAction)" || { echo "  ❌ 提交没调 runCommand"; fail=1; }
grep -q "命令实际返回" "$SRC" && echo "  ✅ 结果面板显示「命令实际返回」" || { echo "  ❌ 结果面板没接真实返回"; fail=1; }
for c in demand.createDraft demand.reviseDraft demand.importPreview demand.authorizeDraft demand.convertToOrder; do
  grep -q "'$c'" "$SRC" && echo "  ✅ 动作映射含 $c" || { echo "  ❌ 缺 $c 的映射"; fail=1; }
done

echo "=== ② 页面载荷打后端（5 条命令都要被接受）==="
python3 - <<'PY'
import json, sys, urllib.request, urllib.error

# 与页面 buildCmdPayload 同构：同样的六段、同样的字段名
def doc(extra):
    return {"refId": "urn:mrpmes:page:customer-demand:verify", "refType": "document",
            "schemaVersion": "u22-sales-engineering-plan.design.1", **extra}

def payload(cmd, key, native):
    return {"schemaVersion": "u22-sales-engineering-plan.design.1", "commandCode": cmd,
            "businessIntent": doc({"kind": "forecast"}), "source": doc({"key": "MY-PO-202610-018"}),
            "guard": doc({"approvalRef": "", "note": "页面提交，未携独立批准依据时命令会回诊断"}),
            "nativeRequest": {"idempotencyKey": key, **native}}

BASE = {
    "draftId": "", "customer": "", "spec": "", "quantity": "300", "uom": "piece",
    "fileRef": "MY-4ROWS-R2", "kind": "forecast", "businessDate": "2026-10-26",
}
fail = 0
cases = [
    ("demand.createDraft",    "q12-create"),
    ("demand.reviseDraft",    "q12-revise"),
    ("demand.importPreview",  "q12-preview"),
    ("demand.authorizeDraft", "q12-auth"),
]
for cmd, key in cases:
    body = payload(cmd, key, dict(BASE))
    req = urllib.request.Request(f'http://127.0.0.1:8080/api/cmd/{cmd}', data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            code, resp = r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        code, resp = e.code, json.loads(e.read().decode())
    ok = code == 201
    print(('  ✅ ' if ok else '  ❌ ') + f'{cmd} 接受页面载荷 → HTTP {code}' + ('' if ok else f' {resp}'))
    if not ok: fail = 1

# 转单：页面按 convert 分支拼 lines
convert_body = payload('demand.convertToOrder', 'q12-convert', {
    **BASE,
    "demandId": "MY-001",
    "lines": [{"itemRef": "SPEC-MY-6063-R6", "quantity": "120", "uom": "支"}],
})
req = urllib.request.Request('http://127.0.0.1:8080/api/cmd/demand.convertToOrder',
                             data=json.dumps(convert_body).encode(),
                             headers={'content-type': 'application/json'}, method='POST')
try:
    with urllib.request.urlopen(req, timeout=20) as r:
        code, resp = r.status, json.loads(r.read().decode())
except urllib.error.HTTPError as e:
    code, resp = e.code, json.loads(e.read().decode())
nr = ((resp or {}).get('response') or {}).get('nativeResponse') or {}
ok = code == 201 and nr.get('persisted') is False
print(('  ✅ ' if ok else '  ❌ ') + f'demand.convertToOrder 接受页面载荷 → HTTP {code}·persisted={nr.get("persisted")}')
if not ok: fail = 1

sys.exit(fail)
PY
py=$?
[ "$py" = "0" ] || fail=1

echo
[ "$fail" = "0" ] && echo "Q12 验收通过" || echo "Q12 验收失败"
exit "$fail"

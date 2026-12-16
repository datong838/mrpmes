#!/usr/bin/env bash
# verify_q10_demand_cmds.sh —— Q10 验收：importPreview / reviseDraft / authorizeDraft 三条命令真契约化
#
# 每条都要验四件事（少一条就可能假绿）：
#   ① 空 body → 400 + 对应 INVALID_REQUEST（不是 501、不是 500）
#   ② 合法入参 → 201，且响应字段与各自契约一致（importPreview/authorizeDraft 六字段、reviseDraft 七字段含 draftContent）
#   ③ 同键同载荷 → 重放（同标识不变）
#   ④ 同键不同载荷 → 409 + 对应 IDEMPOTENCY_CONFLICT
set -u
cd "$(dirname "$0")/../.." || exit 1
python3 - <<'PY'
import json, sys, urllib.request, urllib.error

BASE = 'http://127.0.0.1:8080/api/cmd/'
DOC = {"refId": "urn:mrpmes:verify:doc", "refType": "document",
       "schemaVersion": "u22-sales-engineering-plan.design.1"}
GUARD = {"refId": "urn:mrpmes:verify:guard", "refType": "guard", "approvalRef": "APR-VERIFY-1"}
fail = 0

def call(cmd, body):
    req = urllib.request.Request(BASE + cmd, data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def body(cmd, key, extra, guard=DOC):
    return {"schemaVersion": "u22-sales-engineering-plan.design.1", "commandCode": cmd,
            "businessIntent": DOC, "source": DOC, "guard": guard,
            "nativeRequest": {"idempotencyKey": key, **extra}}

def check(name, cond, detail=''):
    global fail
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'  ← {detail}'))
    if not cond:
        fail = 1

HEX6 = ['schemaVersion', 'commandCode', 'nativeResponse', 'sourceUsed', 'effectDecision', 'diagnostic']

# ── importPreview ─────────────────────────────────────────────
s, b = call('demand.importPreview', {})
check('importPreview 空 body → 400 INVALID_REQUEST',
      s == 400 and b.get('code') == 'DEMAND_IMPORT_PREVIEW_INVALID_REQUEST', f'{s} {b}')
s1, b1 = call('demand.importPreview', body('demand.importPreview', 'q10-ip', {'fileRef': 'R2'}))
r1 = (b1 or {}).get('response') or {}
check('importPreview 合法 → 201 且六字段', s1 == 201 and sorted(r1) == sorted(HEX6), f'{s1} keys={sorted(r1)}')
nr1 = r1.get('nativeResponse') or {}
check('importPreview effectDecision=diagnostic_record_only 且 formalDemandCreated=false',
      r1.get('effectDecision') == 'diagnostic_record_only' and nr1.get('formalDemandCreated') is False, nr1)
s2, b2 = call('demand.importPreview', body('demand.importPreview', 'q10-ip', {'fileRef': 'R2'}))
nr2 = ((b2 or {}).get('response') or {}).get('nativeResponse') or {}
check('importPreview 重放 previewBatchId 不变', s2 == 201 and nr2.get('previewBatchId') == nr1.get('previewBatchId'))
s3, b3 = call('demand.importPreview', body('demand.importPreview', 'q10-ip', {'fileRef': 'OTHER'}))
check('importPreview 同键不同载荷 → 409',
      s3 == 409 and b3.get('code') == 'DEMAND_IMPORT_PREVIEW_IDEMPOTENCY_CONFLICT', f'{s3} {b3}')

# ── reviseDraft ───────────────────────────────────────────────
s, b = call('demand.reviseDraft', {})
check('reviseDraft 空 body → 400 INVALID_REQUEST',
      s == 400 and b.get('code') == 'DEMAND_REVISE_DRAFT_INVALID_REQUEST', f'{s} {b}')
s1, b1 = call('demand.reviseDraft', body('demand.reviseDraft', 'q10-rv', {'draftId': 'draft-A', 'qty': '300'}))
r1 = (b1 or {}).get('response') or {}
check('reviseDraft 合法 → 201 且七字段（含 draftContent）',
      s1 == 201 and sorted(r1) == sorted(HEX6 + ['draftContent']), f'{s1} keys={sorted(r1)}')
nr1 = r1.get('nativeResponse') or {}
check('reviseDraft nativeResponse 交代修订基准与整份替换',
      nr1.get('status') == 'DRAFT_REVISED' and nr1.get('replacedWholeContent') is True, nr1)
s2, b2 = call('demand.reviseDraft', body('demand.reviseDraft', 'q10-rv', {'draftId': 'draft-A', 'qty': '300'}))
check('reviseDraft 重放 draftRevisionId 不变',
      s2 == 201 and ((b2 or {}).get('response') or {}).get('draftContent', {}).get('draftRevisionId')
      == r1.get('draftContent', {}).get('draftRevisionId'))
s3, b3 = call('demand.reviseDraft', body('demand.reviseDraft', 'q10-rv', {'draftId': 'draft-A', 'qty': '999'}))
check('reviseDraft 同键不同载荷 → 409',
      s3 == 409 and b3.get('code') == 'DEMAND_REVISE_DRAFT_IDEMPOTENCY_CONFLICT', f'{s3} {b3}')

# ── authorizeDraft ────────────────────────────────────────────
s, b = call('demand.authorizeDraft', {})
check('authorizeDraft 空 body → 400 INVALID_REQUEST',
      s == 400 and b.get('code') == 'DEMAND_AUTHORIZE_DRAFT_INVALID_REQUEST', f'{s} {b}')
s1, b1 = call('demand.authorizeDraft', body('demand.authorizeDraft', 'q10-au', {'draftId': 'draft-A'}, GUARD))
r1 = (b1 or {}).get('response') or {}
check('authorizeDraft 合法 → 201 且只有六字段（无 draftContent）',
      s1 == 201 and sorted(r1) == sorted(HEX6), f'{s1} keys={sorted(r1)}')
nr1 = r1.get('nativeResponse') or {}
check('authorizeDraft → DEMAND_AUTHORIZED + formalDemandRef + 映射摘要',
      nr1.get('status') == 'DEMAND_AUTHORIZED' and bool(nr1.get('formalDemandRef'))
      and len(str(nr1.get('draftToDemandMappingDigest'))) == 64, nr1)
s2, b2 = call('demand.authorizeDraft', body('demand.authorizeDraft', 'q10-au', {'draftId': 'draft-A'}, GUARD))
check('authorizeDraft 重放 formalDemandRef 不变',
      s2 == 201 and ((b2 or {}).get('response') or {}).get('nativeResponse', {}).get('formalDemandRef')
      == nr1.get('formalDemandRef'))
s3, b3 = call('demand.authorizeDraft', body('demand.authorizeDraft', 'q10-au', {'draftId': 'draft-B'}, GUARD))
check('authorizeDraft 同键不同载荷 → 409',
      s3 == 409 and b3.get('code') == 'DEMAND_AUTHORIZE_DRAFT_IDEMPOTENCY_CONFLICT', f'{s3} {b3}')

print()
print('Q10 验收通过' if fail == 0 else 'Q10 验收失败')
sys.exit(fail)
PY

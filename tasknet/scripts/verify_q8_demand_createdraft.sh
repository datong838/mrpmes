#!/usr/bin/env bash
# verify_q8_demand_createdraft.sh —— Q8 验收：demand.createDraft 从 501 变成真契约实现
#
# 五条断言（少一条都可能假绿）：
#   ① 空 body → 400 + DEMAND_CREATE_DRAFT_INVALID_REQUEST（不再是 501）
#   ② 合法入参 → 201 且响应里 draftContent 六字段齐全、contentDigest 是 64 位 hex
#   ③ 同幂等键 + 同载荷 → draftId 与 contentDigest 不变（重放）
#   ④ 同幂等键 + 不同载荷 → 409 + DEMAND_CREATE_DRAFT_IDEMPOTENCY_CONFLICT
#   ⑤ 换幂等键 → draftId 必须不同（否则就是没按内容算）
set -u
cd "$(dirname "$0")/../.." || exit 1
python3 - <<'PY'
import json, sys, urllib.request, urllib.error

URL = 'http://127.0.0.1:8080/api/cmd/demand.createDraft'
DOC = {"refId": "urn:mrpmes:demand:verify", "refType": "document",
       "schemaVersion": "u22-sales-engineering-plan.design.1"}
fail = 0

def call(body):
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def payload(key, qty):
    return {"schemaVersion": "u22-sales-engineering-plan.design.1",
            "commandCode": "demand.createDraft",
            "businessIntent": DOC, "source": DOC, "guard": DOC,
            "nativeRequest": {"idempotencyKey": key, "quantity": qty}}

def check(name, cond, detail=''):
    global fail
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'  ← {detail}'))
    if not cond:
        fail = 1

# ① 空 body
s, b = call({})
check('空 body → 400 且错误码是 INVALID_REQUEST',
      s == 400 and b.get('code') == 'DEMAND_CREATE_DRAFT_INVALID_REQUEST', f'status={s} body={b}')

# ② 合法入参
s1, b1 = call(payload('q8-verify-a', '300'))
resp = (b1 or {}).get('response') or {}
dc = resp.get('draftContent') or {}
need = ['draftId', 'draftRevisionId', 'contentSchemaRevisionId', 'contentDigest',
        'contentContractCode', 'lineCodecRegistry']
check('合法入参 → 201', s1 == 201, f'status={s1}')
check('draftContent 六字段齐全', all(k in dc for k in need), f'keys={sorted(dc)}')
check('contentDigest 是 64 位 hex', len(dc.get('contentDigest', '')) == 64, dc.get('contentDigest'))
check('contentContractCode = chain436-draft-content/demand.1',
      dc.get('contentContractCode') == 'chain436-draft-content/demand.1', dc.get('contentContractCode'))
check('effectDecision = allowed_domain_effect',
      resp.get('effectDecision') == 'allowed_domain_effect', resp.get('effectDecision'))

# ③ 重放
s2, b2 = call(payload('q8-verify-a', '300'))
dc2 = ((b2 or {}).get('response') or {}).get('draftContent') or {}
check('同键同载荷 → 201 且 draftId 不变', s2 == 201 and dc2.get('draftId') == dc.get('draftId'),
      f'status={s2} id={dc2.get("draftId")}')
check('同键同载荷 → contentDigest 不变', dc2.get('contentDigest') == dc.get('contentDigest'))

# ④ 幂等冲突
s3, b3 = call(payload('q8-verify-a', '999'))
check('同键不同载荷 → 409 + IDEMPOTENCY_CONFLICT',
      s3 == 409 and b3.get('code') == 'DEMAND_CREATE_DRAFT_IDEMPOTENCY_CONFLICT',
      f'status={s3} body={b3}')

# ⑤ 换键
s4, b4 = call(payload('q8-verify-b', '120'))
dc4 = ((b4 or {}).get('response') or {}).get('draftContent') or {}
check('换幂等键 → draftId 不同', s4 == 201 and dc4.get('draftId') != dc.get('draftId'),
      f'status={s4}')

print()
print('Q8 验收通过' if fail == 0 else 'Q8 验收失败')
sys.exit(fail)
PY

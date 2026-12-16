#!/usr/bin/env bash
# verify_q4_convert_to_order.sh —— Q4 验收：convertToOrder 契约化且**没有写业务表**
#
# 六条断言：
#   ① 空 body → 400 INVALID_REQUEST（不再是 501）
#   ② 合法入参 → 201，六字段（无 draftContent）
#   ③ nativeResponse 明确 status=CONVERSION_PLANNED 且 persisted=false
#   ④ 有明细时 lineCount 与 lines 一致、planDigest 64 位
#   ⑤ 重放 orderRef 不变；同键不同载荷 → 409
#   ⑥ **sales_order / sales_order_line 行数与基线一致**（证明只是算计划，没落单）
set -u
cd "$(dirname "$0")/../.." || exit 1
PSQL=${PSQL:-/Users/ddt/pgenv18/bin/psql}
DB=${DB:-postgres://mrpmes@127.0.0.1:5432/mes_shard_01}

echo "=== ⑥ 先取基线（落单前的真实行数）==="
SO_BEFORE=$("$PSQL" "$DB" -X -A -t -c "select count(*) from sales_order;" | tr -d ' ')
SOL_BEFORE=$("$PSQL" "$DB" -X -A -t -c "select count(*) from sales_order_line;" | tr -d ' ')
echo "  sales_order=$SO_BEFORE  sales_order_line=$SOL_BEFORE"

python3 - <<'PY'
import json, sys, urllib.request, urllib.error
URL = 'http://127.0.0.1:8080/api/cmd/demand.convertToOrder'
DOC = {"refId": "urn:mrpmes:verify:doc", "refType": "document",
       "schemaVersion": "u22-sales-engineering-plan.design.1"}
fail = 0
HEX6 = sorted(['schemaVersion','commandCode','nativeResponse','sourceUsed','effectDecision','diagnostic'])

def call(body):
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def payload(key, lines):
    return {"schemaVersion": "u22-sales-engineering-plan.design.1",
            "commandCode": "demand.convertToOrder",
            "businessIntent": DOC, "source": DOC, "guard": DOC,
            "nativeRequest": {"idempotencyKey": key, "demandId": "demand-A", "lines": lines}}

def check(name, cond, detail=''):
    global fail
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'  ← {detail}'))
    if not cond: fail = 1

L = [{"itemRef": "XD-01-0373", "quantity": "120", "uom": "支"},
     {"itemRef": "XD-27-0016", "quantity": "80", "uom": "支"}]

s, b = call({})
check('① 空 body → 400 INVALID_REQUEST',
      s == 400 and b.get('code') == 'DEMAND_CONVERT_TO_ORDER_INVALID_REQUEST', f'{s} {b}')

s1, b1 = call(payload('q4-co-a', L))
r1 = (b1 or {}).get('response') or {}
nr = r1.get('nativeResponse') or {}
check('② 合法 → 201 六字段（无 draftContent）', s1 == 201 and sorted(r1) == HEX6, f'{s1} keys={sorted(r1)}')
check('③ status=CONVERSION_PLANNED 且 persisted=false',
      nr.get('status') == 'CONVERSION_PLANNED' and nr.get('persisted') is False, nr)
check('④ lineCount=2 且 planDigest 64 位',
      nr.get('lineCount') == 2 and len(str(nr.get('planDigest'))) == 64, nr)

s2, b2 = call(payload('q4-co-a', L))
nr2 = ((b2 or {}).get('response') or {}).get('nativeResponse') or {}
check('⑤a 重放 orderRef 不变', s2 == 201 and nr2.get('orderRef') == nr.get('orderRef'))
s3, b3 = call(payload('q4-co-a', [{"itemRef": "X", "quantity": "1", "uom": "支"}]))
check('⑤b 同键不同载荷 → 409',
      s3 == 409 and b3.get('code') == 'DEMAND_CONVERT_TO_ORDER_IDEMPOTENCY_CONFLICT', f'{s3} {b3}')

print()
print('Q4 验收通过' if fail == 0 else 'Q4 验收失败')
sys.exit(fail)
PY
PY_RC=$?

echo "=== ⑥ 落单后行数（必须与基线一致）==="
SO_AFTER=$("$PSQL" "$DB" -X -A -t -c "select count(*) from sales_order;" | tr -d ' ')
SOL_AFTER=$("$PSQL" "$DB" -X -A -t -c "select count(*) from sales_order_line;" | tr -d ' ')
echo "  sales_order=$SO_AFTER  sales_order_line=$SOL_AFTER"
rc=0
if [ "$SO_AFTER" = "$SO_BEFORE" ] && [ "$SOL_AFTER" = "$SOL_BEFORE" ]; then
  echo "  ✅ 业务表一行未增：convertToOrder 只算计划、不落单"
else
  echo "  ❌ 业务表行数变了（$SO_BEFORE→$SO_AFTER / $SOL_BEFORE→$SOL_AFTER）：命令不该写库"
  rc=1
fi

[ "$PY_RC" = "0" ] && [ "$rc" = "0" ] && echo "Q4 全部通过" || echo "Q4 未通过"
[ "$PY_RC" = "0" ] && [ "$rc" = "0" ] && exit 0 || exit 1

"""Recompute the root's 32/6/4 UI artifacts; no product imports or execution."""
from pathlib import Path
from decimal import Decimal
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'docs/project-memory/10-当前设计状态.json').is_file())
checks = []


def verify(ok, label):
    if not ok:
        raise AssertionError(label)
    checks.append(label)


def read(name):
    return json.loads((HERE / name).read_text())


def canonical(value):
    if isinstance(value, dict):
        return '{' + ','.join(json.dumps(k, ensure_ascii=False) + ':' + canonical(value[k])
                              for k in sorted(value, key=lambda s: s.encode('utf-16-be'))) + '}'
    if isinstance(value, list):
        return '[' + ','.join(canonical(v) for v in value) + ']'
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'), allow_nan=False)


def digest(value):
    return hashlib.sha256(canonical(value).encode()).hexdigest()


model_path = ROOT / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
verify(hashlib.sha256(model_path.read_bytes()).hexdigest() == '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63', 'actual selected161 SHA')
tables = {t['name']: t for t in json.loads(model_path.read_text())['tables']}
before = read('08-清偿前完整来源页面呈现.json')
after = read('22-三次清偿后当前完整来源呈现.json')
files = ['16-现金32完整原文首读.json', '18-现金退款6完整原文.json', '20-现金反向4完整原文.json']
amounts = ['32.0000', '6.0000', '4.0000']
kinds = ['allocate', 'refund', 'reverse']
paid = ['102.0000', '96.0000', '92.0000']
previous_data = before['currentData']
previous_controls = before['controls']
previous_docs = None
effects = []
for index, filename in enumerate(files):
    raw = read(filename)
    e = raw['effect']
    effects.append(e)
    prefix = str(index + 1) + ': '
    verify(e['business'] == raw['business'], prefix + 'full business unchanged')
    verify(digest(e['business']) == raw['requestDigest'] == e['requestDigest'] == e['receipt']['requestDigest'] == e['receiptRow']['payload_digest'], prefix + 'independent complete B SHA')
    verify(digest(e['response']) == e['responseDigest'] == e['snapshotBody']['responseDigest'], prefix + 'independent complete response SHA')
    verify(e['snapshotBody']['request'] == e['business'] and e['snapshotBody']['response'] == e['response'], prefix + 'actual snapshot B/R')
    verify(e['objects']['outbox_event']['payload']['responseDigest'] == e['responseDigest'], prefix + 'outbox binds actual R')
    verify(e['receipt']['idempotencyKey'] == e['business']['idempotencyKey'] == raw['attempt']['key'], prefix + 'original key')
    verify(e['nativeSourceUsedGatesPassed'] is False, prefix + 'native source gate remains false')
    docs = {d['reference']['documentRevisionId']: d for d in e['documents']}
    verify(len(docs) == len(e['documents']), prefix + 'document identities unique')
    verify(all(digest(d['body']) == d['reference']['digest'] for d in docs.values()), prefix + 'all actual document bodies SHA')
    if previous_docs is not None:
        verify(all(docs.get(k) == v for k, v in previous_docs.items()), prefix + 'all prior documents preserved')
    previous_docs = docs
    approval = docs[e['traceBody']['approvalBinding']['documentRevisionId']]['body']
    verify(approval['business'] == e['business'] and approval['requestDigest'] == e['requestDigest'], prefix + 'approval binds complete B')
    verify(len({p['naturalPersonId'] for p in approval['threeIndependentPeople']}) == 3, prefix + 'three distinct natural people')
    verify(approval['approvalInstance']['status'] == 'approved' and approval['approvalInstance']['id'] == e['business']['approvalRef'], prefix + 'actual approved instance')
    rows = e['objects']['payroll_payment_allocation']
    verify(len(rows) == 1, prefix + 'exactly one actual new allocation')
    row = rows[0]
    columns = tables['payroll_payment_allocation']['columns']
    verify(len(columns) == 37 and set(row) == {c['name'] for c in columns}, prefix + 'actual161 exact37 fields')
    verify(all(c['nullable'] or row[c['name']] is not None for c in columns), prefix + 'allocation nonNULL columns')
    verify(row['allocation_kind'] == kinds[index] and row['payment_amount'] == row['payroll_amount'] == amounts[index], prefix + 'actual intended kind/amount')
    verify(all(row[k] is None for k in ['bank_statement_document_revision_id', 'bank_row_key_digest', 'bank_event_id']), prefix + 'three bank fields NULL')
    verify(e['result']['matches'][0]['bankEventId'] is None and e['result']['matches'][0]['netPaidAfter'] == paid[index], prefix + 'result bank NULL and actual net paid')
    data = e['dataAfter']
    verify(data['payrollAllocations'] == previous_data['payrollAllocations'] + rows, prefix + 'only append actual allocation')
    verify(all(data[k] == previous_data[k] for k in previous_data if k != 'payrollAllocations'), prefix + 'all other source arrays/values unchanged')
    payment = next(p for p in data['payments'] if p['id'] == row['payment_id'])
    line = next(l for l in data['lines'] if l['id'] == row['payment_counterparty_line_id'])
    verify(payment['method'] == 'cash' and payment['bank_account_id'] is None, prefix + 'real cash payment parent')
    verify(line['payment_id'] == payment['id'] and line['employee_id'] == row['employee_id'] and line['bank_event_id'] is None, prefix + 'actual employee stable line parent')
    verify(payment['direction'] == ('incoming' if kinds[index] == 'refund' else 'outgoing'), prefix + 'real direction')
    verify(row['receipt_id'] == e['receiptRow']['id'], prefix + 'allocation to same receipt')
    if row['original_allocation_id'] is not None:
        original = next(a for a in previous_data['payrollAllocations'] if a['id'] == row['original_allocation_id'])
        verify(original['statement_id'] == row['statement_id'] and original['employee_id'] == row['employee_id'], prefix + 'original statement/employee kept')
        if kinds[index] == 'reverse':
            verify(original['payment_id'] == row['payment_id'] and original['payment_counterparty_line_id'] == row['payment_counterparty_line_id'], prefix + 'reverse restores same payment/line')
        else:
            original_payment = next(p for p in data['payments'] if p['id'] == original['payment_id'])
            verify(original_payment['method'] == 'bank' and original_payment['direction'] == 'outgoing' and original['payment_amount'] == '70.0000', prefix + 'refund original bank70, no outgoing release')
    old_controls = {c['id']: c for c in previous_controls}
    for control in e['controlsAfter']:
        old = old_controls[control['id']]
        affected = control['id'] == e['result']['matches'][0]['controlId']
        verify(int(control['row_version']) == int(old['row_version']) + int(affected), prefix + 'exact BIGINT control progression ' + control['id'])
    previous_controls, previous_data = e['controlsAfter'], data

verify(after['currentData'] == previous_data and after['controls'] == previous_controls, 'actual final source matches three stored effects')
verify(len(after['completedReceiptRows']) == len(after['completedSnapshotRefs']) == len(after['outbox']) == 3, 'three actual receipts/snapshots/outbox')
if after['validated'] is not None:
    saved_key = after['validated']['business']['idempotencyKey']
    verify(saved_key in {r['idempotency_key'] for r in after['completedReceiptRows']}, 'cached validated request belongs to an already recorded operation')
    saved = next(e for e in effects if e['business']['idempotencyKey'] == saved_key)
    verify(after['approval']['approvalInstance']['id'] == saved['business']['approvalRef'], 'cached approval belongs to same saved request, not fourth operation')
data = after['currentData']
verify(len(data['payrollAllocations']) == 4, 'initial bank allocation plus three new rows')
verify(len(data['cashMovements']) == 2 and data['cashMovements'] == before['currentData']['cashMovements'], 'no new cash movement')
verify(all(not data[k] for k in ['settlementAllocations', 'settlementReversals', 'otherConsumers', 'useEvents']), 'no omitted other-use contribution in this case')
budgets = []
for payment in data['payments']:
    used = sum((Decimal(a['payment_amount']) * (-1 if a['allocation_kind'] == 'reverse' else 1)
                for a in data['payrollAllocations'] if a['payment_id'] == payment['id']), Decimal(0))
    remaining = Decimal(payment['amount']) - used
    expected = {('bank', 'outgoing', '70.0000'): '0.0000', ('bank', 'outgoing', '3000.0000'): '3000.0000',
                ('bank', 'incoming', '20.0000'): '20.0000', ('cash', 'outgoing', '50.0000'): '22.0000',
                ('cash', 'incoming', '10.0000'): '4.0000'}[(payment['method'], payment['direction'], payment['amount'])]
    verify(remaining == Decimal(expected), 'independent payment budget ' + payment['id'])
    budgets.append({'paymentId': payment['id'], 'method': payment['method'], 'direction': payment['direction'],
                    'amount': payment['amount'], 'remaining': format(remaining, '.4f')})
net_paid = sum((Decimal(a['payroll_amount']) * (1 if a['allocation_kind'] == 'allocate' else -1)
                for a in data['payrollAllocations']), Decimal(0))
verify(net_paid == Decimal('92.0000'), 'independent net paid70+32-6-4=92')
for vault in data['cashVaults']:
    verify(len(tables['cash_vault']['columns']) == 18 and set(vault) == {c['name'] for c in tables['cash_vault']['columns']}, 'actual161 vault18')
same_bytes = []
for first, last in [('16-现金32完整原文首读.json', '21-退款反向后首现金32原文重读.json'),
                    ('07-新发布完整原文首读.json', '27-三次清偿后发布原件重读.json'),
                    ('04-工资同原键恢复原输入结果呈现.json', '28-三次清偿后工资原件重读.json')]:
    a, b = (HERE / first).read_bytes(), (HERE / last).read_bytes()
    verify(a == b, 'first/last exact UI original ' + first)
    same_bytes.append({'first': first, 'last': last, 'bytes': len(a), 'sha256': hashlib.sha256(a).hexdigest()})
for mode in read('23-三种受限工作方式DOM核.json'):
    verify(mode['preCount'] == 0 and not mode['keysVisible'] and not mode['amountsVisible'], 'restricted DOM ' + mode['mode'])
result = {'ok': True, 'checks': checks, 'count': len(checks), 'budgets': budgets, 'netPaid': format(net_paid, '.4f'),
          'exactUIOriginals': same_bytes, 'scope': 'root distinct32/6/4 case; UI serialization and actual LOCAL evidence, no full SQL/FK/native/source authority grant'}
(HERE / '根三原件与原款预算独立重算.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'ok': True, 'checks': len(checks), 'netPaid': result['netPaid'], 'exactOriginals': len(same_bytes)}, ensure_ascii=False))

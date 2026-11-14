# -*- coding: utf-8 -*-
"""核对本目录实际UI原件；不生成业务事实，不替代native/schema/SQL验收。"""
import csv
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').exists())
checks = []

def read(name):
    return json.loads((HERE / name).read_text())

def digest(name):
    return hashlib.sha256((HERE / name).read_bytes()).hexdigest()

def eq(name, actual, expected):
    assert actual == expected, (name, actual, expected)
    checks.append(name)

b = read('实景01-完整直交B原稿.json')
a = read('实景03-独立本地批准原件.json')
r = read('实景07-原操作恢复直交原结果.json')
s = read('实景09-完整直交来源原件.json')
m = r['actualLocalLedgerMutation']
req = r['business']['request']['payload']
mode = req['handoverStockMode']
n = r['nativeResultCandidate']
row = m['handoverRow']

for name, reference in [
    ('实景01-完整直交B原稿.json', s['draft']),
    ('实景03-独立本地批准原件.json', r['approval']),
    ('实景09-完整直交来源原件.json', r['sourceUsed']),
    ('实景13-原实收谱系原件.json', b['binding']['lineageReference']),
    ('实景14-原在场证明原件.json', mode['currentOriginPresenceEvidence']),
    ('实景15-原物理选择原件.json', mode['physicalSelection']),
    ('实景16-原固定事件原件.json', b['binding']['eventReference']),
    ('实景17-原本地政策原件.json', b['binding']['policyReference']),
]:
    eq(name + ':实际SHA与DocRef', digest(name), reference['contentDigest'])
eq('B完整业务与R原业务', r['business'], b['business'])
eq('独立批准actor', a['approverActorId'] == a['authorActorId'], False)
eq('批准原id', row['approval_id'], a['approvalId'])
eq('原command', row['command_receipt_id'], r['commandReceiptId'])
eq('唯一原key', r['key'], (HERE / '实景05-原待核键.txt').read_text().strip())

with (ROOT / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig') as stream:
    fields = {x['field'] for x in csv.DictReader(stream) if x['table'] == 'subcontract_direct_handover'}
eq('161实际37字段精确集合', set(row), fields)
eq('实际列数', len(row), 37)
for field, value in {
    'goods_receipt_line_id': mode['goodsReceiptLineId'],
    'receipt_source_binding_id': mode['receiptSourceBindingId'],
    'inventory_txn_line_id': mode['originalCreditLine']['id'],
    'inventory_txn_line_created_at': mode['originalCreditLine']['createdAt'],
    'goods_receipt_source_digest': mode['originalSourceDigest'],
    'origin_namespace': req['originNamespace'],
    'origin_event_key': req['originEventKey'],
    'source_delivery_key': req['sourceDeliveryKey'],
    'source_line_key': req['sourceLineKey'],
    'quantity': req['quantity']['value'],
    'evidence_document_revision_id': b['binding']['eventReference']['id'],
    'evidence_digest': b['binding']['eventReference']['contentDigest'],
    'evidence_schema_revision_id': b['binding']['eventReference']['contentSchemaRevisionId'],
}.items():
    eq('原映射:' + field, row[field], value)
eq('self货权原NULL', [row['ownership_kind'], row['owner_partner_id']], ['self', None])
eq('完整credit时间', mode['originalCreditLine']['createdAt'], '2026-10-24T08:00:00.123456+08:00')
eq('实际4committed对象', [x['objectType'] for x in n['committedObjects']], ['subcontract_order', 'subcontract_dispatch', 'subcontract_dispatch_line', 'subcontract_direct_handover'])
eq('旧txn指针', n['outcome']['inventoryTxnId'], row['inventory_txn_id'])
eq('原credit回显', n['outcome']['actualCreditLine'], mode['originalCreditLine'])
for field in ['createdInventoryTxnId', 'createdGoodsReceiptLineId']:
    eq('没有新增:' + field, n['outcome'][field], None)
for field in ['dimensionAllocations', 'createdGroupMappings']:
    eq('没有新增:' + field, n['outcome'][field], [])
for field in ['newDimensionAllocationCount', 'newGoodsReceiptLineCount', 'newGroupCount', 'newInventoryLineCount', 'newInventoryTxnCount', 'newQualityMovementCount']:
    eq(field, m[field], 0)
eq('原hold保持', [m['qualityBefore'], m['qualityAfter']], ['hold', 'hold'])
for field in ['allVendorNative', 'creditPhysical', 'originalCreditParent', 'originalWarehouseParent', 'warehousePhysical', 'processedUnattributed']:
    eq('仅归属不改实物:' + field, m['after'][field], m['before'][field])
eq('归属前后', [m['before']['orderVendorNative'], m['after']['orderVendorNative']], ['40', '52'])
eq('责任前后', [m['before']['responsibilityNative'], m['after']['responsibilityNative']], ['48', '60'])
eq('三物理轴', [m['after']['warehousePhysical'], m['after']['creditPhysical'], m['after']['originalCreditParent']['physicalNative'], m['after']['allVendorNative']], ['40', '13', '33', '73'])
presence = read('实景14-原在场证明原件.json')['facts']['presence']
eq('具体可选区间', presence['sourceEligible'], [{'start': '8', 'end': '20'}])
event = read('实景16-原固定事件原件.json')['facts']['event']
decoded = json.loads(event['evidenceBytes'])
eq('原事件完整量非caller裁切', [decoded['nativeQuantity'], decoded['selection']], ['12', {'start': '8', 'end': '20'}])
eq('原事件字节SHA', hashlib.sha256(event['evidenceBytes'].encode()).hexdigest(), event['evidenceDigest'])
eq('先前另单事件不同', b['binding']['registeredEvents'][0]['originEventKey'] == decoded['originEventKey'], False)
eq('后续两次发出后直交原R冻结', (HERE/'实景12-后续发出后直交冻结原结果.json').read_bytes(), (HERE/'实景07-原操作恢复直交原结果.json').read_bytes())
eq('另件后首发出原R冻结', (HERE/'UX07-另件后首件冻结原结果.json').read_bytes(), (HERE/'UX02-首发出原结果.json').read_bytes())
ship1 = read('UX02-首发出原结果.json')['actualLocalLedgerMutation']
ship2 = read('UX06-另件8kg实际原结果.json')['actualLocalLedgerMutation']
eq('两件独立量', [ship1['totals']['native'], ship2['totals']['native']], ['20', '8'])
eq('另件保原输入20', read('UX04-另件保原输入快照.json')['lines'][0]['quantity'], '20')
eq('另件物量和责任', [ship2['localPhysicalAfter'], ship2['vendorPhysicalOrderAfter'], ship2['responsibilityAfter']], ['12', '80', '88'])
eq('他单预约不借', [ship2['otherReservationUnchanged']['native'], ship2['otherReservationUnchanged']['pieces']], ['10', '5'])
eq('跨两发出总物量守恒113', int(ship2['localPhysicalAfter']) + int(m['after']['allVendorNative']) + int(ship1['totals']['native']) + int(ship2['totals']['native']), 113)
dom = read('实景19-最终两个任务DOM.json')
eq('1280三宽', dom['widths'], {'body': 1280, 'document': 1280, 'viewport': 1280})
eq('直交已知态仅查看', dom['directButtons'], [{'disabled': False, 'text': '查看本件直交原结果'}])
eq('发出已知态不显示执行', dom['dispatchButtons'], [{'disabled': False, 'text': '查看本件发出原结果'}, {'disabled': True, 'text': '另办新件'}])
eq('当前供应商总量101实际DOM', '101 kg' in dom['directText'], True)
eq('原R未冒native', [r['nativeAdmission'], n['sourceUsed']], [False, None])
result = {'result': 'pass', 'checks': checks, 'count': len(checks), 'scope': '真实UI原字节/37列映射/账量及完成态有限核对；非通用schema、native准入、SQL或六端验收'}
(HERE/'实际原件与账量复核.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'result': 'pass', 'count': len(checks)}, ensure_ascii=False))

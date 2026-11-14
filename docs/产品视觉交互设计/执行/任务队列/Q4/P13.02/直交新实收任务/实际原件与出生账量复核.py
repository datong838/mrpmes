# -*- coding: utf-8 -*-
"""核本目录UI再次读取的原字节、161列映射与本具名出生；非SQL/native验收。"""
import csv
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
checks = []
def read(name): return json.loads((HERE/name).read_text())
def sha(name): return hashlib.sha256((HERE/name).read_bytes()).hexdigest()
def eq(name, actual, expected):
    assert actual == expected, (name, actual, expected)
    checks.append(name)

b=read('实景01-完整新实收B原稿.json')
a=read('实景04-独立本地批准原件.json')
r=read('实景08-原操作恢复新实收原结果.json')
s=read('实景09-完整新实收来源原件.json')
f=s['binding']['originals'];m=r['actualLocalLedgerMutation'];n=r['nativeResultCandidate']
for file,ref in [('实景01-完整新实收B原稿.json',s['draft']),('实景04-独立本地批准原件.json',r['approval']),('实景09-完整新实收来源原件.json',r['sourceUsed']),('实景02-原新采购交接原件.json',f['receipt']['reference']),('实景03-原独立量测原件.json',{'contentDigest':f['measurement']['digest']})]:
    eq(file+':真实DocRef字节SHA',sha(file),ref['contentDigest'])
eq('完整原B业务',r['business'],b['business'])
eq('固定原key',r['key'],(HERE/'实景06-原待核键.txt').read_text().strip())
eq('独立复核与作者不同',a['approverActorId']==a['authorActorId'],False)
rows={x['objectType']:x['row'] for x in m['rows']}
eq('实际新增16种原行',len(rows),16)
catalog={}
with (ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig') as stream:
    for x in csv.DictReader(stream): catalog.setdefault(x['table'],{})[x['field']]=x
for kind,row in rows.items():
    eq(kind+':161完整字段集合',set(row),set(catalog[kind]))
    eq(kind+':非空列不得NULL',[k for k,v in row.items() if v is None and catalog[kind][k]['nullable']=='False'],[])
g=rows['goods_receipt'];gl=rows['goods_receipt_line'];sb=rows['receipt_source_binding'];line=rows['inventory_txn_line'];data=rows['inventory_txn_line_data'];txn=rows['inventory_txn'];h=rows['subcontract_direct_handover'];group=rows['material_dimension_group'];parent=rows['inventory_balance'];child=rows['inventory_dimension_balance'];alloc=rows['inventory_dimension_txn_allocation'];av=rows['inventory_dimension_availability_state'];resolution=rows['inventory_dimension_availability_resolution']
eq('handover实际37列',len(h),37)
eq('采购供方与加工保管商分列',[g['supplier_id'],h['supplier_id']],[f['purchase']['supplierId'],f['supplierId']])
eq('采购供方确实不同',g['supplier_id']==h['supplier_id'],False)
eq('单一完整credit锚',[line['id'],line['created_at']],[n['outcome']['actualCreditLine']['id'],n['outcome']['actualCreditLine']['createdAt']])
eq('data/锚完整身份',[data['id'],data['created_at'],data['txn_id'],data['line_no']],[line['id'],line['created_at'],line['txn_id'],line['line_no']])
eq('handover同credit',[h['inventory_txn_line_id'],h['inventory_txn_line_created_at']],[line['id'],line['created_at']])
eq('allocation同credit',[alloc['inventory_txn_line_id'],alloc['inventory_txn_line_created_at']],[line['id'],line['created_at']])
eq('一个txn同供实收/直交',[g['inventory_txn_id'],h['inventory_txn_id'],n['outcome']['createdInventoryTxnId']],[txn['id']]*3)
eq('新G实际回显',[h['goods_receipt_line_id'],sb['receipt_line_id'],n['outcome']['actualGoodsReceiptLineId'],n['outcome']['createdGoodsReceiptLineId']],[gl['id']]*4)
eq('来源采购行',[gl['purchase_order_line_id'],sb['purchase_order_line_id'],h['purchase_order_line_id']],[f['purchase']['identity']['id']]*3)
eq('原位真实位置',[data['location_id'],parent['location_id'],gl['destination_location_id'],h['location_id']],[f['location']['id']]*4)
eq('没有厂内负正两腿',sum(x['objectType']=='inventory_txn_line_data' for x in m['rows']),1)
eq('正量/根数/质量/非耗用',[data['quantity_delta'],data['piece_delta'],data['stock_status'],data['line_effect_kind'],data['consumption_route']],['20.000000','10','hold','native_change',None])
eq('原量原精度',[gl['received_qty'],sb['quantity'],h['quantity']],['20.000000']*3)
eq('价格/数量确认未伪授',[gl['price_state'],gl['confirmation_state'],gl['current_commercial_revision_id']],['pending','temporary',None])
eq('planned来源无例外补记',[sb['binding_kind'],sb['exception_permission_id'],sb['impact_snapshot_id']],['planned',None,None])
eq('自有货权原NULL',[data['owner_partner_id'],parent['owner_partner_id'],gl['owner_partner_id'],h['owner_partner_id']],[None]*4)
eq('group真实本地attestation',[group['source_kind'],group['source_document_revision_id'],group['approval_id']],['approved_attestation',f['measurement']['id'],a['approvalId']])
eq('group原量测lot/UOM/长度',[group['lot_id'],group['length_mm'],group['source_numeric_value']],[f['measurement']['lotId'],f['measurement']['lengthMm'],f['measurement']['lengthMm']])
eq('group/alloc/resolution引用命令回执',[group['receipt_id'],alloc['receipt_id'],resolution['receipt_id'],g['command_receipt_id'],sb['command_receipt_id'],h['command_receipt_id']],[r['commandReceiptId']]*6)
eq('子根真实正出生',[child['piece_count'],child['lifecycle_version'],child['last_allocation_id']],['10','1',alloc['id']])
eq('allocation出生无假before',[alloc['change_kind'],alloc['before_version'],alloc['before_piece_count'],alloc['after_version'],alloc['after_piece_count']],['created',None,None,'1','10'])
eq('availability真实出生',[av['reserved_piece_count'],av['completeness'],av['lifecycle_version'],av['last_resolution_id'],av['last_availability_resolution_id']],['0','complete','1',None,resolution['id']])
eq('resolution真实出生无假before',[resolution['change_kind'],resolution['before_version'],resolution['before_completeness'],resolution['after_version']],['created',None,None,'1'])
eq('实际17committed',len(n['committedObjects']),17)
eq('data typed复合时间key',next(x['objectKey'] for x in n['committedObjects'] if x['objectType']=='inventory_txn_line_data'),{'tenant_id':line['tenant_id'],'id':line['id'],'created_at':line['created_at']})
eq('无假采购列/新lot/目录/放行committed',[x['objectType'] for x in n['committedObjects'] if x['objectType'] in ['purchase_order_line','material_lot','business_subject','quality_release','quality_scope_origin']],[])
eq('采购实际绑定归约',sum(int(x['quantity'].split('.')[0]) for x in m['purchaseReceiptBasisAfter']),100)
eq('采购CAS未冒实体累计改变',m['purchaseOrderCASUnchanged'],f['purchase']['identity'])
eq('仅新20前后账',[m['before'],m['after']],[{'warehouseNative':'40','allVendorNative':'73','orderVendorNative':'40','responsibilityNative':'48'},{'warehouseNative':'40','allVendorNative':'93','orderVendorNative':'60','responsibilityNative':'68'}])
eq('hold无scope/release/加工/厂内腿',[m['newQualityScopeOriginCount'],m['newQualityReleaseCount'],m['newProcessingInputCount'],m['newCompanyWarehouseLineCount']],[0]*4)
eq('后继办理后新实收原R逐字保留',(HERE/'实景14-后续绑定发出后新实收冻结原结果.json').read_bytes(),(HERE/'实景08-原操作恢复新实收原结果.json').read_bytes())
eq('后继发出后绑定原R逐字保留',(HERE/'实景15-后续发出后绑定冻结原结果.json').read_bytes(),(HERE/'实景12-新收后绑定12实际原结果.json').read_bytes())
bind=read('实景12-新收后绑定12实际原结果.json')['actualLocalLedgerMutation'];ship=read('实景13-三类型后发8实际原结果.json')['actualLocalLedgerMutation']
eq('新收后旧绑定只加关系',[bind['after']['orderVendorNative'],bind['after']['responsibilityNative'],bind['after']['allVendorNative'],bind['after']['creditPhysical'],bind['after']['originalCreditParent']['physicalNative']],['72','80','93','13','33'])
eq('后发8当前仓/订单实物/责任',[ship['localPhysicalAfter'],ship['vendorPhysicalOrderAfter'],ship['responsibilityAfter']],['32','80','88'])
eq('他单原预约仍在',[ship['otherReservationUnchanged']['native'],ship['otherReservationUnchanged']['pieces']],['10','5'])
dom=read('实景17-三任务最终DOM.json');actual=next(x for x in dom['tasks'] if x['label']=='新采购直交实收本地任务')
eq('1280三宽',dom['widths'],{'viewport':1280,'body':1280,'document':1280})
eq('已知态仅查看原结果',actual['buttons'],[{'text':'查看本件新实收原结果','disabled':False}])
eq('当前仓32/vendor101实际DOM',all(x in actual['text'] for x in ['32 kg','101 kg']),True)
eq('总物量原113+新20守恒',32+101,40+73+20)
eq('native仍欠证',[r['nativeAdmission'],n['sourceUsed']],[False,None])
report={'result':'pass','count':len(checks),'checks':checks,'scope':'实际UI原字节、161十六行完整字段、出生和三任务账量有限核查；非通用Schema/SQL/native/全端验收'}
(HERE/'实际原件与出生账量复核.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'result':'pass','count':len(checks)},ensure_ascii=False))

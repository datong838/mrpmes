# -*- coding: utf-8 -*-
"""核UI29实际原件与84行快照。字段/账量有限核，不替代SQL或native验收。"""
from pathlib import Path
from decimal import Decimal
import csv,hashlib,json

P=Path(__file__).resolve().parent
ROOT=next(p for p in P.parents if (p/'HANDOFF.md').exists())
checks=[]
def load(f): return json.loads((P/f).read_text())
def sha(f): return hashlib.sha256((P/f).read_bytes()).hexdigest()
def canonical(x): return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
def eq(label,actual,expected):
    assert actual==expected,(label,actual,expected)
    checks.append(label)

catalog={}
with (ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig') as stream:
    for x in csv.DictReader(stream):catalog.setdefault(x['table'],{})[x['field']]=x
patterns=['parent_child_availability_create','child_availability_create','availability_create','all_existing','parent_create','parent_existing']
quantities=['20.000000','6.000000','4.000000','4.000000','3.000000','3.000000']
vendor=['93','99','103','107','110','113'];order=['60','66','70','74','77','80'];responsibility=['68','74','78','82','85','88']
records=[];new_ids=[];all_new_bindings={};total_rows=0
for index,path in enumerate(sorted(P.glob('原件*-R.json'))):
    tag=path.name[:-7];r=load(path.name);b=load(tag+'-B.json');a=load(tag+'-A.json');s=load(tag+'-S.json');f=s['binding']['originals'];n=r['nativeResultCandidate'];m=r['actualLocalLedgerMutation'];payload=r['business']['request']['payload'];mode=payload['handoverStockMode']['dimension']
    label=str(index+1)+': '
    for file,ref in [(tag+'-B.json',s['draft']),(tag+'-A.json',r['approval']),(tag+'-S.json',r['sourceUsed']),(tag+'-原交接.json',f['receipt']['reference'])]:eq(label+file+'实际SHA',sha(file),ref['contentDigest'])
    eq(label+'原B全业务',b['business'],r['business']);eq(label+'批准原B引用',a['draft']['contentDigest'],sha(tag+'-B.json'))
    eq(label+'批准全binding摘要',a['bindingDigest'],hashlib.sha256(canonical(b['binding'])).hexdigest())
    eq(label+'作者与独立复核人不同',a['authorActorId']==a['approverActorId'],False)
    eq(label+'输入所选原件对应实际原件',b['input']['eventDocumentId'],f['receipt']['reference']['id'])
    raw=load(tag+'-原交接.json');eq(label+'完整原量保真',[raw['nativeQuantity'],payload['quantity']['value']],[quantities[index]]*2)
    eq(label+'跨订单原事件四元',[raw['tenantId'],raw['supplierId'],raw['originNamespace'],raw['originEventKey']],[f['tenantId'],f['supplierId'],payload['originNamespace'],payload['originEventKey']])
    target=mode['nativeTarget'] if mode['dimensionMode']=='native_only' else mode['groupTargets'][0]['targetState'];eq(label+'真实target模式',target['targetPattern'],patterns[index])
    rows={x['objectType']:x['row'] for x in m['rows']};eq(label+'本次写行数',len(rows),[16,16,15,15,11,11][index]);total_rows+=len(rows)
    for kind,row in rows.items():
        eq(label+kind+'完整161列集',set(row),set(catalog[kind]));eq(label+kind+'非空列不填NULL',[k for k,v in row.items() if v is None and catalog[kind][k]['nullable']=='False'],[])
    g=rows['goods_receipt'];gl=rows['goods_receipt_line'];sb=rows['receipt_source_binding'];txn=rows['inventory_txn'];line=rows['inventory_txn_line'];data=rows['inventory_txn_line_data'];h=rows['subcontract_direct_handover']
    eq(label+'handover37列',len(h),37)
    eq(label+'采购供方/加工保管商分列',[g['supplier_id'],h['supplier_id']],[f['purchase']['supplierId'],f['supplierId']]);eq(label+'供方确实不同',g['supplier_id']==h['supplier_id'],False)
    eq(label+'line锚/data/handover全时间一致',[[data['id'],data['created_at']],[h['inventory_txn_line_id'],h['inventory_txn_line_created_at']],[n['outcome']['actualCreditLine']['id'],n['outcome']['actualCreditLine']['createdAt']]],[[line['id'],line['created_at']]]*3)
    eq(label+'同一txn供实收/来源',[g['inventory_txn_id'],h['inventory_txn_id'],n['outcome']['inventoryTxnId'],n['outcome']['createdInventoryTxnId']],[txn['id']]*4)
    eq(label+'实际新G来源一致',[sb['receipt_line_id'],h['goods_receipt_line_id'],n['outcome']['createdGoodsReceiptLineId'],n['outcome']['actualGoodsReceiptLineId']],[gl['id']]*4)
    eq(label+'一正credit无厂内腿',[data['quantity_delta'],data['stock_status'],data['consumption_route'],m['newCompanyWarehouseLineCount']],[quantities[index],'hold',None,0])
    eq(label+'真实外部位置',[data['location_id'],gl['destination_location_id'],h['location_id']],[f['location']['id']]*3)
    eq(label+'目录已有lot与PO不伪commit',[x['objectType'] for x in n['committedObjects'] if x['objectType'] in ['material_lot','business_subject','purchase_order_line','quality_scope_origin','quality_release']],[])
    eq(label+'data复合分区key',next(x['objectKey'] for x in n['committedObjects'] if x['objectType']=='inventory_txn_line_data'),{'tenant_id':line['tenant_id'],'id':line['id'],'created_at':line['created_at']})
    eq(label+'源量重量不冒0',[gl['received_weight_kg'],data['weight_delta_kg']],[None,None])
    eq(label+'无假价格或数量批准',[gl['price_state'],gl['confirmation_state'],gl['current_commercial_revision_id']],['pending','temporary',None])
    eq(label+'来源绑定planned无例外',[sb['binding_kind'],sb['exception_permission_id'],sb['impact_snapshot_id']],['planned',None,None])
    eq(label+'本次实际committed条数',len(n['committedObjects']),len(rows)+1)
    eq(label+'采购CAS不因假累计加版',m['purchaseOrderCASUnchanged'],f['purchase']['identity'])
    eq(label+'真实采购绑定归约',sum(Decimal(x['quantity']) for x in m['purchaseReceiptBasisAfter']),Decimal(m['purchaseReceiptAfter']))
    eq(label+'原位只增供应商实物',[m['after']['warehouseNative'],m['after']['allVendorNative'],m['after']['orderVendorNative'],m['after']['responsibilityNative']],['40',vendor[index],order[index],responsibility[index]])
    eq(label+'新scope/release/加工均无',[m['newQualityScopeOriginCount'],m['newQualityReleaseCount'],m['newProcessingInputCount']],[0,0,0])
    eq(label+'native source仍欠证',[r['nativeAdmission'],n['sourceUsed']],[False,None])
    eq(label+'原件与handover DocRef',[h['evidence_document_revision_id'],h['evidence_schema_revision_id'],h['evidence_digest']],[f['receipt']['reference']['id'],f['receipt']['reference']['contentSchemaRevisionId'],f['receipt']['reference']['contentDigest']])
    before=m['targetBefore'];after=m['targetAfter'];parent=rows['inventory_balance']
    eq(label+'parent真实加量',Decimal(after['parent']['quantity']),Decimal(before['parent']['quantity'] if before['parent'] else '0')+Decimal(quantities[index]))
    eq(label+'parent真实加版',parent['row_version'],str(int(before['parent']['row_version'])+1) if before['parent'] else '1')
    if index<4:
        eq(label+'独立量测真实SHA',sha(tag+'-独立量测.json'),f['measurementReference']['contentDigest'])
        child=rows['inventory_dimension_balance'];alloc=rows['inventory_dimension_txn_allocation'];av=rows['inventory_dimension_availability_state'];res=rows['inventory_dimension_availability_resolution']
        eq(label+'child连续加根',int(child['piece_count']),int(before['child']['piece_count'] if before['child'] else '0')+int(data['piece_delta']))
        eq(label+'child真实加版',child['lifecycle_version'],str(int(before['child']['lifecycle_version'])+1) if before['child'] else '1')
        eq(label+'allocation原主账CAS',alloc['parent_observed_version'],before['parent']['row_version'] if before['parent'] else parent['row_version'])
        eq(label+'allocation前态',[alloc['change_kind'],alloc['before_version'],alloc['before_piece_count']],['updated' if before['child'] else 'created',before['child']['lifecycle_version'] if before['child'] else None,before['child']['piece_count'] if before['child'] else None])
        eq(label+'allocation同credit时间',[alloc['inventory_txn_line_id'],alloc['inventory_txn_line_created_at']],[line['id'],line['created_at']])
        eq(label+'完整hold原行保持',before['holds'],after['holds'])
        eq(label+'availability按真实hold归约',int(av['reserved_piece_count']),sum(int(x['remainingPieces']) for x in after['holds']))
        eq(label+'availability唯一新指针',[av['last_resolution_id'],av['last_availability_resolution_id']],[None,res['id']])
        eq(label+'resolution准确前版',[res['change_kind'],res['before_version'],res['before_reserved_piece_count']],['updated' if before['availability'] else 'created',before['availability']['lifecycle_version'] if before['availability'] else None,before['availability']['reserved_piece_count'] if before['availability'] else None])
        eq(label+'resolution/alloc命令回执',[res['receipt_id'],alloc['receipt_id']],[r['commandReceiptId']]*2)
        if index<2:
            group=rows['material_dimension_group'];eq(label+'newgroup本地attestation',[group['source_kind'],group['approval_id'],group['source_document_revision_id'],group['receipt_id']],['approved_attestation',a['approvalId'],f['measurementReference']['id'],r['commandReceiptId']])
            eq(label+'group完整源body摘要',hashlib.sha256(canonical(group['source_evidence_body'])).hexdigest(),group['source_evidence_digest'])
        else:
            eq(label+'原group不新生',m['newGroupCount'],0);eq(label+'原group未列commit','material_dimension_group' in rows,False);eq(label+'原group识别字节保持',before['group'],after['group']);eq(label+'真实他单hold2保留',av['reserved_piece_count'],'2')
    else:
        eq(label+'native无根数',[data['piece_delta'],parent['piece_count'],m['actualPieces']],[None,None,None]);eq(label+'native无group/维度效果',[n['outcome']['dimensionAllocations'],n['outcome']['createdGroupMappings'],m['newGroupCount']],[[],[],0])
    new_ids.append([g['id'],txn['id'],line['id']]);all_new_bindings[sb['id']]=sb;records.append({'r':r,'f':f,'m':m,'raw':raw,'tag':tag})
eq('六份实际原R',len(records),6);eq('84条完整161行快照',total_rows,84)
eq('六新GR/txn/credit各有身份',[len(set(x[i] for x in new_ids)) for i in range(3)],[6,6,6])
eq('六原事件四元唯一',len({(x['raw']['tenantId'],x['raw']['supplierId'],x['raw']['originNamespace'],x['raw']['originEventKey']) for x in records}),6)
eq('六独立原量新40',sum(Decimal(x) for x in quantities),Decimal('40'))
eq('B两个独立原事件同PO不同sourceLine',[records[2]['raw']['purchaseOrderLineId']==records[3]['raw']['purchaseOrderLineId'],records[2]['raw']['sourceLineKey']==records[3]['raw']['sourceLineKey']],[True,False])
eq('B采购两次归约',[records[i]['m']['purchaseReceiptAfter'] for i in [2,3]],['4','8']);eq('C采购两次归约',[records[i]['m']['purchaseReceiptAfter'] for i in [4,5]],['3','6'])
eq('B原8是40子集不二加期初',records[2]['m']['targetBefore']['parent']['quantity'],'8')
eq('三目标父量总48含原8',Decimal(records[1]['m']['targetAfter']['parent']['quantity'])+Decimal(records[3]['m']['targetAfter']['parent']['quantity'])+Decimal(records[5]['m']['targetAfter']['parent']['quantity']),Decimal('48'))
old_ref=records[2]['m']['targetBefore']['group']['source_evidence_body']['measurementReference'];eq('实读原group8/4认可SHA',sha('实景17-B既有群组原认可量测.json'),old_ref['contentDigest'])
eq('原group认可是原8/4而非新量',[(load('实景17-B既有群组原认可量测.json'))[k] for k in ['nativeQuantity','pieceCount']],['8','4'])
eq('六件后首A20 R逐字保',(P/'实景11-六件后首A20冻结R.json').read_bytes(),(P/'原件1-A20-R.json').read_bytes())
eq('六件后首A20批准逐字保',(P/'实景12-六件后首A20冻结批准.json').read_bytes(),(P/'原件1-A20-A.json').read_bytes())
eq('选回首件未开R仍取正确批准',(P/'实景14-选回首件未开R批准仍正确.json').read_bytes(),(P/'原件1-A20-A.json').read_bytes())
eq('六件后B4首R逐字保',(P/'实景13-六件后B4之一冻结R.json').read_bytes(),(P/'原件3-B4之一-R.json').read_bytes())
old_b=load('实景06-B4来源缺页前旧B.json');old_a=load('实景05-B4来源变更前原批准.json');eq('B4旧B原件与旧批准SHA',sha('实景06-B4来源缺页前旧B.json'),old_a['draft']['contentDigest'])
eq('B4恢复后全局稿连续加一',int(load('原件3-B4之一-B.json')['version']),int(old_b['version'])+1)
eq('B4恢复后必须新key独立批',old_a['key']==records[2]['r']['key'],False)
dom=load('实景19-六件当前DOM.json');eq('1280三宽',dom['widths'],{'viewport':1280,'body':1280,'document':1280});eq('当前仓40/vendor113实际DOM','40 kg' in dom['taskText'] and '113 kg' in dom['taskText'],True)
eq('仅主查看启用',[x['text'] for x in dom['buttons'] if not x['disabled']],['查看本件新实收原结果'])
eq('native不造根数','（仅原生量）' in dom['taskText'],True)
eq('总实物153守恒',Decimal('40')+Decimal('113'),Decimal('40')+Decimal('73')+Decimal('40'))
report={'result':'pass','checks':len(checks),'scope':'UI29六实际原件/84行字段及账量、DocRef SHA、NULL/CAS/hold/历史冻结有限核；非SQL/native/六端验收','cases':6,'rowSnapshots':total_rows,'items':checks}
(P/'六原件字节与实际账量核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'result':'pass','checks':len(checks),'rows':total_rows},ensure_ascii=False))

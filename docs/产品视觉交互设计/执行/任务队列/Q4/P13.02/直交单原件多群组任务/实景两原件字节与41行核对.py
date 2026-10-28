from pathlib import Path
from decimal import Decimal
import json,csv,hashlib
p=Path(__file__).resolve().parent
root=next(x for x in p.parents if (x/'HANDOFF.md').exists())
load=lambda n:json.loads((p/n).read_text())
sha=lambda n:hashlib.sha256((p/n).read_bytes()).hexdigest()
checks=[]
def eq(n,a,b):
 assert a==b,(n,a,b)
 checks.append(n)
fields={}
with (root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig') as f:
 for row in csv.DictReader(f):fields.setdefault(row['table'],{})[row['field']]=row
rowCount=0
for tag,qty,pieces,parentQty,parentPieces,vendor,order,resp,rowN,newGroups in [('D26','26','12','26','12','99','66','74',21,2),('B14','14','7','22','11','113','80','88',20,1)]:
 label=tag+':';r=load('实景32-'+tag+'-R.json');b=load('实景32-'+tag+'-B.json');a=load('实景32-'+tag+'-A.json');s=load('实景32-'+tag+'-S.json');m=r['actualLocalLedgerMutation'];n=r['nativeResultCandidate'];f=s['binding']['originals'];payload=r['business']['request']['payload'];rows=m['rows'];rowCount+=len(rows)
 eq(label+'B原件SHA',sha('实景32-'+tag+'-B.json'),s['draft']['contentDigest'])
 eq(label+'A原件SHA',sha('实景32-'+tag+'-A.json'),r['approval']['contentDigest'])
 eq(label+'S原件SHA',sha('实景32-'+tag+'-S.json'),r['sourceUsed']['contentDigest'])
 eq(label+'原交接SHA',sha('实景32-'+tag+'-原交接.json'),payload['handoverStockMode']['physicalReceiptEvidence']['contentDigest'])
 eq(label+'R完整B',r['business'],b['business'])
 eq(label+'源固定B',s['binding']['business'],b['business'])
 eq(label+'原批准键',a['key'],r['key'])
 eq(label+'独立本地责任',a['authorActorId']!=a['approverActorId'],True)
 eq(label+'行数量',len(rows),rowN)
 eq(label+'typed committed数量',len(n['committedObjects']),rowN+1)
 for x in rows:
  kind=x['objectType'];row=x['row'];prefix=label+kind+'/'+row['id']
  eq(prefix+'全部准确字段',set(row),set(fields[kind]))
  eq(prefix+'准确非空列', [field for field,definition in fields[kind].items() if definition['nullable']=='False' and row[field] is None],[])
  committed=[c for c in n['committedObjects'] if c['objectType']==kind and c['objectKey']['id']==row['id']]
  eq(prefix+'唯一commit',len(committed),1)
  eq(prefix+'tenant key',committed[0]['objectKey']['tenant_id'],row['tenant_id'])
 for kind in ['goods_receipt','goods_receipt_line','receipt_source_binding','receipt_source_evidence','inventory_txn','inventory_txn_line','inventory_txn_line_data','inventory_balance','subcontract_dispatch','subcontract_dispatch_line','subcontract_direct_handover']:
  eq(label+kind+'只一份',sum(x['objectType']==kind for x in rows),1)
 one=lambda kind:next(x['row'] for x in rows if x['objectType']==kind)
 parent=one('inventory_balance');data=one('inventory_txn_line_data');line=one('inventory_txn_line');gl=one('goods_receipt_line');h=one('subcontract_direct_handover');targets=payload['handoverStockMode']['dimension']['groupTargets']
 eq(label+'完整原量',[payload['quantity']['value'],data['quantity_delta'],gl['received_qty'],h['quantity']],[qty]*4)
 eq(label+'实际原根数合计',[m['actualPieces'],data['piece_delta'],str(sum(int(t['pieceCount']) for t in targets))],[pieces]*3)
 eq(label+'父总量一次',[parent['quantity'],parent['piece_count']],[parentQty,parentPieces])
 eq(label+'父CAS只一次',parent['row_version'],str(int(m['targetBefore']['parent']['row_version'])+1) if m['targetBefore']['parent'] else '1')
 eq(label+'未知重量NULL',[gl['received_weight_kg'],data['weight_delta_kg']],[None,None])
 eq(label+'当前账',m['after'],{'warehouseNative':'40','allVendorNative':vendor,'orderVendorNative':order,'responsibilityNative':resp})
 eq(label+'新库存单份',[m['newReceiptCount'],m['newCreditCount'],m['newCompanyWarehouseLineCount']],[1,1,0])
 eq(label+'不造质量加工',[m['newQualityScopeOriginCount'],m['newQualityReleaseCount'],m['newProcessingInputCount']],[0,0,0])
 eq(label+'原生仍欠证',[r['nativeAdmission'],n['sourceUsed']],[False,None])
 eq(label+'一正credit全分配',n['outcome']['actualCreditLine'],{'id':line['id'],'createdAt':line['created_at']})
 eq(label+'两目标分配数',len(n['outcome']['dimensionAllocations']),2)
 eq(label+'出生group数',[m['newGroupCount'],len(n['outcome']['createdGroupMappings'])],[newGroups,newGroups])
 eq(label+'分配合根数',sum(int(x['signedPieceDelta']) for x in n['outcome']['dimensionAllocations']),int(pieces))
 eq(label+'不伪commitPO/lot/scope',[x['objectType'] for x in n['committedObjects'] if x['objectType'] in ['purchase_order_line','material_lot','quality_scope_origin','quality_release']],[])
 eq(label+'PO不伪CAS',m['purchaseOrderCASUnchanged'],f['purchase']['identity'])
 eq(label+'PO实际bindings归约',sum(Decimal(x['quantity']) for x in m['purchaseReceiptBasisAfter']),Decimal(m['purchaseReceiptAfter']))
 for i,target in enumerate(targets):
  key=target['clientTargetKey'];part=next(x for x in f['targetParts'] if x['clientTargetKey']==key);before=next(x for x in m['targetsBefore'] if x['clientTargetKey']==key);after=next(x for x in m['targetsAfter'] if x['clientTargetKey']==key)
  eq(label+key+'量测原字节',sha('实景32-'+tag+'-分量'+str(i+1)+'量测.json'),part['measurementReference']['contentDigest'])
  eq(label+key+'当前源原量测冻结',(p/('实景32-'+tag+'-分量'+str(i+1)+'量测.json')).read_text(),part['measurementBytes'])
  eq(label+key+'父归同一正credit',after['parent']['id'],parent['id'])
  eq(label+key+'子真实加根',int(after['child']['piece_count']),int(before['child']['piece_count'] if before['child'] else 0)+int(target['pieceCount']))
  eq(label+key+'子只加一版',after['child']['lifecycle_version'],str(int(before['child']['lifecycle_version'])+1) if before['child'] else '1')
  allocation=next(x['row'] for x in rows if x['objectType']=='inventory_dimension_txn_allocation' and x['row']['dimension_balance_id']==after['child']['id'])
  eq(label+key+'分配完整时间key',[allocation['inventory_txn_line_id'],allocation['inventory_txn_line_created_at']],[line['id'],line['created_at']])
  eq(label+key+'分配变化前后',[allocation['before_piece_count'],allocation['after_piece_count']],[before['child']['piece_count'] if before['child'] else None,after['child']['piece_count']])
  eq(label+key+'预约保留',after['availability']['reserved_piece_count'],str(sum(int(x['remainingPieces']) for x in after['holds'])))
  if target['groupChoice']['kind']=='new_measured_group':
   eq(label+key+'新群组量测DocRef',after['group']['source_evidence_body']['measurementReference'],part['measurementReference'])
   eq(label+key+'本地认可回执',after['group']['receipt_id'],r['commandReceiptId'])
  else:eq(label+key+'既有群组不重生',after['group'],before['group'])
 eq(label+'data分区commitkey',next(x['objectKey'] for x in n['committedObjects'] if x['objectType']=='inventory_txn_line_data'),{'tenant_id':data['tenant_id'],'id':data['id'],'created_at':data['created_at']})
eq('D26历史R冻结',(p/'实景32-D26-R.json').read_bytes(),(p/'实景32-两件后D26冻结R.json').read_bytes())
eq('D26历史A冻结',(p/'实景32-D26-A.json').read_bytes(),(p/'实景32-两件后D26冻结A.json').read_bytes())
eq('B14恢复旧批仍禁用',load('实景32-B14-恢复不复活旧批.json'),{'missingOldPostDisabled':True,'restoredOldPostDisabled':True})
for key in ['key','approvalId','bindingDigest','sourceFrame','draft']:eq('B14新批变化/'+key,load('实景32-B14-旧A.json')[key]!=load('实景32-B14-A.json')[key],True)
eq('B14全局稿次加一',int(load('实景32-B14-B.json')['version']),int(load('实景32-B14-旧B.json')['version'])+1)
final=load('实景32-最终DOM与冻结核对.json');eq('当前无pending',final['DOM']['pendingQuery'],False);eq('1280三宽一致',final['DOM']['widths'],{'viewport':1280,'document':1280,'body':1280})
for button in final['DOM']['fieldButtons']:eq('现场查看按钮高度/'+button['text'],button['height']>=44,True)
report={'result':'pass','checks':len(checks),'rows':rowCount,'scope':'本人UI32两份完整原件/41实际行，逐列/原字节/物量/CAS/分配和恢复有限核；非SQL/正式治理/触摸硬件或六端验收','checkNames':checks}
(p/'实景两原件字节与41行核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='checkNames'},ensure_ascii=False))

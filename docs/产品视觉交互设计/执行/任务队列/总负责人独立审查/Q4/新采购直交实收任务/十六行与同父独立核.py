from pathlib import Path
import json,hashlib,uuid,re,datetime,decimal
R=Path.cwd();O=Path(__file__).resolve().parent;D=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/直交新实收任务';mp=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';raw=mp.read_bytes();model=json.loads(raw);table={x['name']:x for x in model['tables']};checks=[];external=set();names=set()
def ck(name,v):
 assert v,name
 checks.append(name)
for label,b,s in [('独立新owner',json.loads((O/'独立真实新实收原件.json').read_text()),json.loads((O/'独立真实来源原件.json').read_text())),('实际UI28',json.loads((D/'实景08-原操作恢复新实收原结果.json').read_text()),json.loads((D/'实景09-完整新实收来源原件.json').read_text()))]:
 rows={x['objectType']:x['row'] for x in b['actualLocalLedgerMutation']['rows']};names.update(rows);f=s['binding']['originals'];p=b['business']['request']['payload'];com={x['objectType']:x for x in b['nativeResultCandidate']['committedObjects']};ck(label+'16唯一行/17唯一typed',len(rows)==16 and len(com)==17)
 for name,row in rows.items():
  t=table[name];cols={x['name']:x for x in t['columns']};ck(label+name+'完整列集合',set(row)==set(cols));ck(label+name+'nonNULL',all(v is not None or cols[k]['nullable']for k,v in row.items()))
  for k,v in row.items():
   if v is None:continue
   typ=cols[k]['type']
   if typ=='uuid':uuid.UUID(v)
   elif typ in ['timestamptz','timestamp with time zone']:ck(label+name+k+'datetime',datetime.datetime.fromisoformat(v.replace('Z','+00:00')).tzinfo is not None)
   elif typ=='date':datetime.date.fromisoformat(v)
   elif typ.startswith('varchar'):ck(label+name+k+'char limit',isinstance(v,str)and len(v)<=int(re.search(r'\((\d+)\)',typ)[1]))
   elif typ.startswith('numeric'):
    q=decimal.Decimal(v);ck(label+name+k+'finite decimal',q.is_finite());mat=re.search(r'\((\d+),(\d+)\)',typ)
    if mat:ck(label+name+k+'precision',-q.as_tuple().exponent<=int(mat[2])and abs(q)<decimal.Decimal(10)**(int(mat[1])-int(mat[2])))
   elif typ in ['bigint','integer','smallint']:ck(label+name+k+'integer',not isinstance(v,bool)and re.fullmatch(r'-?\d+',str(v))is not None and -(2**63)<=int(v)<2**63)
  c=com[name];ck(label+name+'typed same raw id/tenant',c['objectKey']['id']==row['id']and c['objectKey']['tenant_id']==row['tenant_id'])
  if name=='inventory_txn_line_data':ck(label+'data复合created_at',c['objectKey']['created_at']==row['created_at'])
  if c['versionKind']=='physical_column':ck(label+name+'typed current版',row[c['versionColumn']]==c['version'])
  for fk in t.get('foreign_keys',[]):
   values=[row[c]for c in fk['columns']]
   if any(v is None for v in values):continue
   if fk['target']in rows:ck(label+name+'→'+fk['target']+str(fk['columns']),values==[rows[fk['target']][c]for c in fk['target_columns']])
   else:external.add(fk['target'])
 gr=rows['goods_receipt'];gl=rows['goods_receipt_line'];h=rows['subcontract_direct_handover'];sb=rows['receipt_source_binding'];data=rows['inventory_txn_line_data'];group=rows['material_dimension_group'];av=rows['inventory_dimension_availability_state'];res=rows['inventory_dimension_availability_resolution'];a=rows['inventory_dimension_txn_allocation'];child=rows['inventory_dimension_balance'];lm=b['actualLocalLedgerMutation']
 ck(label+'完整源同原B',s['binding']['business']==b['business']);ck(label+'供方/保管不混',gr['supplier_id']==f['purchase']['supplierId']and gr['supplier_id']!=h['supplier_id']and h['supplier_id']==f['supplierId']);ck(label+'PO列binding齐',all(x==p['purchaseOrderLine']['id']for x in [gl['purchase_order_line_id'],sb['purchase_order_line_id'],h['purchase_order_line_id']]))
 ck(label+'原位/hold/一正credit',len([x for x in rows if x=='inventory_txn_line_data'])==1 and data['location_id']==f['location']['id']and data['stock_status']=='hold'and data['quantity_delta']==p['quantity']['value']and data['consumption_route']is None)
 ck(label+'出生无假before',a['before_version']is None and a['before_piece_count']is None and a['after_version']=='1'and child['lifecycle_version']=='1'and res['before_version']is None and res['before_completeness']is None and av['reserved_piece_count']=='0'and av['lifecycle_version']=='1')
 ck(label+'group真实测量/批准/receipt职责',group['source_document_revision_id']==f['measurement']['id']and group['approval_id']==h['approval_id']and group['receipt_id']==b['commandReceiptId']and group['source_kind']=='approved_attestation')
 ck(label+'批准识别仍LOCAL',group['source_evidence_body']['localRecognitionOnly']is True and lm['localRecognitionAdmission']is False)
 ck(label+'同credit采购累计不双计',sum(decimal.Decimal(x['quantity'])for x in lm['purchaseReceiptBasisAfter'])==100 and lm['purchaseReceiptBefore']=='80'and lm['purchaseReceiptAfter']=='100'and com.get('purchase_order_line')is None)
 ck(label+'全created_at一致',len(set(x['created_at']for x in rows.values()))==1)
 ck(label+'实际17th为order推进',com['subcontract_order']['version']==str(int(p['subcontractOrder']['expectedVersion'])+1))
 ck(label+'NULL正式源保留',b['nativeResultCandidate']['sourceUsed']is None and b['nativeAdmission']is False)
# preserve full relevant nodes, not whole model
(O/'实际161十六表原节点.json').write_text(json.dumps({'path':str(mp),'sha256':hashlib.sha256(raw).hexdigest(),'tables':[table[n]for n in sorted(names)]},ensure_ascii=False,indent=2))
(O/'十六行与同父独立首证.json').write_text(json.dumps({'checks':checks,'count':len(checks),'externalFkTargetsNotClaimedSQLVerified':sorted(external),'fullSQLAdmission':False},ensure_ascii=False,indent=2));print('row relations',len(checks),'external parents',len(external))

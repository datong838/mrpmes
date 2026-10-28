from pathlib import Path
from decimal import Decimal
import json,csv,hashlib
p=Path(__file__).resolve().parent
root=next(x for x in p.parents if (x/'HANDOFF.md').exists())
load=lambda n:json.loads((p/n).read_text())
sha=lambda n:hashlib.sha256((p/n).read_bytes()).hexdigest()
canonical=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
hashbody=lambda x:hashlib.sha256(canonical(x)).hexdigest()
checks=[]
def eq(label,a,b):
 assert a==b,(label,a,b)
 checks.append(label)
fields={}
with (root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig') as f:
 for row in csv.DictReader(f):fields.setdefault(row['table'],{})[row['field']]=row
core_schema=json.loads((root/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/supply467/contracts/core.supply.schema.json').read_text())
core_fields=core_schema['required']
def decode_local_core(raw):
 data=raw.encode();pos=0
 def lp():
  nonlocal pos
  colon=data.index(b':',pos);length=data[pos:colon];assert length.isdigit() and (len(length)==1 or length[0]!=48);n=int(length);assert n<=1048576;pos=colon+1;assert pos+n<=len(data);s=data[pos:pos+n].decode('utf-8');pos+=n;return s
 assert lp()=='aux-supply-fixed-core.local.1';body={}
 for field in core_fields:
  assert lp()==field
  expected='numeric(20,6)' if field=='quantity' else 'timestamptz' if field in ['created_at','effective_at'] else 'boolean' if field=='included_in_price' else 'text' if field in ['ownership_kind','native_fact_kind','origin_event_key'] else 'uuid'
  assert lp()==expected;kind=data[pos:pos+1];pos+=1
  if kind==b'N':assert field in ['lot_id','ownership_party_id'];value=None
  else:
   assert kind==b'V';value=lp()
   if expected=='boolean':assert value in ['true','false'];value=value=='true'
  body[field]=value
 assert pos==len(data)
 return body
rows_total=0
for tag,quantity,before,after,source_version,order_version in [('30kg','30.000000','100.000000','70.000000','9007199254741002','9007199254740994'),('50kg','50.000000','70.000000','20.000000','9007199254741003','9007199254740995')]:
 label=tag+':';r=load('实景34-'+tag+'-R.json');b=load('实景34-'+tag+'-B.json');a=load('实景34-'+tag+'-A.json');s=load('实景34-'+tag+'-S.json');m=r['actualLocalMutation'];n=r['nativeResultCandidate'];f=s['facts'];payload=r['business']['payload'];rows=m['rows'];rows_total+=len(rows)
 eq(label+'B原字节',sha('实景34-'+tag+'-B.json'),s['draft']['contentDigest'])
 eq(label+'A原字节',sha('实景34-'+tag+'-A.json'),r['approval']['contentDigest'])
 eq(label+'S原字节',sha('实景34-'+tag+'-S.json'),r['sourceUsed']['contentDigest'])
 eq(label+'实交原字节',sha('实景34-'+tag+'-原实交.json'),payload['physicalProof']['contentDigest'])
 eq(label+'R冻结完整B',r['business'],b['business'])
 eq(label+'本次独立批准完整B摘要',a['businessDigest'],hashbody(r['business']))
 eq(label+'审批实体确实对应B',a['approvalId'],r['business']['approvalRef'])
 eq(label+'独立责任三人',len(set([a['authorActorId'],a['approverActorId'],m['supply']['created_by']])),3)
 eq(label+'实际六类行',len(rows),6)
 eq(label+'实际六类commit',len(n['committedObjects']),6)
 bytype={x['objectType']:x['row'] for x in rows}
 eq(label+'六类不重复',len(bytype),6)
 for kind,row in bytype.items():
  eq(label+kind+'准确161全部列',set(row),set(fields[kind]))
  eq(label+kind+'非空列不NULL',[field for field,definition in fields[kind].items() if definition['nullable']=='False' and row[field] is None],[])
  committed=[x for x in n['committedObjects'] if x['objectType']==kind];eq(label+kind+'唯一committed',len(committed),1)
  eq(label+kind+'正确entity/tenant',[committed[0]['objectKey']['id'],committed[0]['objectKey']['tenant_id']],[row['id'],row['tenant_id']])
 source=bytype['inventory_balance'];supply=bytype['subcontract_aux_material'];data=bytype['inventory_txn_line_data'];line=bytype['inventory_txn_line'];txn=bytype['inventory_txn'];order=bytype['subcontract_order']
 eq(label+'同源只真实debit',[m['sourceBefore']['quantity'],source['quantity'],data['quantity_delta']],[before,after,'-'+quantity])
 eq(label+'无guess重量/根数/生产路线',[data['piece_delta'],data['weight_delta_kg'],data['consumption_route']],[None,None,None])
 eq(label+'新供料根真实当前版本',[supply['version'],n['sourceSupply']['version']],['1','1'])
 eq(label+'源/委外真实CAS',[source['row_version'],order['row_version']],[source_version,order_version])
 eq(label+'一供给根与结果',[supply['id'],n['sourceSupply']['id'],n['auxMaterialRecordId'],r['supplyCore']['id']],[supply['id']]*4)
 eq(label+'供应量不按主料猜',[supply['quantity'],payload['quantity']['value'],n['quantity']['value']],[quantity]*3)
 eq(label+'供料保供应商/原协议',[order['supplier_id'],supply['agreement_revision_id']],[payload['custodyPartnerId'],payload['agreementRevision']['id']])
 eq(label+'self公司所属方NULL',[supply['ownership_kind'],supply['ownership_party_id']],['self',None])
 eq(label+'供料非生产耗用',[txn['txn_kind'],supply['native_fact_kind'],m['formalQualityEffect']],['issue','supply',False])
 eq(label+'一事务强父',[line['txn_id'],data['txn_id'],n['inventoryTxnId']],[txn['id']]*3)
 eq(label+'同一库存行实体',[line['id'],data['id'],supply['txn_line_id'],source['last_txn_line_id']],[line['id']]*4)
 eq(label+'原事件不重造',[supply['origin_event_key'],n['originEventKey']],[payload['originEventKey']]*2)
 eq(label+'原回执强父',supply['command_receipt_id'],r['commandReceiptId'])
 eq(label+'未冒正式源或codec',[r['nativeAdmission'],n['sourceUsed'],m['nativeCodecVerified']],[False,None,False])
 eq(label+'无假正式质量移动',n['qualityMovements'],[])
 eq(label+'原data复合分区key',next(x['objectKey'] for x in n['committedObjects'] if x['objectType']=='inventory_txn_line_data'),{'tenant_id':data['tenant_id'],'id':data['id'],'created_at':data['created_at']})
 eligibility=json.loads(f['eligibility']['bytes']);eq(label+'实际本地资格原字节SHA',hashlib.sha256(f['eligibility']['bytes'].encode()).hexdigest(),f['eligibility']['reference']['contentDigest'])
 eq(label+'本地其它用途覆盖',Decimal(eligibility['quantity']),Decimal(quantity))
 eq(label+'无假scope分配',payload['qualityScope']['scopeAllocations'],[])
 eq(label+'动作资格不冒normal',json.loads(f['ordinaryRootObservation']['bytes'])['source'],'枚举此私有LOCAL数据空间全部ordinaryRoots的实际结果；非正式72表捕获')
 eq(label+'他单真实已知预约保留',sum(Decimal(x['quantity']) for x in f['stockSet']['reservations']),Decimal(20))
 raw=(p/('实景34-'+tag+'-core.txt')).read_text();decoded=decode_local_core(raw)
 eq(label+'核心原字节SHA',sha('实景34-'+tag+'-core.txt'),r['supplyCore']['contentDigest'])
 eq(label+'实际codec解码与UI解码一致',decoded,load('实景34-'+tag+'-core解码.json'))
 eq(label+'固定18字段只取供应实体',[decoded[k] for k in core_fields],[supply[k] for k in core_fields])
 eq(label+'核心无当前version/status',['version' in decoded,'status' in decoded],[False,False])
 eq(label+'核心原事件微秒',decoded['effective_at'],'2026-10-28T10:30:00.123456Z')
 eq(label+'核心实体引用id',decoded['id'],r['supplyCore']['id'])
for suffix in ['R.json','A.json','core.txt']:eq('两件后首30kg原件冻结:'+suffix,(p/('实景34-30kg-'+suffix)).read_bytes(),(p/('实景34-两件后首30kg-'+suffix)).read_bytes())
eq('50kg恢复仍禁旧批',load('实景34-50kg-恢复不复活旧批准.json'),{'auxMissingSaveDisabled':True,'auxMissingOldDisabled':True,'auxRestoredOldDisabled':True})
eq('新待批实体不复用旧批准ID',load('实景34-50kg-旧A.json')['approvalId']!=load('实景34-50kg-A.json')['approvalId'],True)
eq('新稿版本确实递增',int(load('实景34-50kg-B.json')['version']),int(load('实景34-50kg-旧B.json')['version'])+1)
final=load('实景34-最终DOM与冻结核.json');eq('当前无query pending',final['DOM']['pendingQuery'],False);eq('1280三宽',[final['DOM']['widths'][k] for k in ['body','document','viewport']],[1280]*3)
eq('已办primary仅查看',final['DOM']['primaryButtons'],[{'text':'查看本件辅料实供原结果','disabled':False}])
report={'result':'pass','checks':len(checks),'rows':rows_total,'scope':'UI34两实际LOCAL供料原件/12行/原字节/固定core独立解析/预约/恢复有限核，不是正式质量/source/SQL或native codec验收','checkNames':checks}
(p/'实景34原字节与12行核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checkNames'},ensure_ascii=False))

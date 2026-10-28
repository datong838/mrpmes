from pathlib import Path
import json,hashlib
from decimal import Decimal
p=Path(__file__).resolve().parent
checks=[]
def read(n):return json.loads((p/n).read_text())
def eq(n,a,b):
 assert a==b,(n,a,b)
 checks.append(n)
def sha(n):return hashlib.sha256((p/n).read_bytes()).hexdigest()
sets=[('UI30','修后30-B4先办实际R.json','修后30-B4先办',4,77,44,52),('UI30','修后30-A20后办-R.json','修后30-A20后办',20,97,64,72),('UI30','修后30-A6第三件-R.json','修后30-A6第三件',6,103,70,78),('UI30','修后30-B4第四件-R.json','修后30-B4第四件',4,107,74,82),('UI30','修后30-C3第五件-R.json','修后30-C3第五件',3,110,77,85),('UI30','修后30-C3第六件-R.json','修后30-C3第六件',3,113,80,88),('UI31','撤回31-A20撤回中B4独立实际R.json','撤回31-B4独立办',4,77,44,52),('UI31','撤回31-A20新批后实际R.json','撤回31-A20新批',20,97,64,72)]
keys=[];events={'UI30':set(),'UI31':set()};counts={}
for owner,rname,tag,qty,vendor,order,resp in sets:
 r=read(rname);s=read(tag+'-S.json');b=read(tag+'-B.json');m=r['actualLocalLedgerMutation'];rows={x['objectType']:x['row'] for x in m['rows']};f=s['binding']['originals'];n=r['nativeResultCandidate'];label=owner+'/'+tag
 eq(label+'完整B原字节摘要',sha(tag+'-B.json'),s['draft']['contentDigest'])
 eq(label+'R内B',r['business'],b['business'])
 eq(label+'来源原字节摘要',sha(tag+'-S.json'),r['sourceUsed']['contentDigest'])
 eq(label+'批准独立',read(tag+'-A.json')['authorActorId']!=read(tag+'-A.json')['approverActorId'] if (p/(tag+'-A.json')).exists() else read('撤回31-A20新批准.json')['authorActorId']!=read('撤回31-A20新批准.json')['approverActorId'],True)
 aname=tag+'-A.json' if (p/(tag+'-A.json')).exists() else '撤回31-A20新批准.json'
 eq(label+'批准原字节摘要',sha(aname),r['approval']['contentDigest'])
 eq(label+'数量按原件',Decimal(m['actualNative']),Decimal(qty))
 eq(label+'独立当前账',m['after'],{'warehouseNative':'40','allVendorNative':str(vendor),'orderVendorNative':str(order),'responsibilityNative':str(resp)})
 eq(label+'只一份正库存',[m['newReceiptCount'],m['newCreditCount'],m['newCompanyWarehouseLineCount']],[1,1,0])
 eq(label+'不冒加工质量',[m['newProcessingInputCount'],m['newQualityReleaseCount'],m['newQualityScopeOriginCount']],[0,0,0])
 eq(label+'源准入保欠证',[r['nativeAdmission'],n['sourceUsed']],[False,None])
 eq(label+'PO不伪CAS',m['purchaseOrderCASUnchanged'],f['purchase']['identity'])
 eq(label+'PO按真实bindings',sum(Decimal(x['quantity']) for x in m['purchaseReceiptBasisAfter']),Decimal(m['purchaseReceiptAfter']))
 eq(label+'新行重量不猜',[rows['goods_receipt_line']['received_weight_kg'],rows['inventory_txn_line_data']['weight_delta_kg']],[None,None])
 eq(label+'真实父加量',Decimal(m['targetAfter']['parent']['quantity']),Decimal(m['targetBefore']['parent']['quantity'] if m['targetBefore']['parent'] else 0)+Decimal(qty))
 eq(label+'父真实CAS',rows['inventory_balance']['row_version'],str(int(m['targetBefore']['parent']['row_version'])+1) if m['targetBefore']['parent'] else '1')
 origin=json.loads(f['receipt']['bytes']);event=(origin['originNamespace'],origin['originEventKey'])
 eq(label+'原事件不重用',event not in events[owner],True);events[owner].add(event)
 keys.append({'owner':owner,'file':rname,'key':r['key'],'rows':len(rows)})
 counts[owner]=counts.get(owner,0)+len(rows)
alias=read('修后30-显式component到A20映射原件.json')['facts']['alias'];a=read('修后30-A20后办-S.json')['binding']['originals'];preview=read('修后30-B4后A20来源预览原件.json')
eq('alias明确实际PO',alias['purchaseOrderLineId'],a['purchase']['identity']['id'])
eq('alias明确原件DocRef',alias['physicalReceiptReference'],a['receipt']['reference'])
eq('alias组件只作规划',alias['componentId'],preview['intents'][0]['sourceBindingId'])
eq('alias原事件明确',alias['origin'],{'namespace':preview['intents'][0]['originNamespace'],'eventKey':preview['intents'][0]['originEventKey'],'lineKey':preview['intents'][0]['sourceLineKey']})
eq('B4后A20仍20',preview['intents'][0]['quantity'],'20')
eq('预览无实际效力',set(preview['effects'].values()),{False})
eq('B4后A20试算仓不动',preview['candidate']['companyWarehouseAfter'],'40')
eq('A20实收后旧规划原件仍冻结',(p/'修后30-A20实收后规划原件仍冻结.json').read_bytes(),(p/'修后30-B4后A20来源预览原件.json').read_bytes())
for old,new in [('修后30-B4先办实际R.json','修后30-六件后首B4冻结R.json'),('修后30-A20后办-R.json','修后30-六件后A20冻结R.json'),('撤回31-A20撤回中B4独立实际R.json','撤回31-恢复并新办A20后B4原R仍冻结.json'),('撤回31-A20撤前原件.json','撤回31-A20恢复后原件仍相同.json')]:eq('冻结:'+old,(p/old).read_bytes(),(p/new).read_bytes())
old=read('撤回31-A20旧批准.json');new=read('撤回31-A20新批准.json')
for k in ['key','approvalId','bindingDigest','sourceFrame','draft']:eq('恢复重批实际改变:'+k,old[k]!=new[k],True)
eq('新批入R',read('撤回31-A20新批后实际R.json')['key'],new['key'])
for name,text in [('撤回31-只阻A20仍保余量.txt','20 kg'),('撤回31-只阻A20仍保余量.txt','此具名原件当前已撤回'),('撤回31-恢复后旧批仍不能办.txt','旧批准仍失效')]:eq('实景文本:'+text,text in (p/name).read_text(),True)
eq('30三宽一致',read('修后30-六件最终DOM.json')['widths'],{'body':1280,'document':1280,'viewport':1280})
eq('30实际行总数',counts['UI30'],84)
report={'result':'pass','checkCount':len(checks),'checks':checks,'actualResults':keys,'rowCounts':counts,'scope':'UI30六实件与UI31独立两实件；UI31最终vendor97不是113。原字节/映射/账/重批核对；disabled交互以先存实景及API/独立检查为证，本脚本文本不冒按钮属性或六端验收。'}
(p/'映射与撤回实际原件核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'result':report['result'],'checks':len(checks),'rowCounts':counts},ensure_ascii=False))

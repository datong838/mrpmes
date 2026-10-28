from pathlib import Path
import json,hashlib,csv
from decimal import Decimal
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');D=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/辅料实供任务独审/根8816实景';C=Path('/private/var/folders/9d/400gvp017szgq5jvx5h34qwh0000gn/T/mes-q4-auxsupply-static-2u4a3upq/prototype');checks=[]
def sha(b):return hashlib.sha256(b).hexdigest()
def check(name,value):
 assert value,name
 checks.append(name)
def bundle(name):return {x['label']:x['pre'][0] for x in json.loads((D/name).read_text())}
a=bundle('首30原件页面原字节.json');b=bundle('第二50原操作恢复页面原字节.json');z=bundle('首30第二件后重读原字节.json');manifest=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/辅料实供完整任务/当前源与证据SHA.json';m=json.loads(manifest.read_text())
for x in m['liveCore']+m['dependencies']:
 p=R/x['frozen'];relative=x['path'].split('/交互原型/',1)[1];check('frozen/candidate pin '+relative,sha(p.read_bytes())==x['sha256']==sha((C/relative).read_bytes()))
for label,raw in z.items():check('first original byte identical '+label,a[label]==raw)
fields=list(csv.DictReader((R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig')))
corefields=['id','tenant_id','created_at','created_by','subcontract_order_id','item_id','lot_id','txn_line_id','quantity','uom_id','ownership_party_id','included_in_price','ownership_kind','agreement_revision_id','native_fact_kind','effective_at','command_receipt_id','origin_event_key']
def decode(raw):
 data=raw.encode();pos=0
 def lp():
  nonlocal pos
  end=data.index(b':',pos);size=int(data[pos:end]);pos=end+1;v=data[pos:pos+size].decode();pos+=size;return v
 check('LOCAL codec identity',lp()=='aux-supply-fixed-core.local.1');out={}
 for name in corefields:
  check('fixed order '+name,lp()==name);typ=lp();marker=data[pos:pos+1];pos+=1
  out[name]=None if marker==b'N' else lp()
  if typ=='boolean':out[name]={'true':True,'false':False}[out[name]]
 check('actual saved core fully consumed',pos==len(data));return out
results=[]
for i,(bundle,amount) in enumerate([(a,'30.000000'),(b,'50.000000')]):
 r=json.loads(bundle['读取辅料实供原结果字节']);draft=json.loads(bundle['读取完整辅料实供B原字节']);approval=json.loads(bundle['读取所选本次或历史独立批准原字节']);source=json.loads(bundle['读取所读结果完整执行来源原字节']);rows={x['objectType']:x['row'] for x in r['actualLocalMutation']['rows']};core=decode(bundle['核本份固定供料核心及实存字节'])
 check('original B/R fully same '+str(i),r['business']==draft['business']);check('independent actors '+str(i),approval['authorActorId']!=approval['approverActorId']);check('draft exact hash '+str(i),sha(bundle['读取完整辅料实供B原字节'].encode())==source['draft']['contentDigest']);check('approval exact hash '+str(i),sha(bundle['读取所选本次或历史独立批准原字节'].encode())==r['approval']['contentDigest']);check('source exact hash '+str(i),sha(bundle['读取所读结果完整执行来源原字节'].encode())==r['sourceUsed']['contentDigest']);check('core actual byte hash '+str(i),sha(bundle['核本份固定供料核心及实存字节'].encode())==r['supplyCore']['contentDigest'])
 for table,row in rows.items():
  dictionary=[x for x in fields if x['table']==table];check('current161 all fields '+str(i)+table,set(row)=={x['field'] for x in dictionary});check('current161 nonnullable '+str(i)+table,all(row[x['field']] is not None for x in dictionary if x['nullable'].lower()=='false'))
 check('six exact actual row types '+str(i),set(rows)=={'inventory_txn','inventory_txn_line','inventory_txn_line_data','inventory_balance','subcontract_order','subcontract_aux_material'});line=rows['inventory_txn_line'];data=rows['inventory_txn_line_data'];supply=rows['subcontract_aux_material'];check('real parents '+str(i),line['txn_id']==rows['inventory_txn']['id']==data['txn_id'] and line['id']==data['id']==supply['txn_line_id']==rows['inventory_balance']['last_txn_line_id']);check('negative issue not consumption '+str(i),data['quantity_delta']=='-'+amount and data['consumption_route'] is None and data['line_effect_kind']=='native_change' and rows['inventory_txn']['txn_kind']=='issue');check('physical exact conservation '+str(i),Decimal(r['actualLocalMutation']['sourceBefore']['quantity'])-Decimal(amount)==Decimal(rows['inventory_balance']['quantity']));check('parent CAS advances one '+str(i),int(rows['inventory_balance']['row_version'])==int(r['actualLocalMutation']['sourceBefore']['row_version'])+1);check('core full fixed18 actual supply '+str(i),core=={k:supply[k] for k in corefields});check('new supply version one '+str(i),supply['version']=='1');check('native gates retained false '+str(i),r['nativeAdmission'] is False and r['nativeResultCandidate']['sourceUsed'] is None and r['actualLocalMutation']['nativeCodecVerified'] is False and r['actualLocalMutation']['formalQualityEffect'] is False)
 results.append({'key':r['key'],'supplyId':supply['id'],'originalBytes':len(bundle['读取辅料实供原结果字节'].encode()),'originalSha256':sha(bundle['读取辅料实供原结果字节'].encode())})
check('same actual owner parent chain',json.loads(b['读取辅料实供原结果字节'])['actualLocalMutation']['sourceBefore']==json.loads(a['读取辅料实供原结果字节'])['actualLocalMutation']['sourceAfter']);check('unknown same actual key recovered',results[1]['key']==json.loads((D/'首末页面原字节比较.json').read_text())['secondUnknownKey'])
red=json.loads((D/'首红-首30历史结果混当前50稿B.json').read_text());rr=json.loads(red['resultBytes']);bb=json.loads(red['displayedDraftBytes']);check('history UI first-red independently reproduced',rr['business']['payload']['quantity']['value']=='30.000000' and bb['business']['payload']['quantity']['value']=='50.000000')
report={'scope':'root fresh8816/tab56 actual30 normal and50 unknown/revoke/readsameoperation; immutable first R/core/source/approval, current161 exact fields and pins; NOT whole task acceptance due UI history B mismatch','sourceManifestSHA256':sha(manifest.read_bytes()),'passedEvidenceChecks':len(checks),'checks':checks,'results':results,'productIssue':{'id':'Q4-AUX-HISTORY-B-CURRENT-DRAFT-01','status':'open_returned_to_module3','actualHistoricalQuantity':'30.000000','displayedDraftQuantity':'50.000000','storedRCorrupted':False},'helperMistake':'native setValue checkbox altered UI but not React handler; first actual result is normal, second used actual click and entered unknown; not counted as product red'}
(D/'根实际原件与161差异核.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k not in ['checks']},ensure_ascii=False))

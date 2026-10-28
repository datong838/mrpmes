# -*- coding: utf-8 -*-
from pathlib import Path
from decimal import Decimal
import json,csv,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');D=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/辅料耗用与有据反向独审/根8834实景';checks=[]
def ok(n,v):
 assert v,n
 checks.append(n)
def h(s):return hashlib.sha256(s.encode()).hexdigest()
def read(name):return {x['label']:x['pre'] for x in json.loads((D/name).read_text())}
files=['首耗10真实B-R-A-S-core原字节.json','反向4真实B-R-A-S-core原字节.json','后继5真实B-R-A-S-core原字节.json'];fields=list(csv.DictReader((R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/161全字段字典.csv').open(encoding='utf-8-sig')))
corefields=[x['field'] for x in fields if x['table']=='auxiliary_consumption_fact'];results=[];firstId=None
for i,name in enumerate(files):
 x=read(name);r=json.loads(x['读取辅料耗用原结果字节'][0]);b=json.loads(x['读取完整辅料耗用B原字节'][0]);a=json.loads(x['读取本次或所选历史批准原字节'][0]);s=json.loads(x['读取耗用完整执行来源原字节'][0]);mutation=r['actualLocalMutation'];out=r['nativeResultCandidate'];rows={v['objectType']:v['row'] for v in mutation['rows']};fact=rows['auxiliary_consumption_fact'];coreRaw=x['核本件固定耗用核心与19列解码'][0];raw=coreRaw.encode();pos=0
 def lp():
  global pos
  end=raw.index(b':',pos);n=int(raw[pos:end]);pos=end+1;value=raw[pos:pos+n].decode();pos+=n;return value
 schema=lp();decoded={}
 while pos<len(raw):
  column=lp();typ=lp();marker=raw[pos:pos+1];pos+=1;decoded[column]=None if marker==b'N' else lp()
 ok('independent actual saved core19 fully consumed '+str(i),pos==len(raw) and len(decoded)==19 and set(decoded)==set(corefields));ok('independent core matches actual immutable19 fact '+str(i),decoded==fact);ok('browser decoded body matches independent decoder '+str(i),decoded==json.loads(x['核本件固定耗用核心与19列解码'][1]));ok('whole B bound to R '+str(i),b['business']==r['business']);ok('actual independent actors '+str(i),a['authorActorId']!=a['approverActorId']);ok('saved draft/source/approval/core hashes '+str(i),h(x['读取完整辅料耗用B原字节'][0])==s['draft']['contentDigest'] and h(x['读取耗用完整执行来源原字节'][0])==r['sourceUsed']['contentDigest'] and h(x['读取本次或所选历史批准原字节'][0])==r['approval']['contentDigest'] and h(coreRaw)==r['factCore']['contentDigest'])
 for table,row in rows.items():
  dictionary=[f for f in fields if f['table']==table];ok('current161 exact full row '+str(i)+table,set(row)=={f['field'] for f in dictionary});ok('current161 nonnullable '+str(i)+table,all(row[f['field']] is not None for f in dictionary if f['nullable'].lower()=='false'))
 ok('exact three actual row types '+str(i),set(rows)=={'auxiliary_consumption_fact','subcontract_aux_material','subcontract_order'});ok('no stock transaction and no second effect '+str(i),out['inventoryTxnId'] is None and out['secondDomainEffect'] is False);ok('real fact parents '+str(i),fact['source_supply_id']==rows['subcontract_aux_material']['id'] and fact['subcontract_order_id']==rows['subcontract_order']['id'] and fact['agreement_revision_id']==r['business']['payload']['agreementRevision']['id'] and fact['receipt_id']==r['commandReceiptId']);ok('one actual supply CAS advance '+str(i),int(mutation['supplyAfter']['version'])==int(mutation['supplyBefore']['version'])+1==i+2);ok('original supply quantity remains30 '+str(i),mutation['supplyBefore']['quantity']==mutation['supplyAfter']['quantity']=='30.000000');ok('precise physical budget '+str(i),(mutation['physicalBefore'],mutation['physicalAfter'])==[('30.000000','20.000000'),('20.000000','24.000000'),('24.000000','19.000000')][i]);ok('fact kind quantity '+str(i),(fact['kind'],fact['quantity'])==[('consume','10.000000'),('reverse','4.000000'),('consume','5.000000')][i]);ok('native/formal qualifications still unproved '+str(i),r['nativeAdmission'] is False and r['nativeCodecVerified'] is False and r['formalQualityEffect'] is False and out['sourceUsed'] is None)
 if i==0:firstId=fact['id']
 ok('real original positive link '+str(i),fact['original_consumption_id']==(firstId if i==1 else None));results.append({'key':r['key'],'factId':fact['id'],'originalBytes':len(x['读取辅料耗用原结果字节'][0].encode()),'originalSHA256':h(x['读取辅料耗用原结果字节'][0]),'schema':schema})
ok('first five original bundles unchanged',read(files[0])==read('反向与后继5后首耗10五原件重读.json'));keys=json.loads((D/'首耗10原操作键.json').read_text());ok('true original unknown key recovered once',keys['originalKey']==keys['resultKey']==results[0]['key']);out={'scope':'root fresh8834/tab58 30actual supply then10consume/unknown/revoke/sameoperation/reverse4/second5 with missing restore stale; real source/body rows only, not SQL allFK/native qualification','passedEvidenceChecks':len(checks),'checks':checks,'actualOriginals':results,'unclosedUIIssue':'Q4-AUX-CONSUMPTION-ROLE-SELECT-01; accurate metadata/pending repair still requires root new fixed UI','wholeTaskAdopted':False};(D/'根三原件与实际19列核.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in out.items() if k!='checks'},ensure_ascii=False))

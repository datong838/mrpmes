from pathlib import Path
import json,hashlib
R=Path.cwd();O=Path(__file__).resolve().parent;D=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/浏览器实操/实际效果完整任务';p=D/'confirmed-outcome-five-roles.json';b=p.read_bytes();x=json.loads(b);B=x['完整原逻辑输入 B'];R_=x['完整原响应 R'];h=x['独立当前头'];native=R_['result']['nativeResult']['nativeResponse']['result'];checks=[]
def ck(name,c):
 assert c,name
 checks.append({'name':name,'ok':True})
ck('原五件正常none次数1、CAS4、已有保管不重生',len(h['pieces'])==5 and all(z['completedPhysicalAttempts']==1 and z['control']['version']=='4' and z['physicalStatus']=='available' and z['custodyStatus']=='in_storage' for z in h['pieces']) and len(native['outcomes'])==5 and all(z['physicalEffect']=='none' for z in native['outcomes']))
q=B['business']['business']['payload'];ck('五逐件origin与主report不同、measurement不是凭空零值',len(q['pieceEffects'])==5 and len({z['originInputRevisionId'] for z in q['pieceEffects']})==5 and all(z['originInputRevisionId']!=q['sourceInputRevisionId'] for z in q['pieceEffects']) and len(q['measurementInputRevisionIds'])==1)
t=x['原领域事件与事务证据']['transactionEvidence']['body']['value'];ck('原事务实际输出和主report源同父',t['actualHandlerOutput']['result']==native and t['originInputId']==q['sourceInputRevisionId'])
pins=[{'path':str(f.relative_to(R)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'bytes':f.stat().st_size}for f in [p,D/'start-history-current-outcome.json']]
(O/'实际浏览器归档有限独核.json').write_text(json.dumps({'checks':checks,'pins':pins,'scope':'existing complete browser original archive only, no new browser operation'},ensure_ascii=False,indent=2));print('checks',len(checks))

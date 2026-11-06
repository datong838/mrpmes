from pathlib import Path
import json,hashlib,sys
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());S=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单物化完整来源接续/orderMaterializationReadingCatalog.json';x=json.loads(S.read_text());M=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=json.loads(M.read_text());d={'scope':'materialization/confirmation exact contracts and selected161 physical columns for local comparison only, not physical/source qualification','readingCatalog':{'path':str(S.relative_to(R)),'sha256':hashlib.sha256(S.read_bytes()).hexdigest()},'model':{'path':str(M.relative_to(R)),'sha256':hashlib.sha256(M.read_bytes()).hexdigest()},'identities':{},'tables':{}}
for mode,command in [('materialize','order.materializeDraft'),('confirm','order.confirm')]:
 e=x['identities'][command];d['identities'][mode]={'identity':e['identity'],'selectionChain':e['selectionChain'],'roles':{k:e['roles'][k]for k in ['nativeRequest','nativeResponse','nativeBusinessResult']}}
for i in [24,25,276,277,278,279,280,281,282,283,403,501,517]:
 t=m['tables'][i];d['tables'][t['name']]={'pointer':'/tables/'+str(i),'definition':t}
s=json.dumps(d,ensure_ascii=False,indent=2)+'\n';p=H/'orderMaterializationCatalog.json'
if '--check'in sys.argv:assert p.read_text()==s;print('PASS selected materialization/confirmation contracts and13 exact tables')
else:p.write_text(s)

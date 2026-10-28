"""Exact selected two order draft inner contracts; source reading is preserved separately."""
from pathlib import Path
import hashlib,json,sys
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());S=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单两身份完整原件接续/orderDraftReadingCatalog.json'
x=json.loads(S.read_text());d={'revision':'P07.03-order-drafts.local.1','readingCatalog':{'path':str(S.relative_to(R)),'sha256':hashlib.sha256(S.read_bytes()).hexdigest()},'identities':{}}
for m in ['create','revise']:
 e=x['identities']['order.'+m+'Draft'];d['identities'][m]={'command':e['identity']['commandCode'],'unit':e['identity']['unitKey'],'av':e['identity']['actionVariantKey'],'roles':{k:e['roles'][k]for k in ['pureBusiness','logicalRequest','nativeRequest','nativeResponse','nativeBusinessResult']},'selectionChain':e['selectionChain']}
s=json.dumps(d,ensure_ascii=False,indent=2)+'\n';p=H/'orderDraftContractCatalog.json'
if '--check'in sys.argv:assert p.read_text()==s;print('PASS two exact order draft inner roles')
else:p.write_text(s)

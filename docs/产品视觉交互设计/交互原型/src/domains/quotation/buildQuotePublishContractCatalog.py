from pathlib import Path
import json,hashlib,sys
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());S=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价同稿审价发布接续/quotePublishReadingCatalog.json';x=json.loads(S.read_text());e=x['identities']['quote.publish'];d={'scope':'Quote publish native/pure/strict payload reading only; no approval or source qualification','readingCatalog':{'path':str(S.relative_to(R)),'sha256':hashlib.sha256(S.read_bytes()).hexdigest()},'identity':e['identity'],'selectionChain':e['selectionChain'],'roles':{k:e['roles'][k]for k in ['nativeRequest','nativeResponse','nativeBusinessResult','pureBusiness']}};s=json.dumps(d,ensure_ascii=False,indent=2)+'\n';p=H/'quotePublishContractCatalog.json'
if '--check'in sys.argv:assert p.read_text()==s;print('PASS exact quote publish inner projections')
else:p.write_text(s)

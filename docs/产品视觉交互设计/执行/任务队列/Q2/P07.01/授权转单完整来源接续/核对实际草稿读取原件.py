"""Verify captured LOCAL draft originals, not an authorize request/response."""
from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());catalog=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand/demandDraftContractCatalog.json').read_text());checks=[];receipts={};kinds=set()
for p in sorted(H.glob('浏览器*.json')):
 x=json.loads(p.read_text())
 if not isinstance(x,dict)or 'capture'not in x:continue
 c=x['capture'];o=c['original'];mode='create'if o['input']['identity']['command'].endswith('createDraft')else'revise';e=catalog['identities'][mode]
 for role,value in [('pureBusiness',o['input']['pureBusiness']),('logicalRequest',o['input']['currentLogical']),('nativeRequest',o['input']['nativeRequest']),('nativeResponse',o['nativeResponse']),('nativeBusinessResult',o['nativeResponse']['result'])]:
  s=e['roles'][role];assert hashlib.sha256((R/s['path']).read_bytes()).hexdigest()==s['sha256'];Draft202012Validator(s['schema'],format_checker=FormatChecker()).validate(value);checks.append({'capture':p.name,'role':role,'path':s['path'],'pointer':s['pointer']})
 digest=hashlib.sha256(json.dumps(o['head']['body'],sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest();assert digest==c['localContentDigest']==o['head']['localContentDigest'];assert c['frame']['draftId']==o['head']['id'];assert c['frame']['version']==o['head']['version'];assert c['frame']['key']==o['input']['nativeRequest']['idempotencyKey'];assert c['frame']['receiptId']==o['nativeResponse']['receipt']['receiptId'];assert o['localCodec']['formalConformance']is False
 receipt=o['nativeResponse']['receipt']['receiptId'];original=json.dumps(o,sort_keys=True,ensure_ascii=False)
 if receipt in receipts:assert receipts[receipt]==original
 else:receipts[receipt]=original
 kinds.add(o['head']['body']['kind'])
result={'scope':'actual local original draft receipts only; no authorize/convert B or R, report, approval or zero-line proof','captureCount':len(checks)//5,'originalProjectionCount':len(checks),'distinctExistingReceiptCount':len(receipts),'newDraftOrAuthorizeReceiptsCreated':0,'kinds':sorted(kinds),'localDigestAndActualOriginalFrameMatch':True,'checks':checks};(H/'当前六用途原稿读取准确核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('PASS',len(checks)//5,'captures;',len(checks),'original draft projections;',len(receipts),'existing receipts;',len(kinds),'kinds; no new authorization')

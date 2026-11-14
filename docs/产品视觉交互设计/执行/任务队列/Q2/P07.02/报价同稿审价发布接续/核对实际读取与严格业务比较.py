from pathlib import Path
import hashlib,json
from jsonschema import Draft202012Validator,FormatChecker
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());pub=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/quotation/quotePublishContractCatalog.json').read_text());draft=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/quotation/quoteDraftContractCatalog.json').read_text());p=pub['roles']['nativeRequest']['schema']['properties']['payload'];shape={**p,'required':[k for k in p['required']if k not in ['quoteDraft','sourceSnapshotDigest']],'properties':{k:v for k,v in p['properties'].items()if k not in ['quoteDraft','sourceSnapshotDigest']}}
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
checks=[];receipts=set();originals={}
for path in sorted(H.glob('*.json')):
 d=json.loads(path.read_text());c=d.get('capture')if isinstance(d,dict)else None;r=c.get('original')if c else d if isinstance(d,dict)and 'nativeRequest'in d and 'nativeResponse'in d else None
 if r is None:continue
 mode='revise'if r['identity']['command'].endswith('reviseDraft')else'create';idn=draft['identities'][mode]
 for role,v in [('nativeRequest',r['nativeRequest']),('nativeResponse',r['nativeResponse']),('nativeBusinessResult',r['nativeResponse']['result']),('pureBusiness',r['pureBusiness']),('logicalRequest',r['currentLogical'])]:assert not list(Draft202012Validator(idn['roles'][role]['schema'],format_checker=FormatChecker()).iter_errors(v)),(path.name,role)
 assert digest(r['head']['body'])==r['head']['contentDigest'];receipts.add(r['nativeResponse']['receipt']['receiptId']);originals[path.name]=r
 if c:
  a=c['analysis'];assert c['localBodyDigest']==r['head']['contentDigest'];assert digest({'frame':c['frame'],'original':r,'analysis':a})==c['frameDigest'];errors=list(Draft202012Validator(shape,format_checker=FormatChecker()).iter_errors(a['candidate']));assert(bool(errors))==(bool(a['strictShapeErrors']));assert a['localEditorialComplete']==(not a['issues']and not errors);checks.append({'file':path.name,'draftVersion':r['head']['version'],'editorialIssues':len(a['issues']),'strictGrammarValid':not errors,'frameDigestMatch':True})
for n in ['最终组5第2版待补清零固定读取.json','最终组5恢复读显式重核仍原第2版.json']:
 assert originals[n]==originals['最终组5补齐第2版unknown失写核回原件.json']
assert originals['最终组5历史读取1不代当前2.json']==originals['最终组5微秒有效期与价窗六行第1版原件.json']
out={'scope':'actual local read frames/native inner projections, independent SHA and derived strict business shape only. Derived shape excludes quoteDraft/sourceSnapshotDigest; no fake native publish B or approval','actualCaptureFrames':len(checks),'nativeRecordsIncludingRepeatedOriginalReads':len(originals),'nativeInnerProjections':len(originals)*5,'uniqueLocalReceiptsIncludingHistoricalGroup4':len(receipts),'restoreAndHistoryOriginalsExact':True,'checks':checks};(H/'实际原稿读取与严格投影标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print('PASS',len(checks),'captures',len(originals)*5,'inner projections')

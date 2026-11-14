"""Exact six-layer partner fixtures, current full428 receipt and original source.
Needs jsonschema+referencing. No full public producer/issuer/161 adoption claim.
"""
from pathlib import Path
import json,hashlib,argparse
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').is_file());BASE=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand'
a=argparse.ArgumentParser();a.add_argument('--author');args=a.parse_args();cat=json.loads((BASE/'partnerDraftContractCatalog.json').read_text());reading=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/准确合同与原件接续/demandPartnerContractCatalog.json').read_text());shared=reading['sharedReferenceSchemas'][0];assert hashlib.sha256((ROOT/shared['path']).read_bytes()).hexdigest()==shared['sha256'];registry=Registry().with_resource(shared['schema']['$id'],Resource.from_contents(shared['schema']));fixtures=[]
if args.author:
 author=json.loads(Path(args.author).read_text());fixtures.extend(('author-'+str(i),r)for i,r in enumerate(author['fixtures']));(HERE/'作者37项模型核对.json').write_text(json.dumps(author,ensure_ascii=False,indent=2)+'\n')
for p in sorted(HERE.glob('浏览器*.json')):
 r=json.loads(p.read_text())
 if isinstance(r,dict)and all(k in r for k in ['input','nativeResponse','head','local']):fixtures.append((p.name,r))
def canonical(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def digest(v):return hashlib.sha256(canonical(v).encode()).hexdigest()
checks=[];receipts={}
for name,r in fixtures:
 mode='create'if r['input']['identity']['command'].endswith('createDraft')else'revise';e=cat['identities'][mode]
 for role,value in [('pureBusiness',r['input']['pureBusiness']),('logicalRequest',r['input']['logicalRequest']),('historicalLogical428',r['input']['replay428']),('nativeRequest',r['input']['nativeRequest']),('nativeResponse',r['nativeResponse']),('nativeBusinessResult',r['nativeResponse']['result'])]:
  pin=e['roles'][role];assert hashlib.sha256((ROOT/pin['path']).read_bytes()).hexdigest()==pin['sha256'];Draft202012Validator(pin['schema'],registry=registry,format_checker=FormatChecker()).validate(value);checks.append({'fixture':name,'role':role,'source':{k:pin[k]for k in ['path','pointer','sha256']}})
 schema=r['local']['requestSchemaArtifact'];assert schema['body']==e['roles']['historicalLogical428']['schema'];assert schema['id']==r['nativeResponse']['receipt']['requestSchemaRevisionId'];assert schema['uri']==r['nativeResponse']['receipt']['requestSchemaUri'];assert schema['registeredEnterpriseRevision']is False;assert digest(schema['body'])==schema['localContentDigest'];assert digest(r['input']['replay428'])==r['nativeResponse']['receipt']['requestDigest'];assert digest(r['input']['logicalRequest'])!=r['nativeResponse']['receipt']['requestDigest'];assert digest(r['head']['content'])==r['head']['localContentDigest']
 for f in r['local']['sourceEvidence']:assert hashlib.sha256(f['text'].encode()).hexdigest()==f['sha256']
 receipt=r['nativeResponse']['receipt']['receiptId'];text=canonical(r)
 if receipt in receipts:assert receipts[receipt]==text,'same receipt original changed'
 else:receipts[receipt]=text
out={'scope':'exact six-layer structure + local actual428 preimage/schema artifacts + original source bytes; formal codec/registry/public producer not proven','fixtures':[n for n,_ in fixtures],'projectionCount':len(checks),'uniqueReceiptCount':len(receipts),'localDigestsAndSourcesAllMatch':True,'repeatedOriginalsExact':True,'checks':checks};(HERE/'当前伙伴原件准确投影与本地元数据核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print('PASS',len(fixtures),'full fixtures;',len(checks),'exact projections;',len(receipts),'unique receipts; repeated originals exact')

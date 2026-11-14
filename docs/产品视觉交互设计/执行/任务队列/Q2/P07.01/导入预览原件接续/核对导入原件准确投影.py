"""Read-only exact inner B/R projections, original raw byte digest, source pins.
Not full current137/writer/source issuance, public query bridge or deployment.
Run with environment having jsonschema; optionally --author /tmp/...json.
"""
from pathlib import Path
import json,hashlib,argparse
from jsonschema import Draft202012Validator,FormatChecker
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').is_file())
CAT=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand/demandImportContractCatalog.json'
a=argparse.ArgumentParser();a.add_argument('--author');args=a.parse_args();cat=json.loads(CAT.read_text());checks=[];fixtures=[]
if args.author:
 author=json.loads(Path(args.author).read_text());fixtures.extend((name,author[name])for name in ['nativeFixture','largeNativeFixture'])
 (HERE/'作者38项模型核对.json').write_text(json.dumps(author,ensure_ascii=False,indent=2)+'\n')
for p in sorted(HERE.glob('最终修复后浏览器*原件.json')):fixtures.append((p.name,json.loads(p.read_text())))
for name,r in fixtures:
 for role,value in [('pureBusiness',r['input']['pureBusiness']),('logicalRequest',r['input']['logicalRequest']),('nativeRequest',r['input']['nativeRequest']),('nativeResponse',r['nativeResponse']),('nativeBusinessResult',r['nativeResponse']['result'])]:
  pin=cat['roles'][role];assert hashlib.sha256((ROOT/pin['path']).read_bytes()).hexdigest()==pin['sha256'],pin['path'];Draft202012Validator(pin['schema'],format_checker=FormatChecker()).validate(value);checks.append({'fixture':name,'role':role,'source':{k:pin[k]for k in ['path','pointer','sha256']}})
 f=r['local']['sourceFile'];raw=f['text'].encode('utf-8');assert len(raw)==f['byteLength'];assert hashlib.sha256(raw).hexdigest()==f['sha256']==r['input']['nativeRequest']['payload']['fileDigest'];assert f['id']==r['input']['nativeRequest']['payload']['fileRevisionId'];assert r['input']['pureBusiness']['business']['payload']==r['input']['nativeRequest']['payload'];assert r['nativeResponse']['receipt']['idempotencyKey']==r['input']['nativeRequest']['idempotencyKey']
checks_out={'scope':'exact inner schema projections and full source UTF8 byte roundtrip only; no public query bridge or trusted five-role writer','fixtures':[n for n,_ in fixtures],'projectionCount':len(checks),'sourceBytesAllMatch':True,'checks':checks}
(HERE/'当前导入原件准确投影与源字节核对.json').write_text(json.dumps(checks_out,ensure_ascii=False,indent=2)+'\n')
print('PASS',len(fixtures),'full original fixtures;',len(checks),'exact inner projections; UTF8 original bytes/digest/identity all match')

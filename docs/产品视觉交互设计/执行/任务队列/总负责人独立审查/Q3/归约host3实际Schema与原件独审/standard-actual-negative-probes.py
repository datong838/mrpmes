from pathlib import Path
import json,subprocess,copy
from jsonschema import Draft202012Validator,validators,exceptions,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
H=Path(__file__).parent;P=H/'01-\u5c01\u5b58\u8f93\u5165';r=json.loads((P/'schema-body-00.visible.json').read_text());doc=json.loads((P/'document-00-businessIntent.visible.json').read_text());registry=Registry(retrieve=lambda u: (_ for _ in ()).throw(RuntimeError('retrieval disabled '+u)))
for f in P.glob('schema-body*.json'):
 s=json.loads(f.read_text())
 for uri,b in {**s.get('closure',{}),s['schemaUri']:s['schema']}.items():registry=registry.with_resource(uri,Resource(b,DRAFT202012))
registry=registry.crawl();proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(P/'node-pattern-bridge.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,p,i,s):
 if not isinstance(i,str):return
 proc.stdin.write(json.dumps({'pattern':p,'value':i})+'\n');proc.stdin.flush();x=json.loads(proc.stdout.readline())
 if not x['ok'] or not x['matched']:yield exceptions.ValidationError('actual ECMA mismatch')
C=validators.extend(Draft202012Validator,{'pattern':pattern});C.__name__='Q3NegativeECMA202012';validators.validates('q3-negative-ecma')(C);v=C(r['schema'],registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time']));assert v.is_valid(doc['body']);results=[]
for name,change in [('reason-number',lambda b:b['business'].__setitem__('reason',7)),('CAS-number',lambda b:b['business']['payload']['attemptControl'].__setitem__('expectedVersion',3)),('CAS-final-LF',lambda b:b['business']['payload']['attemptControl'].__setitem__('expectedVersion','3\n')),('tenant-not-UUID',lambda b:b.__setitem__('tenantId','not-a-uuid')),('extra-field',lambda b:b.__setitem__('unexpected',True))]:
 b=copy.deepcopy(doc['body']);change(b);errors=[{'instancePath':list(e.path),'validator':e.validator,'message':e.message} for e in v.iter_errors(b)];assert errors;results.append({'name':name,'rejected':True,'errors':errors})
proc.stdin.close();proc.wait(timeout=10)
with (H/'07-standard-actual-body-negative-probes.json').open('x') as f:json.dump({'scope':'mutated copies of one actual archived businessIntent; no product or owner run','positiveOriginalValid':True,'checks':results},f,ensure_ascii=False,indent=2);f.write('\n')
print('actual archived-body negative probes',len(results),'rejected')

from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
root=Path.cwd();out=Path(__file__).parent;f=root/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreGenericDraftRoleCatalog.json';c=json.loads(f.read_text());cache={};pins={}
def source(p):
 path=p['path']
 if path not in cache:
  raw=(root/path).read_bytes();assert hashlib.sha256(raw).hexdigest()==p['sha256'];cache[path]=json.loads(raw);pins[path]=p['sha256']
 d=cache[path]
 for k in p.get('pointer','').split('/')[1:]:k=k.replace('~1','/').replace('~0','~');d=d[int(k)]if isinstance(d,list)else d[k]
 return d
for p in c['sourcePins']:
 assert hashlib.sha256((root/p['path']).read_bytes()).hexdigest()==p['sha256'];pins[p['path']]=p['sha256']
for uri,r in c['resources'].items():assert source(r['source'])==r['schema']and r['schema']['$id']==uri;Draft202012Validator.check_schema(r['schema'])
roles=[];identities=[]
for cmd in c['commands']:
 original=source(cmd['selectionPin']);assert original['commandCode']==cmd['identity']['command']and original['unitKey']==cmd['identity']['unit']and original['actionVariantKey']==cmd['identity']['av'];identities.append({'exactSelectedIdentity':original,'pin':cmd['selectionPin']})
 for name,r in cmd['roles'].items():assert source(r['source'])==c['resources'][r['schemaCode']]['schema'];roles.append({'command':cmd['identity']['command'],'role':name,'schemaCode':r['schemaCode'],'schemaDigest':r['schemaDigest']})
 for kind,r in cmd['selectedNative'].items():assert source(r['source'])==r['schema']==c['resources'][r['baseUri']]['schema']['oneOf'][0]
assert len(c['resources'])==41 and len(roles)==25 and len(identities)==5 and c['roleSchemaNarrowed']is False
reg=Registry().with_resources((uri,Resource.from_contents(r['schema']))for uri,r in c['resources'].items());runtime=json.loads((out/'03-current-results.json').read_text());checked=[]
for a in runtime['artifacts']:
 cmd=next(x for x in c['commands']if x['identity']==a['identity']);bref={'$schema':'https://json-schema.org/draft/2020-12/schema','$ref':cmd['selectedNative']['request']['baseUri']+'#/oneOf/0'};lref={'$schema':'https://json-schema.org/draft/2020-12/schema','$ref':cmd['roles']['logicalRequest']['schemaCode']};Draft202012Validator(bref,registry=reg,format_checker=FormatChecker()).validate(a['B']);Draft202012Validator(lref,registry=reg,format_checker=FormatChecker()).validate(a['L']);checked.append({'command':a['identity']['command'],'actualB':'valid_original_branch0','actualL':'valid_original428'})
for path,sha in pins.items():assert hashlib.sha256((root/path).read_bytes()).hexdigest()==sha
(out/'04-current-original-structure-and-standard.json').open('x').write(json.dumps({'sourcePins':pins,'resourceCount':41,'roles':roles,'identities':identities,'untouchedB0R0Separate':True,'outputs':checked,'sourceStableBeforeAfter':True},ensure_ascii=False,indent=2));print('17 source pins,41 resources/25 original roles/5 identities exact; 5 actual B+5 L standard valid')

from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
import json,hashlib,uuid
m=Path(__file__).parent;p=m/'revised-realm-report-main-fe833977-2865-4be5-abb0-dfdaaf36239d.json';a=json.loads(p.read_text())['artifacts'];s=Path('docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');cat=json.loads((s/'corePurchaseCheckerCatalog.json').read_text());core=json.loads((s/'coreDraftCatalog.json').read_text());registry=Registry();resources=[r['schema'] for r in core['schemaResources']]+[v['value'] for k,v in cat['inputs'].items() if k.endswith('.schema.json')]
seen=set()
for e in core['entries']:
 for pin in [e['requestPin'],e['responsePin'],*e['fiveRolePins'].values()]:
  if pin['path'] in seen:continue
  b=Path(pin['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==pin['sha256'];resources.append(json.loads(b));seen.add(pin['path'])
for schema in resources:
 if '$id' in schema:registry=registry.with_resource(schema['$id'],Resource.from_contents(schema))
registry=registry.crawl();checks=[];error=None
try:
 for role,schema in [(r,cat['inputs']['checker-'+r+'.schema.json']['value']) for r in ['parameters','capture','comparison','result']]+[('dependency',a['checkerRegistration']['dependencySchema']['schema']),('intent',a['frozenIntentSchema'])]:
  errors=[e.message for e in Draft202012Validator(schema,registry=registry,format_checker=FormatChecker()).iter_errors(a['originals'][role]['body'])];checks.append({'role':role,'pass':not errors,'errors':errors})
except Exception as e:error=str(e)
out=m/('source-report-standard-'+str(uuid.uuid4())+'.json');out.write_text(json.dumps({'input':str(p),'inputSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'engine':'jsonschema Draft202012Validator with FormatChecker and actual source bundle local ref registry','checks':checks,'error':error,'scope':'new actual source-backed report six document bodies; not native FK/SQL/runtime qualification'},ensure_ascii=False,indent=2)+'\n');print(out);print(json.dumps({'checks':checks,'error':error}));assert error is None and len(checks)==6 and all(x['pass'] for x in checks)

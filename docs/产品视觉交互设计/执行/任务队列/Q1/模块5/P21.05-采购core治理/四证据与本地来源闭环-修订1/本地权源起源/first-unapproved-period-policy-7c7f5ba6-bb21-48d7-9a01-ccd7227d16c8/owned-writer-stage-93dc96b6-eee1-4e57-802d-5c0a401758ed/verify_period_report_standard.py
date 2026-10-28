from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
import json,hashlib,uuid
import sys
m=Path(__file__).parent;p=Path(sys.argv[1]);a=json.loads(p.read_text())['artifacts'];s=Path('docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');cat=json.loads((s/'corePurchaseCheckerCatalog.json').read_text());core=json.loads((s/'coreDraftCatalog.json').read_text());registry=Registry();resources=[r['schema'] for r in core['schemaResources']]+[v['value'] for k,v in cat['inputs'].items() if k.endswith('.schema.json')]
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
 for doc in a['periodDocuments']:
  role='period_'+doc['kind'];key={'calendar':'calendarSchema','policy_definition':'policySchema','publication':'decisionSchema','adoption':'decisionSchema'}[doc['kind']];schema=a['periodRegistrations'][key]['schema'];body=json.loads(doc['bodyBytes']);assert hashlib.sha256(doc['bodyBytes'].encode()).hexdigest()==doc['original']['contentDigest'];errors=[e.message for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(body)];checks.append({'role':role,'pass':not errors,'errors':errors})
except Exception as e:error=str(e)
out=m/('period-report-standard-'+str(uuid.uuid4())+'.json');out.write_text(json.dumps({'input':str(p),'inputSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'engine':'jsonschema Draft202012Validator with FormatChecker and actual source bundle local ref registry','checks':checks,'error':error,'scope':'actual period-backed report six bodies plus calendar, policy definition, publication and independent adoption four originals; not native FK/SQL/runtime qualification'},ensure_ascii=False,indent=2)+'\n');print(out);print(json.dumps({'checks':checks,'error':error}));assert error is None and len(checks)==10 and all(x['pass'] for x in checks)

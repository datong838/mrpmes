from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
import json,hashlib
r=Path(__file__).parent
rows=json.loads((r/'bindings-complete.json').read_text());byname={Path(x['canonical']).name:Path(x['frozen']) for x in rows};d=json.loads((r/'02-independent-results.json').read_text());a=d['artifacts'];cat=json.loads(byname['corePurchaseCheckerCatalog.json'].read_text());core=json.loads(byname['coreDraftCatalog.json'].read_text());registry=Registry();schemas=[x['schema'] for x in core['schemaResources']]+[v['value'] for k,v in cat['inputs'].items() if k.endswith('.schema.json')];pins=[]
for e in core['entries']:
 for pin in [e['requestPin'],e['responsePin'],*e['fiveRolePins'].values()]:
  if any(x['path']==pin['path'] for x in pins):continue
  p=Path(pin['path']);raw=p.read_bytes();h=hashlib.sha256(raw).hexdigest();assert h==pin['sha256'];schemas.append(json.loads(raw));pins.append({'path':pin['path'],'sha256':h})
for s in schemas:
 if '$id' in s:registry=registry.with_resource(s['$id'],Resource.from_contents(s))
registry=registry.crawl();checks=[]
for role in ['parameters','capture','comparison','result']:
 s=cat['inputs']['checker-'+role+'.schema.json']['value'];body=a['originals'][role]['body'];errors=[{'path':list(x.path),'message':x.message} for x in Draft202012Validator(s,registry=registry,format_checker=FormatChecker()).iter_errors(body)];checks.append({'role':role,'pass':not errors,'errors':errors})
for role,s in [('dependency',a['checkerFinal']['registration']['dependencySchema']['schema']),('intent',a['finalReportState']['intentSchema']['schema'])]:
 errors=[{'path':list(x.path),'message':x.message} for x in Draft202012Validator(s,registry=registry,format_checker=FormatChecker()).iter_errors(a['originals'][role]['body'])];checks.append({'role':role,'pass':not errors,'errors':errors})
ps=a['periodActualState']
for doc in ps['documents']:
 key={'calendar':'calendarSchema','policy_definition':'policySchema','publication':'decisionSchema','adoption':'decisionSchema'}[doc['kind']];s=ps['registrations'][key]['schema'];body=json.loads(doc['bodyBytes']);assert hashlib.sha256(doc['bodyBytes'].encode()).hexdigest()==doc['original']['contentDigest'];errors=[{'path':list(x.path),'message':x.message} for x in Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(body)];checks.append({'role':'period_'+doc['kind'],'pass':not errors,'errors':errors})
for role,doc in a['originals'].items():
 assert hashlib.sha256(doc['bodyBytes'].encode()).hexdigest()==a['actualReport']['documents'][role]['contentDigest']
res={'engine':'jsonschema2020-12+FormatChecker; actual independent-owner body bytes, local registered schemas and pinned original B/R role schemas','checks':checks,'allPassed':all(x['pass'] for x in checks),'originalPinReads':pins,'notSQLOrGlobalIssuerQualification':True};(r/'06-实际正文独立标准核查.json').open('x').write(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'count':len(checks),'allPassed':res['allPassed']},ensure_ascii=False));assert res['allPassed']

import json,hashlib,pathlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
O=pathlib.Path(__file__).resolve().parent
sha=lambda b:hashlib.sha256(b).hexdigest()
f=O/'02-independent-runtime.json';j=json.loads(f.read_bytes());a=j['artifacts'];rows=json.loads((O/'runtime/bindings-base76.json').read_bytes());catrow=next(r for r in rows if r['canonical'].endswith('/corePurchaseCheckerCatalog.json'));catalog=json.loads(pathlib.Path(catrow['frozen']).read_bytes());docs=a['report']['documents'];checks=[]
rc=next(r for r in rows if r['canonical'].endswith('/coreGenericDraftRoleCatalog.json'));roleCatalog=json.loads(pathlib.Path(rc['frozen']).read_bytes());registry=Registry().with_resources((uri,Resource.from_contents(v['schema'],default_specification=DRAFT202012)) for uri,v in roleCatalog['resources'].items())
for role in ['parameters','capture','comparison','result','dependency','intent']:
 schema=catalog['inputs']['checker-'+role+'.schema.json']['value'] if role in ['parameters','capture','comparison','result'] else a['report']['registration']['dependencySchema']['schema'] if role=='dependency' else a['report']['intentSchema']
 errors=[{'path':list(e.absolute_path),'message':e.message} for e in Draft202012Validator(schema,format_checker=FormatChecker(),registry=registry).iter_errors(docs[role]['body'])]
 checks.append({'role':role,'schemaId':schema.get('$id'),'bodyBytesSHA':sha(docs[role]['bodyBytes'].encode()),'pass':not errors,'errors':errors})
model=json.loads((O/'03-model161-actual-three-nodes.json').read_bytes());tablechecks=[]
for t in model['nodes']:
 name=t['node']['name'];expected=[c['name'] for c in t['node']['columns']]
 for i,r in enumerate(a['stage']['plan']['physicalRows'][name]):
  tablechecks.append({'table':name,'pointer':t['pointer'],'row':i,'expectedColumns':expected,'actualColumns':list(r),'pass':set(expected)==set(r)})
# The original helper used a nonexistent phase spelling; preserve its result and resolve only this observation against actual profile/source.
phase=a['stage']['plan']['phase'];phasecheck={'actual':phase,'expectedByFixedProfile':'pre_materialization','pass':phase=='pre_materialization','originalHelperExpectation':'first_unapproved_materialization','classification':'review_helper_oracle_error_not_product_red','originalOutputSHA':sha(f.read_bytes())}
result={'engine':'independent Python jsonschema Draft202012Validator+FormatChecker','runtimeInputSHA':sha(f.read_bytes()),'catalogSHA':catrow['sha256'],'schemaChecks':checks,'modelColumnSetChecks':tablechecks,'phaseOracleResolution':phasecheck,'scope':'actual six report bodies and three candidate raw table column sets only; not all SQL CHECK/FK or native approval/submit'}
(O/'04-independent-standard-and-model.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'schemaChecks':len(checks),'schemaFailures':sum(not c['pass'] for c in checks),'tableChecks':len(tablechecks),'tableFailures':sum(not c['pass'] for c in tablechecks),'phaseOracleResolved':phasecheck['pass']}))

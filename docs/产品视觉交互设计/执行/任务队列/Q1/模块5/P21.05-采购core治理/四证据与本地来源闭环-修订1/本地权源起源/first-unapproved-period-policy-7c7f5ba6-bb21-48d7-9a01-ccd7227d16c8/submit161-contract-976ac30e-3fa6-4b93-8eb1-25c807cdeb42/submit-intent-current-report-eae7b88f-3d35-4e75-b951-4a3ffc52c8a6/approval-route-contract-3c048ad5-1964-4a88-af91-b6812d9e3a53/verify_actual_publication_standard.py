from pathlib import Path
import json
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
D=Path(__file__).resolve().parent
d=json.loads((D/'actual-LOCAL-route-publication-matched-writer-proof.json').read_text());o=d['current']['observation'];b=o['body'];schema=json.loads(o['schemaRegistration']['schemaDocumentBytes'])
catalog=next(Path('/Users/ddt/work/projects/aiagent/mrpmes/docs').rglob('corePurchaseSubmit161ContractCatalog.json'))
c=json.loads(catalog.read_text());reg=Registry().with_resources((r['uri'],Resource.from_contents(r['schema'],default_specification=DRAFT202012)) for r in c['resources'])
Draft202012Validator.check_schema(schema);errors=list(Draft202012Validator(schema,registry=reg,format_checker=FormatChecker()).iter_errors(b));assert not errors,[(list(e.path),e.message) for e in errors]
comp=json.loads((D/'route-computation-actual-cases.json').read_text())['schemas'];n=0
for g in b['localComputations']:
 for case in g['cases']:
  prefix='validation' if case['algorithmCode'].startswith('validate') else 'simulation'
  for role,k in [('Input','inputBytes'),('Result','outputBytes')]:
   sc=comp[prefix+role];Draft202012Validator(sc,registry=reg,format_checker=FormatChecker()).validate(json.loads(case[k]));n+=1
(D/'actual-LOCAL-route-publication-standard.json').write_text(json.dumps({'status':'passed','publicationBody':1,'typedCalculationInputOutputs':n,'native154Status':d['nativeDraftRows']['business_rule_revision'][0]['status']},indent=2));print('publication standard passed',n)

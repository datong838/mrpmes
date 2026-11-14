from pathlib import Path
import json
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
D=Path(Path('/tmp/m5-approval-route-contract-dir').read_text().strip());S=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');d=json.loads((D/'route-computation-actual-cases.json').read_text());c=json.loads((S/'corePurchaseSubmit161ContractCatalog.json').read_text());registry=Registry().with_resources((r['uri'],Resource.from_contents(r['schema'],default_specification=DRAFT202012)) for r in c['resources']);validators={}
for role,schema in d['schemas'].items():
 Draft202012Validator.check_schema(schema);validators[role]=Draft202012Validator(schema,registry=registry,format_checker=FormatChecker())
checks=[]
for case in d['results']:
 errors=list(validators[case['inputRole']].iter_errors(case['input']));assert (not errors)==case['schemaShapeExpected'],(case['name'],[e.message for e in errors]);checks.append({'name':case['name'],'standardShape':not errors,'matchesRuntimeInputAdmission':True})
for case in d['outputs']:
 errors=list(validators[case['role']].iter_errors(case['value']));assert not errors,(case['name'],[e.message for e in errors])
(D/'route-computation-standard.json').write_text(json.dumps({'schemaMetaCount':len(validators),'originalRefRoots':len(c['resources']),'inputProbes':len(checks),'outputProbes':len(d['outputs']),'checks':checks,'sourceQualified':False,'businessApprovalProduced':False},indent=2));(D/'verify_route_computation_standard.py').write_text(Path('/tmp/m5-route-computation-standard.py').read_text());print('5 meta schemas,',len(checks),'input probes,',len(d['outputs']),'typed outputs passed')

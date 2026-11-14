import json,hashlib,sys
from pathlib import Path
from jsonschema import Draft202012Validator
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes')
S=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
c=json.loads((S/'corePurchaseSubmit161ContractCatalog.json').read_text())
reg=Registry().with_resources((r['uri'],Resource.from_contents(r['schema'],default_specification=DRAFT202012)) for r in c['resources'])
checks=[]
for r in c['resources']:
 Draft202012Validator.check_schema(r['schema']);checks.append({'uri':r['uri'],'standardMetaSchema':True})
for edge in c['referenceClosure']['resolvedEdges']:
 reg.resolver(edge['from']).lookup(edge['ref'])
old=json.loads((S/'corePurchaseContractCatalog.json').read_text())
orig={r['resourceId']:r['schema'] for r in old['schemaResources']}
for r in c['resources']:
 if r['origin'].get('kind')=='unchanged_original':assert r['schema']==orig[r['uri']]
assert c['model']['tableCount']==911
assert c['registrationPending'] and not c['producerAccepted']
vectors=json.loads((Path(__file__).parent/'contract-shape-vectors.json').read_text());out=[]
for v in vectors:
 target=reg.resolver().lookup(v['uri']);validator=Draft202012Validator(target.contents,registry=reg,format_checker=Draft202012Validator.FORMAT_CHECKER);valid=validator.is_valid(v['value']);assert valid==v['expected'],(v['name'],valid,v['expected']);out.append({'name':v['name'],'valid':valid})
print(json.dumps({'catalogSHA256':hashlib.sha256((S/'corePurchaseSubmit161ContractCatalog.json').read_bytes()).hexdigest(),'schemas':checks,'shapeVectors':out,'resolvedReferenceEdges':len(c['referenceClosure']['resolvedEdges']),'unchangedOriginals':8,'registrationPending':True,'producerAccepted':False},ensure_ascii=False,indent=2))

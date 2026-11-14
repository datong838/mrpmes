from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');d=Path(Path('/tmp/m5-generic-test-dir').read_text());s=root/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';c=json.loads((s/'coreGenericDraftRoleCatalog.json').read_text());reg=Registry().with_resources((u,Resource.from_contents(v['schema'],default_specification=DRAFT202012)) for u,v in c['resources'].items());art=json.loads((d/'ordinary-request-projection.json').read_text())['artifacts'];rows=[]
for a in art:
 cmd=next(x for x in c['commands'] if x['identity']['command']==a['identity']['command']);logical=c['resources'][cmd['roles']['logicalRequest']['schemaCode']]['schema'];selected=cmd['selectedNative']['request'];native={'$id':selected['baseUri'],**selected['schema']}
 for role,sc,value in [('selectedB0',native,a['B']),('originalL',logical,a['L'])]:
  errors=list(Draft202012Validator(sc,registry=reg,format_checker=FormatChecker()).iter_errors(value));rows.append({'command':a['identity']['command'],'role':role,'valid':not errors,'issues':[e.message for e in errors]})
assert len(art)==5 and all(x['valid'] for x in rows)
result={'scope':'actual local registry B-to-L preparation with synthetic shape vectors; not business execution','sourceSHA256':hashlib.sha256((s/'coreGenericDraftOrdinaryRequest.js').read_bytes()).hexdigest(),'standard':'jsonschema 4.26.0 Draft202012 FormatChecker','rows':rows};(d/'ordinary-request-standard.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');(d/'validate-projected-l.py').write_text(Path(__file__).read_text());print(json.dumps({'sources':result['sourceSHA256'],'standardComparisons':len(rows),'passed':all(x['valid'] for x in rows)}))

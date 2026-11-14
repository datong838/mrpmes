from pathlib import Path
import json,hashlib,uuid
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');s=r/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';d=Path(__file__).parent
rows=json.loads((s/'corePurchaseSubmit161Rows.schema.json').read_text());raw=json.loads((s/'corePurchaseSubmit161Raw.schema.json').read_text());doc=json.loads((r/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json').read_text());e=json.loads(sorted(d.glob('finite-row-ports-*.json'),key=lambda p:p.stat().st_mtime)[-1].read_text());layout=json.loads((d/'layout-and-difference.json').read_text());old=json.loads((s/'corePurchaseNamedCheckerCatalog.json').read_text())['sourceManifest']
for x in [rows,raw,doc]:Draft202012Validator.check_schema(x)
reg=Registry().with_resources([(x['$id'],Resource.from_contents(x)) for x in [rows,raw,doc]])
checks=[]
for i,x in enumerate(e['shapes']):
 schema=raw if 'raw' in x else {'$ref':rows['$id']+'#/$defs/'+x['table']}
 errors=list(Draft202012Validator(schema,registry=reg,format_checker=FormatChecker()).iter_errors(x.get('raw',x.get('row'))));actual=not errors
 assert actual==x['expected'],(i,x.get('name'),x.get('table'),[e.message for e in errors][:3])
 checks.append({'vector':i,'name':x.get('name',x.get('table','raw')),'expected':x['expected'],'valid':actual})
assert len(layout['layoutPreimage']['tables'])==len(old['tables'])==911
for a,b in zip(layout['layoutPreimage']['tables'],old['tables']):
 assert (a['name'],a['pointer'],a['definitionDigest'],[c['name'] for c in a['columns']])==(b['name'],b['pointer'],b['definitionDigest'],b['columns'])
assert len(rows['$defs']['business_subject']['properties'])==6
assert len(raw['properties']['sets']['properties'])==911 and raw['properties']['sets']['required']==[]
out={'checkSchemas':3,'standardVectors':checks,'all911OldManifestNamePointerDefinitionDigestColumnOrderMatch':True,'businessSubject6Columns':True,'rawNamed911OptionalSetsPreserved':True,'standardEngine':'existing isolated Draft202012Validator plus FormatChecker, 3resources explicit registry','limits':'standard scalar shape is not SQL checks, auth, NA or source qualification; JS lexical-token/canonical/digest checks separate'}
p=d/('standard-shapes-'+str(uuid.uuid4())+'.json')
with p.open('x') as f:json.dump(out,f,ensure_ascii=False,indent=2);f.write('\n')
print(p);print(hashlib.sha256(p.read_bytes()).hexdigest());print('vectors',len(checks))

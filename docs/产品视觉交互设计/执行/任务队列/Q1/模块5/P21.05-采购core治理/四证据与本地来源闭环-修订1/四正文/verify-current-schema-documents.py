# coding: utf-8
"""Four NEW revision2 documents, shape only, no issuer/permission assertion."""
from pathlib import Path
import json,sys,hashlib,importlib.metadata
import jsonschema
P=Path(__file__).resolve().parent
data=json.loads((P/'61源当前条款关系核查-current-assignment-2.json').read_text())
rows=[]
for role,body in data['bodies'].items():
 schemaPath=P/(body['schemaCode']+'.current-assignment.2.schema.json')
 schema=json.loads(schemaPath.read_text());jsonschema.Draft202012Validator.check_schema(schema)
 errors=list(jsonschema.Draft202012Validator(schema,format_checker=jsonschema.FormatChecker()).iter_errors(body))
 assert not errors,[(role,e.message,list(e.path))for e in errors]
 rows.append({'role':role,'schemaId':schema['$id'],'sourceFileSHA256':hashlib.sha256(schemaPath.read_bytes()).hexdigest(),'shapeValid':True,'semanticStatus':data['inspections'][role]['status'],'gapCount':len(data['inspections'][role]['gaps'])})
out={'engine':'jsonschema '+importlib.metadata.version('jsonschema'),'scope':'new61/required bodyRevision2 closed Schema shapes, separate from source/authority semantic consumers','roles':rows,'qualifiesIssuance':False,'old59SchemasRewritten':False}
target=P/'新版完整Schema标准形状核-current-assignment-2.json';text=json.dumps(out,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert target.read_text()==text
else:target.write_text(text)
print('four new full Schema documents valid; source gaps still block issuance')

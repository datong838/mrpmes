from pathlib import Path
import json
from jsonschema import Draft202012Validator,FormatChecker
out=Path(__file__).resolve().parent;c=json.loads((out/'固定截点/docs/产品视觉交互设计/交互原型/src/domains/quotation/quoteDraftContractCatalog.json').read_text());schema=c['identities']['create']['roles']['nativeRequest']['schema'];Draft202012Validator.check_schema(schema);red=json.loads((out/'微秒窗独立首红.json').read_text());results=[]
for r in red['results']:
 req={'schemaVersion':'u22-chain436-native.design.1.native464','idempotencyKey':'ROOT-MICRO-'+r['field'],'businessDate':r['input']['businessDate'],'reason':r['input']['reason'],'payload':r['body']};errors=list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(req));assert not errors,[(list(e.path),e.message) for e in errors];results.append({'field':r['field'],'exactNativeRequest':req,'nativeSchemaValid':True,'modelSavedRecords':r['actual']['savedRecords'],'originalExpectedValid':True})
(out/'微秒原Schema独立正控.json').write_text(json.dumps({'result':'pass','cases':results,'scope':'original native schema shape/format only; domain positive interval independently explicit 1us'},ensure_ascii=False,indent=2));print('native exact 2/2 legal')

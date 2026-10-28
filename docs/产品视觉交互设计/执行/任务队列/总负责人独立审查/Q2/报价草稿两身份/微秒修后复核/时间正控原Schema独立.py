from pathlib import Path
import json
from jsonschema import Draft202012Validator,FormatChecker
p=Path(__file__).resolve().parent;c=json.loads((p/'quoteDraftContractCatalog.json').read_text());s=c['identities']['create']['roles']['nativeRequest']['schema'];Draft202012Validator.check_schema(s);x=json.loads((p/'时间窗21项独立结果.json').read_text());out=[]
for r in x['nativeRequests']:
 e=list(Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(r['request']));assert not e,(r['field'],r['name'],[(list(z.path),z.message) for z in e]);out.append({'field':r['field'],'case':r['name'],'exactOriginalSchemaValid':True})
(p/'时间正控10原B标准核.json').write_text(json.dumps({'result':'pass','cases':out,'schemaCatalogUnchanged':True,'scope':'original full native B format/shape positive controls, no issuer qualification'},ensure_ascii=False,indent=2));print('original native positive B',len(out))

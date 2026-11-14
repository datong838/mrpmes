# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
E=Path(__file__).parent;run=E/sys.argv[1];d=json.loads((run/'完整原件.json').read_text());checks=[]
def check(label,ok):
 assert ok,label
 checks.append(label)
pins=json.loads((run/'源码指纹.json').read_text())
for name,pin in pins.items():check('frozen '+name,hashlib.sha256((run/name).read_bytes()).hexdigest()==pin)
cat=json.loads((run/'localEngineeringPublicationRowCatalog.json').read_text())['tables']
for key,table in [('record','quality_characteristic'),('booleanRecord','quality_characteristic'),('unitRecord','uom')]:
 r=d[key];reg=r['registry'];cmd=reg['commandRow'];schemas={x['id']:x for x in reg['schemas']}
 for prop,field in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
  schema=schemas[cmd[field]]['schema_document'];Draft202012Validator.check_schema(schema);errors=list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(r[prop]));check(key+' full '+prop,not errors)
 check(key+' exact columns',set(r['row'])=={c['name'] for c in cat[table]['columns']})
 check(key+' typed table',r['encodedRows'][0]['table']==table and r['encodedRows'][0]['modelPointer']==cat[table]['modelPointer'])
 check(key+' full canonical row',json.loads(r['encodedRows'][0]['canonicalRowBytes'])==r['row'])
 check(key+' canonical digest',hashlib.sha256(r['encodedRows'][0]['canonicalRowBytes'].encode()).hexdigest()==r['encodedRows'][0]['rowDigest'])
 check(key+' source revision retained',r['sourceMapping']['definitionRevisionId']==r['sourceDefinition']['revisionId']==r['qualification']['sourceRevisionId'])
 check(key+' event receipt',r['response']['receipt']['id']==r['event']['receiptId'] and r['response']['result']==r['event']['result'])
 check(key+' exact LOCAL boundary',r['enterpriseIssued'] is False and r['sqlExecuted'] is False)
 if table=='quality_characteristic':
  check(key+' new master distinct from definition',r['row']['id']==r['sourceMapping']['newActualCharacteristicId']!=r['sourceMapping']['definitionSubjectId'])
  check(key+' no invented governance',r['characteristicRevision'] is None and r['approval'] is None and r['samplingMethod'] is None and r['row']['test_method'] is None)
check('actual measurement unit',d['record']['row']['uom_id']==d['unitRecord']['row']['id']==d['record']['qualification']['measurementUnit']['row']['id'])
check('numeric measurement source revision',d['record']['sourceDefinition']['body']['unitRevisionId']==d['unitRecord']['sourceDefinition']['revisionId'])
check('non numeric no unit',d['booleanRecord']['row']['value_kind']=='boolean' and d['booleanRecord']['row']['uom_id'] is None)
out={'run':run.name,'passed':len(checks),'checks':checks,'scope':'actual LOCAL master birth and actual uom reference; no native revision/approval/method/publication completion'}
(run/'标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps({'run':run.name,'passed':len(checks)},ensure_ascii=False))

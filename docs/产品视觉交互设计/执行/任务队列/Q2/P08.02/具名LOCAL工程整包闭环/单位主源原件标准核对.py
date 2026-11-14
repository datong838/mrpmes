# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
E=Path(__file__).parent
run=E/sys.argv[1]
d=json.loads((run/'完整原件.json').read_text())
checks=[]
def check(label,test):
 assert test,label
 checks.append(label)
pins=json.loads((run/'源码指纹.json').read_text())
for name,pin in pins.items():check('frozen source '+name,hashlib.sha256((run/name).read_bytes()).hexdigest()==pin)
for role in ['record','requalification']:
 r=d[role];reg=r['registry'];cmd=reg['commandRow'];schemas={x['id']:x for x in reg['schemas']}
 for prop,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
  schema=schemas[cmd[key]]['schema_document'];Draft202012Validator.check_schema(schema)
  errors=list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(r[prop]));check(role+' registered '+prop,not errors)
 check(role+' command binding',r['command']==cmd['command_code'] and r['request']['command']==r['event']['command'])
 check(role+' receipt/event',r['response']['receipt']['id']==r['event']['receiptId'] and r['response']['result']==r['event']['result'])
 check(role+' new root identity',r['row']['id']==r['sourceMapping']['newActualUomId']!=r['sourceMapping']['definitionSubjectId'])
 check(role+' source definition reference',r['sourceDefinition']['revisionId']==r['sourceMapping']['definitionRevisionId']==r['qualification']['sourceRevisionId'])
 check(role+' tenant identity',r['request']['tenantId']==r['row']['tenant_id']==cmd['tenant_id'])
 check(role+' explicit LOCAL boundary',r['enterpriseIssued'] is False and r['sqlExecuted'] is False)
cat=json.loads((run/'localEngineeringPublicationRowCatalog.json').read_text())['tables']['uom'];row=d['record']['row']
check('exact uom nine columns',set(row)=={x['name'] for x in cat['columns']} and len(row)==9)
check('count and zero preserved',row['dimension']=='count' and row['scale_digits']==0 and row['row_version']=='1')
encoded=d['record']['encodedRows'][0]
check('full canonical row original',json.loads(encoded['canonicalRowBytes'])==row)
check('row raw sha256',hashlib.sha256(encoded['canonicalRowBytes'].encode()).hexdigest()==encoded['rowDigest'])
check('new qualification no root mutation',d['requalification']['row']==row and d['requalification']['encodedRows']==[] and d['requalification']['unchangedRootImage']==encoded)
check('qualification lineage',d['requalification']['previousQualificationId']==d['record']['qualification']['id'] and d['requalification']['qualification']['sourceControl']['version']=='3')
check('immutable birth linkage',d['requalification']['rootBirthReceiptId']==d['record']['response']['receipt']['id'])
out={'run':run.name,'checks':checks,'passed':len(checks),'scope':'actual LOCAL uom source and requalification only; no engineering publish/SQL/enterprise acceptance'}
(run/'标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps({'run':run.name,'passed':len(checks)},ensure_ascii=False))

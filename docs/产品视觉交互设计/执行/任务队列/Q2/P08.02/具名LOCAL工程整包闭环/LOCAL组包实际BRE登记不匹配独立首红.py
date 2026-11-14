from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=Path('.').resolve();e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环';p=e/'实际LOCAL组包关键风险独立首跑.json';record=json.loads(p.read_text())['record'];cmd=record['commandRows']['compose'];tests=[]
for role,field,actual in [('request','request_schema_id',record['request']),('response','response_schema_id',record['response']),('event','event_schema_id',record['event'])]:
 schema=next(x for x in record['registryRows']if x['id']==cmd[field]);es=list(Draft202012Validator(schema['schema_document'],format_checker=FormatChecker()).iter_errors(actual));tests.append({'role':role,'commandField':field,'schemaId':schema['id'],'schemaCode':schema['schema_code'],'schemaRequired':schema['schema_document'].get('required'),'actualKeys':list(actual),'errors':[{'path':list(x.absolute_path),'validator':x.validator,'message':x.message}for x in es]})
out={'scope':'actual complete LOCAL command B/R/event against their actual registered schema rows; not only inner projections','sourceFile':str(p),'sourceFileSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'modelPointer':'/tables/265/columns/5..7: strict local request/response/event','tests':tests,'productRed':any(x['errors']for x in tests),'modelFirstPin':'ef1bcf6585a2b577ad74597597f3eee80312dc62f7a6b0d8e84a5517adddb921','note':'首30末pin已遇父role typeof单行补正；注册结构和实际消息均保原，不冒role补正全30同字节'}
(e/'LOCAL组包实际BRE登记不匹配独立首红.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
(e/'LOCAL组包实际BRE登记不匹配独立首红.py').write_text(Path('/tmp/bundle-full-schema-review.py').read_text())
print(json.dumps({'productRed':out['productRed'],'tests':[{'role':x['role'],'schemaCode':x['schemaCode'],'actualKeys':x['actualKeys'],'errorCount':len(x['errors']),'firstError':x['errors'][0]if x['errors'] else None}for x in tests]},ensure_ascii=False))

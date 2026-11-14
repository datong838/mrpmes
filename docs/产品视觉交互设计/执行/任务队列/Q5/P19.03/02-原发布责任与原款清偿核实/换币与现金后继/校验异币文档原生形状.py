# coding: utf-8
import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
r=Path(__file__).parent;root=Path('/Users/ddt/work/projects/aiagent/mrpmes');contracts=root/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts';files=['document.ref.schema.json','payroll.conversion.schema.json','row.fx_rate_revision.schema.json'];schemas={n:json.loads((contracts/n).read_text()) for n in files};registry=Registry()
for x in schemas.values():registry=registry.with_resource(x['$id'],Resource.from_contents(x,default_specification=DRAFT202012))
a=json.loads((r/'异币率与转换DocRef实际原文.json').read_text());checks=[]
for label in ['converted','same','inverse']:
 body=a[label];v=Draft202012Validator(schemas['payroll.conversion.schema.json'],registry=registry,format_checker=FormatChecker());errors=[e.message for e in v.iter_errors(body['conversion'])];checks.append({'case':label,'role':'conversion','passed':not errors,'errors':errors})
 for d in body['documents']:
  if d['localSchemaRole']=='rate_snapshot':
   v=Draft202012Validator(schemas['row.fx_rate_revision.schema.json'],registry=registry,format_checker=FormatChecker());errors=[e.message for e in v.iter_errors({'table':'fx_rate_revision','row':d['body']['row']})];checks.append({'case':label,'role':'physical14_rate','passed':not errors,'errors':errors})
result={'scope':'Exact original378 conversion/DocRef and rate14 row shape+format only; synthetic content/issuer not native adopted','checks':checks,'schemas':[{'path':str(contracts/n),'sha256':hashlib.sha256((contracts/n).read_bytes()).hexdigest()} for n in files],'paymentBindingAndExecutionVerified':False};(r/'异币DocRef实际原文五项标准结构核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False));assert all(x['passed'] for x in checks)

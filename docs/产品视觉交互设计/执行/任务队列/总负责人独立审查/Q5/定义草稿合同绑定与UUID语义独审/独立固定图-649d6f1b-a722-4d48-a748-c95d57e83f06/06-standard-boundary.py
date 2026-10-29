import json,pathlib,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=pathlib.Path(__file__).parent
names=['RPT-019.parameters.schema.json','scope.schema.json','template-binding.schema.json','grain.schema.json','data-part-main.schema.json','attempt-result.schema.json']
meta=[]
for n in names:
 s=json.loads((r/n).read_text());Draft202012Validator.check_schema(s);meta.append({'file':n,'metaValid':True,'instanceConformanceNotClaimed':n!='RPT-019.parameters.schema.json'})
x=json.loads((r/'01-调用方完整九表与全文数据集内容样例输入.json').read_text());param=next(t for t in x['parents']['tables']['contract_schema_revision']if t['schema_code']=='LOCAL-param');query=x['parents']['tables']['contract_query_revision'][0];schema=json.loads((r/names[0]).read_text());v=Draft202012Validator(schema,format_checker=FormatChecker())
args={'employeeIds':['11111111-1111-4111-8111-111111111111']};vlocal=Draft202012Validator(param['schema_document'],format_checker=FormatChecker());assert vlocal.is_valid(args);assert not v.is_valid(args)
proper={'schemaVersion':'u24-report-parameters.design.1','reportCode':'RPT-019','scopeSelection':{'legalEntityScope':{'mode':'explicit_ids','ids':['11111111-1111-4111-8111-111111111111']},'siteScope':{'mode':'not_applicable'}},'businessTimezone':'Asia/Shanghai','timeBasis':'occurred','window':{'kind':'period','fromDate':'2026-10-01','toDateExclusive':'2026-11-01','asOf':'2026-10-29T09:00:00+08:00'},'filters':{}}
assert v.is_valid(proper)
result={'tool':'jsonschema2020-12 local meta; no network/ref instance resolution','sixRoleMeta':meta,'fixtureLocalSchemaBody':param['schema_document'],'queryActual':query,'localArguments':args,'localAccepts':True,'339RejectsSameLocalArguments':True,'339IndependentShapeExampleValid':True,'339Example':proper,'boundary':'No publisher/IAM. sample uses request_schema_id LOCAL-param, argument_schema_id NULL/shared false, not the339 fixed modern query argument registration. Data-part22 refs not instantiated or resolved here. Dates/authorization semantic guards not claimed.'}
(r/'07-standard-boundary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('6 meta / local-vs339 boundary / one339 shape positive')

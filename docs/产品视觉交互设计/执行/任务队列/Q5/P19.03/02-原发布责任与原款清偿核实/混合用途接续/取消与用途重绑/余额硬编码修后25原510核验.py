from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');here=Path(__file__).resolve().parent
schema_path=root/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'
s=json.loads(schema_path.read_text());original=here/'余额硬编码首红/修后实际25提交-6b12b2e9-d415-459d-9a29-33eab8facc28/08-实际取消完整原B与原R.json';o=json.loads(original.read_text());checks=[]
for role,data in [('B',o['effect']['business']),('R',o['effect']['result'])]:
    schema={**s,'$ref':'#/$defs/'+role+'-AV458-428b6b1170d98dba2de6'}
    errors=[{'path':'/'+'/'.join(map(str,e.absolute_path)),'message':e.message} for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(data)]
    checks.append({'role':role,'errors':errors,'passed':not errors})
report={'scope':'Direct selected510 BR shape+format validation, not formal source/authority/139 adoption','schemaPath':str(schema_path),'schemaSHA256':hashlib.sha256(schema_path.read_bytes()).hexdigest(),'originalFile':str(original),'originalSHA256':hashlib.sha256(original.read_bytes()).hexdigest(),'checks':checks}
(here/'余额硬编码首红/修后实际25原510直接BR核验.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False));assert all(c['passed'] for c in checks)

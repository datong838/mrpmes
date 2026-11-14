# coding: utf-8
import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=Path(__file__).parent;src=root/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts'
ref=json.loads((src/'document.ref.schema.json').read_text());registry=Registry().with_resource(ref['$id'],Resource.from_contents(ref,default_specification=DRAFT202012));checks=[]
for name in ['转换文档-异币独立正例原文.json','转换文档-同币独立正例原文.json']:
 x=json.loads((out/name).read_text());validation=[('conversion',x['conversion'],'payroll.conversion.schema.json')]
 row=next((d['body']['row'] for d in x['documents'] if d['localSchemaRole']=='rate_snapshot'),None)
 if row:validation.append(('fx14',{'table':'fx_rate_revision','row':row},'row.fx_rate_revision.schema.json'))
 for role,value,schema in validation:
  v=Draft202012Validator(json.loads((src/schema).read_text()),registry=registry,format_checker=FormatChecker());errors=[{'path':list(e.absolute_path),'message':e.message} for e in v.iter_errors(value)];checks.append({'original':name,'role':role,'passed':not errors,'errors':errors})
model=root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';table=json.loads(model.read_text())['tables'][366]
report={'scope':'Exact original payroll378 conversion/DocRef and physical rate14 JSON Schema shape/format; selected161 table366 read only, no actual SQL/FK/issuer validation','checks':checks,'modelSHA256':hashlib.sha256(model.read_bytes()).hexdigest(),'physical161Table366':table,'foreignKeyLimitation':'Current LOCAL policy/approval document IDs are not proof of real business_rule_revision or approval_instance rows; formalApprovalIssued/sourceAuthorityEstablished remain false.'};(out/'转换文档-独立原标准.actual.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':checks,'modelSHA256':report['modelSHA256']},ensure_ascii=False));assert all(c['passed'] for c in checks)

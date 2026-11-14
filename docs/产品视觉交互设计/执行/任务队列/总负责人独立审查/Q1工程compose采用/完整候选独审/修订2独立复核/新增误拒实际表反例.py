from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator
r=Path.cwd();base=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001';o=Path(__file__).resolve().parent
old=json.loads((base/'完整候选/source.schema.json').read_text());new=json.loads((o/'新增首红-source修订2原字节.schema.json').read_text());m=json.loads((r/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());names={x['name']:i for i,x in enumerate(m['tables'])}
def ptr(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k]
 return x
cases=[('/properties/primaryDependencyOriginal','draft_dependency_snapshot'),('/properties/engineeringPolicyOriginal','business_rule_revision'),('/properties/trustedContext/properties/currentAuthorizationRows/items','access_role_assignment'),('/properties/programPremises/items/properties/formulaProgramRevision','formula_program_revision'),('/properties/programPremises/items/properties/bodyArchiveSchemaOriginal','contract_schema_revision')]
checks=[]
for p,t in cases:
 assert t in names
 x=dict(table=t,modelPointer='/tables/'+str(names[t]),canonicalRowBytes='{}',rowDigest='a'*64)
 v1,v2=Draft202012Validator(ptr(old,p)),Draft202012Validator(ptr(new,p));a,b=v1.is_valid(x),v2.is_valid(x)
 assert a
 checks.append(dict(name='retain actual original envelope table '+t,sourcePointer=p,actual161Pointer=x['modelPointer'],input=x,oldShapeAccepted=a,amendment2ShapeAccepted=b,expected=True,status='pass' if b else 'fail',newErrors=[dict(path='/'.join(str(x) for x in e.path),message=e.message) for e in v2.iter_errors(x)]))
res=dict(scope='standard Draft202012Validator on exact envelope subSchemas only, actual161 table names/pointers; metadata shapes not actual qualified raw rows or issued originals',sourceSha256=hashlib.sha256((o/'新增首红-source修订2原字节.schema.json').read_bytes()).hexdigest(),total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,uniqueRegression='14 non-spec original slots accidentally fixed to product_spec /tables/17',notAllBusinessOrRuntimeValidated=True)
(o/'新增误拒实际表首跑.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed']},ensure_ascii=False))

from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
b=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/具名LOCAL订单物化确认闭环');p=b/'LOCAL完整核心测试构造修正复核.json';data=json.loads(p.read_text());checks=[]
def check(name,schema,value):
 errors=[{'path':'/'+ '/'.join(map(str,e.absolute_path)),'message':e.message}for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(value)]
 checks.append({'name':name,'pass':not errors,'errors':errors})
for case in data['actualCases']:
 v=case['final'];rows={r['name']:r for r in v['schemaRows']};kind=case['kind']
 for d in v['documents']:
  row=rows[d['schemaName']];check(kind+'/'+d['kind'],row['schema'],d['content']);checks.append({'name':kind+'/schemaId/'+d['kind'],'pass':row['id']==d['schemaId']})
 for i,r in enumerate(v['records']):
  check(kind+'/request/'+str(i),rows[r['command']+'Request']['schema'],r['request']);check(kind+'/result/'+str(i),rows[r['command']+'Result']['schema'],r['response']['result'])
 check(kind+'/registry',rows['registry']['schema'],v['registry'])
result={'scope':'Six actual LOCAL cases standard JSON Schema and registered schemaId binding only, not enterprise/IAM/SQL or global139 source admission','input':p.name,'inputSHA':hashlib.sha256(p.read_bytes()).hexdigest(),'pins':data['before'],'actualCases':len(data['actualCases']),'counts':{'total':len(checks),'passed':sum(x['pass']for x in checks),'failed':sum(not x['pass']for x in checks)},'checks':checks};(b/'LOCAL六案例实际原件标准Schema修复复核.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(result['counts'])

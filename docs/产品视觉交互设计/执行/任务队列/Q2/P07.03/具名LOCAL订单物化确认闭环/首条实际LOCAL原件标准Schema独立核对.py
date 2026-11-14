from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
b=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/具名LOCAL订单物化确认闭环')
x=json.loads((b/'首条物化确认实际闭环.json').read_text());v=x['final'];rows={r['name']:r for r in v['schemaRows']};checks=[]
def check(name,schema,value):
 errors=[{'path':'/'+ '/'.join(map(str,e.absolute_path)),'message':e.message}for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(value)]
 checks.append({'name':name,'pass':not errors,'errors':errors})
for d in v['documents']:
 s=rows[d['schemaName']];check('document/'+d['kind'],s['schema'],d['content']);checks.append({'name':'schemaId/'+d['id'],'pass':d['schemaId']==s['id']})
for i,r in enumerate(v['records']):
 check('request/'+str(i),rows[r['command']+'Request']['schema'],r['request']);check('result/'+str(i),rows[r['command']+'Result']['schema'],r['response']['result'])
check('registry',rows['registry']['schema'],v['registry'])
result={'scope':'Standard JSONSchema/format on first actual local records, not issuer/source/business admission proof','inputFile':'首条物化确认实际闭环.json','inputSHA':hashlib.sha256((b/'首条物化确认实际闭环.json').read_bytes()).hexdigest(),'inputPins':x['pins'],'counts':{'total':len(checks),'passed':sum(c['pass']for c in checks),'failed':sum(not c['pass']for c in checks)},'checks':checks,'semanticCaveat':'customerArchive units/applicationUses及reviewEvidence.scope schema是宽object；标准形状通过不证明事实/条件/hold/授权/完整客户范围，也不验证snapshot引用真实存在。'}
(b/'首条实际LOCAL原件标准Schema独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(result['counts'])

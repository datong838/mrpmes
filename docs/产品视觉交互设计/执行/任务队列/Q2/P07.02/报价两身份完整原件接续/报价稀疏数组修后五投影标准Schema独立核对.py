# coding: utf-8
from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价两身份完整原件接续';src=r/'docs/产品视觉交互设计/交互原型/src/domains/quotation';cp=src/'quoteDraftContractCatalog.json';c=json.loads(cp.read_text());dp=e/'报价稀疏数组修复独立复核.json';d=json.loads(dp.read_text());contentp=r/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/content.quote.schema.json';content=json.loads(contentp.read_text());checks=[]
for item in d['successfulRecords']:
 a=item['record'];schemas=c['identities'][item['mode']]['roles'];projections=[('nativeRequest',a['nativeRequest']),('nativeResponse',a['nativeResponse']),('pureBusiness',a['pureBusiness']),('logicalRequest',a['currentLogical']),('content',a['head']['body'])]
 for name,obj in projections:
  schema=content if name=='content' else schemas[name]['schema'];Draft202012Validator.check_schema(schema);errors=[{'path':list(x.path),'message':x.message} for x in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(obj)];checks.append({'label':item['label'],'mode':item['mode'],'projection':name,'pass':not errors,'errors':errors})
out={'scope':'Independent standard jsonschema Draft202012Validator + FormatChecker, actual independent successful local B/R/content only; no public five-role issuer or 161 SQL/source guard execution','sourceSHA':hashlib.sha256(dp.read_bytes()).hexdigest(),'catalogSHA':hashlib.sha256(cp.read_bytes()).hexdigest(),'contentSchemaSHA':hashlib.sha256(contentp.read_bytes()).hexdigest(),'records':len(d['successfulRecords']),'total':len(checks),'passed':sum(x['pass'] for x in checks),'failed':sum(not x['pass'] for x in checks),'checks':checks}
(e/'报价稀疏数组修后五投影标准Schema独立核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:out[k] for k in ['records','total','passed','failed']},ensure_ascii=False))

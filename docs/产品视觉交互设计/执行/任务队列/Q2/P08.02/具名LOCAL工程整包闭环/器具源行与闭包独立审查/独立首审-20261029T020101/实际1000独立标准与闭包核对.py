# coding: utf-8
from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');base=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/器具源行与闭包独立审查';run=Path((base/'当前目录.txt').read_text().strip());cases=[]
def check(name,actual):
 if not actual:raise AssertionError(name)
 cases.append(name)
def dg(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def schema(s,v,name):
 errors=list(Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(v));check(name,not errors)
record=json.loads(gzip.decompress((run/'实际1000草稿原R.json.gz').read_bytes()));reg=record['registry'];defs={s['id']:s for s in reg['schemas']};cmd=reg['commands']['draft']
for field,loc in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:schema(defs[cmd[loc]]['schema_document'],record[field],'1000_'+field)
check('1000_requestDigest',dg(record['request'])==record['requestDigest']);schema(reg['methodInputSchema'],record['head']['revision']['payload'],'1000_complete_typed_input')
lines=record['head']['instrumentSources'];check('1000_lines_count',len(lines)==1000);check('1000_unique_ids_keys_order',all(len({x[k] for x in lines})==1000 for k in ['id','client_line_key','line_no']))
for i,line in enumerate(lines):
 schema(reg['lineSchema']['schema_document'],line['line_payload'],'payload_'+str(i));check('row_'+str(i),line['draft_revision_id']==record['head']['revision']['id'] and line['schema_revision_id']==reg['lineSchema']['id'] and line['line_digest']==dg(line['line_payload']) and line['line_no']==i+1 and line['line_kind']=='flat' and line['parent_line_id'] is None and line['parent_line_kind'] is None)
bulk=json.loads(gzip.decompress((run/'实际1000来源闭包.json.gz').read_bytes()));check('1000_bulk_2_origins',len(bulk['proofs'])==1000 and len(bulk['origins'])==2);origins={x['originId']:x for x in bulk['origins']}
for origin in origins.values():check('origin_'+origin['originId'],dg(dict(origin['record'],registry=bulk['registry']))==origin['recordDigest'] and dg(bulk['registry'])==origin['registryDigest'])
for i,p in enumerate(bulk['proofs']):
 birth=origins[p['birthOrigin']]['record'];latest=origins[p['historyOrigins'][-1]]['record'];check('bulk_member_'+str(i),any(x==p['currentRow'] for x in latest['effect']['instruments']) and any(x['id']==p['instrumentId'] for x in birth['effect']['instruments']) and p['siteRow']['id']==p['currentRow']['site_id'])
out={'scope':'standard JSON Schema and exact selected source closure for actual 1000 draft; not full native FK/enterprise acceptance','checks':len(cases),'allPass':True,'cases':cases};(run/'实际1000独立标准与闭包核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(run/'实际1000独立标准与闭包核对.py').write_text(Path(__file__).read_text());print({'checks':len(cases),'allPass':True})

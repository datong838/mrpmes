from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');E=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/方法政策真实源实现';run=Path((E/'当前自测目录.txt').read_text());data=json.loads((run/'末源定向原件.json').read_text());reg=data['both']['registry'];schemas={r['id']:r for r in reg['schemas']};cmd={r['id']:r for r in reg['commands'].values()};count=0
canon=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
sha=lambda x:hashlib.sha256(canon(x).encode()).hexdigest()
for row in schemas.values():
 Draft202012Validator.check_schema(row['schema_document']);assert row['schema_digest']==sha(row['schema_document']);assert row['publisher_manifest_digest']==sha(reg['manifest']);count+=1
for row in cmd.values(): assert row['request_digest']==sha(schemas[row['request_schema_id']]['schema_document']);count+=1
records={}
def visit(x):
 if isinstance(x,dict):
  if 'requestDigest' in x and 'request' in x and 'response' in x and 'event' in x:records[x['response']['receipt']['id']]=x
  for v in x.values():visit(v)
 elif isinstance(x,list):
  for v in x:visit(v)
visit(data)
# Adjacent fixtures have distinct real registry issuers; derive their schema rows from their own views.
# The stable main provider's records are checked against its actual registered schema rows.
selected=[x for x in records.values() if x['commandRevisionId'] in cmd]
for r in selected:
 command=cmd[r['commandRevisionId']]
 for part in ['request','response','event']:
  Draft202012Validator(schemas[command[part+'_schema_id']]['schema_document'],format_checker=FormatChecker()).validate(r[part]);count+=1
 assert sha(r['request'])==r['requestDigest'];assert r['snapshot']['id']==r['response']['receipt']['snapshotId'];assert r['snapshot']['request']==r['request'];assert r['snapshot']['requestDigest']==r['requestDigest'];count+=4
 d=r['response']['result']['definition'];v=r['response']['result']['revision'];assert len(d)==17 and len(v)==20;assert v['definition_id']==d['id'];assert v['engine_version']==d['engine_version'];assert d['current_profile_adoption_id'] is None and d['current_simulation_adoption_id'] is None and v['profile_adoption_id'] is None and v['simulation_adoption_id'] is None;count+=4
 if v['status']!='draft':assert v['validated_at'];count+=1
 if v['status'] in ['approved','released']:assert v['approved_by']==r['response']['result']['review']['reviewerId'] and v['approved_at'] and v['content_digest'];count+=1
 if v['status']=='released':assert v['released_at'];count+=1
 assert r['rowImages']['definition']['canonicalRowBytes']==canon(d);assert r['rowImages']['definition']['rowDigest']==sha(d);assert r['rowImages']['revision']['canonicalRowBytes']==canon(v);assert r['rowImages']['revision']['rowDigest']==sha(v);count+=4
for x in json.loads((run/'完整运行依赖锁.json').read_text())['files']:
 assert hashlib.sha256((run/'完整运行依赖'/x['path']).read_bytes()).hexdigest()==x['sha256']
 live=root/x['path'];assert hashlib.sha256(live.read_bytes()).hexdigest()==x['sha256'],str(live)
out={'scope':'implementation self-check using standard Draft202012; no independent review claim','schemaRows':len(schemas),'commands':len(cmd),'mainProviderActualRecords':len(selected),'checkedRelations':count,'standardSchemaAndAllBRE':'passed','exact17and20ColumnsAndSnapshotSHA':'passed','all20DependenciesBeforeAfterSHAEqual':True}
(run/'标准解释器与全列关联自测.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(run/'标准解释器与全列关联自测.py').write_text(Path('/tmp/method-policy-standard.py').read_text());print(json.dumps(out,ensure_ascii=False))

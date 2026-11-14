from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环';d=r/'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle'
a=json.loads(gzip.decompress((e/'实际冲突标准误passed完整原R.json.gz').read_bytes()));catalog=json.loads((d/'localEngineeringRowCatalog.json').read_text());checks=[]
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def test(n,p,detail=None):checks.append({'name':n,'pass':bool(p),'detail':detail})
def valid(s,v):return not list(Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(v))
byid={x['id']:x for x in a['registryRows']};cmd=a['commandRows']['validate']
for k,v in [('request',a['request']),('response',a['response']),('event',a['event'])]:test('actual registered complete '+k,valid(byid[cmd[k+'_schema_id']]['schema_document'],v))
test('complete request digest',digest(a['request'])==a['requestDigest']);test('actual input digest',digest(a['input'])==a['report']['input_digest'])
test('complete implementation seven texts original SHA',len(a['checkerSet']['implementation']['sourceFiles'])==7 and all(hashlib.sha256(x['completeText'].encode()).hexdigest()==x['sha256']for x in a['checkerSet']['implementation']['sourceFiles']))
algorithms={x['row']['id']:x for x in a['checkerSet']['algorithms']};schemas={x['id']:x for x in a['checkerSet']['schemas']};outcomes={x['code']:x for x in a['diagnostics']['checks']};sets=a['dependencySets'];members=a['dependencyMembers'];sources={x['id']:x for x in a['sourceSchemas']}
for c in a['checkerSet']['checkers']:
 row=c['row'];alg=algorithms[row['algorithm_revision_id']];s=next(x for x in sets if x['checker_revision_id']==row['id']);capture={'parameters':s['parameters'],'sourceArchiveDigest':a['sourceArchive']['valueDigest'],'sourceCount':41}
 test('fixed algorithm/three schemas '+c['code'],alg['row']['input_schema_id']==row['capture_schema_id'] and alg['row']['output_schema_id']==row['result_schema_id'] and alg['row']['implementation_digest']==digest(a['checkerSet']['implementation']) and alg['row']['manifest_digest']==digest(alg['manifest']) and all(schemas[row[f]]['schema_document']==c[k]for f,k in [('parameter_schema_id','parameters'),('capture_schema_id','capture'),('result_schema_id','result')]) and valid(c['parameters'],s['parameters']) and valid(c['capture'],capture) and valid(c['result'],outcomes[c['code']]))
 ms=[x for x in members if x['dependency_set_id']==s['id']];captured=[{'subjectId':x['subject_id'],'sourceSchemaId':x['source_schema_id'],'version':x['observed_version'],'digest':x['observed_digest']}for x in ms]
 test('complete 41 source rows/digests '+c['code'],len(ms)==41 and s['member_count']=='41' and s['set_digest']==digest(captured) and all(x['report_id']==a['report']['id'] and x['observed_digest']==digest(sources[x['source_schema_id']]['schema_document']['const']) and (x['version_mode']=='immutable')==(x['observed_version']is None)for x in ms))
 test('exact publish target '+c['code'],row['command_revision_id']==s['command_revision_id']==a['report']['command_revision_id']==a['commandRows']['publish']['id'])
row_fail=[]
for x in a['encodedRows']:
 row=json.loads(x['canonicalRowBytes']);cols=catalog['tables'][x['table']]['columns'];expected={c['name']for c in cols}
 if set(row)!=expected or any(row[c['name']]is None and not c['nullable'] for c in cols)or hashlib.sha256(x['canonicalRowBytes'].encode()).hexdigest()!=x['rowDigest']:row_fail.append({'table':x['table'],'id':row.get('id')})
test('all 250 encoded full-column rows and byte digests',len(a['encodedRows'])==250 and not row_fail,row_fail)
test('41 exact source schemas /205 members',len(sources)==41 and len(members)==205 and all(s['schema_digest']==digest(s['schema_document']) for s in sources.values()))
test('LOCAL only boundaries remain explicit',a['enterpriseIssued']is False and a['originalM5RuntimeQualified']is False and a['actualApprovalBinding']is None and a['formalConversion']is None)
o={'scope':'independent standard Draft202012 interpretation of complete actual conflict report registry/41 projections/205 membership/250 rows; these structural successes do NOT override actual empty-intersection business red','checks':checks,'pass':sum(x['pass']for x in checks),'fail':sum(not x['pass']for x in checks),'artifactSha256':hashlib.sha256(gzip.decompress((e/'实际冲突标准误passed完整原R.json.gz').read_bytes())).hexdigest()};(e/'实际校验全来源与登记独立标准核对.json').write_text(json.dumps(o,ensure_ascii=False,indent=2));(e/'实际校验全来源与登记独立标准核对.py').write_text(Path('/tmp/validate-independent-standard.py').read_text());print(json.dumps({'pass':o['pass'],'fail':o['fail'],'failed':[x for x in checks if not x['pass']]},ensure_ascii=False))

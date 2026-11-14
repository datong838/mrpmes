# coding: utf-8
from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');base=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/Quality策略153154发行候选';run=Path((base/'匹配时基修后/独立源码副本/当前目录.txt').read_text());records=json.loads(gzip.decompress((run/'三族准确时基原B-R-E.json.gz').read_bytes()));proofs=json.loads(gzip.decompress((run/'三族准确时基完整proof.json.gz').read_bytes()));reg=json.loads((run/'当前准确注册.json').read_text());defs={s['id']:s for s in reg['schemas']};cases=[]
def ok(name,value):
 if not value:raise AssertionError(name)
 cases.append(name)
def dg(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def validate(schema,value,name):ok(name,not list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(value)))
for family,prod in reg['products'].items():
 for role,key in [('parameters','parameter'),('input','input'),('result','output')]:
  original=root/('docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/'+family+'.'+role+'.schema.json');schema=json.loads(original.read_text());Draft202012Validator.check_schema(schema);ok(family+'_'+role+'_original_exact',prod['rows'][key]['schema_document']==schema)
model=json.loads((root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());basis={'quality_applicability':'engineering_effective_at','quality_resolver':'engineering_effective_at','sampling_sharing':'event_date'}
for i,r in enumerate(records):
 command=next(c for c in reg['commands'].values()if c['command_code']==r['command']);result=r['response']['result'];family=result['family'];d=result['definition'];v=result['revision'];prefix=str(i)+'_'
 for field,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:validate(defs[command[key]]['schema_document'],r[field],prefix+field)
 ok(prefix+'actual_request_digest',r['requestDigest']==dg(r['request'])==r['receiptRow']['payload_digest']);ok(prefix+'153_full17',set(d)=={c['name']for c in model['tables'][153]['columns']});ok(prefix+'154_full20',set(v)=={c['name']for c in model['tables'][154]['columns']});ok(prefix+'actual_same_definition',v['definition_id']==d['id']);ok(prefix+'exact_family_basis',d['matching_date_basis']==basis[family]==v['contract_snapshot']['matchingDateBasis']);ok(prefix+'quality_kind',d['rule_kind']=='quality');ok(prefix+'no_fabricated_adoption',d['current_profile_adoption_id']is None and d['current_simulation_adoption_id']is None and v['profile_adoption_id']is None and v['simulation_adoption_id']is None);validate(d['parameter_schema'],v['parameter_payload'],prefix+'complete_parameters');ok(prefix+'positive_exact_versions',int(d['row_version'])>=1 and int(v['row_version'])>=1 and v['revision_no']>0)
 if v['status']!='draft':ok(prefix+'154_validated_not_null',v['validated_at']is not None);ok(prefix+'actual_content_digest',v['content_digest']==dg({'definitionId':d['id'],'engineVersion':v['engine_version'],'contractSnapshot':v['contract_snapshot'],'parameters':v['parameter_payload']}))
 if v['status']in ['approved','released']:ok(prefix+'actual_independent_approval',v['approved_by']==reg['manifest']['roles']['reviewer'] and v['approved_at']is not None and result['review']['reviewerId']!=result['validation']['actorId'])
 if v['status']=='released':ok(prefix+'154_released_timestamp',v['released_at']is not None)
 for encoded,row in zip(r['encodedRows'],[d,v,r['receiptRow']]):ok(prefix+'codec_'+encoded['table'],json.loads(encoded['canonicalRowBytes'])==row and encoded['rowDigest']==dg(row))
 ok(prefix+'receipt_real_complete',set(r['receiptRow'])=={c['name']for c in model['tables'][221]['columns']}and r['receiptRow']['id']==r['response']['receipt']['id']==r['event']['receiptId']);ok(prefix+'no_application_result_claim',r['algorithmExecutionProvided']is False and r['policyApplicationQualified']is False)
a=proofs['quality_applicability'];resolver=proofs['quality_resolver'];ok('resolver_actual_released_dependency',resolver['revision']['parameter_payload']['applicabilityPolicyRevisionId']==a['revision']['id']==resolver['dependencyProof']['response']['result']['revision']['id']);ok('resolver_source_digest_binding',resolver['dependency']['contentDigest']==a['revision']['content_digest']);ok('three_distinct_actual153',len({p['definition']['id']for p in proofs.values()})==3)
for family,p in proofs.items():ok(family+'_full_history_four_stages',[r['response']['result']['revision']['status']for r in p['history']]==['draft','validated','approved','released']);ok(family+'_no_subject_or_mode_qualification',not p['subjectBridgeProduced']and not p['referenceModeAdmitted']and not p['policyApplicationQualified']);ok(family+'_consumption_digest',p['consumption']['digest']==dg({k:v for k,v in p['consumption'].items()if k!='digest'}))
indices=[]
for f in run.glob('*.json.gz'):
 data=f.read_bytes();raw=gzip.decompress(data);indices.append({'path':str(f),'gzipBytes':len(data),'gzipSHA256':hashlib.sha256(data).hexdigest(),'rawBytes':len(raw),'rawSHA256':hashlib.sha256(raw).hexdigest()})
out={'role':'implementation author standard checks, not independent review','checks':len(cases),'allPass':True,'cases':cases,'originals':indices,'notClaimed':['native profile/simulation adoption','family algorithm execution','business_subject/279/574','public139/M5/SQL']};(run/'三策略准确时基标准自测.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(run/'三策略准确时基标准自测.py').write_text(Path(__file__).read_text());print({'checks':len(cases),'allPass':True})

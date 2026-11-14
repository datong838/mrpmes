from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');n=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/Quality真实writer与七路径接续/支持文档实际typed引用候选';r=n/'实际同cohort引用父核-20261029T012802Z';o=json.load(gzip.open(r/'actual-supporting-registration-before-issue.json.gz','rt'));reg=o['registry']['registration'];model=root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';H=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'));assert H(model.read_bytes())=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';tables={t['name']:t for t in json.loads(model.read_text())['tables']};checks=[]
def ck(name,v):
 assert v,name
 checks.append({'name':name,'pass':True})
rows=[]
for image in reg['encodedRows']:
 row=json.loads(image['canonicalRowBytes']);t=tables[image['table']];ck(image['table']+'/full_actual_columns',set(row)=={c['name'] for c in t['columns']});ck(image['table']+'/row_digest',canon(row)==image['canonicalRowBytes'] and H(image['canonicalRowBytes'].encode())==image['rowDigest']);rows.append((image['table'],row))
for schema in reg['schemas']+[reg['sourceArtifactSchema']]:
 ck(schema['schema_code']+'/schema_legal',Draft202012Validator.check_schema(schema['schema_document']) is None);ck(schema['schema_code']+'/schema_digest',H(canon(schema['schema_document']).encode())==schema['schema_digest']);ck(schema['schema_code']+'/full264',set(schema)=={c['name'] for c in tables['contract_schema_revision']['columns']})
mode=reg['mode'];ck('true_document_content_mode',mode['subject_kind']=='document_revision' and mode['reference_mode']=='content' and mode['version_column'] is None);ck('actual_issuer_actor',mode['created_by']==reg['manifest']['issuerActorId']==reg['manifest']['roles']['issuer']);ck('actual_manifest_digest',H(canon(reg['manifest']).encode())==mode['publisher_manifest_digest']);ck('exact_two_step_body',len(o['body']['groups'])==2 and {x['routeStepKey'] for x in o['body']['groups']}=={'S1','S2'});ck('last_M5_ctor_actual_refusal',o['supportCtorHit'] and not o['outerSupport']['ok']);ck('wrong_kind_and_origin_refuse',not o['badKindResult']['ok'] and not o['badOriginResult']['ok']);
(r/'574实际登记标准核对.json').write_text(json.dumps({'scope':'received actual pre-issue registry only; interrupted final supporting issue/proof not passed','count':len(checks),'checks':checks,'allPass':True,'quality279Done':False},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'actual574Verified':True,'finalSupportingIssuePassed':False}))

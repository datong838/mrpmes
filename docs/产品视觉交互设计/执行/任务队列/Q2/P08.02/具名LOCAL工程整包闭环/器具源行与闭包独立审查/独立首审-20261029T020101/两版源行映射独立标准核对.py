# coding: utf-8
from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');base=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/器具源行与闭包独立审查';run=Path((base/'当前目录.txt').read_text().strip());checks=[]
def ok(name,v):
 if not v:raise AssertionError(name)
 checks.append(name)
def dg(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def sch(schema,v,name):ok(name,not list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(v)))
indexes=[]
for n in [1,2]:
 file=run/('独立第%d版原R.json.gz'%n);raw=gzip.decompress(file.read_bytes());r=json.loads(raw);reg=r['registry'];command=reg['commands']['publish'];schemas={x['id']:x for x in reg['schemas']};prefix='v%d_'%n
 for field,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:sch(schemas[command[key]]['schema_document'],r[field],prefix+field)
 ok(prefix+'requestDigest',dg(r['request'])==r['requestDigest']);head=r['head'];f=head['formal'];ok(prefix+'revision',f['method']['revision_no']==n);ok(prefix+'fixedDigest',dg(f['fixedContent'])==f['method']['content_digest']);ok(prefix+'completeMaps',len(f['instrumentMappings'])==len(head['instrumentSources'])==len(f['instruments'])==2)
 for i,line in enumerate(head['instrumentSources']):
  sch(reg['lineSchema']['schema_document'],line['line_payload'],prefix+'linePayload'+str(i));ok(prefix+'278_revision_FK'+str(i),line['tenant_id']==head['revision']['tenant_id'] and line['draft_revision_id']==head['revision']['id']);ok(prefix+'278_schema_FK'+str(i),line['tenant_id']==reg['lineSchema']['tenant_id'] and line['schema_revision_id']==reg['lineSchema']['id']);ok(prefix+'278_flat_parent'+str(i),line['line_kind']=='flat' and line['parent_line_id'] is None and line['parent_line_kind'] is None);ok(prefix+'line_digest'+str(i),line['line_digest']==dg(line['line_payload']))
  maps=[x for x in f['instrumentMappings'] if x['draftLineId']==line['id']];ok(prefix+'bijective_source'+str(i),len(maps)==1);mp=maps[0];members=[x for x in f['instruments'] if x['id']==mp['instrumentMemberId']];ok(prefix+'bijective_member'+str(i),len(members)==1);member=members[0];ok(prefix+'all_mapping_values'+str(i),mp['clientLineKey']==line['client_line_key'] and mp['instrumentId']==line['line_payload']['instrumentId']==member['instrument_id'] and mp['sortNo']==line['line_payload']['sortNo']==member['sort_no'] and member['method_revision_id']==f['method']['id'])
 ok(prefix+'native_result_sources',r['response']['result']['instrumentSources']==[{'clientLineKey':x['client_line_key'],'draftLineId':x['id'],'instrumentId':x['line_payload']['instrumentId'],'sortNo':x['line_payload']['sortNo']} for x in head['instrumentSources']]);ok(prefix+'native_result_mappings',r['response']['result']['instrumentMappings']==f['instrumentMappings']);ok(prefix+'receipt_and_claim',r['receiptRow']['id']==f['method']['receipt_id']==head['draft']['converted_receipt_id'] and f['claim']['ordinary_conversion_id']==f['conversion']['id'] and f['conversion']['materialization_claim_id']==f['claim']['id'])
 indexes.append({'path':str(file),'gzipBytes':file.stat().st_size,'gzipSha256':hashlib.sha256(file.read_bytes()).hexdigest(),'rawBytes':len(raw),'rawSha256':hashlib.sha256(raw).hexdigest(),'methodId':f['method']['id'],'receiptId':r['receiptRow']['id']})
out={'scope':'two real revisions B/R/E plus native278 nonnull revision/schema FKs, flat parent NULL branch, complete source-member bijection and content codec; not all 819 native checks','checks':len(checks),'allPass':True,'cases':checks,'originals':indexes};(run/'两版源行映射独立标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(run/'两版源行映射独立标准核对.py').write_text(Path(__file__).read_text());print({'checks':len(checks),'allPass':True})

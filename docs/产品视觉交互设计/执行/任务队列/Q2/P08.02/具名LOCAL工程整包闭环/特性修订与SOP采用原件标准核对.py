# coding: utf-8
import json,hashlib,sys
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
E=Path(__file__).parent;run=E/sys.argv[1];e=json.loads((run/'完整原件.json').read_text());catalog=json.loads((run/'localEngineeringSourceAdoptionRowCatalog.json').read_text())['tables'];checks=[]
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def sha(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def check(label,ok):
 assert ok,label
 checks.append(label)
lock=json.loads((run/'完整运行依赖锁.json').read_text());check('actual import graph nonempty and explicit Node',len(lock['files'])>=20 and lock['nodeVersion'].startswith('v'))
for f in lock['files']:check('frozen dependency '+f['path'],hashlib.sha256((run/'完整运行依赖'/f['path']).read_bytes()).hexdigest()==f['sha256'])
for bundle in e['all']:
 target=bundle['target'];dr=bundle['draft'];sr=bundle['submit'];rr=bundle['review'];ar=bundle['adopt'];dh=dr['head'];sh=sr['head'];rh=rr['head'];ah=ar['head']
 for op,r in [(x,bundle[x]) for x in ['draft','submit','review','adopt']]:
  reg=r['registry'];command=reg['commands'][op];schemas={x['id']:x for x in reg['schemas']}
  for prop,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
   row=schemas[command[key]];schema=row['schema_document'];Draft202012Validator.check_schema(schema);check(target+op+' registered '+prop,not list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(r[prop])));check(target+op+' schema sha '+prop,sha(schema)==row['schema_digest'])
  check(target+op+' actual actor role',r['request']['actorId']==reg['manifest']['roles'][{'draft':'author','submit':'author','review':'reviewer','adopt':'issuer'}[op]])
  check(target+op+' request and receipt hash',sha(r['request'])==r['requestDigest']==r['receiptRow']['payload_digest'])
  check(target+op+' exact command binding',r['command']==r['request']['command']==command['command_code']==r['receiptRow']['command_code'])
  check(target+op+' receipt and event',r['response']['receipt']['id']==r['receiptRow']['id']==r['event']['receiptId'] and r['response']['result']==r['event']['result'])
  check(target+op+' manifest digest',sha(reg['manifest'])==command['manifest_digest'])
  check(target+op+' explicit LOCAL boundary',r['ordinaryConversion'] is None and r['enterpriseIssued'] is False and r['sqlExecuted'] is False)
  for i,encoded in enumerate(r['encodedRows']):
   row=json.loads(encoded['canonicalRowBytes']);table=encoded['table'];definition=catalog[table];check(target+op+' exact columns '+str(i),set(row)=={c['name'] for c in definition['columns']});check(target+op+' exact model pointer '+str(i),encoded['modelPointer']==definition['modelPointer']);check(target+op+' row bytes sha '+str(i),hashlib.sha256(encoded['canonicalRowBytes'].encode()).hexdigest()==encoded['rowDigest'])
 check(target+' new pending to approved independent instance',dh['approval'] is None and sh['approval']['status']=='pending' and rh['approval']['status']=='approved' and sh['approval']['id']==rh['approval']['id']==ah['approval']['id'])
 check(target+' independent reviewer and exact submitted head',sh['approval']['requester_id']!=sh['step']['assignee_id']==rr['request']['actorId'] and sh['step']['subject_row_version']==sh['draft']['version']=='2')
 check(target+' source subject actual draft',sh['approval']['subject_id']==dh['subject']['id'] and dh['subject']['subject_kind']=='domain_draft' and dh['subject']['object_id']==dh['draft']['id'])
 bodySchema=dh['contentSchema']['schema_document'];Draft202012Validator.check_schema(bodySchema)
 check(target+' frozen complete typed content',not list(Draft202012Validator(bodySchema,format_checker=FormatChecker()).iter_errors(dh['revision']['payload'])) and dh['revision']['schema_revision_id']==dh['contentSchema']['id'] and sha(dh['revision']['payload'])==dh['revision']['content_digest'])
 check(target+' content schema issued in real issuer registry',dh['contentSchema']==dr['registry']['contentSchema'] and dh['contentSchema'] in dr['registry']['schemas'] and dh['contentSchema']['created_by']==dr['registry']['manifest']['issuerActorId'])
 check(target+' schema existed before author draft',dh['contentSchema']['created_at']<=dh['draft']['created_at'] and not any(x['table']=='contract_schema_revision' for x in dr['encodedRows']))
 check(target+' exact adopted intent',sha(sh['adoptionIntent'])==sh['approval']['payload_digest']==rh['approval']['payload_digest'] and sh['adoptionIntent']['reason']==ar['request']['reason'] and sh['adoptionIntent']['draft']==ar['request']['draft'])
 check(target+' original pending history unchanged',sr['head']['approval']['row_version']=='1' and sr['head']['step']['decision']=='pending' and rr['head']['step']['decision']=='approved' and rr['head']['step']['row_version']=='2')
 check(target+' preserve approved draft no ordinary conversion',ah['draft']['state']=='approved' and ah['draft']['version']=='3' and ah['draft']['converted_receipt_id'] is None and ah['adopted'] is True)
 check(target+' instance command and dependency scope',sh['approval']['command_code']==ar['command'] and sh['approval']['dependency_digest']==ah['sourceSignature'])
 if target=='characteristic_revision':
  row=ar['formal']['row'];check('actual287 master and unit full relation',row['characteristic_id']==e['characteristicRoot']['row']['id'] and row['uom_id']==e['unitRoot']['row']['id']);check('actual287 schema and approval own root',row['schema_revision_id']==dh['contentSchema']['id'] and row['approval_id']==rh['approval']['id']);check('actual287 numeric exact domain',row['value_kind']=='numeric' and row['number_domain']=='nonnegative' and row['revision_no']==1)
 else:
  f=ar['formal'];check('actual SOP published states and parent',f['document']['document_kind']=='sop' and f['document']['status']=='published' and f['revision']['status']=='published' and f['revision']['document_id']==f['document']['id']);check('actual SOP object raw bytes sha',hashlib.sha256(f['object']['utf8Bytes'].encode()).hexdigest()==f['revision']['sha256']==f['object']['rawSha256']);check('actual SOP exact byte size',str(len(f['object']['utf8Bytes'].encode()))==f['revision']['byte_size']);check('SOP own independent approval',f['approvalId']==rh['approval']['id'] and f['revision']['object_key']==f['object']['key']);check('SOP definition bytes preserved',json.loads(f['object']['utf8Bytes'])['sopBody']==dr['source']['definition']['body']['sopBody'])
result={'run':run.name,'pass':len(checks),'checks':checks,'scope':'actual LOCAL characteristic standard adoption and SOP publication only; no582 ordinary conversion or engineering publication'};(run/'标准核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'run':run.name,'passed':len(checks),'dependencyFiles':len(lock['files'])},ensure_ascii=False))

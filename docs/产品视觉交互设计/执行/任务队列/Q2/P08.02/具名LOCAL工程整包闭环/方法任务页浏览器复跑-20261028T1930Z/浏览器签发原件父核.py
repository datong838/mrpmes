from pathlib import Path
import json,hashlib
E=Path(__file__).parent
raw=(E/'实际固定方法签发原件.json').read_bytes();o=json.loads(raw);h=o['head'];f=h['formal'];checks=[]
def ok(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
def dig(v):return hashlib.sha256(json.dumps(v,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
ok('actual_fixed_revision_one',f['method']['revision_no']==1)
ok('draft_version_four_distinct_from_formal_revision',h['draft']['version']=='4' and h['draft']['state']=='converted')
ok('actual_initial_control_active',f['control']['status']=='active' and f['control']['lifecycle_version']=='1')
ok('receipt_backlinks',f['method']['receipt_id']==o['receiptRow']['id']==o['response']['receipt']['id'])
ok('independent_review_actor',h['approval']['requester_id']!=h['step']['assignee_id'] and h['step']['assignee_id']!=f['method']['created_by'])
ok('approval_approved_binding_consumed',h['approval']['status']=='approved' and h['approvalBinding']['state']=='consumed')
ok('exact_approved_intent_digest',dig(h['publishIntent'])==h['approval']['payload_digest'])
ok('fixed_content_digest',dig(f['fixedContent'])==f['method']['content_digest'])
ok('two_sources_two_members_two_mappings',len(h['instrumentSources'])==len(f['instruments'])==len(f['instrumentMappings'])==2)
ok('returned_mappings_exact',f['instrumentMappings']==o['response']['result']['instrumentMappings'])
for i,x in enumerate(f['instrumentMappings']):
 source=next(v for v in h['instrumentSources'] if v['id']==x['draftLineId']);member=next(v for v in f['instruments'] if v['id']==x['instrumentMemberId'])
 ok(f'source_{i}_exact_payload',source['line_payload']=={'instrumentId':x['instrumentId'],'sortNo':x['sortNo']} and source['client_line_key']==x['clientLineKey'])
 ok(f'source_{i}_native_parent_and_digest',source['draft_revision_id']==h['revision']['id'] and source['line_kind']=='flat' and source['parent_line_id'] is None and source['parent_line_kind'] is None and source['line_digest']==dig(source['line_payload']))
 ok(f'member_{i}_exact_parent_and_identity',member['method_revision_id']==f['method']['id'] and member['instrument_id']==x['instrumentId'] and member['sort_no']==x['sortNo'])
for row in o['encodedRows']:
 ok('typed_row_digest_'+row['table'],hashlib.sha256(row['canonicalRowBytes'].encode()).hexdigest()==row['rowDigest'])
result={'scope':'actual browser-downloaded LOCAL publish original finite integrity and association check; no SQL, enterprise IAM or full engineering bundle acceptance','sourceBytes':len(raw),'sourceSha256':hashlib.sha256(raw).hexdigest(),'checks':checks,'count':len(checks),'allPass':True}
(E/'浏览器签发原件父核结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'checks':len(checks),'allPass':True}))

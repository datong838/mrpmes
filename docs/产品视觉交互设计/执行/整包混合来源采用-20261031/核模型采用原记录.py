from pathlib import Path
import json,gzip,hashlib
p=Path(__file__).resolve().parent
raw=gzip.decompress((p/'模型实际四稿采用原记录.json.gz').read_bytes());r=json.loads(raw)
def digest(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
assert r['requestDigest']==digest(r['request'])
assert len(r['members'])==4 and len(r['memberReceipts'])==4 and len(r['events'])==4
assert not r['enterpriseIssued'] and not r['originalM5RuntimeQualified'] and not r['sqlTargetForeignKeysProven']
assert r['review']['decision']=='approve' and r['review']['authorId']!=r['review']['reviewerId']
assert r['review']['intentDigest']==digest(r['request']['intent'])
archive=r['sourceArchive'];nodes={x['id']:x['node'] for x in archive['nodes']};assert len(nodes)==len(archive['nodes']) and all(digest(node)==key for key,node in nodes.items())
cache={};visiting=set()
def decode(key):
 if key in cache:return cache[key]
 assert key not in visiting and key in nodes;visiting.add(key);node=nodes[key]
 if node['kind']=='scalar':value=node['value']
 elif node['kind']=='array':value=[decode(x) for x in node['items']]
 else:
  assert node['kind']=='object' and len({k for k,v in node['entries']})==len(node['entries']);value={k:decode(v) for k,v in node['entries']}
 visiting.remove(key);cache[key]=value;return value
sourceArchive=decode(archive['root']);producerDocuments={d['revisionId']:d for d in sourceArchive['materialOriginals']['documents']}
registry={x['id']:x for x in r['registryRows']};subjects={x['id']:x for x in r['subjects']};members={}
for m in r['members']:
 role=m['role'];draft=json.loads(m['draft']['canonicalRowBytes']);revision=json.loads(m['revision']['canonicalRowBytes']);schema=json.loads(m['sourceSchemaRevision']['canonicalRowBytes']);command=json.loads(m['sourceCommandRevision']['canonicalRowBytes']);body=revision['payload'];lines=[json.loads(x['canonicalRowBytes']) for x in m['allLines']];refs=[json.loads(x['canonicalRowBytes']) for x in m['allReferences']]
 assert body==m['decodedBody']==r['request']['intent']['bodies'][role]
 assert digest(body)==revision['content_digest'] and draft['current_revision_id']==revision['id'] and revision['draft_id']==draft['id']
 assert m['draftObservation']=={'id':draft['id'],'expectedVersion':'1'} and draft['creator_id']==r['review']['authorId']
 assert revision['schema_revision_id']==schema['id'] and revision['command_revision_id']==command['id']
 assert schema['schema_digest']==digest(schema['schema_document'])
 assert command['request_schema_id'] in registry and command['response_schema_id'] in registry and command['event_schema_id'] in registry
 for line in lines:assert line['draft_revision_id']==revision['id'] and digest(line['line_payload'])==line['line_digest']
 ordered=sorted(lines,key=lambda x:x['line_no'])
 if role=='spec':assert [x['line_payload'] for x in ordered]==body['parameters']
 if role in ('route','bom'):
  key='steps' if role=='route' else 'lines';assert [dict(clientLineKey=x['client_line_key'],**x['line_payload']) for x in ordered]==body[key]
 if role=='quality':
  groups=[]
  for group in ordered:
   if group['line_kind']!='quality_group':continue
   children=[dict(clientLineKey=x['client_line_key'],**x['line_payload']) for x in ordered if x['parent_line_id']==group['id']]
   groups.append(dict(clientGroupKey=group['client_line_key'],**group['line_payload'],standards=children))
  assert groups==body['groups']
 evidence={x['referenceRowId']:x for x in r['referenceEvidence'][role]};assert len(refs)==len(evidence)
 for ref in refs:
  mapping=evidence[ref['id']];value=body
  for key in ref['reference_path'].split('/')[1:]:value=value[int(key)] if isinstance(value,list) else value[key]
  subject=subjects[ref['subject_id']];assert subject['subject_kind']==mapping['targetKind'] and subject['object_id']==(value['id'] if isinstance(value,dict) else value)
  if ref['reference_mode']=='cas':assert ref['expected_version']==value['expectedVersion']
  if ref['reference_mode']=='content':
   assert ref['content_digest']==mapping['sourceEvidence']['contentDigest']
   if mapping['sourceEvidence']['profile']=='quality_method_actual.local.1':assert ref['content_schema_revision_id'] in registry
   else:
    document=producerDocuments[mapping['materialRevisionId']];producerSchema=next(x for x in document['registry']['schemaRows'] if x['id']==ref['content_schema_revision_id']);assert producerSchema['contentDigest']==digest(producerSchema['content']);assert ref['content_schema_revision_id']==document['issuance']['schemaRevisionId']
    assert digest(document['body'])==document['contentDigest']==ref['content_digest']
  source=mapping['sourceEvidence']
  if source['profile']=='quality_method_actual.local.1':
   q=source['sourceQualification'];consumer=registry[source['consumerObservationSchemaId']];assert consumer['schema_digest']==q['schemaDigest']==digest(q['bodySchema'])
   assert consumer['schema_document']==q['bodySchema'] and q['contentDigest']==source['contentDigest']
   if 'original' in q['proof']:
    original=q['proof']['original'];assert digest(original['body'])==q['contentDigest'];assert [x['command'] for x in q['proof']['records']]==['local.quality-method.source.draft','local.quality-method.source.review','local.quality-method.source.issue'];assert 'id' not in original['review']
 members[role]={'draft':draft,'revision':revision,'body':body,'refs':len(refs)}
assert members['spec']['body']['spec']=={'id':r['productSpecSource']['row']['id'],'expectedVersion':r['productSpecSource']['row']['row_version']}
assert members['route']['body']['specDraft']=={'id':members['spec']['draft']['id'],'expectedVersion':'1'}
assert members['bom']['body']['routeDraft']=={'id':members['route']['draft']['id'],'expectedVersion':'1'}
assert members['quality']['body']['specBinding']['specDraft']==members['route']['body']['specDraft']
assert members['quality']['body']['routeBinding']['routeDraft']==members['bom']['body']['routeDraft']
assert r['request']['intent']['originalNative']['productSpecObservation']['expectedVersion']=='9007199254740993'
result={'passed':True,'cohortId':r['response']['result']['cohortId'],'recordUncompressedBytes':len(raw),'recordGzipSha256':hashlib.sha256((p/'模型实际四稿采用原记录.json.gz').read_bytes()).hexdigest(),'roles':{k:{'draftId':v['draft']['id'],'revisionId':v['revision']['id'],'references':v['refs']} for k,v in members.items()},'totalReferences':sum(v['refs'] for v in members.values()),'scope':'独立Python核原记录摘要、物理行、全部引用、父链、独审及消费方新格式；非浏览器采用或发布验收'}
(p/'模型采用原记录独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False))

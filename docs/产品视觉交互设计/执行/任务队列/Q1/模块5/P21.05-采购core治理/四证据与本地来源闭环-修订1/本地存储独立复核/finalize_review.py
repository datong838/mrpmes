from pathlib import Path
import json,hashlib,re,sys
P=Path(__file__).resolve().parent;R=next(p for p in P.parents if(p/'HANDOFF.md').exists());S=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalEvidenceStore.js';load=lambda p:json.loads(p.read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
FINAL='5b56cbdec8ab954fd6c3809ef1eb809f37806a920c7249a7609d4577d42d673c';assert sha(S.read_bytes())==FINAL
names={'mechanics':'independent-store-run-e7902f65-4275-4b73-85fe-d2d235d164a3.json','journalRepair':'journal-accumulation-b61895d6-e969-4a03-89fa-152e0d4b71b4.json','paging':'lifecycle-paging-b546e9d2-5e08-40cc-83b6-a320ce2f1ce8.json','firstRed':'journal-accumulation-04310455-cf62-44bb-8b36-8557ae4d24c5.json'};d={k:load(P/v)for k,v in names.items()};m,j,p,f=[d[k]for k in ['mechanics','journalRepair','paging','firstRed']]
assert all(d[k]['sourceSHA256']==FINAL for k in ['mechanics','journalRepair','paging'])
assert m['matched']==37 and m['failed']==0
assert j['acceptedOwnerOpenCloseCycles']==4000 and j['firstFailure']is None and j['originalsStillReadableAfterBoundary']=='available'and len(j['lastSuccessfulActualJournal']['events'])==8008
assert len(p['checks'])==25 and all(x['passed']for x in p['checks'])and p['matched']is True and len(p['completeActualJournal']['events'])==8009 and p['allPagedEventCanonicalSHA256']==p['completeJournalEventCanonicalSHA256']
assert f['acceptedOwnerOpenCloseCycles']==3000 and f['firstFailure']['message']=='规范JSON超过2MiB'and f['sourceSHA256']=='abc3d1e4ce98071e6340e8ea9d769cc88f8e401141e0dcb70b5721a3dec0291c'
for k in ['mechanics','journalRepair','paging']:
 script={'mechanics':'independent_store_probes.mjs','journalRepair':'journal_accumulation_probe.mjs','paging':'lifecycle_paging_probe.mjs'}[k];assert d[k]['scriptSHA256']==sha((P/script).read_bytes()),('current tool/source pin mismatch',k)
for h in [FINAL,f['sourceSHA256']]:assert sha((P/('source-coreLocalEvidenceStore.js-'+h+'.txt')).read_bytes())==h
byte_records=0
UUID=re.compile(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}')
def scan(x):
 global byte_records
 if isinstance(x,dict):
  if 'bodyBytes'in x and isinstance(x.get('original'),dict):
   assert sha(x['bodyBytes'].encode())==x['original']['contentDigest'];assert UUID.fullmatch(x['original']['id']);assert UUID.fullmatch(x['original']['contentSchemaRevisionId']);byte_records+=1
  if isinstance(x.get('schemas'),list):
   ids=[]
   for schema in x['schemas']:
    text=json.dumps(schema['schema'],ensure_ascii=False,sort_keys=True,separators=(',',':'));assert sha(text.encode())==schema['schemaDigest'];ids.append(schema['contentSchemaRevisionId'])
   assert len(ids)==len(set(ids))==4 and all(UUID.fullmatch(v)for v in ids)
  for v in x.values():scan(v)
 elif isinstance(x,list):
  for v in x:scan(v)
for x in d.values():scan(x)
x={'scope':'actual local opaque store, test-only private capture/inspection schemas and controlled dependencies, not actual four purchase bodies/59-source/WU/report/enterprise issuer','finalStoreSourceSHA256':FINAL,'selectedEvidence':{k:{'file':v,'sha256':sha((P/v).read_bytes())}for k,v in names.items()},'mechanics37Passed':True,'journal4000Cycles8008ActualEventsPassed':True,'paging25Checks8009ActualEventsExact':True,'fullByteDigestRecordsIndependentlyRechecked':byte_records,'originalJournalRedPreserved':True,'realFourBodyConsumerQualified':False,'source59Complete':False,'writerQualified':False,'enterpriseIssuerQualified':False}
text=json.dumps(x,ensure_ascii=False,indent=2)+'\n';out=P/'最终有限结论与源稳定.json'
if '--check'in sys.argv:assert out.read_text()==text
else:out.write_text(text)
print(json.dumps({'finalSourceSHA256':FINAL,'37':True,'journal8008':True,'paging8009':True,'fullByteRecords':byte_records},ensure_ascii=False))

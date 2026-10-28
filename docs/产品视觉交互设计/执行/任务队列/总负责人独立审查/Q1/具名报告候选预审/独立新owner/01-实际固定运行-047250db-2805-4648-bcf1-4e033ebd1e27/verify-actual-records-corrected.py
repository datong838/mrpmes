from pathlib import Path
import json,hashlib
out=Path(__file__).parent
result=json.loads((out/'actual-independent-result.json').read_text());assert result.get('error') is None
nodes=json.loads((out.parent.parent/'独立预读/01-准确表与自然唯一节点.json').read_text())['nodes'];initial=result['artifacts']['initial'];tables=initial['state']['rows'];checks=[]
for table,rows in tables.items():
 definition=nodes[table]['definition'];columns=definition['columns'];expected={x['name']for x in columns}
 for row in rows:
  assert set(row)==expected,(table,expected-set(row),set(row)-expected)
  assert all(row[x['name']] is not None or x['nullable'] for x in columns)
 for unique in definition.get('unique',[]):
  values=[tuple(json.dumps(row[k],sort_keys=True)for k in unique)for row in rows]
  assert len(values)==len(set(values)),(table,unique)
 checks.append({'table':table,'rows':len(rows),'columns':len(expected),'fullColumnsAndNonNull':True,'declaredNaturalUniquesNoDuplicates':True})
report=tables['draft_validation_report'][0];ds=tables['draft_validation_dependency_set'][0];snap=tables['draft_dependency_snapshot'][0];receipt=tables['command_receipt'][0];docs={x['id']:x for x in tables['document']};revs={x['id']:x for x in tables['document_revision']}
assert report['receipt_id']==receipt['id']==initial['history']['response']['receipt']['receiptId'];assert report['dependency_snapshot_id']==snap['id'];assert ds['report_id']==report['id'];assert report['draft_revision_id']==snap['draft_revision_id']==ds['parameters']['draftRevisionId'];assert report['draft_id']==ds['parameters']['draftId'];assert report['command_revision_id']==ds['command_revision_id'];assert receipt['idempotency_key']==initial['request']['idempotencyKey']
for role,doc in initial['originals'].items():
 ref=doc['original'];row=revs[ref['id']];assert row['document_id'] in docs;assert hashlib.sha256(doc['bodyBytes'].encode()).hexdigest()==row['sha256']==ref['contentDigest'];assert int(row['byte_size'])==len(doc['bodyBytes'].encode())
# Independent original payload relations, without inventing any native parent rows.
transport=initial['originals']['transport']['body'];execution=initial['originals']['execution']['body'];logical=initial['originals']['logical']['body'];assert transport['idempotencyKey']==initial['request']['idempotencyKey'];assert execution['actualNativeRequest']==initial['request'];assert execution['frozenIntentRef']==transport['intentRef'];assert initial['originals']['intent']['body']['logicalRequest']==logical
before=json.loads((out/'before-load.json').read_text());after=json.loads((out/'after-load.json').read_text());assert len(before['files'])==len(after['files'])==64 and after['actualFrozenGraphStable'];assert all(x['beforeSHA']==x['expected']for x in before['files']);assert all(x['afterSHA']==x['expected']for x in after['files']);loads=[json.loads(x)for x in(out/'loaded-files.jsonl').read_text().splitlines()];assert len(loads)==len({x['canonical']for x in loads});assert any(x['sha256']=='e77fffbdebc826f1e248cb8f0d8122b7a8b9620b9e6d1ef9c54ec0ab7e6faddc'for x in loads)
summary={'scope':'independent actual nine-table column/non-null/natural-unique and inner-parent/doc-byte consistency; not all native external FKs/SQL checks','tables':checks,'typedOriginalCount':len(initial['originals']),'allOriginalByteDigestsAndDocParentsMatch':True,'aggregateCount':1,'knownMemberCount':1,'eightInternalChecksRetained':True,'sourceGraph':{'fixedBeforeAfter':64,'actualLoads':len(loads),'singleInstanceAllLoaded':True,'stable':True},'oldInflightProductRed':result['artifacts']['oldInflightFirstRed'],'successfulIncrementGroups':len(result['checks']),'oneReportOnlyAfterTwoRefusals':len(result['artifacts']['final']['state']['rows']['draft_validation_report'])}
(out/'02-独立实际表父与加载复核.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps({'nineTables':len(checks),'actualLoads':len(loads),'checks':len(result['checks']),'oldInflightRed':summary['oldInflightProductRed']['observedRed']}))

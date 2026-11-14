# coding: utf-8
from pathlib import Path
import hashlib,json,sys,uuid,ast
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
D=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
load=lambda p:json.loads(p.read_text())
expected='443c9acdd16ec2f08c5b6ebeb5f45416723bef5a966f69bce2291e05fdee90ae'
assert sha(D/'coreLocalAuthorityIdentity.js')==expected
catalog=load(D/'coreLocalAuthorityIdentityCatalog.json')
for p,h in catalog['sourcePins'].items():assert sha(ROOT/p)==h
model=load(ROOT/next(iter(catalog['sourcePins'])))
for table,entry in catalog['tables'].items():
 index=int(entry['pointer'].split('/')[-1]);assert model['tables'][index]==entry['definition'];assert model['tables'][index]['name']==table
current_files=[('identity-independent-589285eb-709b-4f5d-85f8-0aff35ebef41.json',4),('identity-boundary-f29cef62-e43d-4cf2-9137-c2fe15a7f285.json',39),('identity-repair-replay-2eb44dee-be8a-400a-95f4-5bb5883260ec.json',15)]
for name,count in current_files:
 r=load(HERE/name);assert r['sourceSHA256']==expected;assert r['red']==0
 checks=r.get('cases',r.get('results'));assert len(checks)==count;assert all(c['matched']for c in checks)
script_files=['identity_independent_probes.mjs','identity_boundary_probes.mjs','identity_repair_replay.mjs']
for (name,_),script in zip(current_files,script_files):assert load(HERE/name)['scriptSHA256']==sha(HERE/script)
first=load(HERE/'identity-independent-1161a4a2-1b80-44b0-9843-c09080e6dfc3.json');assert first['red']==3
assert load(HERE/'identity-clock-lifecycle-1e3fb024-e6b3-40ff-bf57-3496726eb033.json')['red']==2
assert load(HERE/'identity-boundary-65d79722-a94a-425a-8e14-1c451cab27ff.json')['red']==1
public=load(HERE/'public-crypto-verification-443.json');assert public['sourceSHA256']==expected and public['rootSignatureVerified']and public['intentDigestVerified'];assert len(public['owners'])==2
assert public['scriptSHA256']==sha(HERE/'verify_identity_public_crypto.mjs')
assert public['inputSHA256']==sha(HERE/public['input'])
# Recompute full PK/UNIQUE/FK tuples independently from the actual public
# installed11 rows and selected161 definitions, not the author's checked count.
installed=load(HERE/current_files[0][0])['results'][0]['audit']['rows']
assert set(installed)==set(catalog['tables'])and sum(map(len,installed.values()))==11
def normal(table,column,value):
 typ=next(c['type']for c in catalog['tables'][table]['definition']['columns']if c['name']==column)
 return str(uuid.UUID(value))if value is not None and typ=='uuid'else value
def tuple_of(table,columns,row):return tuple(normal(table,c,row[c])for c in columns)
fk_witnesses=[];unique_groups=0;check_instances=0
for table,rows in installed.items():
 definition=catalog['tables'][table]['definition']
 for row in rows:
  assert set(row)=={c['name']for c in definition['columns']}
  assert all(c['nullable']or row[c['name']]is not None for c in definition['columns'])
  for check in definition['check_constraints']:
   expression=check['expression'];check_instances+=1
   if expression in ('lifecycle_version>0','row_version >= 1','version>0'):
    column={'lifecycle_version>0':'lifecycle_version','row_version >= 1':'row_version','version>0':'version'}[expression];assert int(row[column])>0
   elif expression=='revision_no > 0':assert type(row['revision_no'])is int and row['revision_no']>0
   elif expression=="base_salary <> 'NaN'::numeric":assert row['base_salary']is None or row['base_salary']!='NaN'
   elif expression.startswith('status IN ('):assert row['status']in ast.literal_eval(expression[len('status IN '):])
   else:raise AssertionError('original CHECK not independently implemented: '+expression)
 for columns in [definition['primary_key'],*definition['unique']]:
  unique_groups+=1;tuples=[tuple_of(table,columns,row)for row in rows if all(row[c]is not None for c in columns)];assert len(tuples)==len(set(tuples))
 assert not definition.get('partial_unique_indexes')and not definition.get('nulls_not_distinct_uniques'),'explicitly unimplemented extra uniqueness'
 for row in rows:
  for fk in definition['foreign_keys']:
   if any(row[c]is None for c in fk['columns']):continue
   left=tuple_of(table,fk['columns'],row);parents=[parent for parent in installed[fk['target']]if left==tuple_of(fk['target'],fk['target_columns'],parent)];assert len(parents)==1
   fk_witnesses.append({'table':table,'rowId':row['id'],'columns':fk['columns'],'sourceTuple':left,'target':fk['target'],'targetColumns':fk['target_columns'],'actualParentId':parents[0]['id']})
extra=['coreLocalAuthorityIdentity.js','coreLocalAuthorityIdentityCatalog.json','buildLocalAuthorityIdentityCatalog.mjs','corePurchaseCodec.js','localDigest.js']
source_pins={str((D/n).relative_to(ROOT)):sha(D/n)for n in extra}
source_pins.update(catalog['sourcePins']);calendar=ROOT/'docs/产品视觉交互设计/交互原型/src/shared/calendarTime.js';source_pins[str(calendar.relative_to(ROOT))]=sha(calendar)
index=HERE/'独立复核全部SHA.json'
files={p.name:sha(p)for p in sorted(HERE.iterdir())if p.is_file()and p!=index}
report={'scope':'Identity setup only; six original semantic reds preserved/repaired. No auth416 genesis/business grant/enterprise trust claims.','finalSourceSHA256':expected,'sourcePins':source_pins,'currentIndependentRecords':58,'substantiveControls':56,'unreachableOldClockDiagnostics':2,'currentRed':0,'firstRedCount':6,'independentActual11RowClosure':{'originalTables':8,'actualRows':11,'pkAndUniqueGroups':unique_groups,'actualCHECKInstances':check_instances,'nonNullFKTuples':len(fk_witnesses),'fkWitnesses':fk_witnesses,'notGenericSQLCHECKEngine':True},'payloadFiles':len(files),'files':files,'nodeVersion':'v24.19.0','privateKeysWritten':False,'auth416GenesisExecuted':False,'localSimulationOnly':True,'enterpriseOwnershipVerified':False,'productionExecutionAuthorized':False}
text=json.dumps(report,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert index.read_text()==text
else:index.write_text(text)
print(json.dumps({'files':len(files),'currentRecords':58,'substantiveControls':56,'untriggeredDiagnostics':2,'currentRed':0,'manifestSHA256':sha(index)},ensure_ascii=False))

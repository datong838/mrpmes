import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Resource,Registry
N=Path(__file__).parent;ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');S=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';a=json.loads((N/'platform-identity-actual-installed-at.json').read_text());assert a['error'] is None and a['stable'] and len(a['checks'])==15
row=json.loads((S/'corePurchaseSubmit161Rows.schema.json').read_text());model=json.loads((ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());reg=Registry().with_resource(row['$id'],Resource.from_contents(row));rows=a['original']['observation']['rows'];checks=[]
for r in rows:
 Draft202012Validator({'$ref':row['$id']+'#/$defs/'+r['table']},registry=reg,format_checker=FormatChecker()).validate(r['row']);checks.append(r['table'])
tables={t['name']:t for t in model['tables']};fk_count=0
for r in rows:
 for fk in tables[r['table']]['foreign_keys']:
  values=[r['row'][k] for k in fk['columns']]
  if any(v is None for v in values):continue
  target=[v['row'] for v in rows if v['table']==fk['target']];assert target and any([v[k] for k in fk['target_columns']]==values for v in target),(r['table'],fk);fk_count+=1
obs=a['original']['observation'];assert len({v['employeeId'] for v in obs['rolePeople'].values()})==3 and len({v['identitySubject'] for v in obs['rolePeople'].values()})==3;assert obs['installerProvenance']['installedAt']<=obs['observedThrough'];assert not obs['historicalActorQualified'];assert not obs['roleGrantProduced']
print(json.dumps({'actualInputSHA256':hashlib.sha256((N/'platform-identity-actual-installed-at.json').read_bytes()).hexdigest(),'actual15Ports':True,'nativeRowsShape':len(checks),'eightTables':len(set(checks)),'internalNonNullForeignKeysChecked':fk_count,'threeDistinctActualLOCALPeople':True,'installTimeExplicitNoHistoricalBackfill':True,'SQLExecuted':False,'roleOrBusinessPrivilege':False},ensure_ascii=False,indent=2))

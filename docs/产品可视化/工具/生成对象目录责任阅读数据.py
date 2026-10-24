#!/usr/bin/env python3
"""Project only explicitly selected directory responsibilities. No schema/DDL mutation."""
from pathlib import Path
import json,hashlib,collections
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化'
state=json.loads((ROOT/'docs/project-memory/10-当前设计状态.json').read_text())
def read(pin):
 raw=(ROOT/pin['path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==pin['sha256'],pin['path']
 node=json.loads(raw)
 for key in pin.get('pointer','').split('/')[1:]:node=node[key.replace('~1','/').replace('~0','~')] if isinstance(node,dict) else node[int(key)]
 return node
modelPin=state['working_model'];model=read(modelPin);adoptionPin=state[state['current_domain_source_override_key']];adoption=read(adoptionPin);choice=adoption['currentDirectorySourceAndWriters'];directory=read(choice['fullDefinition']);matrixPin=choice['exactTypeRegistrationAnd27References'];matrix=read(matrixPin)
assert directory['name']=='business_subject' and len(directory['columns'])==6 and len(directory['foreign_keys'])==1 and directory['foreign_keys'][0]['target']=='tenant'
rows=matrix['typedRegistrationMap'];assert len(rows)==390 and len({r['subjectKind'] for r in rows})==390
by={t['name']:(i,t) for i,t in enumerate(model['tables'])};common={}
for key in ['registeredLifecycle','unregisteredCleanup','concurrentReferenceWriter','orphanControlLimit']:
 vals={r[key] for r in rows};assert len(vals)==1;common[key]=next(iter(vals))
entities=[]
for i,row in enumerate(rows):
 assert row['notDatabaseDynamicForeignKey'] is True
 ti,t=by[row['targetTable']];assert row['targetObjectColumn'] in {c['name'] for c in t['columns']} and 'tenant_id' in {c['name'] for c in t['columns']}
 entities.append({'kind':row['subjectKind'],'table':t['name'],'title':t.get('title',t['name']),'domain':t.get('domain','原模型未单列领域'),'grain':t.get('grain','原模型未单列粒度'),'targetObjectColumn':row['targetObjectColumn'],'registrationPredicate':row['registrationPredicate'],'source':{**matrixPin,'pointer':'/typedRegistrationMap/'+str(i)},'currentTableSource':{**modelPin,'pointer':'/tables/'+str(ti)},'currentDeletionPolicy':t.get('deletion_policy'),'currentMutationPolicy':t.get('mutation_policy')})
references=[]
for ti,t in enumerate(model['tables']):
 for fi,fk in enumerate(t['foreign_keys']):
  if fk['target']!='business_subject':continue
  targets=fk['target_columns'];strength='identity' if targets==['tenant_id','id'] else 'kind' if targets==['tenant_id','id','subject_kind'] else 'typed_value' if targets==['tenant_id','id','subject_kind','object_id'] else None
  assert strength is not None,targets
  references.append({'owner':t['name'],'title':t['title'],'columns':fk['columns'],'targetColumns':targets,'foreignKey':fk,'strength':strength,'source':{**modelPin,'pointer':f'/tables/{ti}/foreign_keys/{fi}'}})
counts=dict(collections.Counter(r['strength'] for r in references));assert counts=={'identity':56,'kind':2,'typed_value':25},counts
out={'revision':'VIS-0001','scope':'六列目录现行明确选择的登记/存在性责任阅读；非动态数据库FK、运行注册或全部语义已读','modelSource':modelPin,'adoptionSource':{**adoptionPin,'pointer':'/currentDirectorySourceAndWriters'},'matrixSource':matrixPin,'directorySource':choice['fullDefinition'],'directoryColumns':directory['columns'],'responsibilities':choice,'common':common,'entities':entities,'references':references,'referenceCounts':counts,'manualSemanticReviewComplete':False}
for p in [V/'数据/对象目录责任阅读.json',V/'原型/public/data/directory-guides.json']:p.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'entities':len(entities),'references':len(references),'counts':counts},ensure_ascii=False))

from pathlib import Path
import json,csv,re,collections,hashlib
r=Path(__file__).resolve().parents[3]
selection=json.loads((r/'docs/project-memory/10-当前设计状态.json').read_text())['working_model']
assert selection['version']=='161-integrated516','本提案只核明确选择的161，其他候选须重新审阅'
mp=r/selection['path'];assert hashlib.sha256(mp.read_bytes()).hexdigest()==selection['sha256']
base=mp.parent;rp=base/'911表当前有效分区路由与时间键总表.csv'
m=json.loads(mp.read_text());tables=m['tables'];by={x['name']:x for x in tables}
incoming=collections.Counter(f['target'] for t in tables for f in t.get('foreign_keys',[]))
with rp.open(encoding='utf-8-sig') as f:rows=list(csv.DictReader(f))
issues=[];keys=[];part=[]
for i,row in enumerate(rows):
 t=by[row['table']]
 uc=sum(len(t.get(k,[]) or []) for k in ['unique','nulls_not_distinct_uniques','partial_unique_indexes'])
 a=re.search(r'及(\d+)个普通/NULL/部分唯一',row['reason']);b=re.search(r'、(\d+)个入向引用',row['reason']);fields=[]
 if a and int(a[1])!=uc:fields.append('unique_count')
 if b and int(b[1])!=incoming[t['name']]:fields.append('incoming_fk_count')
 if fields:issues.append({'csvDataRow':i+1,'table':t['name'],'fields':fields,
 'statedUnique':int(a[1]) if a else None,'actualDeclaredUnique':uc,
 'statedIncoming':int(b[1]) if b else None,'actualIncomingFK':incoming[t['name']],'reason':row['reason']})
 pk=[x.strip() for x in row['primaryKey'].split(',') if x.strip()]
 if pk!=t.get('primary_key',[]):keys.append(t['name'])
 pc=[x.strip() for x in row['partitionKeys'].split(',') if x.strip()]
 expected=(t.get('partition') or {}).get('columns',[])
 if pc!=expected:part.append({'table':t['name'],'csv':pc,'model':expected})
d={'sources':[{'path':str(p.relative_to(r)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [mp,rp]],
 'routingRows':len(rows),'summaryCountDifferences':issues,'primaryKeyDifferences':keys,
 'partitionKeyDifferences':part,'limits':'机器比对计数及键布局，不是911表业务语义/SQL或Schema运行验收'}
d.update({'id':'VIS-DB-0002','status':'pending_user_review_not_adopted',
 'kind':'derived_summary_count_drift','currentModelChanged':False,
 'proposal':'仅建议复核并刷新路由理由中的声明计数，保放置决定、主键/分区键与模型；未应用此提案',
 'countBasis':'unique＋nulls_not_distinct_uniques＋partial_unique_indexes按声明项计，不计PK或推物理索引；入向FK逐真实声明不按目标去重',
 'summary':{'rows':len(rows),'unionRows':len(issues),
 'uniqueRows':sum('unique_count' in x['fields'] for x in issues),
 'incomingRows':sum('incoming_fk_count' in x['fields'] for x in issues),
 'primaryKeyDifferences':len(keys),'partitionKeyDifferences':len(part)}})
output=r/'docs/产品可视化/方案差异/路由摘要计数差异提案.json'
output.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print({'rows':len(rows),'reasonCountDifferences':len(issues),
 'uniqueCountDifferences':sum('unique_count' in x['fields'] for x in issues),
 'incomingCountDifferences':sum('incoming_fk_count' in x['fields'] for x in issues),
 'primaryKeyDifferences':len(keys),'partitionKeyDifferences':len(part)})
print('key examples',keys[:8]);print('partition examples',part[:4])

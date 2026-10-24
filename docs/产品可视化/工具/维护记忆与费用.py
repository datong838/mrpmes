#!/usr/bin/env python3
"""Register this isolated deliverable and refresh explicit current-thread usage once."""
from pathlib import Path
import csv,json,hashlib,re,datetime,runpy
from decimal import Decimal
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化';M=ROOT/'docs/project-memory'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def update_registry(filename,idfield,pathfield,prefix):
 p=M/filename
 with p.open(encoding='utf-8-sig',newline='')as f:reader=csv.DictReader(f);fields=reader.fieldnames;rows=list(reader)
 existing={r[pathfield]:r for r in rows};maxid=max((int(re.search(r'(\d+)$',r[idfield]).group(1)) for r in rows if re.search(r'(\d+)$',r[idfield])),default=0)
 for file in sorted(V.rglob('*')):
  if not file.is_file() or any(x in file.parts for x in ['node_modules','dist','.vite','.git','__pycache__']):continue
  if filename.startswith('04') and file.suffix not in ['.md','.html']:continue
  rel=file.relative_to(ROOT).as_posix();row=existing.get(rel)
  if row is None:
   maxid+=1;row={k:'' for k in fields};row[idfield]=prefix+str(maxid).zfill(5 if idfield=='asset_id' else 4);row[pathfield]=rel;row['登记日期']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
   if idfield=='doc_id':row.update({'资料类型':'产品可视化/评审原型','资料族候选':'新MES产品可视化','主题':file.stem,'文档角色':'可视化建设/原型/验证','设计或采纳状态':'用户授权制作；非正式MES实现','阅读状态':'按VIS检查点实际范围；不冒全业务深读','范围说明':'VIS-0001独立目录；准确源和逐项状态沿台账'})
   else:row.update({'资产角色':'产品可视化源或派生数据','扩展名':file.suffix or '(无后缀)','用途及执行边界':'本地评审原型/源展开/核查；不执行MES业务或数据库','阅读状态':'机器源展开与实际语义阅读分列'})
   rows.append(row);existing[rel]=row
  row['sha256']=digest(file)
  if '字节数' in row:row['字节数']=str(file.stat().st_size)
 with p.open('w',encoding='utf-8-sig',newline='')as f:w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
 return len([r for r in rows if r[pathfield].startswith('docs/产品可视化/')])
# Explicit current chat only; preserve the historical four-log accounting and goal snapshot as separate scopes.
ledger=ROOT/'docs/dbmodule/对话Token与非缓存市场价记录.json';d=json.loads(ledger.read_text());thread='01a15dd9-9d55-7653-956d-33998aa41131';logs=list((Path.home()/'.codex/sessions').glob('2026/10/21/*'+thread+'.jsonl'))
if logs:
 log=logs[0];usage=None;cutoff=None;model=None
 with log.open()as f:
  for line in f:
   try:x=json.loads(line)
   except json.JSONDecodeError:continue
   p=x.get('payload',{})
   if p.get('type')=='token_count' and p.get('info',{}).get('total_token_usage'):
    usage=p['info']['total_token_usage'];cutoff=x.get('timestamp')
 if usage:
  inp=Decimal(str(usage.get('input_tokens',0)));out=Decimal(str(usage.get('output_tokens',0)));priceIn=Decimal(str(d['input_usd_per_million']));priceOut=Decimal(str(d['output_usd_per_million']));cost=(inp*priceIn+out*priceOut)/Decimal(1000000)
  record={'threadId':thread,'sourceLog':str(log),'cutoffUtc':cutoff,'usage':usage,'referenceInputUsdPerMillion':str(priceIn),'referenceOutputUsdPerMillion':str(priceOut),'referenceUsd':str(cost),'basis':'本新对话最后可证累计一次；全input非缓存历史参考价，output含推理不重复；非实际账单','scope':'当前接手对话含前序阅读/导航维护和VIS建设，非本goal独占用量；不与旧四日志或目标计量重复相加'}
  d['visualization_thread_usage']=record;ledger.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
  md=ledger.with_suffix('.md');text=md.read_text();start='<!-- VIS-CURRENT-USAGE-START -->';end='<!-- VIS-CURRENT-USAGE-END -->';section=f'''{start}
## 当前接手与产品可视化对话用量

当前对话 `{thread}`，截至 **{cutoff} UTC**（取本地最后可证累计一次）：输入 **{int(inp):,}**，输出 **{int(out):,}**，总token **{usage.get('total_tokens',int(inp+out)):,}**；沿原台账历史参考单价，非缓存参考 **USD {cost}**。

范围含本对话前序阅读和导航维护，不冒本goal独占；缓存已在input、推理已在output，不重复加计。当前累计替换旧截点，不叠加累计快照。旧四日志小计与62,556,233目标完成快照保原口径；不与本条混加成同一账单。未查询新报价，实际费用和未知工具费用仍未确认。
{end}'''
  if start in text:text=text[:text.index(start)]+section+text[text.index(end)+len(end):]
  else:text=text[:text.index('## 目标工具完成计量')]+section+'\n\n'+text[text.index('## 目标工具完成计量'):]
  md.write_text(text)
  print('current usage',usage.get('total_tokens'),'reference USD',cost)
 else:print('No verifiable cumulative token event; cost not invented')
else:print('Current log unavailable; cost not invented')
runpy.run_path(str(V/'工具/记录子agent费用.py'))
progress_path=V/'进度.json';coverage_path=V/'数据/细粒度覆盖台账.json';checks_path=V/'核查/结构与离线渲染.json'
runpy.run_path(str(V/'工具/索引逐动作局部证据.py'),run_name='__main__')
progress=json.loads(progress_path.read_text());coverage=json.loads(coverage_path.read_text())
product_path=V/'原型/public/data/product.json';product=json.loads(product_path.read_text())
checks=json.loads(checks_path.read_text()) if checks_path.exists() else None
# Keep the active VIS entry consistent; preserve the old 23/47-counter summaries once as history.
state_path=M/'10-当前设计状态.json';state=json.loads(state_path.read_text());active=state.get('active_product_visualization')
if active:
 if not active.get('entrySummaryNormalized'):
  active['historicalEntrySummaryBeforeNormalization']={k:active.get(k) for k in ['currentPhase','reading_and_validation','reading_validation','knownDesignFindings']}
  active['historicalEntrySummaryBeforeNormalization']['scope']='旧入口摘要原截点，仅历史；当前阶段与有限验证沿phase/currentPhase和当前证据，不代验收'
  active['entrySummaryNormalized']=True
 active['currentPhase']=progress['phase'];active['phase']=progress['phase']
 count=len(checks['cases']) if checks else None
 validation=(str(count)+'项有限结构/离线渲染；实际浏览器仅按各专项所记局部，不等全语义/全部端面/正式MES验收') if checks else '当前检查结果不可读，不补0或通过'
 active['reading_and_validation']=validation;active['reading_validation']=validation
 existing={issue['id']:issue for issue in active.get('knownDesignFindings',[])};findings=[]
 for issue in progress.get('knownModelIssues',[]):
  row={**existing.get(issue['id'],{}),**issue}
  if not row.get('html') and row.get('proposal'):
   html=Path(row['proposal']).with_suffix('.html')
   if (ROOT/html).is_file():row['html']=html.as_posix()
  findings.append(row)
 active['knownDesignFindings']=findings
 if active.get('checkpoint_history'):active['checkpoint_history']['currentBytes']=(M/'03-跨轮次交接检查点.md').stat().st_size
 state_path.write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n')
workspaces=[]
for index,row in enumerate(coverage['workspaces']):
 review=row.get('objectDetailReview',{})
 workspaces.append({'pageId':row['id'],'name':row['name'],'presentation':review.get('presentation','not_classified'),
  'fullObjectValidated':review.get('fullObjectValidated') is True,'reading':row.get('reading','未记录本轮实际阅读范围'),
  'implementation':row.get('implementation','未记录'),'browserQA':row.get('browserQA','未记录'),
  'browserEvidence':review.get('browserEvidence'),'recordPointer':'/workspaces/'+str(index)})
action_records=[]
for index,row in enumerate(coverage['actions']):
 reviews=[{**review,'recordPointer':f'/actions/{index}/scopedReviews/{i}'} for i,review in enumerate(row.get('scopedReviews',[]))]
 action_records.append({'unit':row['unit'],'av':row['av'],'code':row['code'],'caller':row['caller'],
  'reading':row['reading'],'implementation':row['implementation'],'browserQA':row['browserQA'],
  'pageIds':[page['pageId'] for page in product['pages'] if any(a['unit']==row['unit'] for a in page['actualActions'])],
  'scopedReviews':reviews,'fullActionValidated':row.get('fullActionValidated') is True,'recordPointer':f'/actions/{index}'})
review_types=sorted({review['type'] for row in action_records for review in row['scopedReviews']})
action_counts={'totalUnits':len(action_records),'withScopedRecords':sum(bool(row['scopedReviews']) for row in action_records),
 'partialBrowserUnits':sum(any(review.get('browserPartialRecorded') for review in row['scopedReviews']) for row in action_records),
 'fullValidationRecords':sum(row['fullActionValidated'] for row in action_records),
 'byType':{kind:sum(any(review['type']==kind for review in row['scopedReviews']) for row in action_records) for kind in review_types}}
snapshot={'revision':progress['revision'],'businessBaseline':progress['businessBaseline'],
 'kind':'本地建设台账的阅读快照；不构成运行状态或验收结论','generatedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'phase':progress['phase'],'goalStatus':progress['goalStatus'],'totals':progress['scope'],
 'workspaceCounts':{'partialNative':sum(w['presentation']=='native_partial' for w in workspaces),
  'scenarioSummary':sum(w['presentation']=='selected_scenario_summary' for w in workspaces),
  'unclassified':sum(w['presentation']=='not_classified' for w in workspaces),
  'fullValidated':sum(w['fullObjectValidated'] for w in workspaces)},'workspaces':workspaces,
 'actionRecords':action_records,'actionRecordCounts':action_counts,'scopedActionEvidenceIndex':coverage.get('scopedActionEvidenceIndex'),
 'finiteChecks':{'count':len(checks['cases']),'passed':checks['passed'],'scope':checks['scope']} if checks else None,
 'remaining':progress['remaining'],'knownModelIssues':[
  {**issue,**({'htmlProposal':str(Path(issue['proposal']).with_suffix('.html'))}
   if issue.get('proposal') and (ROOT/Path(issue['proposal']).with_suffix('.html')).is_file() else {})}
  for issue in progress.get('knownModelIssues',[])],'productRuntimeImplemented':False,
 'sources':[{'path':p.relative_to(ROOT).as_posix(),'sha256':digest(p)} for p in [progress_path,coverage_path,checks_path,product_path] if p.exists()]}
snapshot_file=V/'原型/public/data/review-progress.json';snapshot_file.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2)+'\n')
build=V/'原型/dist/client'
if (build/'index.html').exists():
 # Vite copies public data byte-for-byte; refresh this plain JSON without changing bundled code.
 (build/'data/review-progress.json').write_bytes(snapshot_file.read_bytes())
 files=[{'path':p.relative_to(ROOT).as_posix(),'sha256':digest(p),'bytes':p.stat().st_size,'modifiedAtUTC':datetime.datetime.fromtimestamp(p.stat().st_mtime,datetime.timezone.utc).isoformat()} for p in sorted(build.rglob('*')) if p.is_file()]
 copies=[]
 for name in ['product.json','model.json','forms.json','review-progress.json','report-companions.json','result-guides.json','directory-guides.json']:
  current=V/'原型/public/data'/name;built=build/'data'/name
  copies.append({'data':name,'sameAsCurrentPublicData':built.exists() and digest(current)==digest(built)})
 manifest={'revision':'VIS-0001','recordedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'kind':'本地评审前端构建产物清单；散列打包文件通过本清单纳管，不当业务正文','entry':'docs/产品可视化/原型/dist/client/index.html','url':'http://127.0.0.1:8765/产品可视化/原型/dist/client/','files':files,'sourceCopies':copies,'productRuntimeAcceptance':False}
 (V/'核查/本地构建交付清单.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 print('local build files',len(files),'source copies aligned',all(c['sameAsCurrentPublicData'] for c in copies))
print('registered documents',update_registry('04-文档注册表.csv','doc_id','项目相对路径','MDOC-'))
print('registered assets',update_registry('07-原始附件与资产总索引.csv','asset_id','项目相对路径','MAS-'))
# Reading navigation only: provenance and semantic decisions remain explicit human records.
p=M/'05-主题与关系索引.csv'
with p.open(encoding='utf-8-sig',newline='') as f:
 reader=csv.DictReader(f);fields=reader.fieldnames;rows=list(reader)
keys={(r['起点项目相对路径'],r['关系类型'],r['终点项目相对路径']) for r in rows}
last=max((int(r['relation_id'].removeprefix('MREL-VIS-NAV-')) for r in rows if re.fullmatch(r'MREL-VIS-NAV-\d+',r['relation_id'])),default=0)
added=0
for doc in sorted(V.glob('*.md')):
 target=V/'README.md' if doc.name!='README.md' else M/'01-当前任务与范围.md'
 key=(doc.relative_to(ROOT).as_posix(),'review_navigation',target.relative_to(ROOT).as_posix())
 if key in keys:continue
 last+=1;added+=1
 rows.append(dict(zip(fields,[f'MREL-VIS-NAV-{last:03d}',doc.stem,key[0],key[1],key[2],'独立阅读目录关系；语义依据及有限验证范围沿各正文，不冒业务采用','制作中；非MES实现'])))
 keys.add(key)
assert len({r['relation_id'] for r in rows})==len(rows),'关系ID重复'
with p.open('w',encoding='utf-8-sig',newline='') as f:
 writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader();writer.writerows(rows)
print('reading navigation relations added',added)

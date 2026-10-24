#!/usr/bin/env python3
"""Read explicit current choices. Extracted positions are not semantic-reading attestations."""
from pathlib import Path
import json,hashlib,csv,collections
ROOT=Path(__file__).resolve().parents[3]; OUT=ROOT/'docs/产品可视化/数据';PUBLIC=ROOT/'docs/产品可视化/原型/public/data'
OUT.mkdir(exist_ok=True);PUBLIC.mkdir(parents=True,exist_ok=True)
cache={}; source_reads={}
def load(path):
 if path not in cache:
  data=(ROOT/path).read_bytes();cache[path]=json.loads(data);source_reads[path]={'path':path,'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'scope':'结构化文件机器读取；人工语义阅读另记逐项台账'}
 return cache[path]
def pin(path,pointer=''):return {'path':path,'sha256':source_reads[path]['sha256'],'pointer':pointer}
def deref(ref):
 d=load(ref['path'])
 if ref.get('sha256') and ref['sha256']!=source_reads[ref['path']]['sha256']: raise ValueError('source fingerprint mismatch '+ref['path'])
 for t in ref.get('pointer','').strip('/').split('/') if ref.get('pointer') else []:
  t=t.replace('~1','/').replace('~0','~');d=d[int(t)] if isinstance(d,list) else d[t]
 return d
S=load('docs/project-memory/10-当前设计状态.json')
PREF=S[S['current_candidate_product_read_unification_key']];P=deref(PREF)
AREF=S[S['current_candidate_submission_selection_key']];A=deref(AREF)
RREF=S[S['current_rule_design_key']];RULE=deref(RREF)
M=deref(S['working_model']); tables=M['tables']; bytable={t['name']:t for t in tables}
B=load(P['pages'][0]['pin']['path']);cat={p['pageId']:p for p in load(B['pages'][0]['mainPage']['path'])['pages']}
FB=deref(PREF['readBinding']); bind={f['fieldId']:f for f in FB['fields']}
assert len(bind)==len(FB['fields'])==583
bindPositions={f['fieldId']:pin(PREF['readBinding']['path'],'/fields/'+str(i)) for i,f in enumerate(FB['fields'])}
base515=load(A['base515']['path']); base502=load(base515['baseDomainUnits']['path']);
def select_record(doc,path,i,seen=None):
 seen=set() if seen is None else seen
 key=(path,i)
 if key in seen:raise ValueError('selection cycle')
 seen.add(key);row=doc['rows'][i]
 if row.get('localOverridePointer'):
  o=deref({'path':path,'pointer':row['localOverridePointer']});ref=o.get('detailedDesign') or o.get('selectedDetailedDesign')
  return deref(ref),ref
 if row.get('inheritFrom'):
  inherit=row['inheritFrom'];source=inherit['source'];ref=doc[source] if source in doc else None
  if not ref: raise ValueError('unresolved inherit '+source)
  target=load(ref['path']);idx=int(inherit['pointer'].split('/')[-1]);return select_record(target,ref['path'],idx,seen)
 # Some older selected groups are already complete role/transaction records; keep exact source and protocol refs.
 return row,pin(path,'/rows/'+str(i))
records=[]
for i,row in enumerate(A['rows']):
 detail,ref=select_record(A,AREF['path'],i)
 records.append({'unit':row['unitKey'],'av':row['actionVariantKey'],'code':row['commandCode'],'caller':row['callerMode'],'group':row.get('transactionGroup'),'source':ref,'detail':detail,'readingStatus':'机器定位完成；逐项人工语义复核待完成','prototypeStatus':'待制作'})
byunit={r['unit']:r for r in records}
# First-seen names preserve source labels; the current binding overrides historical physical positions.
pages=[]
for p in P['pages']:
 original=cat[p['pageId']];fields=[]
 for field in original['fields']:
  current=bind.get(field['fieldId']); f={**field,**(current or {})};t=bytable.get(f.get('table'));col=next((c for c in t['columns'] if c['name']==f.get('column')),None) if t else None
  if col:f['physicalDescription']=col.get('description','')
  if current:
   assert current['pageId']==p['pageId']
   f['currentPosition']=bindPositions[field['fieldId']]
  fields.append(f)
 pages.append({**p,'fields':fields,'duty':original['originalDuty'],'originalDutySource':{'path':original.get('originalFile',B['pages'][0]['mainPage']['path']),'sha256':original.get('originalSha256',B['pages'][0]['mainPage']['sha256'])},'pageSource':p['pin'],'actualReading':'当前角色与字段目录已机器展开，业务正文按逐页阅读记录核','uiStatus':'待制作','selectedActions':[byunit[a['unit']] for a in p['actualActions'] if a['unit'] in byunit]})
# Authoring modes and exception mechanics are not auto-granted by page visibility.
for t in tables:
 if not t.get('domain'): t['domain']='未标领域（保持原模型）'
route_path=str(Path(S['working_model']['path']).parent/'911表当前有效分区路由与时间键总表.csv')
with (ROOT/route_path).open(encoding='utf-8-sig') as f:routing=list(csv.DictReader(f))
product={'revision':'VIS-0001','businessRevision':S['revision'],'model':S['working_model'],'pages':pages,'entries':A['entries'],'actions':records,'reports':[{**r,'definition':deref(r['pin'])} for r in P['reports']],'libraries':P['libraries'],'roles':B.get('roleViewMapping',[]),'rules':RULE['families'],'additionalAdoptions':P['currentAdditionalAdoptions'],'permission':P['commonPermission517'],'recovery':P['commonRecovery517'],'output':P['commonOutput517'],'knowledge':P['commonKnowledge517'],'typedDirectoryLookups':FB['typedDirectoryLookups'],'source':{'product':PREF,'actions':AREF,'rules':RREF},'readScope':'已按显式选择机器展开，不能据此宣称全部正文语义阅读或原型完成'}
with (ROOT/'docs/project-memory/04-文档注册表.csv').open(encoding='utf-8-sig') as f:product['documentIds']={r['项目相对路径']:r['doc_id'] for r in csv.DictReader(f)}
def dump(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
dump(OUT/'现行产品与准确动作.json',product);dump(PUBLIC/'product.json',product)
model={'version':S['working_model']['version'],'source':S['working_model'],'tables':tables,'routing':routing,'directoryResponsibility':S['working_model']['entityExistenceResponsibility'],'typedDirectoryLookups':FB['typedDirectoryLookups']}
dump(OUT/'161模型展示数据.json',model);dump(PUBLIC/'model.json',model)
dump(OUT/'来源机器读取记录.json',list(source_reads.values()))
coverage={'revision':'VIS-0001','sourceSelection':AREF,'productSelection':PREF,'workspaces':[{'id':p['pageId'],'name':p['name'],'fieldIds':[f['fieldId'] for f in p['fields']],'units':[a['unit'] for a in p['selectedActions']],'source':p['pageSource'],'reading':'定位与机器结构展开；详细语义待按任务实际复读','implementation':'待制作','browserQA':'未执行'} for p in pages],'actions':[{'unit':r['unit'],'av':r['av'],'code':r['code'],'caller':r['caller'],'source':r['source'],'reading':r['readingStatus'],'implementation':'待制作','browserQA':'未执行'} for r in records],'model':{'tables':len(tables),'fields':sum(len(t['columns']) for t in tables),'fks':sum(len(t['foreign_keys']) for t in tables)},'notRuntimeOrEnterpriseAcceptance':True}
previous_path=OUT/'细粒度覆盖台账.json'
if previous_path.exists():
 previous=json.loads(previous_path.read_text())
 if previous.get('productSelection')==PREF:
  for preserved in ['roleViews','terminalReview','scopedActionEvidenceIndex','outputJourneySessionReview']:
   if preserved in previous:coverage[preserved]=previous[preserved]
 for section,key in [('workspaces','id'),('actions','unit')]:
  existing={x[key]:x for x in previous.get(section,[])}
  for item in coverage[section]:
   old=existing.get(item[key])
   if old and old.get('source')==item.get('source'):
    for field in ['reading','implementation','browserQA','readingNotes','prototypeEvidence','verificationEvidence','objectDetailReview','previousImplementationDescription','scopedReviews','fieldPresentationReviews','previousReview','sourceChangedNeedsReview']:
     if field in old:item[field]=old[field]
   elif old:
    item['previousReview']=old;item['sourceChangedNeedsReview']=True
if any(a.get('sourceChangedNeedsReview') and a.get('previousReview',{}).get('scopedReviews') for a in coverage['actions']):
 coverage.pop('scopedActionEvidenceIndex',None)
 coverage['reviewIndexNeedsRebuild']=True
dump(OUT/'细粒度覆盖台账.json',coverage)
assert len(pages)==56 and len(records)==613 and len(A['entries'])==618
assert len(tables)==911 and sum(len(t['columns']) for t in tables)==13852 and sum(len(t['foreign_keys']) for t in tables)==7835
assert len({a['unit'] for p in pages for a in p['selectedActions']})==613
print(json.dumps({'pages':len(pages),'actions':len(records),'fields':sum(len(p['fields']) for p in pages),'sourceFiles':len(source_reads),'unmappedUnits':0,'modelTables':len(tables),'productBytes':(PUBLIC/'product.json').stat().st_size},ensure_ascii=False))

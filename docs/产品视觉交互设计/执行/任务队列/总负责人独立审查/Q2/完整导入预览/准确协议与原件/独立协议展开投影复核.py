# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,csv,io,re,copy
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
out=Path(__file__).resolve().parent;base=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/导入预览原件接续');domain=Path('docs/产品视觉交互设计/交互原型/src/domains/customerDemand');cat=json.loads((domain/'demandImportContractCatalog.json').read_text());index=json.loads((base/'导入预览与公共读取完整原子树.json').read_text());checks=[];pins=[];nodes=[]
def ck(n,v,detail=None):checks.append({'name':n,'pass':bool(v),'detail':detail})
def ptr(j,p):
 for k in p.strip('/').split('/')if p else []:j=j[int(k)]if isinstance(j,list)else j[k.replace('~1','/').replace('~0','~')]
 return j
cache={}
def original(row):
 p=Path(row['path']);b=p.read_bytes();h=hashlib.sha256(b).hexdigest();assert h==row['sha256'],str(p);cache[str(p)]=json.loads(b);pins.append({'path':str(p),'sha256':h,'bytes':len(b)});node=ptr(cache[str(p)],row.get('pointer',''));nodes.append({'path':str(p),'pointer':row.get('pointer',''),'original':node});return node
for row in index['selectionChain']:
 node=original(row)
 if row['pointer'].startswith('/entries/2')or row['pointer']=='/overrides/56':ck(row['path']+row['pointer']+' exact identity',node['actionVariantKey']=='AV458-dfe9751dec222642d2c0'and ('unitKey' not in node or node['unitKey']=='UNIT515-b28352eb36bbbea13c57077f'))
ck('current516 exact Unit/AV tuple',cache[index['selectionChain'][0]['path']]['entries'][2]['unitKey']=='UNIT515-b28352eb36bbbea13c57077f')
for role,row in cat['roles'].items():
 expected=original(row)
 if role=='logicalRequest':
  ck('509 original business uses exact pureBusiness ref',expected['properties']['business']=={'$ref':cat['roles']['pureBusiness']['schema']['$id']})
  expected=copy.deepcopy(expected);expected['properties']['business']=cat['roles']['pureBusiness']['schema']
 ck(role+' original exact or explicit pinned single-ref expansion',expected==row['schema'])
REG=Registry().with_resource(cat['roles']['pureBusiness']['schema']['$id'],Resource.from_contents(cat['roles']['pureBusiness']['schema'],default_specification=DRAFT202012))
old=original(index['exactImportRoles']['historicalLogical428']);now=cat['roles']['logicalRequest']['schema'];ck('428 requires key /509 strictly excludes key', 'idempotencyKey'in old['required']and 'idempotencyKey'not in now['properties']and now['additionalProperties']is False)
fixtures=[]
for p in sorted(base.glob('最终修复后浏览器*原件.json')):
 r=json.loads(p.read_text());fixtures.append(r)
 for role,v in [('pureBusiness',r['input']['pureBusiness']),('logicalRequest',r['input']['logicalRequest']),('nativeRequest',r['input']['nativeRequest']),('nativeResponse',r['nativeResponse']),('nativeBusinessResult',r['nativeResponse']['result'])]:
  issues=[{'path':list(e.path),'message':e.message}for e in Draft202012Validator(cat['roles'][role]['schema'],format_checker=FormatChecker()).iter_errors(v)];ck(p.name+' '+role+' actual original standard projection',not issues,issues)
r=fixtures[0];legacy={'schemaVersion':old['properties']['schemaVersion']['const'],'actionVariantKey':cat['identity']['actionVariantKey'],'commandCode':'demand.importPreview','business':r['input']['pureBusiness'],'idempotencyKey':r['input']['nativeRequest']['idempotencyKey']};ck('derived 428 diagnostic projection with key validates (not actual recorded request)',Draft202012Validator(old,format_checker=FormatChecker(),registry=REG).is_valid(legacy));del legacy['idempotencyKey'];ck('428 rejects omission of original key',not Draft202012Validator(old,registry=REG).is_valid(legacy));wrong=copy.deepcopy(r['input']['logicalRequest']);wrong['idempotencyKey']=r['input']['nativeRequest']['idempotencyKey'];ck('509 rejects key added from428',not Draft202012Validator(now).is_valid(wrong))
for p,row in index['publicQueries'].items():ck(p+' exact current complete query schema',original(row)==row['schema'])
qrows=next(row['schema']['oneOf'][1]for p,row in index['publicQueries'].items()if p.endswith('importBatch.rows.request.schema.json'));ck('public read2 first page max200 and inputSet required',qrows['properties']['pageSize']['maximum']==200 and 'inputSetId'in qrows['required']);nativeRow=cat['roles']['nativeBusinessResult']['schema']['properties']['validationRows'];ck('native rows max500 and four exact statuses',nativeRow['maxItems']==500 and set(nativeRow['items']['properties']['status']['enum'])=={'valid','invalid','duplicate_identical','duplicate_conflict'});ck('native preview R has no public mapping fields',not any(k in cat['roles']['nativeBusinessResult']['schema']['properties']for k in ['inputSetId','snapshotId','resultRevision','actorId','purposeCode']));
large=json.loads((base/'最终修复后浏览器503行失写原键原件.json').read_text());raw=large['local']['sourceFile']['text'];rows=list(csv.DictReader(io.StringIO(raw)));bad=[r['source_key']for r in rows if not re.fullmatch(r'(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?',r['quantity'])or r['quantity']=='0'];ck('independent archived raw503 count and exact tail quantity issue',len(rows)==503 and bad==['PAGE-503']and len({r['source_key']for r in rows})==503)
for name in ['最终修复后浏览器六行复用策略原件.json','最终修复后浏览器六行拒绝策略原件.json']:
 r=json.loads((base/name).read_text());states=[x['status']for x in r['nativeResponse']['result']['validationRows']];ck(name+' exact result counts', {k:states.count(k)for k in set(states)}=={'valid':2,'invalid':2,'duplicate_identical':1,'duplicate_conflict':1})
unique={p['path']:p for p in pins}
for p in unique:
 dest=out/'原字节快照'/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(Path(p).read_bytes())
(out/'实际原Schema节点复核.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n');result={'scope':'exact selected identity/five inner schemas and archived standard projections; no owner/ABA or CSV parser model suite','pass':sum(c['pass']for c in checks),'fail':sum(not c['pass']for c in checks),'checks':checks,'additionalPins':list(unique.values()),'fixtures':len(fixtures),'actualProjectionCount':len(fixtures)*5,'publicBridgeImplemented':False};(out/'独立协议展开投影复核.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'pass':result['pass'],'fail':result['fail'],'fixtures':len(fixtures),'actualProjections':len(fixtures)*5,'failed':[x for x in checks if not x['pass']]},ensure_ascii=False));assert not result['fail']

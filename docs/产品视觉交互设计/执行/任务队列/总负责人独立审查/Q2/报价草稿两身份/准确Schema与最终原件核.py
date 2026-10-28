from pathlib import Path
import json,hashlib,ast,collections,subprocess
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent;B=OUT/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价两身份完整原件接续';DOM=OUT/'固定截点/docs/产品视觉交互设计/交互原型/src/domains/quotation'
HERE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';pins=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
for p in [source,bridge]:assert sha(p.read_bytes())==next(x['sha256'] for x in pins if x['path']==str(p.relative_to(ROOT)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,klass in list(validators._VALIDATORS.items()):
 if klass.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-q2-node-'+version)(validators.extend(klass,{'pattern':node_pattern}))
cat=json.loads((DOM/'quoteDraftContractCatalog.json').read_text());reading=json.loads((B/'quoteDraftReadingCatalog.json').read_text());sourceNodes=[]
for mode,item in cat['identities'].items():
 for role,r in item['roles'].items():
  p=ROOT/r['path'];assert sha(p.read_bytes())==r['sha256'];x=json.loads(p.read_text())
  for k in r['pointer'].strip('/').split('/') if r['pointer'] else []:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
  # Resolved role schemas differ only where refs are expanded by catalog. Preserve actual source pointer and exact source bytes pin, not claim raw unexpanded equality.
  sourceNodes.append({'mode':mode,'role':role,'path':r['path'],'pointer':r['pointer'],'sha256':r['sha256'],'originalNode':x,'resolvedReferenceTrace':r['referenceTrace']})
contentPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/content.quote.schema.json';content=json.loads(contentPath.read_text());records=json.loads((OUT/'独立关键首证.json').read_text())['records'];a=json.loads((B/'浏览器最终修后组3六分支第1版.json').read_text());z=json.loads((B/'浏览器最终修后组3第2版unknown失写核回.json').read_text());restore=json.loads((B/'浏览器最终修后组3来源恢复原件.json').read_text());back=json.loads((B/'浏览器最终修后组3导航回原件.json').read_text());assert z==restore==back
# Dict keys contain no astral keys in these actual records; preserve all values, decimal strings and Unicode without normalization.
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def dh(x):return sha(canonical(x).encode())
assert a['head']['version']=='1' and z['head']['version']=='2';assert z['priorHead']==a['head'];assert z['nativeRequest']['payload']['contentDigest']==a['head']['contentDigest'];assert z['nativeResponse']['result']['contentDigest']==dh(z['head']['body']);assert a['key']!=z['key']
for r in [a,z]:assert r['head']['contentDigest']==dh(r['head']['body']);assert r['localCodec']['requestDigest']==dh({'logical':r['currentLogical'],'idempotencyKey':r['key']});assert all(v is False for v in r['qualification'].values());assert r['head']['body']['actualAuthorEmployeeId']!=r['sourceOriginals']['actorId'];assert len(r['head']['body']['lines'])==6
records += [a,z];checks=[];registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('no external URI '+u)))
for i,r in enumerate(records):
 mode='revise' if r['identity']['command']=='quote.reviseDraft' else 'create';schemas=cat['identities'][mode]['roles']
 for role,value in [('nativeRequest',r['nativeRequest']),('nativeResponse',r['nativeResponse']),('pureBusiness',r['pureBusiness']),('logicalRequest',r['currentLogical']),('content',r['head']['body'])]:
  s=content if role=='content' else schemas[role]['schema'];s={'$schema':'https://json-schema.org/draft/2020-12/schema',**s};cls=validators.validator_for(s,default=None);cls.check_schema(s);errs=list(cls(s,format_checker=FormatChecker(formats=['uuid','date','date-time']),registry=registry).iter_errors(value));assert not errs,(i,role,[(list(e.path),e.message) for e in errs]);checks.append({'record':i,'role':role,'valid':True})
BRIDGE.close();modelPath=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';modelBytes=modelPath.read_bytes();model=json.loads(modelBytes);readDoc=json.loads((B/'独立业务读源结论.json').read_text());selected=[]
for n,r in readDoc['complete161SelectedTables'].items():
 assert sha(modelBytes)==r['sha256'];v=model
 for k in r['pointer'].strip('/').split('/'):v=v[int(k)] if isinstance(v,list) else v[k]
 selected.append({'name':n,'pointer':r['pointer'],'table':v})
(OUT/'所读161完整节点.json').write_text(json.dumps(selected,ensure_ascii=False,indent=2));(OUT/'准确角色原节点.json').write_text(json.dumps(sourceNodes,ensure_ascii=False,indent=2));(OUT/'准确Schema与最终组3独立证据.json').write_text(json.dumps({'result':'pass','recordCount':len(records),'projectionChecks':checks,'standardChecks':len(checks),'nodePatternCalls':BRIDGE.calls,'fullModelSHAOnly':sha(modelBytes),'selectedWholeModelNodes':len(selected),'actualFinalGroup3UniqueKeys':2,'restoredAndReturnedVersion2DeepEqual':True,'actualContentAndRequestDigestsRecomputed':True,'sourceRolePinsVerified':True,'outerRoleIssuerOrBusinessWriterQualified':False},ensure_ascii=False,indent=2));print('standard projections',len(checks),'model nodes',len(selected),'final group3 two unique R all exact')

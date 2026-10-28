from pathlib import Path
import json,hashlib,ast,collections,subprocess
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent;B=OUT/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价同稿审价发布接续';DOM=OUT/'固定截点/docs/产品视觉交互设计/交互原型/src/domains/quotation';HERE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest();toolpins=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(ROOT)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-review-node-'+version)(validators.extend(cls,{'pattern':node_pattern}))
def load(n):return json.loads((B/n).read_text())
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def dh(x):return sha(canon(x).encode())
a=load('最终组5微秒有效期与价窗六行第1版原件.json');z=load('最终组5补齐第2版unknown失写核回原件.json');f1=load('最终组5第1版九待补固定读取.json');f2=load('最终组5第2版待补清零固定读取.json');f3=load('最终组5恢复读显式重核仍原第2版.json');hist=load('最终组5历史读取1不代当前2.json')
assert a['head']['version']=='1' and z['head']['version']=='2' and a['head']['id']==z['head']['id'];assert z['priorHead']==a['head'];assert z['nativeRequest']['payload']['contentDigest']==a['head']['contentDigest'];assert f1['capture']['original']==a;assert f2['capture']['original']==z;assert f3['capture']['original']==z;assert hist['capture']['original']==a and hist['current'] is False
for f in [f1,f2,f3,hist]:
 c=f['capture'];assert c['localBodyDigest']==dh(c['original']['head']['body']);assert c['frameDigest']==dh({k:c[k] for k in ['frame','original','analysis']});assert c['frame']['draftId']==c['original']['head']['id'];assert c['frame']['draftVersion']==c['original']['head']['version'];assert c['frame']['originalKey']==c['original']['key'];assert c['frame']['receiptId']==c['original']['nativeResponse']['receipt']['receiptId']
assert len(f1['capture']['analysis']['issues'])==9;assert len(f1['capture']['analysis']['strictShapeErrors'])==15
for f in [f2,f3]:assert not f['capture']['analysis']['issues'] and not f['capture']['analysis']['strictShapeErrors'];assert f['capture']['analysis']['localEditorialComplete'] is True
cat=json.loads((DOM/'quoteDraftContractCatalog.json').read_text());pc=json.loads((DOM/'quotePublishContractCatalog.json').read_text());checks=[];registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network disallowed '+u)))
def validate(name,s,value,expect=True):
 s={'$schema':'https://json-schema.org/draft/2020-12/schema',**s};cls=validators.validator_for(s,default=None);cls.check_schema(s);errs=list(cls(s,format_checker=FormatChecker(formats=['uuid','date','date-time']),registry=registry).iter_errors(value));assert (not errs)==expect,(name,[(list(e.path),e.message) for e in errs]);checks.append({'name':name,'valid':not errs,'expected':expect})
for mode,r in [('create',a),('revise',z)]:
 assert r['head']['contentDigest']==dh(r['head']['body']);assert r['localCodec']['requestDigest']==dh({'logical':r['currentLogical'],'idempotencyKey':r['key']})
 for role,value in [('nativeRequest',r['nativeRequest']),('nativeResponse',r['nativeResponse']),('pureBusiness',r['pureBusiness']),('logicalRequest',r['currentLogical'])]:validate(mode+' '+role,cat['identities'][mode]['roles'][role]['schema'],value)
payload=pc['roles']['nativeRequest']['schema']['properties']['payload'];shape={**payload,'required':[k for k in payload['required'] if k not in ['quoteDraft','sourceSnapshotDigest']],'properties':{k:v for k,v in payload['properties'].items() if k not in ['quoteDraft','sourceSnapshotDigest']}}
for name,f,valid in [('pending',f1,False),('complete',f2,True),('restored',f3,True)]:
 expected=json.loads(canon(f['capture']['original']['head']['body']));del expected['draftPolicyRevisionId']
 for l in expected['lines']:del l['priceInputState']
 assert f['capture']['analysis']['candidate']==expected;assert 'quoteDraft' not in expected and 'sourceSnapshotDigest' not in expected;validate('editorial comparison '+name,shape,expected,valid)
BRIDGE.close();(OUT/'最终组5原件与有限结构独立首证.json').write_text(json.dumps({'result':'pass','actualNativeOriginalRecords':2,'fixedCapturesChecked':4,'allBodyRequestAndFrameDigestsRecomputed':True,'sameRealDraftIdentityAcrossVersions':True,'version1HistoryNotCurrent':True,'sevenMaterialsNotProducedByThisCheck':True,'comparisonNotFormalPublishB':True,'standardChecks':checks,'nodeECMAPatternCalls':BRIDGE.calls,'scope':'no current formal sourceSnapshotDigest/report/approval/writer issued'},ensure_ascii=False,indent=2));print('actual group5 record/capture digests+11 standard comparisons pass')

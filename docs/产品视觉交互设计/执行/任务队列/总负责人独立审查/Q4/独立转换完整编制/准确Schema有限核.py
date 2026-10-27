from pathlib import Path
import ast,json,hashlib,subprocess,collections
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.04/独立转换完整编制';U=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查';HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();load=lambda p:json.loads(p.read_bytes());pins=load(O/'起点指纹.json')
for x in pins:assert sha(Path(x['path']))==x['sha256'],'source drift stop'
source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';toolPins=[{'path':str(p),'sha256':sha(p)}for p in [source,bridge]]
parsed=ast.parse(source.read_text());nodes=[x for x in parsed.body if isinstance(x,(ast.ClassDef,ast.FunctionDef))and x.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter();retrievals=[]
def deny(uri):retrievals.append(uri);raise RuntimeError('No unpinned retrieve '+uri)
bpath=U/'purchase475/contracts/twenty-one-business-and-result.bundle.schema.json';lpath=U/'protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json';epath=U/'sourcePhase485/contracts/purchase-private-source-execution-phase.schema.json';bundle=load(bpath);logical=load(lpath);execution=load(epath);registry=Registry(retrieve=deny).with_resources((s['$id'],Resource.from_contents(s))for s in [bundle,logical,execution]);base=validators.validator_for(bundle,default=None);assert base is not None;base.check_schema(bundle)
for name,klass in list(validators._VALIDATORS.items()):
 if klass is base:validators.validates('conversion-independent-node-'+name)(validators.extend(klass,{'pattern':node_pattern}))
cls=validators.validator_for(bundle,default=None);fmt=FormatChecker(formats=['uuid','date','date-time']);checks=[];nodesOut={}
def ck(n,b):assert b,n;checks.append({'name':n,'passed':True})
def valid(role,av,value):return not list(cls({'$schema':bundle['$schema'],'$ref':bundle['$id']+'#/$defs/'+role+'.'+av},registry=registry,format_checker=fmt).iter_errors(value))
avs=['AV458-0767402698c0ae1f8abe','AV458-c097ad9f656035d0c24b']
for av in avs:
 for role in ['business','result']:nodesOut['475/'+role+'.'+av]=bundle['$defs'][role+'.'+av]
 for role in ['logical','transport','execution','result','response','event']:nodesOut['477/'+role+'.'+av]=logical['$defs'][role+'.'+av]
 nodesOut['485/execution.'+av]=execution['$defs']['execution.'+av]
bodyNode=bundle['$defs'][bundle['$defs']['business.'+avs[0]]['properties']['body']['$ref'].split('/')[-1]];nodesOut['475/body']=bodyNode;termsNode=bodyNode['properties']['terms'];
if '$ref'in termsNode:termsNode=bundle['$defs'][termsNode['$ref'].split('/')[-1]]
nodesOut['475/terms']=termsNode;ck('正文九字段准确全集',set(bodyNode['properties'])=={'schemaVersion','legalEntityId','siteId','supplierId','orderNo','balanceUomId','plannedInputQuantity','dueOn','terms'});ck('terms准确三字段',set(termsNode['properties'])=={'schemaRevisionId','documentRevisionId','sha256'})
for n in ['实际01-v1完整新稿.json','实际04-v2量与条款完整修订.json','实际10-v3原键只读回.json']:
 rec=load(P/n)['selectedLocalOriginalRecord'];b=rec['material']['business'];av=rec['material']['identity']['av'];ck(n+' 准确475 B通过',valid('business',av,b));ck(n+' local record不是475完整R',not valid('result',av,rec));bad=dict(b);bad['businessDate']='2026-10-28';ck(n+' 外层日期不属于本B',not valid('business',av,bad))
r=load(P/'实际10-v3原键只读回.json')['selectedLocalOriginalRecord'];b=r['material']['business'];av=r['material']['identity']['av']
for name,edit in [('wrong terms 447-style',lambda x:x['body'].update(terms={'id':x['body']['terms']['documentRevisionId'],'contentSchemaRevisionId':x['body']['terms']['schemaRevisionId'],'contentDigest':x['body']['terms']['sha256']})),('orderNo65',lambda x:x['body'].update(orderNo='🙂'*65)),('quantity7',lambda x:x['body'].update(plannedInputQuantity='1.0000001')),('numeric draft version',lambda x:x['draft'].update(expectedVersion=2)),('missing expectedRevisionId',lambda x:x.pop('expectedRevisionId'))]:
 x=json.loads(json.dumps(b));edit(x);ck('原Schema拒 '+name,not valid('business',av,x))
x=json.loads(json.dumps(b));x['body']['orderNo']='🙂'*64;x['body']['plannedInputQuantity']='99999999999999.999999';ck('码点64与大计划原B正控',valid('business',av,x))
BRIDGE.close();assert not retrievals
for x in pins:assert sha(Path(x['path']))==x['sha256'],'source drift stop'
for x in toolPins:assert sha(Path(x['path']))==x['sha256']
(O/'准确契约节点.json').write_text(json.dumps({'sources':[{'path':str(p),'sha256':sha(p)}for p in [bpath,lpath,epath]],'nodes':nodesOut},ensure_ascii=False,indent=2)+'\n');(O/'准确Schema有限结果.json').write_text(json.dumps({'total':len(checks),'checks':checks,'dialect':bundle['$schema'],'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'toolPinsStable':toolPins,'full485ClosureOrWriterProven':False},ensure_ascii=False,indent=2)+'\n');print({'schemaChecks':len(checks),'nodePatternCalls':BRIDGE.calls,'network':len(retrievals)})

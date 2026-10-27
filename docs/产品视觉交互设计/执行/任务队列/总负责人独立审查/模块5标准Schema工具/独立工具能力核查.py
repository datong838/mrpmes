from pathlib import Path
from urllib.parse import unquote,urlparse
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
import ast,hashlib,importlib.metadata,json,platform,subprocess,sys,collections,zipfile
import jsonschema
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent;HERE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';sha=lambda b:hashlib.sha256(b).hexdigest();load=lambda p:json.loads(p.read_text());checks=[]
def test(name,fn):
 try:detail=fn();checks.append({'name':name,'passed':True,'detail':detail})
 except Exception as e:checks.append({'name':name,'passed':False,'error':str(e)[:650]})
def need(v):assert v
provenance=load(HERE/'官方包版本与wheel摘要.json');wheel_results=[]
def package(p):
 dist=importlib.metadata.distribution(p['package']);assert dist.version==p['version'];wheel=Path(provenance['temporaryEnvironment'])/'wheels'/p['wheel'];assert sha(wheel.read_bytes())==p['sha256'];assert urlparse(p['officialMetadataUrl']).hostname=='pypi.org';assert urlparse(p['downloadUrl']).hostname=='files.pythonhosted.org';meta=json.loads(urlopen(p['officialMetadataUrl'],timeout=25).read());official=next(x for x in meta['urls'] if x['filename']==p['wheel']);assert official['digests']['sha256']==p['sha256'];assert official['url']==p['downloadUrl'];count=0
 with zipfile.ZipFile(wheel) as z:
  for name in z.namelist():
   if name.endswith('/')or name.endswith('.dist-info/RECORD'):continue
   actual=Path(dist.locate_file(name));assert actual.is_file(),name;assert actual.read_bytes()==z.read(name),name;count+=1
 return {'package':p['package'],'installedVersion':dist.version,'wheelSha256':p['sha256'],'officialMetadataUrl':p['officialMetadataUrl'],'actualWheelFilesCompared':count,'installPath':str(dist.locate_file(''))}
with ThreadPoolExecutor(max_workers=4) as pool:
 futures=[(p,pool.submit(package,p))for p in provenance['packages']]
 for p,f in futures:
  try:wheel_results.append(f.result());checks.append({'name':'固定官方wheel/实际安装内容 '+p['package'],'passed':True})
  except Exception as e:checks.append({'name':'固定官方wheel/实际安装内容 '+p['package'],'passed':False,'error':str(e)})
test('解释器确在既有tmp且版本固定',lambda:need(sys.prefix==provenance['temporaryEnvironment']+'/venv' and platform.python_version()==provenance['python']))
pip=subprocess.run([sys.executable,'-B','-m','pip','--isolated','check'],capture_output=True,text=True);test('既有隔离环境pip check',lambda:need(pip.returncode==0 and 'No broken requirements found' in pip.stdout))
# Reuse actual AST helper definitions without executing the author's report-writing top level.
names={'NodeBridge','node_pattern','brief'};tree=ast.parse((HERE/'standard_review.py').read_text());selected=ast.Module(body=[n for n in tree.body if isinstance(n,(ast.ClassDef,ast.FunctionDef))and n.name in names],type_ignores=[]);exec(compile(selected,str(HERE/'standard_review.py'),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter();FC=FormatChecker(formats=['uuid','date','date-time']);retrievals=[]
def deny(uri):retrievals.append(uri);raise RuntimeError('independent implicit retrieval denied')
toy={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:independent:deep:resource','type':'string','pattern':'^[1-9][0-9]*$'};registry=Registry(retrieve=deny).with_resource(toy['$id'],Resource(toy,specification_with(toy['$schema'])));root={'$ref':toy['$id']};base=jsonschema.Draft202012Validator;naive=validators.extend(base,{'pattern':node_pattern});naive_lf=naive(root,registry=registry).is_valid('9\n');naive_class=type(naive(root,registry=registry).evolve(schema=toy)).__name__
test('实际重现Python尾LF/evolve降回原类的原反例',lambda:need(naive_lf is True and naive_class=='Draft202012Validator'))
bridged={}
for version,klass in list(validators._VALIDATORS.items()):
 if version.startswith('tool-node-'):continue
 ext=validators.extend(klass,{'pattern':node_pattern});ext.__name__='IndependentNodeECMA_'+klass.__name__;validators.validates('tool-node-'+version)(ext);bridged[klass.META_SCHEMA.get('$id',klass.META_SCHEMA.get('id'))]=ext
cls=validators.validator_for({'$schema':toy['$schema']},default=None);bridge_validator=cls(root,registry=registry,format_checker=FC)
test('actual Node深ref尾LF拒绝且正9通过，evolve保桥接类',lambda:need(not bridge_validator.is_valid('9\n') and bridge_validator.is_valid('9') and type(bridge_validator.evolve(schema=toy)).__name__.startswith('IndependentNodeECMA_')))
test('Node实际ECMA Unicode语义非Python替代',lambda:need(BRIDGE.test(r'^\p{Letter}+$','汉字')['matched'] is True and BRIDGE.test(r'^\p{Letter}+$','汉9')['matched'] is False and BRIDGE.test('[',syntax=True)['ok'] is False))
test('format仅启三种且validator_for未知方言不默认新版本',lambda:need(set(FC.checkers)=={'uuid','date','date-time'} and validators.validator_for({'$schema':'urn:unknown:dialect'},default=None) is None))
for fmt,good,bad in [('uuid','11111111-1111-4111-8111-111111111111','bad'),('date','2028-02-29','2026-02-30'),('date-time','2026-10-27T11:00:00+08:00','2026-10-27T03:00:00')]:
 schema={'$schema':toy['$schema'],'type':'string','format':fmt};on=cls(schema,format_checker=FC);off=cls(schema);test(fmt+'实际format开关正反',lambda on=on,off=off,good=good,bad=bad:need(on.is_valid(good) and not on.is_valid(bad) and off.is_valid(bad)))
def ptr(n,p):
 assert not p or p.startswith('/')
 for k in p.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');n=n[int(k)]if isinstance(n,list)else n[k]
 return n
DOMAIN=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';cats={g:load(DOMAIN/f)for g,f in [('core','coreDraftCatalog.json'),('purchase','corePurchaseContractCatalog.json')]};regs={};lookup=[];sources={}
def original(pin):
 p=ROOT/pin['path'];raw=p.read_bytes();assert sha(raw)==pin['sha256'];sources[pin['path']]=pin['sha256'];return ptr(json.loads(raw),pin.get('pointer',''))
for group,cat in cats.items():
 reg=Registry(retrieve=deny)
 for r in cat['schemaResources']:
  actual=original(r['pin']);assert actual==r['schema'];assert actual['$id']==r['schema']['$id'];doc=json.loads((ROOT/r['pin']['path']).read_text());dialect=actual.get('$schema',doc.get('$schema'));assert dialect and validators.validator_for({'$schema':dialect},default=None);reg=reg.with_resource(actual['$id'],Resource(actual,specification_with(dialect)))
 count=0
 for edge in cat['referenceClosure']['resolvedEdges']:
  assert original(edge['from'])==edge['ref'];target=original(edge['to']);resolved=reg.resolver(edge.get('baseResourceId')or edge['resourceId']).lookup(edge['ref']);assert json.dumps(resolved.contents,sort_keys=True)==json.dumps(target,sort_keys=True);count+=1
 regs[group]=reg;lookup.append({'group':group,'actualOriginalEdgeLookups':count});checks.append({'name':group+'实际manifest每边from/URI/ref/原target一致','passed':True,'detail':count})
row=cats['core']['entries'][0];Bschema=row['B'];Rschema=row['R'];v=cls(Rschema,registry=regs['core'],format_checker=FC);bv=cls(Bschema,registry=regs['core'],format_checker=FC);cls.check_schema(Rschema,format_checker=FC);cls.check_schema(Bschema,format_checker=FC)
u='11111111-1111-4111-8111-111111111111';dt='2026-10-27T03:00:00Z';code=row['identity']['commandCode'];r={'status':'completed','receipt':{'receiptId':u,'commandCode':code,'idempotencyKey':'INDEPENDENT-TEACHING','resultKind':'validated','completedAt':dt,'replayed':False,'affectedObjects':[{'objectType':'tenant','objectKey':{'id':u},'versionKind':'physical_column','version':'1','versionColumn':'row_version'}]},'result':{'validationReportId':u,'draftRevisionId':u,'dependencySnapshotId':u,'contentDigest':'a'*64,'outcome':'passed','completedAt':dt,'expiresAt':'2026-10-28T03:00:00Z'}}
b={'schemaVersion':'u21-core.1.native464','idempotencyKey':'INDEPENDENT-TEACHING','businessDate':'2026-10-27','reason':'shape only','payload':{'draft':{'id':u,'expectedVersion':'1'},'draftRevisionId':u,'targetCommandRevisionId':u,'validationPolicyRevisionId':u}}
test('独立构造原core B/R正形状',lambda:need(v.is_valid(r) and bv.is_valid(b)))
for field,value in [('version','1\n'),('version',1),('version',True),('objectType','made.up')]:
 bad=deepcopy(r);bad['receipt']['affectedObjects'][0][field]=value;test('实际原committed深ref拒 '+field+' '+repr(value),lambda bad=bad:need(not v.is_valid(bad)))
bad=deepcopy(b);bad['payload']['draft']['id']='bad';test('原B uuid format开/关实际对照',lambda:need(not bv.is_valid(bad) and cls(Bschema,registry=regs['core']).is_valid(bad)))
bad=deepcopy(b);bad['businessDate']='2026-02-30';test('原B坏date拒',lambda:need(not bv.is_valid(bad)))
bad=deepcopy(r);bad['result']['completedAt']='2026-02-30T03:00:00Z';test('原R坏date-time拒',lambda:need(not v.is_valid(bad)))
def missing():
 try:cls(Rschema,registry=Registry(retrieve=deny),format_checker=FC).is_valid(r)
 except Exception:return True
 return False
test('故意不注册深external resource实际失败且无网络兜底',lambda:need(missing()))
# A separate reference chain with an actual $schema boundary and deliberately broken target.
outer={'$schema':toy['$schema'],'$id':'urn:independent:outer','properties':{'x':{'$ref':toy['$id']+'#/$defs/absent'}}};reg=registry.with_resource(outer['$id'],Resource(outer,specification_with(toy['$schema'])))
def broken():
 try:cls({'$ref':outer['$id']},registry=reg).is_valid({'x':'9'})
 except Exception:return True
 return False
test('故意破深JSON pointer实际失败',lambda:need(broken()))
BRIDGE.close();pins=load(OUT/'审前指纹.json');after=[{**p,'afterSha256':sha((ROOT/p['path']).read_bytes())}for p in pins];report={'scope':'Existing isolated environment plus actual standard validator and Node ECMA bridge finite independent review; not eager compile, business original, issuer/source/report acceptance. No installs or environment writes requested; Python -B used.','python':sys.executable,'pythonVersion':platform.python_version(),'nodeVersion':subprocess.check_output([NODE,'--version'],text=True).strip(),'packages':wheel_results,'pipCheck':pip.stdout.strip(),'checks':checks,'passed':sum(c['passed']for c in checks),'failed':sum(not c['passed']for c in checks),'actualOriginalLookup':lookup,'nodeBridgeCalls':BRIDGE.calls,'patternClasses':dict(pattern_classes),'retrievalDeniedAttempts':retrievals,'retrievalNetworkUsed':False,'sourceStable':all(p['sha256']==p['afterSha256']for p in after),'sourcePins':after,'originalSourcePins':sources};(OUT/'独立工具能力结果.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:report[k]for k in ['passed','failed','actualOriginalLookup','sourceStable']}))

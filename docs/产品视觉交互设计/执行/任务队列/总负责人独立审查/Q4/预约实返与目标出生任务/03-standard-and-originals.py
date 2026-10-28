import pathlib,json,hashlib,subprocess
from decimal import Decimal as D
from jsonschema import Draft202012Validator,FormatChecker,validators,ValidationError
from referencing import Registry,Resource
root=pathlib.Path.cwd(); out=pathlib.Path(__file__).parent;b=root/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/原料实返预约与目标出生';base=root/'docs/system/新MES系统设计/全波次设计附件'
paths=[base/'U25整轮审查/integration465/contracts'/('subcontract454.'+kind+'-AV458-bd5b17dff730a7581c3b.schema.json')for kind in ['business','outcome','result']]+[base/'U21完整契约/equivalence447/contracts/document.ref.schema.json',base/'U25整轮审查/integration462/contracts/committed.objects.schema.json']
bridge=root/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';proc=subprocess.Popen([node,str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);patternCalls=0
old=Draft202012Validator.VALIDATORS['pattern']
def pat(validator,pattern,instance,schema):
 global patternCalls
 if isinstance(instance,str):
  proc.stdin.write(json.dumps({'pattern':pattern,'value':instance})+'\n');proc.stdin.flush();r=json.loads(proc.stdout.readline());assert r['ok'];patternCalls+=1
  if not r['matched']:yield ValidationError('Node ECMA pattern mismatch')
V=validators.extend(Draft202012Validator,{'pattern':pat});validators.validates('https://json-schema.org/draft/2020-12/schema')(V)
schemas=[json.loads(p.read_text())for p in paths];reg=Registry().with_resources((s['$id'],Resource.from_contents(s))for s in schemas)
for s in schemas:V.check_schema(s)
B=V(schemas[0],registry=reg,format_checker=FormatChecker());R=V(schemas[2],registry=reg,format_checker=FormatChecker());O=V(schemas[1],registry=reg,format_checker=FormatChecker())
names=['实际08-原键恢复预约部分释放与三行出生.json','实际09-全释放且同位置existing不重复出生.json','实际11-目标child_availability_create办理原结果.json','实际12-目标availability_create办理原结果.json','实际13-目标all_existing办理原结果.json','最新源20-预约释放及子可用出生原结果.json']
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'));sha=lambda x:hashlib.sha256(canon(x).encode()).hexdigest();results=[];bodies=[]
for n in names:
 x=json.loads((b/n).read_text());bs=x['nativeBusinessCandidate'];rs=x['nativeResultCandidate'];B.validate(bs);O.validate(rs['outcome']);err=list(R.iter_errors(rs));assert len(err)==1 and list(err[0].path)==['sourceUsed'] and err[0].validator=='type',[(list(e.path),e.message)for e in err]
 assert rs['sourceUsed']is None and x['nativeAdmission']is False
 m=x['actualLocalLedgerMutation'];before=m['before'];after=m['after'];q=D(bs['request']['payload']['outputQuantity']['value']);pc=sum(D(a['pieceDelta'])for a in m['lines']);assert pc==0;assert sum(D(a['quantity'])for a in m['lines'])==0
 assert D(before['sourceNative'])-D(after['sourceNative'])==q;assert D(after['targetNative'])-D(before['targetNative'])==q
 assert D(after['sourceNative'])+sum(D(d['native'])for d in after['destinations'].values())==50
 assert D(after['sourcePieces'])+sum(D(d['pieces'])for d in after['destinations'].values())==25
 assert m['processedUnattributedUnchanged']=='8';assert D(m['responsibilityAfter'])==D(after['sourceNative'])+8
 assert rs['outcome']['remainingOutsideQuantity']['value']==m['responsibilityAfter'];assert len(rs['outcome']['actualProcessingInputLines'])==0
 for born in m['createdTargets']:
  assert born['version']=='1';cs=[c for c in rs['committedObjects']if c['objectType']==born['objectType']and c['objectKey']['id']==born['id']];assert len(cs)==1 and cs[0]['version']=='1'
 for rid in m['availabilityResolutionIds']:
  assert any(c['objectType']=='inventory_dimension_availability_resolution'and c['objectKey']['id']==rid for c in rs['committedObjects'])
 if m['reservationChange']:
  c=m['reservationChange'];assert c['after']['fulfilledNative']==c['before']['fulfilledNative']=='0';assert c['after']['fulfilledPieces']==c['before']['fulfilledPieces']=='0';assert D(c['after']['releasedNative'])-D(c['before']['releasedNative'])==D(c['native']);assert D(c['after']['releasedPieces'])-D(c['before']['releasedPieces'])==D(c['pieces']);assert c['approvalReference']==x['approval']
 results.append({'file':n,'B':'valid','outcome':'valid','fullR':'only sourceUsed NULL fails original type','ledger':'conserved','birthAndResolution':'linked'});bodies.append(x)
assert (b/names[0]).read_bytes()==(b/'实际14-全释放及多目标后第一件原结果逐字不变.json').read_bytes();assert bodies[0]['nativeResultCandidate']['outcome']['remainingOutsideQuantity']['value']=='44';assert bodies[0]['actualLocalLedgerMutation']['reservationChange']['after']['state']=='active'
for i,(an,sn) in enumerate([('实际04-明确释放独立批准原字节.json','实际15-第一件缺行与预约本地源原字节.json'),('最新源23-独立释放批准原件.json','最新源24-独立本地来源原件.json')]):
 ap=json.loads((b/an).read_text());src=json.loads((b/sn).read_text());result=bodies[0 if i==0 else 5];assert sha(ap)==result['approval']['contentDigest'];assert sha(src)==result['sourceUsed']['contentDigest'];assert ap['key']==result['key'];assert ap['businessDigest']==sha(result['nativeBusinessCandidate']);assert ap['bindingDigest']==result['bindingDigest'];binding={'business':result['nativeBusinessCandidate'],'localReservationDisposition':result['localReservationDisposition'],'sourceFrame':result['sourceFrame'],'currentStock':src['current']['localStock']};assert sha(binding)==ap['bindingDigest'];assert src['draft']==ap['draftReference'];assert src['approval']==result['approval'];assert ap['approverActorId']!=ap['authorActorId'];assert ap['sourceReservationState']==src['current']['localStock']['reservation']
proc.terminate()
with (out/'03-standard-and-originals.json').open('x')as f:json.dump({'results':results,'schemaPins':{str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest()for p in paths+[bridge]},'nodePatternCalls':patternCalls,'firstHistoryBytesUnchanged':True,'twoActualApprovalSourceHashBindingPairs':True},f,ensure_ascii=False,indent=2)
print('six originals standard+ledger pass; two source/approval complete canonical bindings pass; Node pattern calls',patternCalls)

from pathlib import Path
import json,hashlib,subprocess,copy,datetime
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
root=Path.cwd(); pkg=Path('docs/产品视觉交互设计/执行/任务队列/Q5/P19.03/01-原工资独立复核与责任发布'); domain=Path('docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
ready=json.loads((pkg/'候选集成ready源码.json').read_text()); pins=[{'path':p['path'],'expected':p['sha256'],'actual':sha(p['path']),'equal':sha(p['path'])==p['sha256']} for p in ready['sourcePins']]
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
js="import{publicationIdentity}from './"+str(domain/'publicationCase.mjs')+"';import{localPublicationSchemas}from './"+str(domain/'publicationLocalSchemas.mjs')+"';console.log(JSON.stringify({publicationIdentity,localPublicationSchemas}));"
live=json.loads(subprocess.check_output([node,'--input-type=module','-e',js],text=True)); schema=live['localPublicationSchemas']
selector=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'); entry=json.loads(selector.read_text())['entries'][261]; exact={k:entry[k] for k in ['commandCode','unitKey','actionVariantKey']}
bundlePath=pkg/'作者验证/Node独立新会话完整发布原件.json'; b=json.loads(bundlePath.read_text()); o=b['original']; e=o['effect']
identityChecks={part:all(value.get(k)==v for k,v in exact.items()) for part,value in [('runtime',live['publicationIdentity']),('ready',ready['accurateIdentity']),('trace',e['traceBody']),('receipt',e['receipt'])]};identityChecks['approval_command']=e['objects']['approval_instance']['command_code']==exact['commandCode']
native=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json'); n=json.loads(native.read_text()); reg=Registry();parents=[]
for filename in ['parent-codec-1a41739c364d.schema.json','parent-codec-1bdec5a36c57.schema.json']:
 p=Path('docs/system/新MES系统设计/全波次设计附件/U21完整契约/contracts440/contracts')/filename; d=json.loads(p.read_text());reg=reg.with_resource(d['$id'],Resource.from_contents(d));parents.append({'path':str(p),'sha256':sha(p),'id':d['$id']})
def errors(s,v,registry=None):
 kw={'format_checker':FormatChecker()}
 if registry is not None:kw['registry']=registry
 return [{'path':list(e.path),'message':e.message} for e in Draft202012Validator(s,**kw).iter_errors(v)]
businessSchema=n['$defs']['bd16a0137ff1c4da515b9b83']['properties']['business']; berr=errors(businessSchema,o['business'],reg)
local=[]
for part,v in [('result',e['result']),('trace',e['traceBody']),('receipt',e['receipt'])]:
 err=errors({**schema,'$ref':'#/$defs/'+part},v);local.append({'part':part,'errors':err,'passed':not err})
mutations=[]
for name,change in [('control_missing_id',lambda t:t['controlBefore'][0].pop('id')),('paid_payment_missing_amount',lambda t:t['paidOriginalUnchanged']['payments'][0].pop('amount')),('control_extra_field',lambda t:t['controlAfter'][0].update({'madeUp':True}))]:
 v=copy.deepcopy(e['traceBody']);change(v);err=errors({**schema,'$ref':'#/$defs/trace'},v);mutations.append({'case':name,'rejected':bool(err),'errors':err})
canonical=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
dig=lambda x:hashlib.sha256(canonical(x).encode()).hexdigest()
docs={d['reference']['documentRevisionId']:d for d in e['documents']}; binding=docs[o['approvalBinding']['documentRevisionId']]['body']
bindingChecks={'businessDigest':dig(o['business'])==o['requestDigest']==binding['businessDigest'],'decisionDigest':dig(binding['decision'])==binding['resultApprovalDigest']==o['business']['payload']['resultApprovalDigest'],'resultDigest':dig(e['result'])==e['resultDigest']==e['receipt']['responseDigest'],'traceBodyDigest':dig(e['traceBody'])==e['traceRef']['digest'],'scopeAndSourceRefs':binding['publicationSource']==o['business']['payload']['publicationSource']==e['traceBody']['publicationSource'],'sameActualThreePeople':len(set(binding['threeIndependentNaturalPersonIds']))==3 and binding['threeIndependentNaturalPersonIds']==[binding['author']['naturalPersonId'],binding['validation']['validator']['naturalPersonId'],binding['decision']['approver']['naturalPersonId']]}
trace=schema['$defs']['trace']['properties']; body=o['business']; out={'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Incremental read-only check of current ten pins, exact identity, saved author Node original business and current runtime-exported LOCAL schema. Not fresh browser completion or native outer SourceUsed validation.','pins':pins,'sources':{'selector':{'path':str(selector),'sha256':sha(selector),'pointer':'/entries/261','entry':entry},'native':{'path':str(native),'sha256':sha(native),'pointer':'/$defs/bd16a0137ff1c4da515b9b83/properties/business'},'parents':parents,'savedOriginal':{'path':str(bundlePath),'sha256':sha(bundlePath)}},'identities':identityChecks,'business':{'passed':not berr,'errors':berr,'runRef':body['payload']['run'],'approvedRunVersion':e['traceBody']['runBefore']['version'],'savedCurrentPostedRunVersion':b['review']['runHead']['row_version'],'approvalBusinessEqualsOriginal':b['review']['approval']['business']==body,'approvalBindingEqualsOriginal':b['review']['approval']['approvalBinding']==o['approvalBinding']},'bindings':bindingChecks,'localSchema':local,'tightenedTrace':{'controlBeforeClosed':trace['controlBefore']['items']['additionalProperties'] is False,'controlAfterClosed':trace['controlAfter']['items']['additionalProperties'] is False,'paidClosed':trace['paidOriginalUnchanged']['additionalProperties'] is False,'mutations':mutations},'remaining':'Standard schema validates shape/format, not cross-field economic truth, full SQL/FKs, trusted issuer or native outer SourceUsed. Existing content verifier/live private gates remain separate.'}
print(json.dumps(out,ensure_ascii=False,indent=2));assert all(x['equal'] for x in pins) and all(identityChecks.values()) and not berr and all(x['passed'] for x in local) and all(x['rejected'] for x in mutations) and all(bindingChecks.values())

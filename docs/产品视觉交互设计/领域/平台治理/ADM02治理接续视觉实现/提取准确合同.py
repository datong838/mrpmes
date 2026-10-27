# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,subprocess
ROOT=Path.cwd(); OUT=Path('docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');DOC=Path(__file__).parent
manifest=json.loads((DOC/'42准确相减入口.json').read_text());cache={};resources={};used={}
def load(path):
 if path not in cache:
  v=json.loads(Path(path).read_text());cache[path]=v
  def walk(o):
   if isinstance(o,dict):
    if '$id'in o: resources[o['$id']]=(o,path)
    for v in o.values():walk(v)
   elif isinstance(o,list):
    for v in o:walk(v)
  walk(v)
 return cache[path]
for d in manifest['details']:
 for role in ['businessOriginal','responseOriginal']:load(d[role]['path'])
def pointer(o,p):
 for k in p.split('/')[1:]:o=o[int(k)]if isinstance(o,list)else o[k.replace('~1','/').replace('~0','~')]
 return o
def lookup(ref,context):
 uri,_,fragment=ref.partition('#')
 if not uri:o,path=context
 else:
  if uri not in resources:
   result=subprocess.run(['rg','-l','--fixed-strings','"$id": "'+uri+'"','docs/system/新MES系统设计/全波次设计附件'],capture_output=True,text=True)
   choices=[p for p in result.stdout.splitlines()if'历史'not in p and 'history'not in p]
   if not choices:raise ValueError('Unresolved '+uri)
   for p in choices:load(p)
  o,path=resources[uri]
 return pointer(o,fragment)if fragment else o,(o,path)
opaque=set()
def expand(o,context,stack=()):
 if isinstance(o,list):return[expand(v,context,stack)for v in o]
 if not isinstance(o,dict):return o
 if '$id'in o:context=(o,context[1])
 if '$ref'in o:
  ref=o['$ref'];node,newcontext=lookup(ref,context);used[newcontext[1]]=hashlib.sha256(Path(newcontext[1]).read_bytes()).hexdigest()
  if ref in stack:opaque.add(ref);return {'x-recursive-original-reference':ref}
  return {**expand(node,newcontext,stack+(ref,)),**{k:expand(v,context,stack)for k,v in o.items()if k!='$ref'}}
 return{k:expand(v,context,stack)for k,v in o.items()if k not in ['$defs','definitions']}
def selected(pin,mode):
 root=load(pin['path']);o=pointer(root,pin['pointer']);
 if 'oneOf'in o:
  # This AV preserves seven historical draft profiles; the finite representative is Suite.
  o=next(v for v in o['oneOf']if v.get('properties',{}).get('schemaVersion',{}).get('const','').startswith('u21-rule-suite-lifecycle'))if mode=='B'else next(v for v in o['oneOf']if v.get('properties',{}).get('result',{}).get('properties',{}).get('draftType',{}).get('const')=='rule.scenarioSuite')
 used[pin['path']]=hashlib.sha256(Path(pin['path']).read_bytes()).hexdigest();return expand(o,(root,pin['path']))
labels={'draft.cancelEditable':'取消未转换草稿','draft.reviewApproval':'独立审核固定草稿','draft.submitForApproval':'冻结草稿送审','draft.validateCurrent':'校验当前草稿','draft.withdrawApproval':'撤回原审批资格','rule.approveDraft':'审核原生规则','rule.cancelDraft':'取消可编辑规则稿','rule.publishApproved':'发布已批准规则','rule.retireFuture':'预约未来退役','rule.returnPending':'退回原送审','rule.simulateDraft':'运行原稿业务模拟','rule.submitDraft':'原生规则完整送审','rule.validateDraft':'原生规则校验','rule.withdrawSubmission':'撤回原生规则送审','rule.publisherKey.registerTrusted':'登记独立受信公钥','rule.publisherKey.revoke':'吊销具体公钥','rule.capabilityProfile.registerSigned':'登记已签能力包','rule.capabilityProfile.revoke':'吊销具体能力包'}
def group(code):
 if code.startswith('draft.'):return'domain'
 if code.startswith('simulation.'):return'simulation'
 if code.startswith(('rule.qualityObligation','rule.qualityExemptionScope')):return'quality'
 if code.startswith('rule.scenarioSuite'):return'suite'
 if code.startswith('rule.profileAdoption'):return'adoption'
 if code.startswith(('rule.publisherKey','rule.capabilityProfile')):return'trust'
 return'native'
rows=[]
for d in manifest['details']:
 b=selected(d['businessOriginal'],'B');r=selected(d['responseOriginal'],'R');code=d['commandCode'];g=group(code);title=labels.get(code)
 if not title:
  kind='场景套件'if g=='suite'else'规则能力采纳'if g=='adoption'else'质量义务'if'qualityObligation'in code else'质量豁免范围'if g=='quality'else'模拟能力登记'if'profileRegistration'in code else'模拟能力吊销'if'profileRevocation'in code else'模拟能力采纳'
  verb='新建'if code.endswith('createDraft')else'修订'if 'revise'in code else'发布'if code.endswith('publishDraft')else'从原组合任务转原生待审'if'materialize'in code else'批准后正式登记'if'registerApproved'in code else'批准后正式吊销'if'revokeApproved'in code else'批准后正式采纳'
  title=verb+kind
 if g=='domain':title+=' · '+('质量政策原稿'if 'quality-policy'in b['properties']['schemaVersion']['const']else'套件原稿')
 rows.append({'key':d['actionVariantKey'],'unit':d['unitKey'],'av':d['actionVariantKey'],'code':code,'caller':d['callerMode'],'group':g,'label':title,'Bpin':d['businessOriginal'],'Rpin':d['responseOriginal'],'B':b,'R':r,'obligations':d['currentObligations'],'effect':d['actualEffect']})
bodyPaths={
 'trust':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/schemas/rule.trustGovernance.createDraft.request.schema.json',
 'qualityObligation':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/quality-exemption-design/native-materialization291/rule.qualityObligation.createDraft.request.schema.json',
 'qualityExemptionScope':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/quality-exemption-design/native-materialization291/rule.qualityExemptionScope.createDraft.request.schema.json',
 'simulationRegistration':'docs/system/新MES系统设计/全波次设计附件/U23受控规则/simulation323/Registration.draft-content.schema.json',
 'simulationRevocation':'docs/system/新MES系统设计/全波次设计附件/U23受控规则/simulation323/Revocation.draft-content.schema.json',
 'simulationAdoption':'docs/system/新MES系统设计/全波次设计附件/U23受控规则/simulation323/Adoption.draft-content.schema.json'}
bodySchemas={}
for name,path in bodyPaths.items():
 root=load(path);used[path]=hashlib.sha256(Path(path).read_bytes()).hexdigest();bodySchemas[name]={'path':path,'schema':expand(root,(root,path))}
(OUT/'sourceBodies.json').write_text(json.dumps(bodySchemas,ensure_ascii=False,indent=2)+'\n')
(OUT/'contracts.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');(DOC/'合同资源实际展开记录.json').write_text(json.dumps({'sources':[{'path':p,'sha256':h}for p,h in used.items()],'recursiveOpaqueReferences':sorted(opaque),'boundary':'仅原引用展开与有限校验，不冒运行issuer/完整JSONSchema引擎'},ensure_ascii=False,indent=2)+'\n');print('contracts',len(rows),'sourceFiles',len(used),'recursive',len(opaque))

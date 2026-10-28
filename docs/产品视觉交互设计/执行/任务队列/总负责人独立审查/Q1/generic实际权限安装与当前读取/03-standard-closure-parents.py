from pathlib import Path
import json,hashlib,copy
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
root=Path.cwd();out=Path(__file__).parent;d=json.loads((out/'02-results.json').read_text())['facts'][0];defs=json.loads((out/'03-actual-schemas.json').read_text());base=json.loads((out/'03-original-provider.json').read_text());schemas={};add=lambda uri,s:schemas.setdefault(uri,s)
for s in [*defs['provider'].values(),*defs['recordSchemas'].values(),defs['scopeSchema'],defs['decisionSchema']]:add(s['$id'],s)
for r in d['input']['schemaRegistrations']:add(r['schemaUri'],json.loads(r['schemaDocumentBytes']))
for r in d['committed']['records']:
 if r['carrierKind']=='schema_registration':add(r['body']['schemaUri'],json.loads(r['body']['schemaDocumentBytes']))
for s in schemas.values():Draft202012Validator.check_schema(s)
reg=Registry().with_resources((uri,Resource.from_contents(s,default_specification=DRAFT202012))for uri,s in schemas.items());fc=FormatChecker();checks=[]
def validate(label,uri,v):Draft202012Validator(schemas[uri],registry=reg,format_checker=fc).validate(v);checks.append(label)
for r in d['committed']['records']:
 validate('row '+r['carrierKind'],defs['recordSchemas'][r['carrierKind']]['$id'],r)
 if r['carrierKind']=='document':validate('target doc',r['body']['schemaUri'],json.loads(r['body']['bytes']))
for r in d['input']['documents']:validate('input doc',r['schemaUri'],json.loads(r['bytes']))
validate('ScopeBindings',defs['scopeSchema']['$id'],d['committed']['scopeBindings']);validate('request','urn:mrpmes:auth416:bootstrap.request',d['request']);validate('plan','urn:mrpmes:auth416:bootstrap.plan',d['plan']);validate('committed full R','urn:mrpmes:auth416:bootstrap.response',d['committed']['original']);validate('original full R','urn:mrpmes:auth416:bootstrap.response',d['original']['original'])
assert len(d['input']['schemaRegistrations'])==13 and len(d['input']['documents'])==19 and len(d['input']['localPermissions'])==5
# Reconstruct the actual external $ref provider closure from the thirteen root schemas.
roots={r['schemaUri']:json.loads(r['schemaDocumentBytes'])for r in d['input']['schemaRegistrations']};external=set();visited=set()
def refs(v):
 if isinstance(v,dict):
  if '$ref'in v:yield v['$ref'].split('#')[0]
  for x in v.values():yield from refs(x)
 elif isinstance(v,list):
  for x in v:yield from refs(x)
def visit(uri):
 if uri in visited:return
 visited.add(uri);s=roots.get(uri,base.get(uri));assert s is not None,uri
 for ref in refs(s):
  if not ref:continue
  if ref not in roots:external.add(ref)
  visit(ref)
for uri in roots:visit(uri)
closure=json.loads((root/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/generic-target主标准-20ac000b-bd06-4c95-a100-3b265bd14d09/input-schema-provider-closure.json').read_text());assert external==set(x['uri']for x in closure['externalOriginalSchemaResources'])and len(external)==6
canonical=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'));h=lambda x:hashlib.sha256(canonical(x).encode()).hexdigest()
for x in closure['externalOriginalSchemaResources']:assert h(base[x['uri']])==x['canonicalSchemaSHA256'];assert base[x['uri']]==defs['provider'][x['uri']]
# Inverse profile projection must change only the explicitly local URI/profile literal.
reverse=[]
for uri,s in defs['provider'].items():
 if uri.startswith('urn:mrpmes:local:generic-draft-authority-material:'):
  old=uri.replace('urn:mrpmes:local:generic-draft-authority-material:','urn:mrpmes:local:authority-material:');projected=copy.deepcopy(s);projected['$id']=old
  if projected.get('properties',{}).get('profile',{}).get('const'):projected['properties']['profile']['const']=base[old]['properties']['profile']['const']
  assert projected==base[old];reverse.append(uri)
records=d['committed']['records'];by={(r['carrierKind'],r['id']):r for r in records};count=0
assert len(by)==len(records)==64
permissions={p['id']:p for p in d['committed']['permissionOriginals']}
def parent(id,kind):
 global count
 count+=1;return by[(kind,id)]
for target in [r for r in records if r['carrierKind']=='target']:
 b=target['body'];kind=b['targetKind'];dr=parent(b['draftId'],'draft');rev=parent(b['draftRevisionId'],'draft_revision');ap=parent(b['approvalId'],'approval');bind=parent(b['bindingId'],'binding');control=parent(b['controlId'],'control');current=parent(b['revisionId'],'role_revision'if kind=='role'else'assignment_revision');assert dr['body']['targetId']==target['id']and dr['body']['currentRevisionId']==rev['id']and rev['body']['draftId']==dr['id'];assert ap['body']['targetId']==target['id']and ap['body']['state']=='approved'and ap['body']['draftRevisionId']==rev['id'];assert bind['body']['approvalId']==ap['id']and bind['body']['draftRevisionId']==rev['id'];assert control['body']['ownerId']==target['id']and control['version']=='2'and control['body']['state']=='active'and control['body']['currentRevisionId']==current['id'];head=parent(control['body']['currentEventId'],'event');prior=parent(head['body']['previousEventId'],'event');assert head['body']['controlId']==control['id']and head['body']['eventNo']=='2'and head['body']['approvalId']==ap['id']and head['body']['bindingId']==bind['id'];assert prior['body']['controlId']==control['id']and prior['body']['operation']=='initialize'and prior['body']['previousEventId']is None
 for stepId in ap['body']['stepIds']:
  step=parent(stepId,'step');doc=parent(step['body']['signatureDocumentId'],'document');assert step['body']['approvalId']==ap['id']and step['body']['decision']=='approved';decision=json.loads(doc['body']['bytes']);assert decision['challenge']['targetId']==target['id']and decision['challenge']['approvalId']==ap['id']and decision['challenge']['principalId']==step['body']['principalId']
 bodyDoc=parent(b['bodyRef']['id'],'document');schema=parent(bodyDoc['body']['schemaRegistrationId'],'schema_registration');assert h(bodyDoc)==b['bodyRef']['digest'];assert hashlib.sha256(bodyDoc['body']['bytes'].encode()).hexdigest()==bodyDoc['body']['sha256']==b['bodyDigest'];assert schema['body']['schemaUri']==bodyDoc['body']['schemaUri']
 if kind=='role':
  for key in current['body']['ruleIds']:
   rule=parent(key,'role_rule');policy=parent(rule['body']['policySupportId'],'policy_support');permission=permissions[rule['body']['permissionRef']['id']];count+=1;assert h(permission)==rule['body']['permissionRef']['digest'];assert rule['body']['roleId']==target['id']and rule['body']['roleRevisionId']==current['id'];assert permission['entryCode']==rule['body']['requestRole']['command'];assert len(permission)==14 and len(rule['body']['permissionRef'])==5
 else:
  ass=parent(target['id'],'assignment');role=parent(ass['body']['roleId'],'target');assert role['body']['targetKind']=='role';assert ass['body']['controlId']==control['id']and current['body']['assignmentId']==ass['id']
assert count==61==d['committed']['parentLinksChecked'];assert d['original']['original']==d['committed']['original'];assert d['committed']['authorizationQualified']is False
(out/'03-standard-closure-parents.json').open('x').write(json.dumps({'actualPayloadsValidated':len(checks),'schemaDefinitionsChecked':len(schemas),'rootRegistrations':13,'inputDocuments':19,'permissionRows':5,'externalOriginalProviderResources':sorted(external),'inverseLocalProfileSchemas':reverse,'exactActualRows':64,'reconstructedParentLinksIncluding5Permissions':count,'originalR':d['original']['original'],'nativeQualification':False},ensure_ascii=False,indent=2));print('standard actual payloads',len(checks),'definitions',len(schemas),'external6;64row61parents reconstructed')

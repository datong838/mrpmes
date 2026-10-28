import pathlib,json,hashlib,subprocess,datetime
from copy import deepcopy
from jsonschema import Draft202012Validator,validators,FormatChecker,exceptions
from referencing import Registry,Resource
R=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');O=pathlib.Path(__file__).parent
x=json.loads((O/'original-actual-route-targets-ae9e1366-a144-4ee6-889c-a4233814a03d.json').read_text());export=json.loads((O/'04-schema-export.json').read_text());schemas={**export['materials'],**{s['$id']:s for s in export['recordSchemas'].values()},**export['routeSchemas']}
schemas.update({export[k]['$id']:export[k] for k in ['scopeBindingSchema','decisionSchema','assessmentSchema']})
sha=lambda b:hashlib.sha256(b).hexdigest();pins={};rawnodes=[]
# Independently reread real original 416 closed contracts; retain full original schemas only, not full model.
for uri,s in export['materials'].items():
 if not uri.startswith('urn:mrpmes:auth416:'):continue
 p=R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/auth416/contracts'/(uri.split(':')[-1]+'.schema.json');d=json.loads(p.read_text());assert d==s,(uri,'original source schema changed');pins[str(p.relative_to(R))]=sha(p.read_bytes());rawnodes.append({'path':str(p.relative_to(R)),'sha256':pins[str(p.relative_to(R))],'schema':d})
bridge=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';assert sha(bridge.read_bytes())=='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23'
proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);calls=0

def pattern(v,p,x,s):
 global calls
 if not isinstance(x,str):return
 proc.stdin.write(json.dumps({'pattern':p,'value':x})+'\n');proc.stdin.flush();d=json.loads(proc.stdout.readline());assert d['ok'];calls+=1
 if not d['matched']:yield exceptions.ValidationError('Node ECMA pattern rejected')
V=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(V);fc=FormatChecker()
@fc.checks('utc6')
def utc6(v):
 if not isinstance(v,str):return True
 try:return len(v)==27 and v[-1]=='Z' and datetime.datetime.strptime(v,'%Y-%m-%dT%H:%M:%S.%fZ').strftime('%Y-%m-%dT%H:%M:%S.%fZ')==v
 except:return False
for s in schemas.values():Draft202012Validator.check_schema(s)
for registration in x['actualInputObjects']['schemaRegistrations']:
 s=json.loads(registration['schemaDocumentBytes']);Draft202012Validator.check_schema(s);assert sha(registration['schemaDocumentBytes'].encode())==registration['schemaDigest'];schemas[s['$id']]=s
retrievals=[]
def deny(uri):retrievals.append(uri);raise RuntimeError('outside registered resource '+uri)
registry=Registry(retrieve=deny).with_resources((u,Resource.from_contents(s)) for u,s in schemas.items());cases=[]
def run(name,uri,value,expected=True):
 errors=list(V(schemas[uri],format_checker=fc,registry=registry).iter_errors(value));actual=not errors
 cases.append({'name':name,'uri':uri,'expectedValid':expected,'actualValid':actual,'errors':[{'path':list(e.path),'message':e.message}for e in errors]});assert actual==expected,(name,errors)
run('actual original closed 416 request','urn:mrpmes:auth416:bootstrap.request',x['actualInputRequest']);run('actual original closed 416 plan','urn:mrpmes:auth416:bootstrap.plan',x['actualInputPlan']);run('actual original closed 416 response','urn:mrpmes:auth416:bootstrap.response',x['targetPublication']['original'])
for name,key in [('request','actualInputRequest'),('plan','actualInputPlan')]:
 d=deepcopy(x[key]);d['route']={'id':'11111111-1111-4111-8111-111111111111'};run('original '+name+' rejects route extension','urn:mrpmes:auth416:bootstrap.'+name,d,False)
for r in x['targetPublication']['records']:
 uri=export['recordSchemas'][r['carrierKind']]['$id'];run('actual LOCAL record '+r['id'],uri,r)
 if r['carrierKind'] in ['step','binding','approval','role_rule']:
  wrong=deepcopy(r);wrong['body']['unexpected']=True;run('closed '+r['carrierKind']+' rejects extra',uri,wrong,False)
for doc in x['actualInputObjects']['documents']:
 assert sha(doc['bytes'].encode())==doc['sha256'];s=next(s for s in x['actualInputObjects']['schemaRegistrations']if s['id']==doc['schemaRevisionId']);run('actual private input original '+doc['revisionId'],s['schemaUri'],json.loads(doc['bytes']))
# Actual internal document/schema parents: validate actual six v2 signatures, not just outer string carrier.
internal=x['targetPublication']['records']
for registration in (r for r in internal if r['carrierKind']=='schema_registration'):
 s=json.loads(registration['body']['schemaDocumentBytes']);Draft202012Validator.check_schema(s);assert sha(registration['body']['schemaDocumentBytes'].encode())==registration['body']['schemaDigest'];schemas[s['$id']]=s
registry=Registry(retrieve=deny).with_resources((u,Resource.from_contents(s)) for u,s in schemas.items())
for doc in (r for r in internal if r['carrierKind']=='document'):
 registration=next(r for r in internal if r['carrierKind']=='schema_registration' and r['id']==doc['body']['schemaRegistrationId']);assert registration['body']['schemaUri']==doc['body']['schemaUri'];assert sha(doc['body']['bytes'].encode())==doc['body']['sha256'];run('actual internal document '+doc['id'],doc['body']['schemaUri'],json.loads(doc['body']['bytes']))
run('full new scope binding external carrier',export['scopeBindingSchema']['$id'],x['targetPublication']['scopeBindings'])
for b in x['targetPublication']['scopeBindings']['bindings']:run('actual complete scope assessment '+b['targetKey'],export['assessmentSchema']['$id'],b['assessment'])
p=x['routePublication'];bodyUri=next(u for u in export['routeSchemas']if u.endswith(':body:1'));run('actual full typed LOCAL route',bodyUri,p['route']['body'])
for e in p['evaluations']:
 for direction in ['input','output']:
  s=next(s for s in p['schemaRegistrations']if s['id']==e[direction+'SchemaId']);run(e['kind']+' actual '+direction,s['schemaUri'],json.loads(e[direction+'Bytes']))
for name,mutate in [('future role',lambda b:b['nodes'][0].update(approverRoleId='11111111-1111-4111-8111-111111111111')),('SQL condition',lambda b:b['nodes'][0].update(condition={'kind':'sql','text':'select true'})),('review set missing',lambda b:b['requiredReviewKinds'].pop()),('wrong purpose',lambda b:b['scope']['purposes'].append('funds.pay'))]:
 b=deepcopy(p['route']['body']);mutate(b);run(name,bodyUri,b,False)
proc.stdin.close();proc.wait();assert not retrievals
(O/'06-original-416-read-nodes.json').open('x').write(json.dumps(rawnodes,ensure_ascii=False,indent=2));(O/'06-standard-results.json').open('x').write(json.dumps({'engine':'independent Draft202012Validator plus actual Node ECMA pattern','cases':cases,'count':len(cases),'NodePatternCalls':calls,'networkRetrievals':retrievals,'originalSourcePins':pins,'actualFullNativeOrIAMQualification':False},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(cases),'actualLocalRecords':61,'actualInputDocuments':16,'originalSchemas':len(pins),'NodePatternCalls':calls}))

from pathlib import Path
import json,hashlib,sys
here=Path(__file__).resolve().parent;repo=next(p for p in here.parents if (p/'AGENTS.md').is_file() and (p/'docs').is_dir());planPath=repo/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地当前图源接续/generic-checker准入读源/generic-checker-registry-input-b6630f7e-11f1-43d5-8bc8-69183cef037b.json';planSHA='a62f227d62b8180d4f80bb8ab1f7e719d54fa361197705a37751c13a4fc3ca9e';assert hashlib.sha256(planPath.read_bytes()).hexdigest()==planSHA;plan=json.loads(planPath.read_text());cache={}
def canonical(x):
 if x is None:return 'null'
 if isinstance(x,bool):return 'true' if x else 'false'
 if isinstance(x,str):return json.dumps(x,ensure_ascii=False)
 if isinstance(x,int):assert abs(x)<=9007199254740991;return str(x)
 if isinstance(x,list):return '['+','.join(canonical(v) for v in x)+']'
 if isinstance(x,dict):return '{'+','.join(canonical(k)+':'+canonical(x[k]) for k in sorted(x,key=lambda k:k.encode('utf-16-be')))+'}'
 raise ValueError('noncanonical schema number/type')
def hash(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def load(pin):
 path=repo/pin['path']
 if pin['path'] not in cache:
  raw=path.read_bytes();assert hashlib.sha256(raw).hexdigest()==pin['sha256'],pin['path'];cache[pin['path']]=json.loads(raw)
 z=cache[pin['path']]
 for k in pin.get('pointer','').split('/')[1:]:k=k.replace('~1','/').replace('~0','~');z=z[int(k)] if isinstance(z,list) else z[k]
 return z
for pin in plan['sourcePins']:assert hashlib.sha256((repo/pin['path']).read_bytes()).hexdigest()==pin['sha256'],pin['path']
resources={}
for r in plan['resourceRegistrationInput']:
 schema=load(r['source']);assert schema['$id']==r['uri'] and r['uri'] not in resources
 resources[r['uri']]={'schema':schema,'schemaDigest':hash(schema),'source':r['source']}
commands=[]
for e in plan['commands']:
 assert load(e['selectionPin'])==e['identity'];identity={'command':e['identity']['commandCode'],'unit':e['identity']['unitKey'],'av':e['identity']['actionVariantKey']};roles={}
 for role,r in e['originalFiveRoles'].items():
  schema=load(r['source']);assert schema['$id']==r['source']['uri'] and hash(schema)==resources[schema['$id']]['schemaDigest'];roles[role]={'schemaCode':schema['$id'],'schemaDigest':hash(schema),'source':r['source']}
 selected={}
 for key,p in [('request',e['selectedB']),('response',e['selectedR'])]:
  schema=load(p['source']);parent=resources[p['parentResourceId']]['schema'];assert parent['oneOf'][0]==schema
  selected[key]={'schema':schema,'schemaDigest':hash(schema),'baseUri':p['parentResourceId'],'source':p['source'],'branch':0}
 commands.append({'identity':identity,'selectedIdentity':e['identity'],'selectionPin':e['selectionPin'],'detailedDesignPin':e['detailedDesignPin'],'roles':roles,'selectedNative':selected})
output={'namespace':'LOCAL-GENERIC-DRAFT-ROLE-CATALOG.1','scope':'untouched original envelope428 multibranch roles plus explicit separate bind464 branch0 shape selectors; not checker permission or complete five-role ordinary mapping','inputPlan':{'path':str(planPath.relative_to(repo)),'sha256':planSHA},'sourcePins':plan['sourcePins'],'resources':resources,'commands':commands,'roleSchemaNarrowed':False,'newWrapperUriDeclared':False,'roleToOrdinaryProjectionImplemented':False,'nativePublicationQualified':False}
text=json.dumps(output,ensure_ascii=False,indent=2)+'\n';dest=here/'coreGenericDraftRoleCatalog.json'
if '--check' in sys.argv:assert dest.read_text()==text,'generic catalog differs; explicit rebuild required'
else:dest.write_text(text)
print(json.dumps({'resources':len(resources),'commands':len(commands),'canonicalSHA256':hash(output),'fileSHA256':hashlib.sha256(text.encode()).hexdigest(),'check':'--check' in sys.argv}))

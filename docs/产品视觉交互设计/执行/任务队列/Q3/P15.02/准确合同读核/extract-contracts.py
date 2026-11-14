from pathlib import Path
import json, hashlib, urllib.parse
ROOT=Path(__file__).resolve().parent
while not (ROOT/'AGENTS.md').exists():
 if ROOT.parent==ROOT: raise RuntimeError('project root unavailable')
 ROOT=ROOT.parent
OUT=Path(__file__).parent
def read(p): return json.loads((ROOT/p).read_text())
def sha(p): return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def put(n,v): (OUT/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def ptr(x,p):
 for k in p.lstrip('/').split('/') if p else []: x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
def walk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items(): yield from walk(v,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x): yield from walk(v,p+'/'+str(i))
memory='docs/project-memory/10-当前设计状态.json'
m=read(memory);sp=m['candidate_submission_selection516']['path'];s=read(sp);bp=s['base515']['path'];b=read(bp);gp=b['baseGlobalSelection']['path'];g=read(gp);dp=b['baseDomainUnits']['path'];d=read(dp)
coverage='docs/产品视觉交互设计/领域/模具/MOLD02视觉实现/6准确身份来源与覆盖.json';actions=read(coverage)['actions']
trace=[]
for a in actions:
 i=next(i for i,x in enumerate(s['entries'])if x['actionVariantKey']==a['actionVariantKey']);row=d['rows'][i]
 trace.append({'commandCode':a['commandCode'],'actionVariantKey':a['actionVariantKey'],'unitKey':a['unitKey'],'chain':[{'path':p,'sha256':sha(p),'pointer':po,'node':ptr(read(p),po)}for p,po in [(sp,f'/entries/{i}'),(sp,f'/rows/{i}'),(bp,f'/entries/{i}'),(bp,f'/rows/{i}'),(gp,f'/entries/{i}'),(dp,f'/rows/{i}')]],'overridden516':any(x.get('actionVariantKey')==a['actionVariantKey']for x in s['overrides']),'overridden515':any(x.get('actionVariantKey')==a['actionVariantKey']for x in b['overrides']),'fiveSchemaRoles':row['fiveSchemaRoles'],'coverageClaimNotQualification':a})
put('准确选择追链.json',{'memory':{'path':memory,'sha256':sha(memory),'revision':m['revision']},'traces':trace,'runtimePermissionIssued':False})
cl='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/mold493new/493完整角色与来源业务Schema准确闭包.json'
files=[x['path']for x in read(cl)['schemas']]
registry={};locations={};duplicates=[]
for p in files:
 doc=read(p)
 for po,n in walk(doc):
  if isinstance(n,dict)and '$id'in n:
   uri=n['$id'];rec={'path':p,'sha256':sha(p),'pointer':po,'schema':n}
   if uri in registry:
    duplicates.append({'uri':uri,'sameValue':registry[uri]==n})
    assert registry[uri]==n
   registry[uri]=n;locations[uri]=rec
seeds=[];encoding=[]
for a,t in zip(actions,trace):
 roles={k:v['uri']for k,v in t['fiveSchemaRoles'].items()}
 roles.update({'business':'urn:mrpmes:mold489:business.'+a['actionVariantKey'],'businessResult':'urn:mrpmes:mold489:result.'+a['actionVariantKey']})
 seeds.extend(roles.values());encoding.append({'commandCode':a['commandCode'],'actionVariantKey':a['actionVariantKey'],'unitKey':a['unitKey'],'roles':{k:locations[v]for k,v in roles.items()},'channel':registry[roles['logicalRequest']]['properties']['originContext']['properties']['submissionChannel'],'nativeResultInstancePointer':'/result/businessResult','receiptInstancePointer':'/receiptId','sourceUsedIsDocRef':True})
seeds.extend(['urn:mrpmes:moldJoint493:source','urn:mrpmes:moldJoint493:source.used','urn:mrpmes:moldJoint493:prepared.plan','urn:mrpmes:moldJoint493:final.evaluation','urn:mrpmes:moldRoles493:bykey.request','urn:mrpmes:moldRoles493:bykey.response'])
reachable=set();pending=list(seeds);refs=[];missing=[]
while pending:
 uri=pending.pop()
 if uri in reachable: continue
 if uri not in registry: missing.append({'seedOrRef':uri});continue
 reachable.add(uri)
 for po,n in walk(registry[uri]):
  if isinstance(n,dict)and '$ref'in n:
   ref=n['$ref'];base,frag=urllib.parse.urldefrag(ref);base=base or uri
   refs.append({'from':uri,'pointer':po+'/$ref','ref':ref,'resource':base,'fragment':frag})
   if base not in registry: missing.append({'from':uri,'ref':ref});continue
   if frag: ptr(registry[base],urllib.parse.unquote(frag))
   pending.append(base)
put('schema-catalog.json',{'scope':'six selected current roles plus exact native B/R and source/phase/bykey closure; original refs unchanged','registry':{k:registry[k]for k in sorted(reachable)},'origins':{k:{a:v for a,v in locations[k].items()if a!='schema'}for k in sorted(reachable)},'seeds':seeds,'references':refs,'unresolved':missing,'duplicates':duplicates,'fullSchemaEngineExecuted':False})
put('encoding-contracts.json',{'commands':encoding,'allOriginalNodesRetained':True,'doNotNormalizeOriginalContracts':True})
fields=[]
for e in encoding:
 for role,r in e['roles'].items():
  for po,n in walk(r['schema']):
   if isinstance(n,dict)and any(k in n for k in ['properties','required','enum','const','oneOf','anyOf','allOf','if','then','else','$ref','pattern','format','minimum','maximum']):fields.append({'command':e['commandCode'],'role':role,'sourcePath':r['path'],'sourceSHA256':r['sha256'],'sourcePointer':r['pointer']+po,'node':n})
put('全部typed字段与条件原节点.json',{'note':'Exact nodes overlap intentionally; full properties/required/union/conditions/NULL/precision retained, not a form summary','nodes':fields})
modelp=m['working_model']['path'];model=read(modelp);names={'mold','mold_custody_control','mold_custody_transfer','mold_custody_event','business_subject','command_receipt','command_receipt_fact','outbox_event','domain_draft','domain_draft_revision','draft_dependency_snapshot','draft_dependency_snapshot_item','approval_command_binding'}
put('161原表全列约束.json',{'path':modelp,'sha256':sha(modelp),'tables':[{'pointer':f'/tables/{i}','node':t}for i,t in enumerate(model['tables'])if t['name']in names]})
pins=sorted(set([memory,coverage,sp,bp,gp,dp,cl,modelp]+files))
(OUT/'original-schema-bytes').mkdir(exist_ok=True)
for p in files:(OUT/'original-schema-bytes'/(sha(p)+'.json')).write_bytes((ROOT/p).read_bytes())
put('初始来源指纹.json',[{'path':p,'sha256':sha(p)}for p in pins])
print(json.dumps({'commands':len(encoding),'resources':len(reachable),'refs':len(refs),'missing':missing,'files':len(files),'typedNodes':len(fields)},ensure_ascii=False))

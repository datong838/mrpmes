from pathlib import Path
import json,hashlib,copy,urllib.parse
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent;BASE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q3/P15.02';P=BASE/'161来源候选';H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();J=lambda p:json.loads(p.read_text());pins={};checks=[]
def read(p):pins[str(p.relative_to(ROOT))]=H(p);return J(p)
def test(n,b,detail=None):checks.append({'name':n,'pass':bool(b),'detail':detail})
def ptr(x,p):
 for k in p.removeprefix('/').split('/') if p else []:x=x[int(k)]if isinstance(x,list)else x[k.replace('~1','/').replace('~0','~')]
 return x
def walk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items():yield from walk(v,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):yield from walk(v,p+'/'+str(i))
reg=read(P/'candidate-registry.json');test('准确registry字节SHA',pins[str((P/'candidate-registry.json').relative_to(ROOT))]=='ac33ddfe3a68e28675bd0f5ca5daa572823fb6d4bcbd9298a684fa5e92bbdfb7')
fixed=read(P/'最终固定点.json');artifactChecks=[]
for row in fixed['artifacts']:
 p=P/row['name'];pins[str(p.relative_to(ROOT))]=H(p);artifactChecks.append({'name':row['name'],'match':H(p)==row['sha256']})
test('13交稿实现/数据artifact匹配最终固定点',all(v['match']for v in artifactChecks),artifactChecks)
old=read(BASE/'准确合同读核/schema-catalog.json');original=old['registry'];current=reg['registry'];mapping=read(P/'old-to-new-uri-map.json')['mapping'];diffs=read(P/'exact-json-differences.json');enc=read(BASE/'准确合同读核/encoding-contracts.json')['commands'];memory=read(ROOT/'docs/project-memory/10-当前设计状态.json')
test('262原资源保原值且新增恰44LOCAL',len(original)==262 and len(current)==306 and all(current.get(k)==v for k,v in original.items())and set(current)-set(original)==set(mapping.values())and len(mapping)==44)
changes=[]
for d in diffs:
 v=copy.deepcopy(original[d['oldUri']]);valid=True
 for op in d['changes']:
  toks=op['path'].removeprefix('/').split('/');parent=ptr(v,'/'+ '/'.join(toks[:-1]))if len(toks)>1 else v;k=toks[-1].replace('~1','/').replace('~0','~');k=int(k)if isinstance(parent,list)else k
  if 'before'in op:valid=valid and parent[k]==op['before']
  if op['op']in ['replace','add']:parent[k]=copy.deepcopy(op['after'])
  elif op['op']=='remove':del parent[k]
  else:raise Exception(op)
 changes.append({'old':d['oldUri'],'new':d['newUri'],'match':valid and v==current[d['newUri']]})
test('44差异独立重放全部复现新资源且before精确',len(changes)==44 and all(v['match']for v in changes))
# Every historical original resource is independently located in actual original source bytes, not only catalog text.
sourceDocs={};originChecks=[]
for uri,node in original.items():
 o=old['origins'][uri];p=ROOT/o['path']
 if o['path']not in sourceDocs:sourceDocs[o['path']]=read(p)
 originChecks.append({'uri':uri,'path':o['path'],'pointer':o['pointer'],'SHA':H(p),'originalFilePinMatches':H(p)==o['sha256'],'actualNodeEqualsCatalog':ptr(sourceDocs[o['path']],o['pointer'])==node})
test('262原资源均回原文件SHA+准确pointer',all(x['originalFilePinMatches']and x['actualNodeEqualsCatalog']for x in originChecks))
refs={};missing=[]
for uri,node in current.items():
 refs[uri]=[]
 for p,x in walk(node):
  if isinstance(x,dict)and '$ref'in x:
   target,_,frag=x['$ref'].partition('#');target=target or uri
   if target not in current:missing.append({'from':uri,'p':p,'ref':x['$ref']});continue
   try:ptr(current[target],urllib.parse.unquote(frag))
   except Exception:missing.append({'from':uri,'p':p,'ref':x['$ref'],'fragment':True})
   refs[uri].append(target)
test('306资源所有ref与fragment可解',not missing,missing)
reverseMiss=[u for u,n in original.items()if any(isinstance(x,str)and x.split('#')[0]in mapping for _,x in walk(n))and u not in mapping]
staleNew=[{'uri':u,'pointer':p,'value':x}for u in mapping.values()for p,x in walk(current[u])if isinstance(x,str)and x.split('#')[0]in mapping]
test('逆引用语义URI闭合及新资源不偷回旧受影响URI',not reverseMiss and not staleNew,{'reverseMiss':reverseMiss,'staleNew':staleNew})
seen=set();todo=list(reg['candidateRoots'])
while todo:
 u=todo.pop()
 if u in seen:continue
 seen.add(u);todo.extend(refs[u])
test('候选根可达只落完整registry',all(u in current for u in seen),{'roots':len(reg['candidateRoots']),'reachable':len(seen)})
# exact present authority chain
selection=read(ROOT/memory['candidate_submission_selection516']['path']);model=read(ROOT/memory['working_model']['path']);oldmodel=read(ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/模具资格153整合候选490/model-proposal.json');test('memory准确516/161字节核同',H(ROOT/memory['working_model']['path'])==memory['working_model']['sha256']and H(ROOT/memory['candidate_submission_selection516']['path'])==memory['candidate_submission_selection516']['sha256'])
identities=[]
for c in enc:
 matches=[(i,x)for i,x in enumerate(selection['entries'])if x.get('unitKey')==c['unitKey']and x.get('actionVariantKey')==c['actionVariantKey']and x.get('commandCode')==c['commandCode']];identities.append({'command':c['commandCode'],'Unit':c['unitKey'],'AV':c['actionVariantKey'],'selectionPointers':['/entries/'+str(i)for i,x in matches],'runtimePermissionIssued':[x.get('runtimePermissionIssued')for i,x in matches]})
test('六准确UnitAVcommand各唯一选定516',len(identities)==6 and all(len(x['selectionPointers'])==1 for x in identities))
public=[]
for c in enc:
 for role,r in c['roles'].items():
  if role=='execution':continue
  uri=r['schema'].get('$id')
  # native selected nodes often omit $id, use known origin pair.
  if not uri:uri=next((u for u,o in old['origins'].items()if o['path']==r['path']and o['pointer']==r['pointer']),None)
  public.append({'command':c['commandCode'],'role':role,'uri':uri,'unchanged':bool(uri)and current[uri]==original[uri]})
test('六身份公开角色原值不被改写',all(x['unchanged']for x in public),public)
newTables={t['name']:(i,t)for i,t in enumerate(model['tables'])};oldTables={t['name']:(i,t)for i,t in enumerate(oldmodel['tables'])};names=['business_subject','business_rule_definition','mold_maintenance_expense_allocation','quality_scope_account','mold'];tableNodes={};physical=[]
for n in names:
 i,t=newTables[n];oi,ot=oldTables[n];tableNodes[n]={'current':{'path':memory['working_model']['path'],'pointer':'/tables/'+str(i),'node':t},'old':{'pointer':'/tables/'+str(oi),'node':ot}}
 physical.append({'table':n,'currentColumns':[x['name']for x in t['columns']],'oldColumns':[x['name']for x in ot['columns']],'constraintChangedKeys':[k for k in ['primary_key','unique','check_constraints','partial_unique_indexes','foreign_keys']if t.get(k)!=ot.get(k)]})
(OUT/'确读五表原完整节点.json').write_text(json.dumps(tableNodes,ensure_ascii=False,indent=2));sub=current[mapping['urn:mrpmes:moldParents493:row.business_subject']];test('当前目录恰六物理列/全required/封闭',set(sub['properties'])=={x['name']for x in newTables['business_subject'][1]['columns']}==set(sub['required'])and len(sub['properties'])==6 and sub['additionalProperties']is False)
constraints=read(P/'current161-projected-table-constraint-deltas.json');constraintChecks=[]
for row in constraints['deltas']:
 n=row['table'];_,t=newTables[n];_,ot=oldTables[n]
 for k,v in row['differences'].items():constraintChecks.append({'table':n,'kind':k,'actual':v['before']==ot.get(k)and v['current']==t.get(k)})
test('声明CHECK/FK差异准确回实际153/161原表',all(x['actual']for x in constraintChecks),constraintChecks)
for n in ['business_rule_definition','mold_maintenance_expense_allocation','quality_scope_account','business_subject']:
 u=next(u for u in mapping if u.endswith(':row.'+n));annotation=current[mapping[u]]['x-localCurrent161TableConstraintBinding'];test(n+'注解定位准确且不报SQL已执行',annotation['modelSha256']==memory['working_model']['sha256']and ptr(model,annotation['modelTablePointer'])['name']==n and annotation['actualConstraintEvaluationRequired']is True and annotation['notSchemaEngineProof']is True)
test('候选运行授予全false',all(reg[k]is False for k in ['formal493Compatible','global139','SQL','protectedProviderInstalled']))
# Freeze only actual pure source and compact evidence; never copy large full models/registry.
(OUT/'moldDirectoryReference.fixed.mjs').write_bytes((P/'moldDirectoryReference.mjs').read_bytes());pins[str((P/'moldDirectoryReference.mjs').relative_to(ROOT))]=H(P/'moldDirectoryReference.mjs')
(OUT/'原件定位与抽取.json').write_text(json.dumps({'originChecks':originChecks,'identities':identities,'physical':physical,'changedResources':changes,'publicRoles':public,'missing':missing,'reachable':sorted(seen)},ensure_ascii=False,indent=2));(OUT/'起pin.json').write_text(json.dumps(pins,ensure_ascii=False,indent=2));(OUT/'独立静态结果.json').write_text(json.dumps({'checks':checks,'pass':sum(x['pass']for x in checks),'fail':sum(not x['pass']for x in checks),'scope':'静态来源/引用/选定/差异；未执行Schema引擎、owner、SQL或运行准入'},ensure_ascii=False,indent=2));print(json.dumps({'pass':sum(x['pass']for x in checks),'fail':[(x['name'],x['detail'])for x in checks if not x['pass']],'pins':len(pins)},ensure_ascii=False))

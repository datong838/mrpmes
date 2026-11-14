from pathlib import Path
from copy import deepcopy
import json,hashlib,urllib.parse
HERE=Path(__file__).resolve().parent
ROOT=HERE
while not (ROOT/'AGENTS.md').exists():
 if ROOT.parent==ROOT:raise RuntimeError('missing project')
 ROOT=ROOT.parent
BASE=HERE.parent/'准确合同读核'
OLDMODEL='861805d597b826b97ea6c8a5c09c7090883531d5724bc45a8d0205d6397b2930'
MODEL='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
OLDLAYOUT='63df9e01e3f53dd2097ba0a8b1d88e75db8f19f8d260071fcaa6618aa8aa9545'
PROFILE='LOCAL.P15.02.source161-candidate.1'
def canon(v):return json.dumps(v,sort_keys=True,ensure_ascii=False,separators=(',',':'))
def digest(v):return hashlib.sha256(canon(v).encode()).hexdigest()
def put(name,v):(HERE/name).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def filepin(p):return {'path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
catalog_bytes=(BASE/'schema-catalog.json').read_bytes();encoding_bytes=(BASE/'encoding-contracts.json').read_bytes()
initial_pins=[{'path':str(p.relative_to(ROOT)),'sha256':hashlib.sha256(v).hexdigest()}for p,v in [(BASE/'schema-catalog.json',catalog_bytes),(BASE/'encoding-contracts.json',encoding_bytes),(Path(__file__).resolve(),Path(__file__).read_bytes())]]
catalog=json.loads(catalog_bytes);original=catalog['registry'];frozen=deepcopy(original)
encoding=json.loads(encoding_bytes)['commands']
avs={x['actionVariantKey']for x in encoding};codes={x['commandCode']for x in encoding};units={x['unitKey']for x in encoding}
newid=lambda u:'urn:local:mrpmes:p15-02:source161-candidate.1:'+u.removeprefix('urn:mrpmes:')
subject='urn:mrpmes:moldParents493:row.business_subject'
positive=deepcopy(encoding[0]['roles']['business']['schema']['properties']['payload']['properties']['expected']['properties']['moldVersion'])
positive['description']='Current161 positive directory row_version only; immutable registration version, never mold/control/transfer business CAS.'
newsubject={'$id':subject,'type':'object','additionalProperties':False,'properties':{
 'id':{'type':'string','format':'uuid'},'tenant_id':{'type':'string','format':'uuid'},
 'created_at':deepcopy(original['urn:mrpmes:mold492:row.mold']['properties']['created_at']),
 'row_version':positive,'subject_kind':{'type':'string','maxLength':64},'object_id':{'type':'string','format':'uuid'}},
 'required':['id','tenant_id','created_at','row_version','subject_kind','object_id']}
def scope_node(x):
 if isinstance(x,list):return [scope_node(v)for v in x]
 if not isinstance(x,dict):return x
 out={k:scope_node(v)for k,v in x.items()}
 props=out.get('properties',{})
 for name,allowed in [('profileKey',avs),('commandCode',codes),('actionVariantKey',avs),('unitKey',units)]:
  q=props.get(name)
  if isinstance(q,dict):
   if 'const'in q and q['const']not in allowed:props[name]=False
   elif 'enum'in q:
    selected=[v for v in q['enum']if v in allowed]
    if selected:q['enum']=selected
    else:props[name]=False
 if props.get('modelSha256')=={'const':OLDMODEL}:props['modelSha256']={'const':MODEL}
 return out
working={u:scope_node(s)for u,s in original.items()};working[subject]=newsubject
source='urn:mrpmes:moldJoint493:source'
working[source]['properties']['nativeInterpretation']={'$ref':'urn:mrpmes:moldJoint493:native.custody'}
# New layout has its own explicit LOCAL canonical manifest, not an old issuer digest.
modelp=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
assert hashlib.sha256(modelp.read_bytes()).hexdigest()==MODEL
initial_pins.append(filepin(modelp))
tables={t['name']:t for t in json.loads(modelp.read_text())['tables']}
oldmodelp=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/模具资格153整合候选490/model-proposal.json'
assert hashlib.sha256(oldmodelp.read_bytes()).hexdigest()==OLDMODEL
initial_pins.append(filepin(oldmodelp))
oldtables={t['name']:t for t in json.loads(oldmodelp.read_text())['tables']}
projection=[];column_gaps=[];physical_column_deltas=[];constraint_deltas=[]
constraint_keys=['primary_key','unique','check_constraints','partial_unique_indexes','foreign_keys']
for uri,schema in working.items():
 if ':row.'not in uri:continue
 table=uri.split(':row.',1)[1]
 if table not in tables or table not in oldtables:continue
 differences={k:{'before':oldtables[table].get(k),'current':tables[table].get(k)}for k in constraint_keys if oldtables[table].get(k)!=tables[table].get(k)}
 if differences:
  constraint_deltas.append({'table':table,'schemaUri':uri,'differences':differences})
  schema['x-localCurrent161TableConstraintBinding']={'table':table,'modelSha256':MODEL,'modelTablePointer':'/tables/'+str(next(i for i,t in enumerate(json.loads(modelp.read_text())['tables'])if t['name']==table)),'currentConstraintDigest':digest({k:tables[table].get(k)for k in constraint_keys}),'actualConstraintEvaluationRequired':True,'notSchemaEngineProof':True}
for uri,schema in sorted(working.items()):
 if ':row.'not in uri:continue
 table=uri.split(':row.',1)[1]
 if table not in tables:continue
 columns={c['name']:c for c in tables[table]['columns']};used=list(schema.get('properties',{}))
 for c in used:
  if c not in columns:column_gaps.append({'schema':uri,'table':table,'missingColumn':c})
 for c in used:
  oldcol=next((v for v in oldtables[table]['columns']if v['name']==c),None)
  if table!='business_subject'and oldcol and c in columns:
   for attr in ['type','nullable']:
    if oldcol.get(attr)!=columns[c].get(attr):physical_column_deltas.append({'table':table,'column':c,'attribute':attr,'before':oldcol.get(attr),'current':columns[c].get(attr)})
 row=deepcopy(schema)
 if schema!=original[uri]:row['$id']=newid(uri)
 projection.append({'table':table,'schema':row,'current161Columns':[columns[c]for c in used if c in columns],'currentPrimaryKey':tables[table]['primary_key']})
layout={'schemaVersion':PROFILE+'/projection-layout','codec':'LOCAL.P15.02.python-json-codepoint-sort-utf8.1','modelSha256':MODEL,'supportedCommands':sorted(codes),'projections':projection,'selfDigestExcluded':True,'original493LayoutIssuerClaimed':False}
layout_bytes=canon(layout).encode();layout_digest=hashlib.sha256(layout_bytes).hexdigest();(HERE/'projection-layout.body.json').write_bytes(layout_bytes)
def layout_replace(x):
 if isinstance(x,dict):return {k:layout_replace(v)for k,v in x.items()}
 if isinstance(x,list):return [layout_replace(v)for v in x]
 return layout_digest if x==OLDLAYOUT else x
working={u:layout_replace(s)for u,s in working.items()}
def strings(x):
 if isinstance(x,str):yield x
 elif isinstance(x,dict):
  for k,v in x.items():
   if k!='$id':yield from strings(v)
 elif isinstance(x,list):
  for v in x:yield from strings(v)
def deps(s):return {urllib.parse.urldefrag(v)[0]for v in strings(s)if urllib.parse.urldefrag(v)[0]in original}
roots=[]
for x in encoding:roots.extend(v['schema']['$id']for v in x['roles'].values())
roots+=['urn:mrpmes:moldJoint493:'+v for v in ['source','source.used','prepared.plan','final.evaluation','private.ready.frame']]
seen=set();todo=list(roots)
while todo:
 u=todo.pop()
 if u in seen:continue
 assert u in original,u
 seen.add(u);todo.extend(deps(working[u])-seen)
affected={u for u in seen if working[u]!=original[u]}
while True:
 more={u for u in seen if deps(working[u])&affected}
 if more<=affected:break
 affected|=more
mapping={u:newid(u)for u in sorted(affected)}
def rewrite(x):
 if isinstance(x,dict):return {k:rewrite(v)for k,v in x.items()}
 if isinstance(x,list):return [rewrite(v)for v in x]
 if isinstance(x,str):
  u,f=urllib.parse.urldefrag(x)
  if u in mapping:return mapping[u]+('#'+f if f else '')
 return x
new={};changes=[];versions=[]
def diff(a,b,p=''):
 if type(a)!=type(b):return [{'op':'replace','path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   q=p+'/'+k.replace('~','~0').replace('/','~1')
   if k not in a:out.append({'op':'add','path':q,'after':b[k]})
   elif k not in b:out.append({'op':'remove','path':q,'before':a[k]})
   else:out+=diff(a[k],b[k],q)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'op':'replace','path':p,'before':a,'after':b}]
  return sum((diff(v,b[i],p+'/'+str(i))for i,v in enumerate(a)),[])
 return []if a==b else[{'op':'replace','path':p,'before':a,'after':b}]
for old,uri in mapping.items():
 schema=deepcopy(working[old]);sv=schema.get('properties',{}).get('schemaVersion')
 if isinstance(sv,dict)and isinstance(sv.get('const'),str):
  before=sv['const'];sv['const']=PROFILE+'/'+before;versions.append({'oldUri':old,'newUri':uri,'before':before,'after':sv['const']})
 schema=rewrite(schema);assert schema['$id']==uri;new[uri]=schema
 changes.append({'oldUri':old,'newUri':uri,'sourceOrigin':catalog['origins'][old],'changes':diff(original[old],schema)})
registry={**deepcopy(original),**new};assert all(registry[u]==frozen[u]for u in original)
candidate_roots=[mapping.get(u,u)for u in dict.fromkeys(roots)]
refs=[];missing=[];old_backrefs=[]
def walk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items():yield from walk(v,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):yield from walk(v,p+'/'+str(i))
for uri,schema in new.items():
 for p,x in walk(schema):
  if isinstance(x,dict)and '$ref'in x:
   base,fragment=urllib.parse.urldefrag(x['$ref']);base=base or uri
   refs.append({'from':uri,'pointer':p+'/$ref','ref':x['$ref']})
   if base not in registry:missing.append(refs[-1])
   elif fragment:
    v=registry[base]
    for k in urllib.parse.unquote(fragment).lstrip('/').split('/'):v=v[int(k)]if isinstance(v,list)else v[k.replace('~1','/').replace('~0','~')]
  if isinstance(x,str)and urllib.parse.urldefrag(x)[0]in affected:old_backrefs.append({'from':uri,'pointer':p,'value':x})
assert not missing and not old_backrefs
put('candidate-registry.json',{'profile':PROFILE,'registry':registry,'candidateRoots':candidate_roots,'originalRegistryIntact':True,'supportedCommands':sorted(codes),'formal493Compatible':False,'global139':False,'SQL':False,'protectedProviderInstalled':False})
put('old-to-new-uri-map.json',{'profile':PROFILE,'mapping':mapping,'schemaVersions':versions,'publicSelected':[{ 'commandCode':x['commandCode'],'roles':{k:{'original':v['schema']['$id'],'candidate':mapping.get(v['schema']['$id'],v['schema']['$id'])}for k,v in x['roles'].items()}}for x in encoding]})
put('exact-json-differences.json',changes)
put('generation-check.json',{'profile':PROFILE,'originalResources':len(original),'candidateForwardResources':len(seen),'newLocalResources':len(new),'directChangedResources':sorted(u for u in seen if working[u]!=original[u]),'allReverseDependenciesRenamed':True,'references':refs,'unresolved':missing,'candidateBackReferencesToChangedOldDefinitions':old_backrefs,'originalNodesUnchanged':True,'newLayout':{'file':'projection-layout.body.json','sha256':layout_digest,'codec':layout['codec']},'projectionColumnGapsAgainstCurrent161':column_gaps,'nonDirectoryProjectedColumnTypeOrNullDeltas':physical_column_deltas,'current161TableConstraintDeltas':constraint_deltas,'currentQualificationVerified':False,'fullSchemaEngineExecuted':False})
put('current161-projected-table-constraint-deltas.json',{'scope':'full current physical predicate obligations; annotation/digest does not execute SQL or discharge protected provider duties','deltas':constraint_deltas,'nonDirectoryColumnTypeOrNullDeltas':physical_column_deltas})
put('source-pins-before.json',initial_pins)
after=[{**x,'endSHA256':filepin(ROOT/x['path'])['sha256'],'same':filepin(ROOT/x['path'])['sha256']==x['sha256']}for x in initial_pins]
assert all(x['same']for x in after),'input source drift'
put('source-pins-after.json',{'sourceStable':all(x['same']for x in after),'files':after})
put('generator-terminal.json',{'status':'generated','newResources':len(new),'closureMissing':len(missing),'oldBackrefs':len(old_backrefs),'projectionColumnGaps':column_gaps,'businessExecuted':False})
print(json.dumps({'newResources':len(new),'closureMissing':len(missing),'oldBackrefs':len(old_backrefs),'projectionColumnGaps':column_gaps}))

import json,hashlib
from pathlib import Path
b=Path('docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/原值接续/结果集接续读核');o=b/'初次结果发布权源';old=json.loads((b/'schema-catalog.json').read_text());files={};aliases={};nodes={};queue=[]
def readfile(path):
 if path not in files:
  raw=Path(path).read_bytes();files[path]={'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'root':json.loads(raw)}
 return files[path]
def at(root,p):
 for s in p.strip('/').split('/')if p else []:root=root[int(s)]if isinstance(root,list)else root[s.replace('~1','/').replace('~0','~')]
 return root
def addAlias(uri,path,pointer):
 f=readfile(path);v=at(f['root'],pointer);aliases[uri]={'path':path,'sourceSHA256':f['sha256'],'entryPointer':pointer,'resourcePointer':pointer if isinstance(v,dict)and v.get('$id')==uri else '','baseURI':v.get('$id',f['root'].get('$id')) if isinstance(v,dict)else f['root'].get('$id')}
 rootURI=f['root'].get('$id')
 if rootURI and rootURI not in aliases:aliases[rootURI]={'path':path,'sourceSHA256':f['sha256'],'entryPointer':'','resourcePointer':'','baseURI':rootURI}
def addNode(path,pointer,baseURI):
 f=readfile(path);k=f['sha256']+'#'+pointer
 if k not in nodes:
  v=at(f['root'],pointer);nodes[k]={'path':path,'sourceSHA256':f['sha256'],'pointer':pointer,'baseURI':v.get('$id',baseURI)if isinstance(v,dict)else baseURI,'schema':v};queue.append(k)
 return k
for a in old['origins']:
 f=readfile(a['path']);assert f['sha256']==a['sha256'];addAlias(a['uri'],a['path'],a['pointer'])
p=str(b/'初次结果事务投影/initialNumericCriterionSnapshot.local.schema.json');f=readfile(p);addAlias(f['root']['$id'],p,'')
roles={k:v['uri']for k,v in json.loads((b/'完整五角色与B-R-native.json').read_text())['selection']['selectedFiveRoles'].items()}
roles.update(nativeRequest='urn:mrpmes:operations437:native:0c57af497fc2d6d08dd4',nativeResponse='urn:mrpmes:operations437:native:c5cb41414a73624e6871',nativeEvent='urn:mrpmes:operations437:native:32043f86d19e315300fb',criterionSnapshot=f['root']['$id'],domainResponse='urn:mrpmes:envelope428:domain-response-AV458-89068fbf8cdd1fbf5671',actualNativeRequest='urn:mrpmes:native489:fork:be6d86d772d2d61d60c25a10')
for uri in roles.values():
 a=aliases[uri];addNode(a['path'],a['entryPointer'],a['baseURI'])
def walk(x,baseURI):
 if isinstance(x,dict):
  baseURI=x.get('$id',baseURI)
  if '$ref'in x:yield baseURI,x['$ref']
  for k,v in x.items():
   if k!='$defs'and isinstance(v,(dict,list)):yield from walk(v,baseURI)
 elif isinstance(x,list):
  for v in x:yield from walk(v,baseURI)
refs=[]
while queue:
 k=queue.pop(0);n=nodes[k]
 for baseURI,ref in walk(n['schema'],n['baseURI']):
  uri,sep,frag=ref.partition('#');uri=uri or baseURI
  if uri not in aliases:raise Exception('unresolved '+uri+' '+ref)
  a=aliases[uri];pointer=a['resourcePointer']+frag if sep and frag else a['entryPointer'];target=addNode(a['path'],pointer,a['baseURI']);refs.append({'fromNode':k,'baseURI':baseURI,'ref':ref,'targetNode':target})
cat={'version':'LOCAL.P11.02.initial-publication-fixed-catalog.1','nodes':nodes,'aliases':aliases,'referenceEdges':refs,'selectedRoles':roles,'sourceFiles':[{'path':p,'sha256':f['sha256'],'bytes':f['bytes']}for p,f in files.items()],'originalNodesUnchanged':True,'compilerAddsOldURNKeywords':False,'unreferencedGlobalDefinitionsNotImported':True,'sourceGuardAndBodyAdoptionComplete':False,'global139Issued':False}
(o/'publicationCatalog.json').write_text(json.dumps(cat,ensure_ascii=False,indent=2)+'\n');print(len(nodes),len(refs),len(files))

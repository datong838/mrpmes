import json,hashlib,subprocess,copy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[6]
# Resolve project root without depending on caller cwd.
while not (ROOT/'HANDOFF.md').exists(): ROOT=ROOT.parent
OUT=Path(__file__).parent
idx={}; loaded={}
def walk(x,path,file):
 if isinstance(x,dict):
  if '$id' in x: idx.setdefault(x['$id'],(x,file,path))
  for k,v in x.items():walk(v,path+'/'+k.replace('~','~0').replace('/','~1'),file)
 elif isinstance(x,list):
  for i,v in enumerate(x):walk(v,path+'/'+str(i),file)
def load(p):
 p=str(p)
 if p not in loaded:
  b=(ROOT/p).read_bytes();d=json.loads(b); loaded[p]=hashlib.sha256(b).hexdigest();walk(d,'',p)
def locate(uri):
 if uri not in idx:
  p=subprocess.run(['rg','-l','-F','"$id": "'+uri+'"','docs/system'],cwd=ROOT,capture_output=True,text=True)
  for f in p.stdout.splitlines():
   try:load(f)
   except (ValueError,OSError):pass
 if uri not in idx:raise ValueError('Missing '+uri)
 return idx[uri]
load('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json')
load('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json')
registry={};meta={};seen=set()
def ptr(d,p):
 for k in p.split('/')[1:]:d=d[k.replace('~1','/').replace('~0','~')]
 return d
def place(d,p,v):
 keys=p.split('/')[1:]
 for k in keys[:-1]:d=d.setdefault(k.replace('~1','/').replace('~0','~'),{})
 d[keys[-1].replace('~1','/').replace('~0','~')]=copy.deepcopy(v)
def add(ref,base=''):
 uri,_,frag=ref.partition('#');uri=uri or base
 mark=uri+'#'+frag
 if mark in seen:return
 seen.add(mark);source,file,path=locate(uri)
 if uri not in registry:
  registry[uri]={k:copy.deepcopy(v) for k,v in source.items() if k!='$defs'}
  meta[uri]={'path':file,'pointer':path,'sha256':loaded[file],'retainedPointers':[]}
 if frag:
  target=ptr(source,frag);place(registry[uri],frag,target);meta[uri]['retainedPointers'].append(frag)
 else:target=source
 def scan(x):
  if isinstance(x,dict):
   if '$ref' in x:add(x['$ref'],uri)
   for k,v in x.items():
    if k!='$defs':scan(v)
  elif isinstance(x,list):
   for v in x:scan(v)
 scan(target)
AV=['AV458-fa03e581bdc03e43b8ed','AV458-c17d0aca95b14f0cffe5','AV458-8cece25a405c3911a4cb','AV458-714a91665b8e937d23d3','AV458-65096ac862f11c5bf896','AV458-b0e62570a5e1c7776d5b']
roots=[]
for av in AV:
 for role in ['logical','response','transport','execution','event','domain-response']:
  uri='urn:mrpmes:envelope428:'+role+'-'+av;roots.append(uri);add(uri)
routefile='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/597变体1791未来139精确角色候选选版.json'
routes=json.loads((ROOT/routefile).read_text())['roleRoutes']
for i in range(87,93):
 for role in routes[i]['roles']:
  uri=role['uri'];roots.append(uri);add(uri)
sourceSupplementRoots=[]
for uri in ['urn:mrpmes:adapters451:current.source','urn:mrpmes:adapters451:current.guard','urn:mrpmes:adapters451:source.used','urn:mrpmes:operations437:guard','urn:mrpmes:source487:current:bee477c82697a5adf08a']:
 sourceSupplementRoots.append(uri);add(uri)
base='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/'
sourcefiles=['business_input3.schema.json','business_result3.schema.json','trusted_context2.schema.json','content-codecs/collection.content2.schema.json','quality_sampling_collection.source81.schema.json','quality_sampling_requirement.source81.schema.json','quality_criterion_sampling_method_binding.source81.schema.json']
sourcefiles += [str(p.relative_to(ROOT/base)) for p in (ROOT/base/'physical-lifecycle-design/roles').glob('*.schema.json') if p.name!='business_subject.source84.schema.json']
for file in sourcefiles:
 path=base+file;load(path);uri=json.loads((ROOT/path).read_text())['$id'];sourceSupplementRoots.append(uri);add(uri)
result={'kind':'Original schema reference closure; unused $defs omitted, all retained nodes and $refs unchanged','roots':roots,'sourceSupplementRoots':sourceSupplementRoots,'sourceSupplementBoundary':'Exact original source/guard lineage plus historical/domain-specific source references and source487 non-adopted candidate; not current161 issuer qualification','registry':registry,'sources':meta,'referenceTargetsVisited':len(seen),'sourceGuardAndBodyAdoptionComplete':False}
(OUT/'schema-catalog.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print({'resources':len(registry),'references':len(seen),'bytes':(OUT/'schema-catalog.json').stat().st_size})

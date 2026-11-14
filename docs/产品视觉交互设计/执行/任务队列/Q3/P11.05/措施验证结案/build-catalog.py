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
AV=['AV460-e61f013a29cdaad577c2','AV460-122b82fd1d8fafa425aa','AV460-7d5c051c82ef476a1e3e']
roots=[]
for av in AV:
 for role in ['logical','response','transport','execution','domain-response']:
  uri='urn:mrpmes:envelope428:'+role+'-'+av;roots.append(uri);add(uri)
# Actual native request roots follow each exact 515 detailed entry; native R roots from original role source.
for av in AV:
 source=idx['urn:mrpmes:envelope428:response-'+av][0]
 # logical/execution/event closure already captures actual native request refs.
for key in ['8c21342d3e6d3a919d4ba699','853607967d3c71114f26405d','2fd8542cf9cbe6fe9ef41c13']:
 uri='urn:mrpmes:native489:fork:'+key;roots.append(uri);add(uri)
for av in AV:
 uri='urn:mrpmes:event502:adopted-design#/$defs/event-'+av;roots.append(uri);add(uri)
result={'kind':'Original schema reference closure; unused $defs omitted, all retained nodes and $refs unchanged','roots':roots,'registry':registry,'sources':meta,'referenceTargetsVisited':len(seen),'sourceGuardAndBodyAdoptionComplete':False,'adoptionBoundary':'Exact selected four592/428 roles + event502 replacement; D515-P2-01 design delta remains unmaterialized in original schemas; not runtime issue'}
(OUT/'schema-catalog.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print({'resources':len(registry),'references':len(seen),'bytes':(OUT/'schema-catalog.json').stat().st_size})

import json,hashlib,subprocess,re
from pathlib import Path
OUT=Path(__file__).resolve().parent
ROOT=OUT
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
cache={};index={};pins={}
def load(p):
 p=str(p)
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);pins[p]=hashlib.sha256(b).hexdigest()
  def scan(x,ptr=''):
   if isinstance(x,dict):
    if '$id' in x:index.setdefault(x['$id'],(p,ptr,x))
    for k,v in x.items():scan(v,ptr+'/'+k.replace('~','~0').replace('/','~1'))
   elif isinstance(x,list):
    for i,v in enumerate(x):scan(v,ptr+'/'+str(i))
  scan(cache[p])
 return cache[p]
def at(o,p):
 for k in p.split('/')[1:]:o=o[int(k)] if isinstance(o,list) else o[k.replace('~1','/').replace('~0','~')]
 return o
def locate(uri):
 if uri not in index:
  r=subprocess.run(['rg','-l','-F','"'+uri+'"','docs/system'],cwd=ROOT,capture_output=True,text=True)
  for f in r.stdout.splitlines():
   if f.endswith('.json'):
    try:load(f)
    except (ValueError,OSError):pass
 if uri not in index:raise KeyError(uri)
 return index[uri]
m=load('docs/project-memory/10-当前设计状态.json');selection=m[m['current_candidate_submission_selection_key']]['path'];s=load(selection)
base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
bpath=base+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json';b=load(bpath)
samples=[]
for i in [99,100,101,113,114,509]:
 r=s['entries'][i];br=b['entries'][i];ov=b['overrides'][int(br['localOverridePointer'].split('/')[-1])];ref=ov['selectedDetailedDesign'];d=at(load(ref['path']),ref['pointer']);roots=[]
 for role,x in d['selectedFiveRoles'].items():roots.append((role,x['path'],x['pointer']))
 roots.append(('nativeInput',d['nativeInput']['path'],d['nativeInput']['pointer']))
 hits=[];labelhits=[];unresolved=[];visited=set();cut=[];maxdepth=[0]
 def walk(x,file,ptr,baseuri,refdepth,stage):
  maxdepth[0]=max(maxdepth[0],refdepth)
  if isinstance(x,dict):
   baseuri=x.get('$id',baseuri)
   labels=[v for v in ([x['const']] if 'const' in x else x.get('enum',[])) if isinstance(v,str) and re.search(r'interactive_desktop|interactive_web|mobile|touchscreen|management_screen|device_sync|web_client|desktop_client',v,re.I)]
   if labels:labelhits.append({'stage':stage,'path':file,'pointer':ptr,'declaredValues':labels,'refDepth':refdepth})
   if isinstance(x.get('properties'),dict):
    for key,v in x['properties'].items():
     if re.search(r'channel|terminal|clientInstance|capabilityLease|loginSession',key,re.I):hits.append({'stage':stage,'path':file,'pointer':ptr+'/properties/'+key,'property':key,'required':key in x.get('required',[]),'schema':v,'refDepth':refdepth})
   if '$ref' in x:
    uri,_,frag=x['$ref'].partition('#');uri=uri or baseuri;mark=(uri,frag,stage)
    if mark not in visited:
     visited.add(mark)
     if refdepth>=12:cut.append({'stage':stage,'ref':x['$ref']})
     else:
      try:
       f,p,n=locate(uri);n=at(n,frag) if frag else n;walk(n,f,p+frag,uri,refdepth+1,stage)
      except (KeyError,ValueError,TypeError) as e:unresolved.append({'stage':stage,'ref':x['$ref'],'error':str(e)})
   for k,v in x.items():
    if k not in ['$defs','$ref']:walk(v,file,ptr+'/'+k.replace('~','~0').replace('/','~1'),baseuri,refdepth,stage)
  elif isinstance(x,list):
   for j,v in enumerate(x):walk(v,file,ptr+'/'+str(j),baseuri,refdepth,stage)
 for stage,f,p in roots:
  o=load(f);node=at(o,p);walk(node,f,p,o.get('$id',''),0,stage)
 samples.append({'selectionIndex':i,'selection':r,'selection515Pointer':'/entries/'+str(i),'overridePointer':br['localOverridePointer'],'detailSource':ref,'caller':d['callerMode'],'roleSources':d['selectedFiveRoles'],'nativeInput':d['nativeInput'],'businessContent':d['exactBusinessContent'],'page':d['pageAndOutput'],'channelTerminalFields':hits,'channelLikeConstEnums':labelhits,'maxObservedRefDepth':maxdepth[0],'visitedRoleRefTargets':len(visited),'refDepthLimit':12,'cut':cut,'unresolved':unresolved,'noRuntimeGrant':True})
model=load(m[m['current_candidate_model_key']]['path']);names=['tenant','site','legal_entity','employee','user_account','role','permission','role_permission','user_role','access_policy_revision','authorization_delegation','terminal_instance','capability_lease','workspace_context','client_release_manifest','source_identity_verification','terminal_identity','contract_command_revision','contract_schema_revision','read_context_scope_snapshot','read_context_scope_subject','read_context','read_context_capture','access_authority_control','access_authority_event','access_role_revision','access_scope_revision','access_scope_selector','access_role_rule','access_role_assignment','access_assignment_revision','employment_assignment','employment_assignment_scope','employment_assignment_effective_segment','content_access_control','content_access_revision']
tables=[{'pointer':'/tables/'+str(i),'table':t}for i,t in enumerate(model['tables']) if t['name'] in names]
productPath=m[m['current_candidate_product_read_unification_key']]['path'];product=load(productPath)
metadata={'kind':'EXACT_SOURCE_TRACE_NOT_RUNTIME_ADMISSION','samples':samples,'modelTables':tables,'modelTableNameSearch':{'terminalKindColumnPresent':any(c['name']=='terminal_kind' for t in model['tables'] for c in t['columns']),'possibleLoginSessionTables':[t['name']for t in model['tables'] if re.search(r'(login|auth|user)_session',t['name'])],'warning':'ai_session is not a generic login session table; absent schema/table is not proof that all identity-provider services are absent.'},'product':{'path':productPath,'commonPermission517':product['commonPermission517'],'pages':[{'pointer':'/pages/'+str(i),'value':product['pages'][i]}for i in [18,19]]},'sourcePins':pins,'limits':'Finite selected six roles/native request reference trace, max12 reference hops per role; field absence is not runtime authorization or global source nonexistence.'}
after={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest()for p in pins};metadata['sourcePinsAfter']=after;metadata['stable']=pins==after
(OUT/'当前端岗来源定位.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'samples':[{'index':r['selectionIndex'],'caller':r['caller'],'hits':len(r['channelTerminalFields']),'refs':r['visitedRoleRefTargets'],'cut':len(r['cut']),'unresolved':len(r['unresolved'])}for r in samples],'tables':len(tables),'sourceFiles':len(pins),'stable':metadata['stable']},ensure_ascii=False))

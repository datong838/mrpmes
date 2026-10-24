#!/usr/bin/env python3
"""Expand only explicitly selected public business inputs; never execution/private snapshots."""
from pathlib import Path
import json,hashlib,subprocess,collections,re
ROOT=Path(__file__).resolve().parents[3]; OUT=ROOT/'docs/产品可视化/数据'; PUBLIC=ROOT/'docs/产品可视化/原型/public/data'
product=json.loads((OUT/'现行产品与准确动作.json').read_text());cache={};ids={};misses=set();sources={}
def walkids(x,path,ptr=''):
 if isinstance(x,dict):
  if isinstance(x.get('$id'),str):
   if x['$id'] in ids:
    existing=ids[x['$id']][0]
    assert json.dumps(existing,sort_keys=True,ensure_ascii=False)==json.dumps(x,sort_keys=True,ensure_ascii=False),'ambiguous registered schema resource '+x['$id']
   ids[x['$id']]=(x,path,ptr)
  for k,v in x.items():walkids(v,path,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):walkids(v,path,ptr+'/'+str(i))
def load(path):
 if path not in cache:
  raw=(ROOT/path).read_bytes();cache[path]=json.loads(raw);sources[path]={'path':path,'sha256':hashlib.sha256(raw).hexdigest()}
  # Comparison evidence may embed many historical schemas with the same $id. It is not a schema registry.
  schema_resource=path.endswith('.schema.json') or (isinstance(cache[path],dict) and ('$schema' in cache[path] or '$defs' in cache[path]))
  if schema_resource:
   # 此版本分叉包同时保存旧contract；仅注册10所选目录明确指向的当前输入。
   if path.endswith('/bind464/contracts/version.fork.bundle.schema.json'):
    pins=sorted({a['detail']['businessOriginal']['pointer']+'/oneOf/1' for a in product['actions'] if '/P3-平台身份导入纠正139/' in a['source']['path'] and a['code'] in ['import.preview','import.commitValidated'] and a['detail'].get('businessOriginal',{}).get('path')==path})
    assert len(pins)==2
    sources[path]['schemaRegistrationPointers']=pins
    for ptr in pins:walkids(at(cache[path],ptr),path,ptr)
   else:walkids(cache[path],path)
 return cache[path]
def at(x,ptr):
 for key in ptr.lstrip('#').strip('/').split('/') if ptr.lstrip('#') else []:
  key=key.replace('~1','/').replace('~0','~');x=x[int(key)] if isinstance(x,list) else x[key]
 return x
def ref_uri(uri,base,context=''):
 stem,_,frag=uri.partition('#')
 if not stem:
  root=load(base);resource=''
  # JSON Schema fragment is relative to the nearest embedded $id resource.
  parts=context.strip('/').split('/') if context else []
  for n in range(len(parts)+1):
   q='/'+'/'.join(parts[:n]) if n else '';node=at(root,q)
   if isinstance(node,dict) and '$id' in node:resource=q
  return at(at(root,resource),frag),base,resource+('/'+frag.strip('/') if frag else '')
 if stem in ids:
  x,path,ptr=ids[stem];return at(x,frag),path,ptr+('/'+frag.strip('/') if frag else '')
 if stem.startswith('urn:'):
  if stem in misses:raise ValueError('unresolved '+stem)
  found=subprocess.run(['rg','-l','--glob','*.json',r'"\$id"\s*:\s*"'+re.escape(stem)+'"',str(ROOT/'docs/system/新MES系统设计/全波次设计附件')],capture_output=True,text=True)
  for file in found.stdout.splitlines():
   try:load(str(Path(file).relative_to(ROOT)))
   except (ValueError,UnicodeDecodeError):continue
   if stem in ids:return ref_uri(uri,base)
  misses.add(stem);raise ValueError('unresolved '+stem)
 path=str((Path(base).parent/stem));return at(load(path),frag),path,('/'+frag.strip('/') if frag else '')
def pinread(r):
 x=load(r['path'])
 if r.get('sha256') and sources[r['path']]['sha256']!=r['sha256']:raise ValueError('fingerprint '+r['path'])
 if r.get('pointer') is not None:return at(x,r['pointer']),r['path'],r.get('pointer','')
 if r.get('uri'):return ref_uri(r['uri'],r['path'])
 return x,r['path'],''
def expand(x,path,ptr,seen=None):
 seen=set() if seen is None else seen
 if '$ref' in x:
  uri=x['$ref'];key=(path,uri)
  if key in seen:return x,path,ptr
  y,p,q=ref_uri(uri,path,ptr);return expand(y,p,q,seen|{key})
 return x,path,ptr
def selected(a):
 d=a['detail']
 # Explicit current domain business contracts take precedence over historical native frames.
 for key in ['business','exactBusinessContent']:
  if isinstance(d.get(key),dict) and d[key].get('path'):return (*pinread(d[key]),key)
 if d.get('pins',{}).get('nativeInput') and d.get('businessProjection',{}).get('shapeLocation','').startswith('/'):
  x,p,q=pinread(d['pins']['nativeInput']);x,p,q=expand(x,p,q)
  projection=d['businessProjection']['shapeLocation']
  try:return at(x,projection),p,q+projection,'pins.nativeInput.businessProjection'
  except KeyError:pass # Some selected notes describe a field set, not an executable JSON Pointer.
 # 515显式nativeInput.resolvedInnerPath固定49内层业务请求，旧428仅有历史简版。
 n=d.get('nativeInput',{})
 if '/P1-需求订单工程75/' in a['source']['path'] and n.get('resolvedInnerPath'):
  x,p,q=pinread(n)
  for key in n['resolvedInnerPath']:
   x,p,q=expand(x,p,q);x=x['properties'][key];q+='/properties/'+key
  x,p,q=expand(x,p,q)
  # 515-C/436明确当前source/remaining为服务证明，原impact及批准原件保留。
  x={**x,'properties':dict(x.get('properties',{})),'required':list(x.get('required',[]))}
  for key in ['preparedSourceEvidence','dependencySnapshotId']:
   x['properties'].pop(key,None);x['required']=[k for k in x['required'] if k!=key]
  if 'payload' in x['properties']:
   payload,pp,pq=expand(x['properties']['payload'],p,q+'/properties/payload')
   if any(k in payload.get('properties',{}) for k in ['sourceContext','remainingContext']):
    # Expand once and flatten under the real payload resource pointer for correct local refs.
    # These selected payloads are inline; refuse an unknown relocated resource.
    assert pp==p and pq==q+'/properties/payload','unexpected payload projection resource '+a['code']
    payload={**payload,'properties':{k:v for k,v in payload['properties'].items() if k not in ['sourceContext','remainingContext']},'required':[k for k in payload.get('required',[]) if k not in ['sourceContext','remainingContext']]}
    x['properties']['payload']=payload
  return x,p,q,'515-selected-native-inner.business-projection'
 # 516 D01及517 common内容采用明确将现代createJob转到350 sealed v2。
 if a['code']=='output.createJob' and '/P2-文件知识输出52/' in a['source']['path'] and 'D516-P2-01' in d.get('branchRule',''):
  r={'path':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/output350/output.createJob.request.schema.json'}
  x,p,q=pinread(r)
  assert x['properties']['schemaVersion']['const']=='u24-output-sealed.design.2'
  return x,p,q,'516-D01.output350-sealed-v2'
 # 516文件知识当前目录的actualB具名业务字段优先于428旧logical投影。
 # 仅处理明确带两项服务引用的content420帧；不按名字递归删合法批准/authority。
 b=d.get('actualB',{})
 if '/P2-文件知识输出52/' in a['source']['path'] and b.get('path') and b.get('fields'):
  x,p,q=pinread(b);x,p,q=expand(x,p,q)
  props=x.get('properties',{});declared={r['pointer'].split('/')[1] for r in b['fields'] if r.get('pointer','').startswith('/')}
  if {'currentSource','iamVector'}.issubset(props) and not ({'currentSource','iamVector'} & declared):
   assert declared.issubset(props),'selected declared business fields absent '+a['code']
   keep=declared|({'schemaVersion'} & props.keys())
   projected={**x,'properties':{k:v for k,v in props.items() if k in keep},'required':[k for k in x.get('required',[]) if k in keep]}
   return projected,p,q,'actualB.516-declared-business-projection'
 # 516集中采用C01现代敞口公共业务；服务装配身份/快照不机械复制旧wrapper。
 if a['code']=='exposure.publishSnapshot' and '/P1-企业规则风险改进22/' in a['source']['path']:
  catalog=load(a['source']['path']);delta=catalog['minimalCandidateDeltas'][0]
  assert delta['id']=='C01' and a['unit'] in delta['affectedUnits']
  x,p,q=pinread(delta['evidence']['modernRequest'])
  assert x['properties']['schemaVersion']['const']=='u24-exposure.design.2'
  keep={'schemaVersion','idempotencyKey','businessDate','reason','approvalRef','payload'}
  x={**x,'properties':{k:v for k,v in x['properties'].items() if k in keep},'required':[k for k in x['required'] if k in keep]}
  return x,p,q,'516-C01.modern373-public-business-projection'
 # 516平台两项明确差异选原native资源，不能继续使用旧logical包装。
 delta=d.get('necessaryDelta',[])
 if '/P3-平台身份导入纠正139/' in a['source']['path'] and d.get('businessOriginal'):
  if 'D516-IMPORT-FIXED-INPUT' in delta:
   x,p,q=pinread(d['businessOriginal']);x=x['oneOf'][1];q+='/oneOf/1'
   assert x['properties']['schemaVersion']['const']=='u21-import-input.2.native464'
   return x,p,q,'516-fixed-import-native.oneOf/1'
  if delta=='D516-WAGE-IDENTITY':return (*pinread(d['businessOriginal']),'516-wage-original-native + explicit candidate overlay')
 roles=d.get('fiveSchemaRoles') or d.get('selectedFiveRoles') or d.get('fiveRoles') or d.get('fiveRolePins') or d.get('originalFiveRoles') or {}
 if not roles and d.get('originalIdentity'):
  original,_,_=pinread(d['originalIdentity']);roles=original.get('fiveSchemaRoles',{})
 if not roles and d.get('pins',{}).get('selection'):
  original,_,_=pinread(d['pins']['selection']);roles=original.get('fiveSchemaRoles',{})
 r=roles.get('logicalRequest')
 if r and r.get('path'):
  x,path,ptr=pinread(r);x,path,ptr=expand(x,path,ptr)
  if 'business' in x.get('properties',{}):return x['properties']['business'],path,ptr+'/properties/business','logicalRequest.business'
 for key in ['businessOriginal','actualB']:
  if isinstance(d.get(key),dict) and d[key].get('path'):return (*pinread(d[key]),key)
 if d.get('pins',{}).get('nativeInput'):
  return (*pinread(d['pins']['nativeInput']),'pins.nativeInput')
 n=d.get('nativeInput')
 if isinstance(n,dict) and n.get('path') and n.get('uri'):
  x,path,ptr=pinread(n)
  for key in n.get('resolvedInnerPath',[]):
   x,path,ptr=expand(x,path,ptr);x=x['properties'][key];ptr+='/properties/'+key
  return x,path,ptr,'nativeInput'
 if d.get('businessLeafSchemaId'):
  uri=d['businessLeafSchemaId'];x,p,q=ref_uri(uri,a['source']['path']);return x,p,q,'businessLeafSchemaId'
 raise ValueError('no selected public business input')
def flatten(x,path,ptr,name='',required=True,depth=0,ancestors=()):
 rows=[];branches=[]
 if depth>12:return rows,[{'at':name,'kind':'depth-limit','source':{**sources[path],'pointer':ptr}}]
 role_uri=x.get('$ref')
 x,path,ptr=expand(x,path,ptr)
 source={**sources[path],'pointer':ptr};typ=x.get('type') or ('object' if 'properties' in x else 'union' if any(k in x for k in ['oneOf','anyOf']) else 'reference' if '$ref' in x else 'unspecified')
 if name:rows.append({'path':name,'type':typ,'required':required,'ancestorRequired':all(ancestors),'description':x.get('title') or x.get('description') or '', 'roleUri':role_uri,'constraints':{k:x[k] for k in ['enum','const','format','pattern','minimum','maximum','minLength','maxLength','minItems','maxItems','additionalProperties'] if k in x},'source':source})
 for key,val in x.get('properties',{}).items():
  new=name+'.'+key if name else key
  child,b=flatten(val,path,ptr+'/properties/'+key,new,key in x.get('required',[]),depth+1,ancestors+(required,));rows+=child;branches+=b
 if isinstance(x.get('items'),dict):
  child,b=flatten(x['items'],path,ptr+'/items',name+'[]',True,depth+1,ancestors+(required,));rows+=child;branches+=b
 for key in ['oneOf','anyOf','allOf','if','then','else','not','dependentRequired','dependentSchemas']:
  if key in x:
   branch={'at':name or '业务输入','kind':key,'schema':x[key],'source':source}
   if key in ['oneOf','anyOf','allOf']:
    branch['variants']=[]
    for i,variant in enumerate(x[key]):
     vr,vb=flatten(variant,path,ptr+'/'+key+'/'+str(i),name,required,depth+1,ancestors)
     branch['variants'].append({'index':i,'title':variant.get('title') or variant.get('description') or '原契约分支 '+str(i+1),'fields':vr,'branches':vb})
   branches.append(branch)
 return rows,branches
DELTA_PATH='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/P3-平台身份导入纠正139/139准确入口职责来源与最小差异目录516.json'
def apply_platform_deltas(a,form):
 if '/P3-平台身份导入纠正139/' not in a['source']['path']:return
 declared=a['detail'].get('necessaryDelta',[])
 if not declared:return
 declared=[declared] if isinstance(declared,str) else declared
 catalog=load(DELTA_PATH);selected=[]
 for i,d in enumerate(catalog['minimalDeltas']):
  if d['id'] not in declared:continue
  if 'entries' in d:assert a['unit'] in d['entries']
  selected.append({**d,'source':{**sources[DELTA_PATH],'pointer':'/minimalDeltas/'+str(i)}})
 if not selected:return
 form['selectedDeltas']=selected;form['overlayFields']=[];form['overlayBranches']=[]
 for d in selected:
  if d['id']=='D516-IMPORT-TARGET-ENUM':
   routes,_,_=pinread(d['actualCurrentRoutes']);assert len(routes)==61
   f=next(f for f in form['fields'] if f['path']=='payload.targetCommandCode')
   assert f['source']['pointer']+'/enum' in d['originalPointers']
   f['originalConstraints']=f['constraints'];f['constraints']={**f['constraints'],'enum':[v for v in f['constraints']['enum'] if v!=d['removeValue']]}
   f['adoptedSource']=d['source']
  if d['id']=='D516-WAGE-IDENTITY':
   assert form['rootSource'] in d['originalNative']
   pinread(d['existingDefinition']);pinread(d['existingParameter'])
   overlay=d['parameterOverlay']['properties']['liabilityIdentityDefinition']
   rows,branches=flatten(overlay,DELTA_PATH,d['source']['pointer']+'/parameterOverlay/properties/liabilityIdentityDefinition','payload.parameters.liabilityIdentityDefinition',True,ancestors=(True,True))
   for f in rows:f['adoptedSource']=d['source']
   form['overlayFields']+=rows;form['overlayBranches']+=branches
   f=next(f for f in form['fields'] if f['path']=='payload.scope.matchingDateBasis')
   f['originalConstraints']=f['constraints'];f['constraints']=d['scopeOverlay']['matchingDateBasis'];f['adoptedSource']=d['source']
 form['candidateOverlayNotMaterialized']=True
def apply_risk_deltas(a,form):
 if '/P1-企业规则风险改进22/' not in a['source']['path']:return
 catalog=load(a['source']['path']);chosen=[]
 for i,d in enumerate(catalog['minimalCandidateDeltas']):
  if a['unit'] not in d['affectedUnits']:continue
  chosen.append({**d,'source':{**sources[a['source']['path']],'pointer':'/minimalCandidateDeltas/'+str(i)}})
 if not chosen:return
 form['selectedDeltas']=chosen;form['overlayFields']=[];form['candidateOverlayNotMaterialized']=True
 if a['code']=='hedge.recordTrade':
  d=next(d for d in chosen if d['id']=='C02');pin=d['source']
  for name,typ,constraints in [('ownerKind','string',{'enum':['entity','employee']}),('ownerEmployeeId',['string','null'],{'format':'uuid'}),('contractRevisionId','string',{'format':'uuid'}),('sourceAuthorityCode','string',{'minLength':1,'maxLength':64})]:
   form['overlayFields'].append({'path':'payload.'+name,'type':typ,'required':True,'ancestorRequired':True,'description':'516 C02明确候选；所有者/合约/稳定受控来源须核真实原件。ownerKind=entity时ownerEmployeeId明确NULL，employee时真实employee。','constraints':constraints,'source':{**pin,'pointer':pin['pointer']+'/nativeBusinessCandidate/add'},'adoptedSource':pin})
  for name,limits in d['nativeBusinessCandidate']['tighten'].items():
   f=next(f for f in form['fields'] if f['path']=='payload.'+name);f['originalConstraints']=f['constraints'];f['constraints']={**f['constraints'],**limits};f['adoptedSource']=pin
result=[]
for a in product['actions']:
 try:
  x,path,ptr,selection=selected(a);rows,branches=flatten(x,path,ptr)
  result.append({'unit':a['unit'],'av':a['av'],'code':a['code'],'selection':selection,'fields':rows,'branches':branches,'status':'结构已展开，业务标签与逐项语义复核继续推进','rootSource':{**sources[path],'pointer':ptr}})
  apply_platform_deltas(a,result[-1])
  apply_risk_deltas(a,result[-1])
  if a['detail'].get('caseMeasureDelta')=='D515-P2-01':
   selectedDoc=load(a['source']['path']);delta=selectedDoc['necessaryBusinessDelta']
   assert delta['unitKey']==a['unit'] and delta['actionVariantKey']==a['av']
   result[-1]['semanticDelta']={**delta,'source':{**sources[a['source']['path']],'pointer':'/necessaryBusinessDelta'}}
   result[-1]['selection']+=' + D515-P2-01 explicit semantic delta (shared schema not materialized)'
 except (ValueError,KeyError,FileNotFoundError) as e:result.append({'unit':a['unit'],'av':a['av'],'code':a['code'],'fields':[],'branches':[],'status':'待核原件','error':str(e)})
output={'revision':'VIS-0001','purpose':'现行公共业务输入结构；不复制私有execution/currentSource/authority作为岗位表单','actions':result,'sources':list(sources.values()),'manualSemanticReviewComplete':False}
for path in [OUT/'准确业务表单结构.json',PUBLIC/'forms.json']:path.write_text(json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'expanded':sum(bool(a['fields'] or a['branches']) for a in result),'pending':[(a['code'],a.get('error')) for a in result if not a['fields'] and not a['branches']],'fields':sum(len(a['fields']) for a in result),'sources':len(sources)},ensure_ascii=False))

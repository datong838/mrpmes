#!/usr/bin/env python3
"""Finite projection of eight selected original shipment nodes; no source mutation."""
import json,hashlib
from pathlib import Path
R=Path(__file__).resolve().parents[3]
OUT=R/'docs/产品可视化/原型/src/shipment-depth-input-sources.json'
E=R/'docs/产品可视化/核查/发运深层原字段补充来源.json'
checks=[]
def req(ok,msg):
 if not ok:raise ValueError(msg)
 checks.append(msg)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ptr(d,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)] if isinstance(d,list) else d[k]
 return d
def checked(ref):
 req(sha(ref['path'])==ref['sha256'],'actual bytes '+ref['path']);return ptr(load(ref['path']),ref.get('pointer',''))
s=load('docs/project-memory/10-当前设计状态.json');req(s['working_model']['version']=='161-integrated516','explicit161');checked(s['working_model'])
u='UNIT515-4ec0d97ae7276c0045ac520e';av='AV458-e48ec0ac7bc8c6c8b514';code='delivery.postShipment';f=next(x for x in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if x['unit']==u)
req(f['av']==av and f['code']==code and f['selection']=='logicalRequest.business','exact shipment form');req(not any(f.get(k) for k in ['overlayFields','selectedDeltas','semanticDelta']),'no overlay')
sel=s[s['current_candidate_submission_selection_key']];selected=checked(sel);i=next(i for i,x in enumerate(selected['entries']) if x['unitKey']==u);en=selected['entries'][i];req(en['actionVariantKey']==av and en['commandCode']==code and en['pageId']=='WH-04' and en['originalMode']=='interactive_main' and not en['runtimePermissionIssued'],'exact manual design entry')
bpath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse463/contracts/shipment445.business.schema.json';bref={'path':bpath,'sha256':sha(bpath),'pointer':''};b=checked(bref);req(checked(f['rootSource'])=={'$ref':b['$id']},'logical points original B')
limits=[]
def gather(o):
 for br in o.get('branches',[]):
  if br['kind']=='depth-limit':limits.append(br)
  for v in br.get('variants',[]):gather(v)
gather(f);req(len(limits)==8,'only actual eight markers')
entries=[];leafcount=0
for n,br in enumerate(limits):
 raw=checked(br['source']);req(br['source']['path']==bpath,'only exact originalB source');fields=[];branches=[];leaves=[]
 sourcebase=br['source']
 def project(node,path,pointer,required=True):
  global leafcount
  req(not any(k in node for k in ['$ref','items','oneOf','anyOf','allOf']),'finite supported original node '+path)
  c={k:v for k,v in node.items() if k not in ['type','description','title','$comment','properties','required','not']}
  typ=node.get('type','unspecified');field={'path':path,'type':typ,'required':required,'ancestorRequired':True,'description':node.get('description',''),'roleUri':None,'constraints':c,'source':{**sourcebase,'pointer':pointer}}
  req(checked(field['source'])==node,'exact original projected node '+path);fields.append(field)
  if typ=='object':
   req(node.get('additionalProperties') is False,'original closed object')
   for name,child in node['properties'].items():project(child,path+'.'+name,pointer+'/properties/'+name,name in node.get('required',[]))
  else:
   req(typ=='string' or (typ=='unspecified' and isinstance(node.get('const'),str)),'only original string scalar or explicit stringconst');leaves.append(field);leafcount+=1
   if 'not' in node:branches.append({'at':path,'kind':'not','schema':node['not'],'source':field['source'],'variants':[]})
 project(raw,br['at'],sourcebase['pointer'])
 bounds=[];parts=sourcebase['pointer'].split('/')[1:];trail=''
 for part in parts:
  if part=='items':
   parent=ptr(b,trail);req(parent['type']=='array' and isinstance(parent['maxItems'],int) and parent['maxItems']>0,'actual positive array ancestor limit');bounds.append({'atPointer':trail,'maxItems':parent['maxItems']})
  trail+='/'+part
 req(len(bounds)==2,'exact two array ancestors');req([x['maxItems'] for x in bounds]==([500,500] if n<4 else [10000,1000]),'exact original per-entry array bounds')
 entries.append({'marker':br,'rawSchema':raw,'fields':fields,'branches':branches,'leafPaths':[x['path'] for x in leaves],'parent':br['at'].rsplit('.',1)[0],'rowBounds':bounds,'title':('预约原字段' if n<4 else '实际物理选择原字段' if n<6 else '所选原单位量原字段')})
req(leafcount==12,'exact twelve original scalar controls')
out={'modelSource':s['working_model'],'form':f,'originalB':bref,'selectionSource':{**sel,'pointer':'/entries/'+str(i)},'counts':{'markers':8,'leaves':leafcount,'arrayDepth':2},'entries':entries,'warning':'Finite original source supplement; no automatic constants, NULL, identities, approval or business facts.'}
OUT.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
E.write_text(json.dumps({'status':'FINITE_ORIGINAL_SOURCE_PROJECTION_NOT_UI_OR_RUNTIME','finiteChecks':len(checks),'checks':checks,'counts':out['counts'],'source':bref,'output':{'path':str(OUT.relative_to(R)),'sha256':sha(str(OUT.relative_to(R)))},'schemaOrModelChanged':False,'publicDataChanged':False,'browserExecuted':False,'buildExecuted':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'finiteChecks':len(checks),'counts':out['counts']}))

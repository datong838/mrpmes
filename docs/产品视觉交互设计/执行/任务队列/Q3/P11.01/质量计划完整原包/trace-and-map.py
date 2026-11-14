import json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
OUT=Path(__file__).parent;BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
files={'selection516':BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','selection515':BASE+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json','detail515':BASE+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json','global502':BASE+'eventAdopt502/618入口仅48事件角色修正设计选择502.json','units502':BASE+'eventAdopt502/613领域单元仅48准确事件边界采用502.json','routes489':BASE+'native489/597变体1791未来139精确角色候选选版.json'}
docs={};pins={}
for k,p in files.items():
 b=(ROOT/p).read_bytes();pins[k]={'path':p,'sha256':hashlib.sha256(b).hexdigest()};docs[k]=json.loads(b)
rows=[]
for i in [75,76,77,78]:
 a=docs['selection516']['entries'][i];b=docs['selection515']['entries'][i];o=docs['selection515']['overrides'][int(b['localOverridePointer'].split('/')[-1])];e=docs['detail515']['entries'][int(o['selectedDetailedDesign']['pointer'].split('/')[-1])];g=docs['global502']['entries'][i];u=next(x for x in docs['units502']['rows'] if x['actionVariantKey']==a['actionVariantKey']);assert a['commandCode']==e['commandCode']==g['commandCode']==u['commandCode'];assert e['selectedFiveRoles']==u['fiveSchemaRoles'];assert a['unitKey'] not in docs['units502']['eventBoundaryExtension502']['appliesToUnits'];rows.append({'selection516Pointer':'/entries/'+str(i),'selection516':a,'selection515':b,'override':o,'detail515':e,'global502':g,'units502':u,'nativeRoutes489':docs['routes489']['roleRoutes'][i],'event502ReplacementApplies':False,'scope':'readonly handoff' if i==78 else 'bounded package'})
(OUT/'来源追踪.json').write_text(json.dumps({'kind':'3动作准确设计继承及只读openInspection交接；非运行签发','pins':pins,'rows':rows},ensure_ascii=False,indent=2)+'\n')
catalog=json.loads((OUT/'schema-catalog.json').read_text());reg=catalog['registry']
def ptr(s,f):
 for k in f.split('/')[1:]:s=s[k.replace('~1','/').replace('~0','~')]
 return s
refs=0
for uri,s in reg.items():
 def walk(x):
  global refs
  if isinstance(x,dict):
   if '$ref' in x:
    u,_,f=x['$ref'].partition('#');ptr(reg[u or uri],f);refs+=1
   for v in x.values():walk(v)
  elif isinstance(x,list):
   for v in x:walk(v)
 walk(s);m=catalog['sources'][uri];b=(ROOT/m['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==m['sha256'];original=ptr(json.loads(b),m['pointer']);assert {k:v for k,v in s.items() if k!='$defs'}=={k:v for k,v in original.items() if k!='$defs'}
 for f in m['retainedPointers']:assert ptr(s,f)==ptr(original,f)
(OUT/'catalog-verification.json').write_text(json.dumps({'resources':len(reg),'retainedRefs':refs,'allReferencesResolve':True,'sourceShaAndRetainedNodeEquality':True,'businessQualificationVerified':False},indent=2)+'\n')
encoding=[]
for row in rows[:3]:
 av=row['selection516']['actionVariantKey'];logical=reg['urn:mrpmes:envelope428:logical-'+av];response=reg['urn:mrpmes:envelope428:response-'+av];domain=reg[response['properties']['result']['$ref']];business=reg[logical['properties']['business']['$ref']];ref=domain['properties']['nativeResult']['properties']['nativeResponse']['$ref'];u,_,f=ref.partition('#');nativeResponse=ptr(reg[u],f)
 def constants(x,path=''):
  out={}
  if 'const' in x:out[path]=x['const']
  for k,v in x.get('properties',{}).items():out.update(constants(v,path+'/'+k))
  return out
 encoding.append({'av':av,'command':row['selection516']['commandCode'],'logicalSchema':logical,'businessSchema':business,'payloadSchema':business['properties']['business']['properties']['payload'],'responseSchema':response,'domainResponseSchema':domain,'nativeResponseSchema':nativeResponse,'resultPath':'/result/nativeResult/nativeResponse/result','logicalConstants':constants(logical),'businessConstants':constants(business),'responseConstants':constants(response),'domainConstants':constants(domain),'nativeResponseConstants':constants(nativeResponse),'selectedEventRef':row['detail515']['selectedFiveRoles']['event']['uri'],'selectedNecessaryDelta':row['detail515']['caseMeasureDelta']})
(OUT/'encoding-contracts.json').write_text(json.dumps(encoding,ensure_ascii=False,indent=2)+'\n')
sourceBody=reg['urn:mrpmes:u21:engineering-nested-design/quality_workflow_set.v4.body.schema.json'];commandPayload=encoding[0]['payloadSchema'];diff=[]
def compare(x,y,p=''):
 if type(x)!=type(y):diff.append({'path':p,'contentBody':x,'commandPayload':y});return
 if isinstance(x,dict):
  for k in sorted(x.keys()|y.keys()):
   if k in ['$id','$schema']:continue
   if k not in x or k not in y:diff.append({'path':p+'/'+k,'contentBody':x.get(k,'MISSING'),'commandPayload':y.get(k,'MISSING')})
   else:compare(x[k],y[k],p+'/'+k)
 elif isinstance(x,list):
  if len(x)!=len(y):diff.append({'path':p,'contentBodyLength':len(x),'commandPayloadLength':len(y)})
  for i,(a,b) in enumerate(zip(x,y)):compare(a,b,p+'/'+str(i))
 elif x!=y:diff.append({'path':p,'contentBody':x,'commandPayload':y})
compare(sourceBody,commandPayload)
(OUT/'正文与准确请求差异.json').write_text(json.dumps({'contentBodyUri':sourceBody['$id'],'commandBodyUri':encoding[0]['businessSchema']['$id'],'differenceCount':len(diff),'differences':diff,'meaning':'same workflow-set.4 content family; command-specific exact CAS boundary and title cannot be discarded or relabeled identical'},ensure_ascii=False,indent=2)+'\n')
print('PASS 3 bounded + 1 readonly identity chains; '+str(len(reg))+' resources; '+str(refs)+' refs; body/command differences '+str(len(diff)))

import json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
OUT=Path(__file__).parent;BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
files={'selection516':BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','selection515':BASE+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json','detail515':BASE+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json','global502':BASE+'eventAdopt502/618入口仅48事件角色修正设计选择502.json','units502':BASE+'eventAdopt502/613领域单元仅48准确事件边界采用502.json','routes489':BASE+'native489/597变体1791未来139精确角色候选选版.json','coverage459':BASE+'coverage459/395动作404精确原父三角色及137对齐职责.json','source487':BASE+'source487/十八当前来源正文新版本与八基线精确采用候选.json','source487Program':BASE+'source487/当前139来源编译与完整原生守卫保留程序.json'}
docs={};pins={}
for k,p in files.items():
 b=(ROOT/p).read_bytes();pins[k]={'path':p,'sha256':hashlib.sha256(b).hexdigest()};docs[k]=json.loads(b)
rows=[]
for i in range(87,93):
 a=docs['selection516']['entries'][i];b=docs['selection515']['entries'][i];o=docs['selection515']['overrides'][int(b['localOverridePointer'].split('/')[-1])];e=docs['detail515']['entries'][int(o['selectedDetailedDesign']['pointer'].split('/')[-1])];g=docs['global502']['entries'][i];u=next(x for x in docs['units502']['rows'] if x['actionVariantKey']==a['actionVariantKey']);assert a['commandCode']==e['commandCode']==g['commandCode']==u['commandCode'];assert e['selectedFiveRoles']==u['fiveSchemaRoles'];assert a['unitKey'] not in docs['units502']['eventBoundaryExtension502']['appliesToUnits'];rows.append({'selection516Pointer':'/entries/'+str(i),'selection516':a,'selection515':b,'override':o,'detail515':e,'global502':g,'units502':u,'nativeRoutes489':docs['routes489']['roleRoutes'][i],'coverage459':docs['coverage459']['variants'][i],'event502ReplacementApplies':False})
(OUT/'来源追踪.json').write_text(json.dumps({'kind':'六动作准确设计继承及完整旧source/guard语义角色，非运行签发','pins':pins,'rows':rows,'source487NonAdoptedCurrentBody':docs['source487']['currentBodyCandidates'][0],'source487Program':docs['source487Program'],'exactSixthCommand':'quality.measurementAttempt.reconcileUnknown','notACommand':'quality.measurementAttempt.reconcileOutcome'},ensure_ascii=False,indent=2)+'\n')
catalog=json.loads((OUT/'schema-catalog.json').read_text());reg=catalog['registry']
def ptr(s,f):
 for k in f.split('/')[1:]:s=s[k.replace('~1','/').replace('~0','~')]
 return s
def resolve(ref):
 u,_,f=ref.partition('#');return ptr(reg[u],f)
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
(OUT/'catalog-verification.json').write_text(json.dumps({'resources':len(reg),'retainedRefs':refs,'allReferencesResolve':True,'sourceShaAndRetainedNodeEquality':True,'businessQualificationVerified':False,'standardSchemaEngineRun':False},indent=2)+'\n')
encoding=[]
for row in rows:
 av=row['selection516']['actionVariantKey'];logical=reg['urn:mrpmes:envelope428:logical-'+av];response=reg['urn:mrpmes:envelope428:response-'+av];domain=resolve(response['properties']['result']['$ref']);business=resolve(logical['properties']['business']['$ref']);nativeResponse=resolve(domain['properties']['nativeResult']['properties']['nativeResponse']['$ref']);nativeRequest=resolve(next(r for r in row['nativeRoutes489']['roles'] if r['role']=='request')['uri']);nativeWrapper=resolve(nativeRequest['properties']['nativeInput']['$ref']);nativeBusinessRequest=resolve(nativeWrapper['properties']['nativeRequest']['$ref'])
 def constants(x,path=''):
  out={}
  if 'const' in x:out[path]=x['const']
  for k,v in x.get('properties',{}).items():out.update(constants(v,path+'/'+k))
  return out
 encoding.append({'unit':row['selection516']['unitKey'],'av':av,'command':row['selection516']['commandCode'],'logicalSchema':logical,'businessSchema':business,'payloadSchema':business['properties']['business']['properties']['payload'],'responseSchema':response,'domainResponseSchema':domain,'nativeResponseSchema':nativeResponse,'nativeResponseProperties':list(nativeResponse['properties']),'nativeResponseHasSchemaVersion':'schemaVersion' in nativeResponse['properties'],'nativeRequestSchema':nativeRequest,'nativeInputWrapperSchema':nativeWrapper,'nativeBusinessRequestSchema':nativeBusinessRequest,'resultPath':'/result/nativeResult/nativeResponse/result','logicalConstants':constants(logical),'businessConstants':constants(business),'responseConstants':constants(response),'domainConstants':constants(domain),'nativeResponseConstants':constants(nativeResponse),'nativeBusinessConstants':constants(nativeBusinessRequest),'selectedEventRef':row['detail515']['selectedFiveRoles']['event']['uri'],'selectedNecessaryDelta':row['detail515']['caseMeasureDelta']})
(OUT/'encoding-contracts.json').write_text(json.dumps(encoding,ensure_ascii=False,indent=2)+'\n')
# Exhaustive schema location map, keeping original full nodes in encoding-contracts.
summary=[]
for row in encoding:
 fields=[]
 def fieldwalk(x,path):
  if not isinstance(x,dict):return
  fields.append({'path':path,**{k:x[k]for k in ['type','required','const','enum','minimum','maximum','minItems','maxItems','uniqueItems','minLength','maxLength','pattern','format','description','additionalProperties','minContains','maxContains']if k in x}})
  for k,v in x.get('properties',{}).items():fieldwalk(v,path+'/'+k)
  if isinstance(x.get('items'),dict):fieldwalk(x['items'],path+'/*')
  for k in ['oneOf','anyOf','allOf']:
   for i,v in enumerate(x.get(k,[])):fieldwalk(v,path+'/['+k+':'+str(i)+']')
  for k in ['if','then','else','not','contains']:
   if k in x:fieldwalk(x[k],path+'/['+k+']')
 fieldwalk(row['payloadSchema'],'B/business/business/payload');fieldwalk(row['nativeResponseSchema'],'R/result/nativeResult/nativeResponse');summary.append({'command':row['command'],'locations':fields})
(OUT/'字段与条件定位.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print('PASS six exact chains; '+str(len(reg))+' resources; '+str(refs)+' retained refs; full B/R/native encoded')
for r in encoding:print(r['command'],r['nativeResponseProperties'],'schemaVersion?',r['nativeResponseHasSchemaVersion'])

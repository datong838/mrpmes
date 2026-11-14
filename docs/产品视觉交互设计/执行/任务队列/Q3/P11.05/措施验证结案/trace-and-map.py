import json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
OUT=Path(__file__).parent;BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
files={'selection516':BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','selection515':BASE+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json','detail515':BASE+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json','global502':BASE+'eventAdopt502/618入口仅48事件角色修正设计选择502.json','units502':BASE+'eventAdopt502/613领域单元仅48准确事件边界采用502.json','delta515':BASE+'domainReview515/主代理财务准确选择/三项必要差异字段与来源约束候选515.json','event502':BASE+'eventAdopt502/contracts/48-native-event-effect-and-envelope.bundle.schema.json','program502':BASE+'eventAdopt502/48生产者消费者与同事务单效力程序502.json','shared515':BASE+'domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md'}
docs={};pins={}
for k,p in files.items():
 b=(ROOT/p).read_bytes();pins[k]={'path':p,'sha256':hashlib.sha256(b).hexdigest()}
 if p.endswith('.json'):docs[k]=json.loads(b)
rows=[]
for i in [510,511,508]:
 a=docs['selection516']['entries'][i];b=docs['selection515']['entries'][i];o=docs['selection515']['overrides'][int(b['localOverridePointer'].split('/')[-1])];e=docs['detail515']['entries'][int(o['selectedDetailedDesign']['pointer'].split('/')[-1])];g=docs['global502']['entries'][i];u=next(x for x in docs['units502']['rows'] if x['actionVariantKey']==a['actionVariantKey']);assert a['commandCode']==e['commandCode']==g['commandCode']==u['commandCode'];assert e['selectedFiveRoles']==u['fiveSchemaRoles'];assert a['unitKey'] in docs['units502']['eventBoundaryExtension502']['appliesToUnits'];rows.append({'selection516Pointer':'/entries/'+str(i),'selection516':a,'selection515':b,'override':o,'detail515':e,'global502':g,'units502':u,'event502ReplacementApplies':True})
(OUT/'来源追踪.json').write_text(json.dumps({'kind':'准确设计继承与必要差异，非运行签发','pins':pins,'rows':rows,'D515P201':docs['detail515']['necessaryBusinessDelta'],'exactDeltaSchemaFragments':docs['delta515']['caseMeasure'],'versionBoundary':docs['delta515']['schemaVersionBoundary']},ensure_ascii=False,indent=2)+'\n')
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
(OUT/'catalog-verification.json').write_text(json.dumps({'resources':len(reg),'retainedRefs':refs,'allReferencesResolve':True,'sourceShaAndRetainedNodeEquality':True,'businessQualificationVerified':False,'D515P201MaterializedInOriginalSchemas':False},indent=2)+'\n')
encoding=[]
for row in rows:
 av=row['selection516']['actionVariantKey'];logical=reg['urn:mrpmes:envelope428:logical-'+av];response=reg['urn:mrpmes:envelope428:response-'+av];domain=reg[response['properties']['result']['$ref']]
 def constants(x,path=''):
  out={}
  if 'const' in x:out[path]=x['const']
  for k,v in x.get('properties',{}).items():out.update(constants(v,path+'/'+k))
  return out
 encoding.append({'av':av,'command':row['selection516']['commandCode'],'logicalSchema':logical,'businessSchema':logical['properties']['business'],'responseSchema':response,'domainResponseSchema':domain,'resultPath':'/result/result','logicalConstants':constants(logical),'responseConstants':constants(response),'domainConstants':constants(domain),'selectedEventRef':row['detail515']['selectedFiveRoles']['event']['uri'],'selectedNecessaryDelta':row['detail515']['caseMeasureDelta'],'originalSchemaAllowsDeltaProperties':False if row['detail515']['caseMeasureDelta'] else None})
(OUT/'encoding-contracts.json').write_text(json.dumps(encoding,ensure_ascii=False,indent=2)+'\n')
print('PASS: 3 exact selected chains; selected event502 in all3; '+str(len(reg))+' schema resources, '+str(refs)+' refs resolved; original SHA/nodes match; D515 delta retained unmaterialized')

"""Independent candidate model delta/read DTO mirrors only. No raw writer/guard.
Only this directory is written. Original161 and source84 always remain read-only.
"""
from pathlib import Path
from copy import deepcopy
import hashlib,json,sys
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').exists())
VERSION='sampling.collection.birth.local.1';PREFIX='urn:mrpmes:local-candidate:'+VERSION+':'
MODEL='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
ROLES='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/physical-lifecycle-design/roles/'
REVIEW='docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1采样集合初生决议/'
NAMES={595:'quality_sample_piece_control',598:'quality_measurement_attempt_control',602:'quality_sampling_collection_control',603:'quality_sampling_collection_resolution'}
sha=lambda b:hashlib.sha256(b).hexdigest();docs={};pins={}
def read(p):
 if p not in docs:
  raw=(ROOT/p).read_bytes();pins[p]=sha(raw);docs[p]=json.loads(raw)if p.endswith('.json')else raw.decode()
 return docs[p]
def source_pin(p,pointer=''):read(p);return {'path':p,'sha256':pins[p],'pointer':pointer}
def output(n,v):
 text=json.dumps(v,ensure_ascii=False,indent=2)+'\n';p=HERE/n
 if '--check'in sys.argv:assert p.read_text()==text,('candidate output changed',n)
 else:p.write_text(text)
model=read(MODEL);assert pins[MODEL]=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
review=read(REVIEW+'02-独立准确源与16分支有限见证.json')
for p,h in review['pins'].items():read(p);assert pins[p]==h,('root source drift',p)
for p in ['03-初生决议A与B精确差额裁定.md','04-根候选方向裁定.md']:read(REVIEW+p)
read('docs/多对话框多Agent协作机制.md')
old_tables={i:deepcopy(model['tables'][i])for i in NAMES};candidate=deepcopy(old_tables)
for i,name in NAMES.items():assert old_tables[i]['name']==name
# This check is appended; seven original CHECKs and every FK/UNIQUE are preserved.
PAIR="(action='created' AND ((impact_snapshot_id IS NULL AND approval_binding_id IS NULL) OR (impact_snapshot_id IS NOT NULL AND approval_binding_id IS NOT NULL))) OR (action IN ('quarantine','unquarantine','invalidate') AND impact_snapshot_id IS NOT NULL AND approval_binding_id IS NOT NULL)"
operations=[]
for name in ['impact_snapshot_id','approval_binding_id']:
 index=next(i for i,c in enumerate(candidate[603]['columns'])if c['name']==name);assert candidate[603]['columns'][index]['nullable']is False
 candidate[603]['columns'][index]['nullable']=True
 operations.append({'op':'replace','path':'/tables/603/columns/'+str(index)+'/nullable','old':False,'value':True,'column':name})
new_check={'columns':['action','impact_snapshot_id','approval_binding_id'],'expression':PAIR,'meaning':'仅created允许两NULL或两非NULL，后续处置必须双非NULL；普通新writer固定双NULL，真实历史双证明需具名版本/原件reader另核，不由本CHECK授资格'}
candidate[603]['check_constraints'].append(new_check);operations.append({'op':'add','path':'/tables/603/check_constraints/-','value':new_check})
# Generate the exact nonnegative decimal-string range without JS/Python float.
MAX='9223372036854775807'
def positive_pattern():
 parts=['[1-9][0-9]{0,17}']
 for i,d in enumerate(MAX):
  low=1 if i==0 else 0;high=int(d)-1
  if low>high:continue
  digit=str(low)if low==high else '['+str(low)+'-'+str(high)+']'
  tail=len(MAX)-i-1;parts.append(MAX[:i]+digit+('[0-9]'+('{' + str(tail) + '}'if tail>1 else'')if tail else''))
 return '^(?:'+'|'.join(parts+[MAX])+')$'
POS={'type':'string','pattern':positive_pattern(),'description':'actual positive signed64 CAS as canonical decimal string, not JSON number'}
NONNEG={'anyOf':[{'const':'0'},deepcopy(POS)]}
UUID={'type':'string','format':'uuid'};NULL={'type':'null'}
def nullable(s):return {'anyOf':[deepcopy(s),deepcopy(NULL)]}
def condition(properties):return {'properties':deepcopy(properties),'required':list(properties)}
def relation(if_props,then_props):return {'if':condition(if_props),'then':condition(then_props)}
schemas={};field_map=[];changes=[]
for i,name in NAMES.items():
 path=ROLES+name+'.source84.schema.json';original=read(path);s=deepcopy(original)
 s['$id']=PREFIX+name;s['$comment']='Unissued '+VERSION+' full SQL-read DTO, not public B or INSERT input. Complete generated columns are mandatory read observations. FK/current-parent/range arithmetic require independent row relationships; mirror shape does not prove source/issuer.'
 props=s['properties'];actual={c['name']:c for c in candidate[i]['columns']}
 if i!=603:
  col=actual['formal_subject_kind'];assert col['generated']=='STORED'and col['input_writable']is False and col['generation_expression']=="'"+name+"'"
  props['formal_subject_kind']={'const':name,'readOnly':True,'description':'generated STORED SQL read value; forbidden as public/INSERT caller input, never fabricated missing source field'};s['required'].append('formal_subject_kind')
  version='lifecycle_version'if i==595 else'version';props[version]=deepcopy(POS)
 if i in [598,602]:
  props['status']['enum']=['active','quarantined','invalidated']if i==602 else['reserved','started','completed','failed','cancelled','unknown']
 if i==595:
  props['physical_status']['enum']=['available','reserved','consumed','unusable','unknown'];props['custody_status']['enum']=['in_storage','in_operation','transferred_out','disposed','unknown'];props['completed_physical_attempts']['minimum']=0
  s['allOf']=[relation({'physical_status':{'const':'reserved'}},{'active_attempt_id':UUID}),relation({'physical_status':{'enum':['available','consumed','unusable']}},{'active_attempt_id':NULL}),relation({'custody_status':{'const':'in_storage'}},{'keeper_id':UUID,'storage_location_id':UUID}),relation({'custody_status':{'const':'disposed'}},{'physical_status':{'enum':['consumed','unusable']}})]
 if i==603:
  props['before_version']=deepcopy(NONNEG);props['after_version']=deepcopy(POS);props['before_status']=nullable({'type':'string','enum':['active','quarantined','invalidated']});props['after_status']['enum']=['active','quarantined','invalidated'];props['action']['enum']=['created','quarantine','unquarantine','invalidate']
  for k in ['impact_snapshot_id','approval_binding_id']:props[k]=nullable(UUID)
  born={'action':{'const':'created'},'before_version':{'const':'0'},'after_version':{'const':'1'},'before_status':NULL,'previous_resolution_id':NULL,'after_status':{'const':'active'}}
  later={'action':{'enum':['quarantine','unquarantine','invalidate']},'before_version':POS,'after_version':POS,'before_status':{'type':'string','enum':['active','quarantined','invalidated']},'previous_resolution_id':UUID,'impact_snapshot_id':UUID,'approval_binding_id':UUID}
  s['oneOf']=[{'properties':deepcopy(born),'required':list(born),'allOf':[{'oneOf':[condition({'impact_snapshot_id':NULL,'approval_binding_id':NULL}),condition({'impact_snapshot_id':UUID,'approval_binding_id':UUID})]}]},condition(later)]
  s['allOf']=[relation({'before_status':{'const':'invalidated'}},{'after_status':{'const':'invalidated'}})]
 assert set(props)==set(actual) and set(s['required'])==set(actual),('incomplete physical read DTO',name)
 for col in candidate[i]['columns']:
  k=col['name'];field_map.append({'table':name,'modelPointer':'/tables/'+str(i)+'/columns/'+str(list(actual).index(k)),'field':k,'sqlType':col['type'],'candidateNullable':col['nullable'],'generated':col.get('generated'),'inputWritable':col.get('input_writable',True),'source84HadField':k in original['properties'],'readDTOPointer':'/properties/'+k,'candidateSchema':name+'.'+VERSION+'.schema.json','schema':props[k]})
 def diff(a,b,p=''):
  if type(a)!=type(b):return [{'pointer':p,'old':a,'new':b}]
  if isinstance(a,dict):
   out=[]
   for k in sorted(set(a)|set(b)):
    q=p+'/'+k.replace('~','~0').replace('/','~1')
    if k not in a:out.append({'pointer':q,'change':'added','new':b[k]})
    elif k not in b:out.append({'pointer':q,'change':'removed','old':a[k]})
    else:out+=diff(a[k],b[k],q)
   return out
  return []if a==b else[{'pointer':p,'old':a,'new':b}]
 changes.append({'table':name,'oldPin':source_pin(path),'newURI':s['$id'],'schemaDelta':diff(original,s),'modelDelta':diff(old_tables[i],candidate[i])})
 schemas[name]=s;output(name+'.'+VERSION+'.schema.json',s)
output('model-delta.json',{'version':VERSION,'candidateOnly':True,'adopted':False,'baseModelPin':source_pin(MODEL),'operations':operations,'onlyCandidateTable603Modified':True,'unchangedFKUniqueIndexesAndOtherColumns':True,'ordinaryNewWriter':'created0to1 + both NULL only; NULL is not approved/passed','dualProofCreated':'physical compatibility ONLY; exact named historical/version purpose plus two real verified originals required externally. No proven historical instance supplied.'})
output('candidate-model-tables.json',{'version':VERSION,'tables':{str(i):{'sourcePin':source_pin(MODEL,'/tables/'+str(i)),'definition':t}for i,t in candidate.items()},'originalModelNotModified':True})
output('field-and-constraint-differences.json',{'fields':field_map,'differences':changes,'foreignKeys':[{'table':NAMES[i],'unchanged':candidate[i]['foreign_keys']==old_tables[i]['foreign_keys'],'allOriginal':old_tables[i]['foreign_keys']}for i in NAMES],'uniques':[{'table':NAMES[i],'unchanged':candidate[i]['unique']==old_tables[i]['unique'],'allOriginal':old_tables[i]['unique']}for i in NAMES],'originalChecks':[{'table':NAMES[i],'allOriginalRetained':candidate[i]['check_constraints'][:len(old_tables[i]['check_constraints'])]==old_tables[i]['check_constraints'],'original':old_tables[i]['check_constraints']}for i in NAMES],'newCheck':new_check,'crossRowNotExpressedBySchema':['after_version=before_version+1','current head same control/root/version/status','previous exact same root/version/status','business_subject full generated kind/object bridge','real proof issuer/Scope/current validity/independence','complete requirements/groups/pieces/uses/first events/receipt/outbox atomicity'],'readOnlyIsAnnotation':'readOnly marks generated read value; does not itself enforce a write API. No public/INSERT schema is defined here.'})
output('mirror-registry.json',{'version':VERSION,'unissued':True,'registered':False,'resources':[{'table':name,'file':name+'.'+VERSION+'.schema.json','uri':s['$id'],'fileSHA256':sha((json.dumps(s,ensure_ascii=False,indent=2)+'\n').encode()),'source84Pin':source_pin(ROLES+name+'.source84.schema.json'),'modelPin':source_pin(MODEL,'/tables/'+str(i)),'columns':len(s['required'])}for i,name in NAMES.items()for s in [schemas[name]]],'refs':[],'sourceComplete':False,'issuerProven':False,'writerImplemented':False,'reportAuthorized':False})
for p,h in pins.items():assert sha((ROOT/p).read_bytes())==h,('source changed during generate',p)
output('source-pins.json',{'scope':'accurate original read source hashes; not proof of all business source or issuer','pins':pins,'count':len(pins),'selectedIdentity':{'unit':'UNIT515-bdbc8604f831ff3a861ecc0a','av':'AV458-fa03e581bdc03e43b8ed','command':'quality.samplingCollection.record','515override':'/overrides/159','P2entry':'/entries/30'},'historicalDualProofQualified':False})
print(json.dumps({'mode':'check'if'--check'in sys.argv else'generate','mirrors':4,'columns':len(field_map),'modelOperations':3,'sourcePins':len(pins),'adopted':False}))

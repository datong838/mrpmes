from pathlib import Path
from functools import lru_cache
import json,hashlib,urllib.parse,re
O=Path(__file__).resolve().parent;ROOT=O
while not(ROOT/'AGENTS.md').exists():
 if ROOT.parent==ROOT:raise RuntimeError('project unavailable')
 ROOT=ROOT.parent
@lru_cache(None)
def raw(p):return (ROOT/p).read_bytes()
def load(p):return json.loads(raw(p))
def sha(p):return hashlib.sha256(raw(p)).hexdigest()
def put(n,v):(O/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def walk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items():yield from walk(v,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):yield from walk(v,p+'/'+str(i))
def at(x,p):
 for k in urllib.parse.unquote(p).lstrip('/').split('/')if p else []:x=x[int(k)]if isinstance(x,list)else x[k.replace('~1','/').replace('~0','~')]
 return x
def record(p,po):return {'path':p,'sha256':sha(p),'pointer':po,'node':at(load(p),po)}
base='docs/system/新MES系统设计/全波次设计附件/U21完整契约/'
modern=base+'engineering-policy-capabilities/sampling-source-design/physical-lifecycle-design/measurement-origin-design/'
six=['modern_measurement.item.schema.json','modern_missing.item.schema.json','modern_not_applicable.item.schema.json','sample_result_choice.request.schema.json','result_submission.input.schema.json','sample_result_consumer.input.schema.json']
memory='docs/project-memory/10-当前设计状态.json';m=load(memory);sp=m['candidate_submission_selection516']['path'];s=load(sp);bp=s['base515']['path'];b=load(bp);dp=b['baseDomainUnits']['path'];gp=b['baseGlobalSelection']['path'];pp=b['overrides'][170]['selectedDetailedDesign']['path'];entry=load(pp)['entries'][41]
trace=[record(p,po)for p,po in [(sp,'/entries/98'),(sp,'/rows/98'),(bp,'/entries/98'),(bp,'/rows/98'),(bp,'/overrides/170'),(pp,'/entries/41'),(gp,'/entries/98'),(dp,'/rows/98')]]
put('准确选择追链.json',{'memory':{'path':memory,'sha256':sha(memory),'revision':m['revision']},'actualCommand':'inspection.submitResult','notAnExistingCode':'quality.submitResult','trace':trace,'producerAndCurrentSourceAdoptionComplete':False})
roles=entry['selectedFiveRoles'];ep=roles['logicalRequest']['path'];en=load(ep);av=entry['actionVariantKey'];business=entry['exactBusinessContent'];np=entry['nativeInput'];native=record(np['path'],np['pointer'])
op=base+'operations437/contracts/';nativepaths=[op+'native-0c57af497fc2-inspection.submitResult.request.schema.json',op+'native-c5cb41414a73-inspection.submitResult.response.schema.json',op+'native-32043f86d19e-inspection.submitResult.event.schema.json']
publicpaths=[base+'schemas/inspection.submitResult.'+v+'.schema.json'for v in ['request','response','event']]
put('原值接续六角色全文.json',{'roots':[record(modern+n,'')for n in six],'currentBusinessPayload':record(business['path'],business['pointer']+'/properties/payload'),'notAReceivedMeasurementWriter':'result_submission.input is normalized submission input born by the actual submit transaction; do not mint it as a fake prior input'})
put('完整五角色与B-R-native.json',{'selection':entry,'fiveRoles':{k:record(v['path'],v['pointer'])for k,v in roles.items()},'business':record(business['path'],business['pointer']),'domainResponse':record(ep,'/$defs/domain-response-'+av),'actualNativeInput':native,'nativeInnerRoles':[record(p,'')for p in nativepaths],'271PublicBranches':[record(p,'')for p in publicpaths]})
prior='docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/合同读源/schema-catalog.json';files=set(x['path']for x in load(prior)['sources'].values())
files.update([v['path']for v in roles.values()]);files.update([np['path'],business['path']]);files.update(nativepaths+publicpaths+[modern+n for n in six]);files.update(str(p.relative_to(ROOT))for p in (ROOT/modern).glob('*.schema.json'))
registry={};origins={};duplicates=[]
for p in sorted(files):
 for po,node in walk(load(p)):
  if isinstance(node,dict)and '$id'in node:
   u=node['$id']
   if u in registry:
    duplicates.append({'uri':u,'sameValue':registry[u]==node,'first':origins[u],'second':{'path':p,'sha256':sha(p),'pointer':po}})
    if registry[u]!=node:continue
   registry[u]=node;origins[u]={'path':p,'sha256':sha(p),'pointer':po}
seeds=[v['uri']for v in roles.values()]+[load(business['path'])['$id'],native['node']['$id']]+[load(p)['$id']for p in nativepaths+publicpaths+[modern+n for n in six]]
def livewalk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items():
   if k!='$defs':yield from livewalk(v,p+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):yield from livewalk(v,p+'/'+str(i))
seen=set();todo=[(u,'')for u in seeds];refs=[];unresolved=[];visited=set();retained={}
while todo:
 u,fragment=todo.pop()
 if (u,fragment)in visited:continue
 visited.add((u,fragment))
 if u not in registry:unresolved.append({'resource':u});continue
 seen.add(u)
 start=registry[u]
 if fragment:
  decoded=urllib.parse.unquote(fragment)
  parts=decoded.lstrip('/').split('/')
  if len(parts)>=2 and parts[0]=='$defs':
   key=parts[1].replace('~1','/').replace('~0','~');retained.setdefault(u,set()).add(key);fragment='/$defs/'+parts[1]
  try:start=at(registry[u],fragment)
  except (KeyError,IndexError,ValueError,TypeError)as e:unresolved.append({'resource':u,'fragment':fragment,'error':str(e)});continue
 for localpo,node in livewalk(start):
  po=fragment+localpo
  if isinstance(node,dict)and '$ref'in node:
   ref=node['$ref'];dest,ref_fragment=urllib.parse.urldefrag(ref);dest=dest or u;r={'from':u,'pointer':po+'/$ref','ref':ref,'resource':dest,'fragment':ref_fragment};refs.append(r)
   if dest not in registry:unresolved.append(r);continue
   if ref_fragment:
    try:at(registry[dest],ref_fragment)
    except (KeyError,IndexError,ValueError,TypeError)as e:unresolved.append({**r,'fragmentError':str(e)})
   todo.append((dest,ref_fragment))
closed={}
for u in sorted(seen):
 node=dict(registry[u])
 if '$defs'in node:node['$defs']={k:v for k,v in node['$defs'].items()if k in retained.get(u,set())}
 closed[u]=node
put('schema-catalog.json',{'scope':'original selected inspection.submitResult five roles/native/business and six271 roots; refs unchanged; only unreferenced lexical $defs omitted, whole retained definition bodies unchanged; no runtime adoption claim','seeds':seeds,'registry':closed,'origins':{u:{**origins[u],'retainedDefinitions':sorted(retained.get(u,set()))}for u in sorted(seen)},'references':refs,'unresolved':unresolved,'duplicateURIs':[d for d in duplicates if d['uri']in seen],'sourceGuardAndBodyAdoptionComplete':False,'fullSchemaEngineExecuted':False})
mp=m['working_model']['path'];model=load(mp);names={'inspection','inspection_result','quality_input_evidence_revision','quality_result_set_revision','quality_observation','quality_missing_observation','quality_not_applicable_observation','quality_observation_evidence','quality_characteristic','quality_characteristic_revision','measurement_instrument','instrument_calibration_revision','instrument_calibration_unit','quality_sampling_method_revision','quality_sampling_method_instrument','quality_sample_observation_link','quality_unmeasured_observation_origin','quality_sample_result_choice','quality_measurement_attempt','quality_measurement_attempt_control','quality_measurement_attempt_piece','quality_measurement_attempt_coverage','quality_measurement_attempt_piece_outcome','quality_sampling_collection','quality_sample_piece','quality_sample_piece_control','quality_sample_group','quality_sample_use','quality_sampling_requirement','quality_plan_item_criterion_source','quality_criterion_selection','quality_criterion_resolution','quality_criterion_sampling_method_binding','quality_plan_revision','quality_plan_item'}
put('161相关原表全列约束.json',{'path':mp,'sha256':sha(mp),'tables':[{'pointer':'/tables/'+str(i),'node':t}for i,t in enumerate(model['tables'])if t['name']in names],'unknownTableNames':sorted(names-set(t['name']for t in model['tables']))})
docs=['docs/system/新MES系统设计/271-U21现代检验结果提交人工来源缺样与选择完整契约.md','docs/system/新MES系统设计/270-U21测量真实逐件效果未测量来源与复测结果选择设计.md','docs/dbmodule/新MES数据库模型方案/201-U21检验提交来源映射选择回执与完整消费边界.md','docs/dbmodule/新MES数据库模型方案/200-U21现代测量来源未测量追溯及样件结果选择整合.md']
(O/'原文').mkdir(exist_ok=True)
for p in docs:(O/'原文'/Path(p).name).write_bytes(raw(p))
(O/'原六角色字节').mkdir(exist_ok=True)
for n in six:(O/'原六角色字节'/n).write_bytes(raw(modern+n))
put('正文来源指纹与范围.json',[{'path':p,'sha256':sha(p),'lines':[1,len(raw(p).splitlines())]}for p in docs])
put('source-pins-before.json',[{'path':p,'sha256':sha(p)}for p in sorted(set(files)|{mp,memory,sp,bp,pp,gp,dp}|set(docs))])
measurement=load(modern+six[0]);numeric=measurement['properties']['numericValue']['pattern'];signed=measurement['properties']['signedNumericValue']['pattern'];timestamp=measurement['properties']['measuredAt']['pattern'];probes=[]
for value,expected in [('0',True),('1.25',True),('99999999999999.999999',True),('100000000000000',False),('1.0000001',False),('-1.25',False),('1e2',False),('01',False)]:probes.append({'kind':'nonnegative','value':value,'actual':re.fullmatch(numeric,value)is not None,'expected':expected})
for value,expected in [('-1.25',True),('-99999999999999.999999',True),('-1.0000001',False)]:probes.append({'kind':'signed','value':value,'actual':re.fullmatch(signed,value)is not None,'expected':expected})
probes.append({'kind':'UTC6 pattern only','value':'2026-10-29T00:00:00.000001Z','actual':re.fullmatch(timestamp,'2026-10-29T00:00:00.000001Z')is not None,'expected':True})
put('原正则有限核对.json',{'scope':'literal regex tests only, not full Schema/domain/source admission; no normalization','source':record(modern+six[0],''),'checks':probes,'passed':all(x['actual']==x['expected']for x in probes)})
print(json.dumps({'resources':len(seen),'references':len(refs),'unresolved':unresolved,'differentDuplicateURIs':[d['uri']for d in duplicates if d['uri']in seen and not d['sameValue']]}))

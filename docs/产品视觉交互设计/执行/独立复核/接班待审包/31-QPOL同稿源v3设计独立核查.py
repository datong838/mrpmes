from pathlib import Path
import json,hashlib,re,copy,uuid,datetime
ROOT=Path(__file__).resolve().parents[5];HERE=Path(__file__).resolve().parent;D=ROOT/'docs/产品视觉交互设计/领域/质量/政策组合接续'
load=lambda p:json.loads(Path(p).read_text());data=load(D/'QPOL-V3-ROOT-1两族同稿数据实例提案.json');plans=load(D/'QPOL-V3-ROOT-1具名发行原件记录提案.json');fields=load(D/'QPOL-V3-ROOT-1逐字段原Schema与现选差异.json');columns=load(D/'QPOL-V3-ROOT-1完整原件列合同与生产责任.json');model=load(ROOT/columns['model']['path']);catalog=load(ROOT/'docs/产品视觉交互设计/交互原型/src/domains/ruleDrafts/schemaCatalog.json');results=[]
def check(name,fn):
 try:fn();results.append({'name':name,'passed':True})
 except Exception as e:results.append({'name':name,'passed':False,'error':str(e)})
def at(obj,p):
 for k in p.strip('/').split('/') if p else []:obj=obj[int(k)]if isinstance(obj,list)else obj[k.replace('~1','/').replace('~0','~')]
 return obj
def valid(s,v):
 if isinstance(s,bool):return s
 if '$ref'in s:raise ValueError('unsupported ref in design sample')
 t=s.get('type');types={'object':isinstance(v,dict),'array':isinstance(v,list),'string':isinstance(v,str),'integer':isinstance(v,int)and not isinstance(v,bool),'number':isinstance(v,(int,float))and not isinstance(v,bool),'boolean':isinstance(v,bool),'null':v is None}
 if t and not(any(types[x]for x in t)if isinstance(t,list)else types[t]):return False
 if 'const'in s and (v!=s['const']or isinstance(v,bool)!=isinstance(s['const'],bool)):return False
 if 'enum'in s and v not in s['enum']:return False
 if 'anyOf'in s and not any(valid(z,v)for z in s['anyOf']):return False
 if 'oneOf'in s and sum(valid(z,v)for z in s['oneOf'])!=1:return False
 if 'allOf'in s and not all(valid(z,v)for z in s['allOf']):return False
 if 'not'in s and valid(s['not'],v):return False
 if 'if'in s:
  z=s.get('then')if valid(s['if'],v)else s.get('else')
  if z is not None and not valid(z,v):return False
 if isinstance(v,dict):
  if any(k not in v for k in s.get('required',[])):return False
  if s.get('additionalProperties')is False and any(k not in s.get('properties',{})for k in v):return False
  if any(k in v and not valid(z,v[k])for k,z in s.get('properties',{}).items()):return False
 if isinstance(v,list):
  if len(v)<s.get('minItems',0)or len(v)>s.get('maxItems',10**20):return False
  if s.get('uniqueItems')and len({json.dumps(z,sort_keys=True)for z in v})!=len(v):return False
  if 'items'in s and not all(valid(s['items'],z)for z in v):return False
 if isinstance(v,str):
  if len(v)<s.get('minLength',0)or len(v)>s.get('maxLength',10**20):return False
  if 'pattern'in s and re.search(s['pattern'],v)is None:return False
  if s.get('format')=='uuid':
   try:uuid.UUID(v)
   except ValueError:return False
  if s.get('format')in ['date','date-time']:
   try:datetime.datetime.fromisoformat(v.replace('Z','+00:00'))
   except ValueError:return False
 if isinstance(v,(int,float))and not isinstance(v,bool):
  if v<s.get('minimum',-float('inf'))or v>s.get('maximum',float('inf')):return False
 return True
for ex in data['examples']:
 f=ex['localTaskType'].split(':')[1];schema=load(ROOT/ex['schema']);request=ex['request'];payload=request['payload'];rows=next(x['records']for x in plans['families']if x['family']==f);get=lambda table:next(x['rowBindingPlan']for x in rows if x['table']==table)
 def typed(schema=schema,request=request):assert valid(schema,request),'actual291 create shape rejected'
 check('准确291完整create B '+f,typed)
 def parent(payload=payload,get=get,ex=ex):
  definition=get('business_rule_definition');adopt=get('rule_definition_profile_adoption');profile=get('rule_capability_profile_revision');assert payload['definition']['id']==adopt['definition_id']==definition['id'];assert payload['definition']['expectedVersion']==definition['row_version'];assert payload['profileAdoptionId']==adopt['id'];assert payload['profileRevisionId']==profile['id']==adopt['profile_revision_id'];assert payload['engineManifestRevisionId']==ex['sourceIdsProposed']['engine'];assert profile['purpose']=='validation';assert payload['ruleKind']in profile['allowed_rule_kinds'];assert payload['scope']['legalEntityId']==data['commonProposedContext']['entity'];assert 'legalEntityIds'not in payload['scope'];assert ex['publicUnit']is None and ex['publicAV']is None
 check('同definition/adoption/profile/Scope及无冒公共身份 '+f,parent)
 def old_reject(f=f,request=request):
  old=next(e['requestSchema']for e in catalog['entries']if e['family']==f and e['phase']=='createDraft');assert not valid(old,request),'new v3 must conflict with selected closed B';assert 'profileAdoptionId'not in old['properties']['payload']['properties']
 check('新v3与旧selected B真实冲突 '+f,old_reject)
 if f=='qualityExemptionScope':
  for life,seconds in [('until_consumed',None),('fixed_deadline',86400)]:
   for effect in ['future_release_only','hold_unconsumed_allocations']:
    def combo(life=life,seconds=seconds,effect=effect):
     r=copy.deepcopy(request);r['payload']['parameters'].update(issuedStockUseLifetime=life,issuedStockLifetimeSeconds=seconds,basisRevocationEffect=effect);assert valid(schema,r)
    check('Exemption合法lifetime/effect '+life+'/'+effect,combo)
  for life,seconds in [('until_consumed',1),('fixed_deadline',None),('fixed_deadline',0),('fixed_deadline',2147483648)]:
   def bad(life=life,seconds=seconds):
    r=copy.deepcopy(request);r['payload']['parameters'].update(issuedStockUseLifetime=life,issuedStockLifetimeSeconds=seconds);assert not valid(schema,r)
   check('Exemption非法条件拒绝 '+life+'/'+str(seconds),bad)
  for key in ['parameterProfile','issuedStockUseLifetime','issuedStockLifetimeSeconds','basisRevocationEffect']:
   def missing(key=key):
    r=copy.deepcopy(request);del r['payload']['parameters'][key];assert not valid(schema,r)
   check('Exemption缺新字段拒绝 '+key,missing)
def pins():
 for file,expected in fields['sourcePins'].items():assert hashlib.sha256((ROOT/file).read_bytes()).hexdigest()==expected,file
check('设计所列准确原源SHA全部独立实核',pins)
def pointers():
 for z in fields['original291Fields']:
  schema=load(ROOT/z['schema']);node=at(schema,z['pointer']);assert all(node.get(k)==v for k,v in z['constraint'].items()),z['pointer']
check('1159原字段pointer/逐约束实际定位',pointers)
def model_columns():
 for contract in columns['records']:
  table=at(model,contract['modelPointer']);assert table['name']==contract['table'];assert [z['column']for z in contract['columns']]==[z['name']for z in table['columns']]
  for z in contract['columns']:assert at(model,z['modelPointer'])['name']==z['column']
check('30表列合同逐列无缺/无造表',model_columns)
def plan_columns():
 for fam in plans['families']:
  for z in fam['records']:
   table=next(t for t in model['tables']if t['name']==z['table']);assert set(z['rowBindingPlan'])=={c['name']for c in table['columns']},z['table']
check('30记录绑定计划全列但不冒raw实值',plan_columns)
def unborn():
 for ex in data['examples']:
  assert not({'draft','nativeRuleRevisionId','ruleControlId','approvalBinding','conversionId','claimId','formalSubjectId'}&set(ex['request']['payload']))
  assert ex['reviseBindingPlan']['payload/draft'].startswith('从本次create')
 assert all(isinstance(v,str)for v in data['unbornOutputs'].values())
check('未预置未来material/native/approval/claim身份',unborn)
report={'kind':'独立设计有限静态核查，非完整JSON Schema标准/真实来源发行/业务准入；原v3样例自包含无ref，仅校所用类型/封闭字段/组合/条件/长度格式数值集合约束','fieldPointers':len(fields['original291Fields']),'tableColumnContracts':len(columns['records']),'rowBindingPlans':sum(len(x['records'])for x in plans['families']),'total':len(results),'passed':sum(x['passed']for x in results),'results':results,'proposalSha':{str(f.relative_to(ROOT)):hashlib.sha256(f.read_bytes()).hexdigest()for f in D.glob('QPOL-V3-ROOT-1*')if f.is_file()}}
(HERE/'31-QPOL同稿源v3设计独立有限证据.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({k:report[k]for k in ['fieldPointers','tableColumnContracts','rowBindingPlans','total','passed']}));print([x for x in results if not x['passed']]);raise SystemExit(0 if report['passed']==report['total']else 1)

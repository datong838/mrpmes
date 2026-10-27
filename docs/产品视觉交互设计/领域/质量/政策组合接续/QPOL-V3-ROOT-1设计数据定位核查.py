# -*- coding: utf-8 -*-
"""只读设计核查，无业务模型执行/无状态安装/无签发。以仓库根运行。"""
import json, pathlib, hashlib, re, uuid, datetime
BASE=pathlib.Path(__file__).parent
P='QPOL-V3-ROOT-1'
def read(name):return json.loads((BASE/(P+name)).read_text())
def ptr(x,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x
results=[]
def check(label,fn):
 try:fn();results.append({'check':label,'passed':True})
 except Exception as e:results.append({'check':label,'passed':False,'error':str(e)})
def require(v,msg='断言不符'):
 if not v:raise AssertionError(msg)
def valid(v,s):
 if 'const' in s:require(v==s['const'],'const')
 if 'enum' in s:require(v in s['enum'],'enum')
 t=s.get('type')
 if t:
  typ={'object':isinstance(v,dict),'array':isinstance(v,list),'string':isinstance(v,str),'integer':type(v) is int,'boolean':type(v) is bool,'null':v is None}
  require(typ.get(t,False),'type '+str(t))
 if isinstance(v,dict):
  require(all(k in v for k in s.get('required',[])),'required')
  if s.get('additionalProperties') is False:require(set(v)<=set(s.get('properties',{})),'closed properties')
  for k,x in v.items():
   if k in s.get('properties',{}):valid(x,s['properties'][k])
 if isinstance(v,list):
  require(len(v)>=s.get('minItems',0) and len(v)<=s.get('maxItems',10**10),'items count')
  if s.get('uniqueItems'):require(len({json.dumps(x,sort_keys=True,ensure_ascii=False) for x in v})==len(v),'uniqueItems')
  if 'items' in s:
   for x in v:valid(x,s['items'])
 if isinstance(v,str):
  require(len(v)>=s.get('minLength',0) and len(v)<=s.get('maxLength',10**10),'string codepoints')
  if 'pattern' in s:require(re.search(s['pattern'],v) is not None,'pattern')
  if s.get('format')=='uuid':uuid.UUID(v)
  if s.get('format')=='date':datetime.date.fromisoformat(v)
  if s.get('format')=='date-time':datetime.datetime.fromisoformat(v.replace('Z','+00:00'))
 if type(v) in [int,float]:require(v>=s.get('minimum',-float('inf')) and v<=s.get('maximum',float('inf')),'number bounds')
 def matches(x):
  try:valid(v,x);return True
  except Exception:return False
 if 'oneOf' in s:require(sum(matches(x) for x in s['oneOf'])==1,'oneOf')
 if 'anyOf' in s:require(any(matches(x) for x in s['anyOf']),'anyOf')
 for x in s.get('allOf',[]):valid(v,x)
 if 'not' in s:require(not matches(s['not']),'not')
 if 'if' in s:
  arm='then' if matches(s['if']) else 'else'
  if arm in s:valid(v,s[arm])
a=read('逐字段原Schema与现选差异.json');d=read('两族同稿数据实例提案.json');r=read('完整原件列合同与生产责任.json');p=read('具名发行原件记录提案.json')
for path,digest in a['sourcePins'].items():
 if path=='docs/project-memory/10-当前设计状态.json':continue
 check('源字节固定 '+path,lambda path=path,digest=digest:require(hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()==digest))
mem=json.loads(pathlib.Path('docs/project-memory/10-当前设计状态.json').read_text())
check('memory10准确三选项不以日志整SHA代语义',lambda:require(all(mem[k]==v for k,v in a['memoryAuthority'].items())))
for e in d['examples']:
 check(e['localTaskType']+' 完整create B有限结构',lambda e=e:valid(e['request'],json.loads(pathlib.Path(e['schema']).read_text())))
 check(e['localTaskType']+' 固定adoption/profile同实例',lambda e=e:require(e['request']['payload']['profileAdoptionId']==e['sourceIdsProposed']['adoption'] and e['request']['payload']['profileRevisionId']==e['sourceIdsProposed']['profile'] and e['publicUnit'] is None and e['publicAV'] is None))
 def badLegacy(e=e):
  c=e['request']['payload'];legacy=next(x for x in a['legacyFour'] if x['family'] in e['localTaskType'] and x['phase']=='createDraft')
  require('profileAdoptionId' not in legacy['payloadProperties'] and not legacy['payloadAdditionalProperties'])
 check(e['localTaskType']+' 旧封闭B不能冒v3',badLegacy)
check('1159原字段指针逐个可解析',lambda:require(all(ptr(json.loads(pathlib.Path(x['schema']).read_text()),x['pointer']) is not None for x in a['original291Fields'])))
model=json.loads(pathlib.Path(r['model']['path']).read_text())
for t in r['records']:
 check('模型完整列合同 '+t['table'],lambda t=t:require([x['column'] for x in t['columns']]==[x['name'] for x in ptr(model,t['modelPointer'])['columns']]))
for f in p['families']:
 for rec in f['records']:
  check(f['family']+'全列绑定计划 '+rec['table'],lambda rec=rec:require(set(rec['rowBindingPlan'])=={c['name'] for t in model['tables'] if t['name']==rec['table'] for c in t['columns']}))
# 两合法寿命/撤销组合及两个真实条件拒绝，不调用业务模型。
e=next(x for x in d['examples'] if 'qualityExemptionScope' in x['localTaskType']);schema=json.loads(pathlib.Path(e['schema']).read_text())
import copy
for life,sec,effect,ok in [('until_consumed',None,'future_release_only',True),('fixed_deadline',86400,'hold_unconsumed_allocations',True),('until_consumed',1,'future_release_only',False),('fixed_deadline',None,'hold_unconsumed_allocations',False)]:
 def test(life=life,sec=sec,effect=effect,ok=ok):
  v=copy.deepcopy(e['request']);v['payload']['parameters'].update(issuedStockUseLifetime=life,issuedStockLifetimeSeconds=sec,basisRevocationEffect=effect)
  passed=True
  try:valid(v,schema)
  except Exception:passed=False
  require(passed==ok)
 check('Exemption准确原条件 '+str((life,sec,effect,ok)),test)
print(json.dumps({'scope':'仅设计源/指针/列完整及本脚本覆盖的JSON Schema关键字有限核查；非通用Schema引擎/非checker运行/签发/业务验收','passed':sum(x['passed'] for x in results),'total':len(results),'results':results},ensure_ascii=False,indent=2))
raise SystemExit(0 if all(x['passed'] for x in results) else 1)

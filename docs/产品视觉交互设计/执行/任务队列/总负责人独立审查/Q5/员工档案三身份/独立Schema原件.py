# -*- coding: utf-8 -*-
import json,hashlib,re
from pathlib import Path
from copy import deepcopy
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry
R=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists());O=Path(__file__).resolve().parent;B=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/05-员工档案草稿与发布原包';rows=json.loads((B/'三准确身份原请求响应事件与选择.json').read_text());schemas={};pins={};retrieved=[]
def deny(uri):
 retrieved.append(uri);raise RuntimeError(uri)
for row in rows:
 cmd=row['selectionChain']['command'];schemas[cmd]={}
 for k,role,prop in [('B','nativeInput','business'),('R','actualResponse','result')]:
  x=row['roles'][role];p=R/x['pin']['path'];raw=p.read_bytes();assert hashlib.sha256(raw).hexdigest()==x['pin']['sha256'];doc=json.loads(raw);v=doc
  for q in x['pin']['pointer'].lstrip('/').split('/'):v=v[q]
  assert v==x['definition'];s={'$schema':doc['$schema'],**v['properties'][prop]};Draft202012Validator.check_schema(s);assert '$ref' not in json.dumps(s);assert '\\p{' not in json.dumps(s);schemas[cmd][k]=s;pins[str(p.relative_to(R))]=x['pin']['sha256']
results=[]
def ck(name,cmd,role,value,want):
 errors=list(Draft202012Validator(schemas[cmd][role],format_checker=FormatChecker(formats=['uuid','date','date-time']),registry=Registry(retrieve=deny)).iter_errors(value));results.append({'name':name,'command':cmd,'role':role,'expected':want,'actual':not errors,'pass':(not errors)==want,'errors':[e.message for e in errors]})
groups=[json.loads((B/'实际浏览器'/f).read_text()) for f in ['新员工三原结果完整当前.json','归口两已知一未知完整原件.json']]
for j,g in enumerate(groups):
 for i,a in enumerate(g['attempts']):
  ck(f'actual B{j}/{i}',a['commandCode'],'B',a['business'],True)
  if a['status']=='recorded':ck(f'actual R{j}/{i}',a['commandCode'],'R',a['result'],True)
  else:assert all(a[k] is None for k in ['receiptId','result','resultDigest'])
for f in ['新建unknown原输入.json','修订unknown原输入.json','发布unknown原输入.json']:
 a=json.loads((B/'实际浏览器'/f).read_text())['attempts'][-1];ck(f,a['commandCode'],'B',a['business'],True)
a=groups[0]['attempts'][0];cmd=a['commandCode'];b=deepcopy(a['business']);del b['payload']['fields']['hiredOn'];ck('hiredOn omitted is legal (not preservation promise)',cmd,'B',b,True)
b['payload']['fields']['hiredOn']=None;ck('hiredOn NULL reject',cmd,'B',b,False)
for n,want in [(64,True),(65,False)]:
 b=deepcopy(a['business']);b['payload']['fields']['code']='码'*n;ck('code length'+str(n),cmd,'B',b,want)
for n,want in [(2000,True),(2001,False)]:
 b=deepcopy(a['business']);b['reason']='😀'*n;ck('reason codepoints'+str(n),cmd,'B',b,want)
b=deepcopy(a['business']);b['payload']['target']=None;ck('target NULL reject',cmd,'B',b,False)
b=deepcopy(a['business']);b['payload']['fields']['departmentId']['expectedVersion']=9007199254741293;ck('Number CAS reject',cmd,'B',b,False)
b=deepcopy(a['business']);b['payload']['fields']['departmentId']['expectedVersion']='9223372036854775808';ck('overBIGINT reject',cmd,'B',b,False)
a=groups[0]['attempts'][1];b=deepcopy(a['business']);del b['payload']['contentDigest'];ck('revise complete digest required',a['commandCode'],'B',b,False)
r=deepcopy(a['result']);r['changeKind']='create';ck('revise no invented changeKind',a['commandCode'],'R',r,False)
a=groups[0]['attempts'][2];b=deepcopy(a['business']);b['payload']['approvalRef']='19050000-0000-4000-8000-000000000101';ck('approval stays outer not B',a['commandCode'],'B',b,False)
r=deepcopy(a['result']);r['employeeId']=None;r['employeeVersion']=None;ck('published requires employee',a['commandCode'],'R',r,False)
r=deepcopy(a['result']);r['assignmentControlCreated']=True;ck('publish grants no assignment',a['commandCode'],'R',r,False)
result={'pass':sum(x['pass'] for x in results),'fail':sum(not x['pass'] for x in results),'results':results,'pins':pins,'networkRetrieve':retrieved,'scope':'independent Draft202012 business/result only, exact original ASCII patterns, UUID/date/time checked; no native envelope or semantic producer'};(O/'独立Schema首跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'pass':result['pass'],'fail':result['fail'],'failed':[x for x in results if not x['pass']]},ensure_ascii=False));assert not result['fail'] and not retrieved

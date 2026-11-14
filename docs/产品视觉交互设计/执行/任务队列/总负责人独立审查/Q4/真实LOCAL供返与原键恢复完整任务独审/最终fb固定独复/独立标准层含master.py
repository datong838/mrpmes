from pathlib import Path
import json,subprocess,copy
from jsonschema import validators,FormatChecker,exceptions,Draft202012Validator
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
here=Path(__file__).resolve().parent
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
root=next(x for x in here.parents if (x/'HANDOFF.md').exists())
bridge=root/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs'
p=subprocess.Popen([node,str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
cache={}
def pattern(v,pat,instance,schema):
 if not isinstance(instance,str): return
 k=(pat,instance)
 if k not in cache:
  p.stdin.write(json.dumps({'pattern':pat,'value':instance})+'\n');p.stdin.flush();cache[k]=json.loads(p.stdout.readline())
 r=cache[k]
 if not r['ok'] or not r['matched']: yield exceptions.ValidationError('Node ECMA pattern mismatch')
V=validators.extend(Draft202012Validator,{'pattern':pattern})
validators.validates('root-q4-local-node2020')(V)
x=json.loads((here/'独立Schema完整输入含master.json').read_text());schemas=x['schemas'];reg=Registry()
for uri,s in schemas.items():
 assert s.get('$id')==uri
 Draft202012Validator.check_schema(s)
 reg=reg.with_resource(uri,Resource(s,DRAFT202012))
fc=FormatChecker(formats=['uuid','date','date-time']);results=[]
for sample in x['samples']:
 uri=sample['uri'];errors=[{'path':list(e.path),'message':e.message} for e in V(schemas[uri],registry=reg,format_checker=fc).iter_errors(sample['value'])];results.append({'role':sample['role'],'uri':uri,'expected':'valid','pass':not errors,'errors':errors[:4]})
P='urn:mrpmes:local:aux-return-native-candidate:'
r=next(s['value'] for s in x['samples'] if s['role']=='originalResult');d=next(s['value'] for s in x['samples'] if s['role']=='originalDraft')
neg=[]
a=copy.deepcopy(r);del a['nativeResultCandidate'];neg.append(('R缺完整candidate',P+'result.1',a))
a=copy.deepcopy(d);a['business']['payload']['quantity']='5.000000';neg.append(('B数量错成字符串',P+'draft.1',a))
a=copy.deepcopy(d);a['business']['payload']['quantity']['uomId']='not-uuid';neg.append(('B单位错UUID',P+'draft.1',a))
a=copy.deepcopy(r);a['completedAt']='2026-02-30T09:00:00Z';neg.append(('R日期非法日历',P+'result.1',a))
for name,uri,a in neg:
 errors=list(V(schemas[uri],registry=reg,format_checker=fc).iter_errors(a));results.append({'role':name,'uri':uri,'expected':'invalid','pass':bool(errors),'errorCount':len(errors)})
p.stdin.close();p.wait();out={'schemaCount':len(schemas),'samples':results,'passed':sum(r['pass'] for r in results),'failed':sum(not r['pass'] for r in results),'nodePatternDistinct':len(cache),'scope':'isolated existing standard2020 engine + Node ECMA deep-ref evolve registration; LOCAL candidate schemas/artifacts only, not native full Schema, source authority, IAM or SQL FK/CHECK'};(here/'独立标准层含master实际结果.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(out['passed'],out['failed']);assert not out['failed']

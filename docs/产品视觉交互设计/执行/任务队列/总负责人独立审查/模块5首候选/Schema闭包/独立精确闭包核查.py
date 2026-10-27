from pathlib import Path
from urllib.parse import unquote
from copy import deepcopy
import json,hashlib
R=Path.cwd();OUT=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5首候选/Schema闭包'
CP='docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreDraftCatalog.json'
C=json.loads((R/CP).read_text());checks=[]
def ptr(doc,p):
 assert p=='' or p.startswith('/')
 for seg in p.split('/')[1:]:
  seg=seg.replace('~1','/').replace('~0','~');doc=doc[int(seg)] if isinstance(doc,list) else doc[seg]
 return doc

def exact(a,b):
 if type(a) is not type(b):return False
 if isinstance(a,dict):return a.keys()==b.keys() and all(exact(a[k],b[k]) for k in a)
 if isinstance(a,list):return len(a)==len(b) and all(exact(x,y) for x,y in zip(a,b))
 return a==b

def check(name,fn):
 try:fn();checks.append({'name':name,'passed':True})
 except Exception as e:checks.append({'name':name,'passed':False,'error':repr(e)})
def require(v):assert v
paths={p['path']:json.loads((R/p['path']).read_text()) for p in C['sourcePins']}
for p in C['sourcePins']:check('实际原文件SHA '+p['path'],lambda p=p:require(hashlib.sha256((R/p['path']).read_bytes()).hexdigest()==p['sha256']))
SELECT=next(v for p,v in paths.items() if '213准确采用' in p)
BUNDLE=next(v for p,v in paths.items() if p.endswith('version.fork.bundle.schema.json'))
BP=next(p for p in paths if p.endswith('version.fork.bundle.schema.json'))
EXPECTED=[('AV460-f8a6be3f92c17db8d4d6','c01321b600d1922f294a0be8','ca35e47ebaef48bf0e3b81fa'),('AV460-ed86f021c2111aa68fe6','bf4f9d4c1572b63ee8ca1c50','209d4c39274556708a0749bc'),('AV460-ff39ef66e6fc1ea952aa','fecd107ef656afdf47ea0ee3','3f661b8d3ad2d46f667d5716'),('AV460-6379cd8ffaf2c7d58ca8','741436aa4e630bc001eca204','14a45a9837abc58e17bd2ec7'),('AV460-0b4372217bafb7fb1ba4','e75683628e8b9fd6bbddd1dd','9cd5c7ff357e28d7312bd087')]

def identities(c):
 assert len(c['entries'])==5
 for row,(av,b,r) in zip(c['entries'],EXPECTED):
  selected=[v for v in SELECT['entries'] if v['actionVariantKey']==av];assert len(selected)==1
  assert exact(row['identity'],selected[0]);assert selected[0]['pageId']=='ADM-02' and selected[0]['futureMode']=='interactive_subtask'
  assert row['requestPin']['pointer']==f'/$defs/{b}/oneOf/0' and row['responsePin']['pointer']==f'/$defs/{r}/oneOf/0'
  assert row['B']['properties']['schemaVersion']['const']=='u21-core.1.native464'

check('准确五AV、Unit、caller及固定core0指针，不按同code合并',lambda:identities(C))
for row in C['entries']:
 for mode,pin in [('B','requestPin'),('R','responsePin')]:
  check(row['identity']['commandCode']+' '+mode+' 原节点JSON类型及完整深值一致',lambda row=row,mode=mode,pin=pin:require(exact(row[mode],ptr(paths[row[pin]['path']],row[pin]['pointer']))))

registry={};refs=[];ids=[]
def scan(node,path,pointer='',base=None):
 if isinstance(node,dict):
  if '$id' in node:
   base=node['$id'];ids.append((base,path,pointer))
  if '$ref' in node:refs.append((path,pointer+'/$ref',base,node['$ref']))
  for k,v in node.items():scan(v,path,pointer+'/'+str(k).replace('~','~0').replace('/','~1'),base)
 elif isinstance(node,list):
  for i,v in enumerate(node):scan(v,path,pointer+'/'+str(i),base)
for resource in C['schemaResources']:
 original=paths[resource['pin']['path']];assert exact(resource['schema'],original)
 registry[original['$id']]=(resource['pin']['path'],original);scan(original,resource['pin']['path'])
for row in C['entries']:
 for mode,pin in [('B','requestPin'),('R','responsePin')]:scan(row[mode],BP,row[pin]['pointer'],BUNDLE['$id'])
expected_edges=[]
for path,p,base,ref in refs:
 name,sep,frag=ref.partition('#');rid=name or base;assert rid in registry,(rid,path,p)
 target_path,target_doc=registry[rid];target_pointer=unquote(frag) if sep else '';ptr(target_doc,target_pointer)
 expected_edges.append((path,p,ref,target_path,target_pointer,rid))
def edges(c):
 actual=[(e['from']['path'],e['from']['pointer'],e['ref'],e['to']['path'],e['to']['pointer'],e['resourceId']) for e in c['referenceClosure']['resolvedEdges']]
 assert len(actual)==len(set(actual))==len(expected_edges)==852
 assert set(actual)==set(expected_edges)
 assert c['referenceClosure']['unresolved']==[]
check('实际资源所有defs和10根逐ref独立扫描852边，无遗漏/重复/错base',lambda:edges(C))
check('完整847原defs/oneOf以及唯一外部URN资源保留',lambda:require(len(C['schemaResources'])==1 and len(registry)==1 and len(ids)==1 and len(C['schemaResources'][0]['schema']['$defs'])==847 and len(C['schemaResources'][0]['schema']['oneOf'])==847))
check('JSON布尔不等数字、数组原序、整数字符串不混且大整数不舍入',lambda:require(not exact(False,0) and not exact(True,1) and not exact(['1'],[1]) and not exact([1,2],[2,1]) and exact(9223372036854775807,9223372036854775807)))
check('review保原approvalId而无伪modern binding字段',lambda:require('approvalId' in C['entries'][2]['R']['properties']['result']['properties'] and 'approvalBindingId' not in C['entries'][2]['R']['properties']['result']['properties']))

def rejected(fn):
 try:fn()
 except (AssertionError,KeyError):return
 raise AssertionError('受控损坏被接受')
D=deepcopy(C);D['entries'][0]['identity']['actionVariantKey']='AV460-be09a24153a161e9989b'
check('同code质量AV不能代普通准确身份',lambda:rejected(lambda:identities(D)))
D2=deepcopy(C);D2['entries'][0]['B']=BUNDLE['$defs'][EXPECTED[0][1]]['oneOf'][1]
check('同code Suite oneOf1不能代core0',lambda:rejected(lambda:identities(D2)))
D3=deepcopy(C);D3['referenceClosure']['resolvedEdges'].pop()
check('删一真实ref不能冒闭包完整',lambda:rejected(lambda:edges(D3)))
D4=deepcopy(C);next(e for e in D4['referenceClosure']['resolvedEdges'] if e['to']['pointer'])['to']['pointer']=''
check('指向可存在但错误resource根不能冒原ref',lambda:rejected(lambda:edges(D4)))
original=deepcopy(C['entries'][0]['R']);mut=deepcopy(original);mut['properties']['receipt']['properties']['replayed']['type']=False
check('原节点类型改变不被Python松等掩盖',lambda:require(not exact(original,mut)))
prior=json.loads((OUT/'审前指纹.json').read_text());stable=[]
for row in prior:stable.append({**row,'afterSha256':hashlib.sha256((R/row['path']).read_bytes()).hexdigest()})
result={'scope':'原始Schema目录/准确身份/JSON类型与ref闭包独立检查；非meta标准compile、业务producer或企业权限验收。','catalogSha256':hashlib.sha256((R/CP).read_bytes()).hexdigest(),'passed':sum(v['passed'] for v in checks),'failed':sum(not v['passed'] for v in checks),'checks':checks,'referenceEdges':len(refs),'nodeEquality':'Python arbitrary integer, exact parsed JSON type/value; raw source files SHA-pinned; catalog reserialization not original whitespace/token byte preservation','sourceStable':all(p['sha256']==p['afterSha256'] for p in stable),'sourcePins':stable}
(OUT/'独立精确闭包结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:result[k] for k in ['passed','failed','referenceEdges','sourceStable']}));raise SystemExit(1 if result['failed'] else 0)

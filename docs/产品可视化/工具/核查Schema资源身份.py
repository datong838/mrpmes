#!/usr/bin/env python3
"""Check actual input resources for ambiguous $id values; no whole-repository heuristic."""
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[3];V=R/'docs/产品可视化'
forms=json.loads((V/'数据/准确业务表单结构.json').read_text())
versions={};evidence_only=[]
def visit(node,path,pointer=''):
 if isinstance(node,dict):
  uri=node.get('$id')
  if isinstance(uri,str):
   digest=hashlib.sha256(json.dumps(node,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
   versions.setdefault(uri,{}).setdefault(digest,[]).append({'path':path,'pointer':pointer})
  for k,v in node.items():visit(v,path,pointer+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(node,list):
  for i,v in enumerate(node):visit(v,path,pointer+'/'+str(i))
for source in forms['sources']:
 raw=(R/source['path']).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==source['sha256'],source['path']
 node=json.loads(raw)
 if source['path'].endswith('.schema.json') or (isinstance(node,dict) and ('$schema' in node or '$defs' in node)):
  if source.get('schemaRegistrationPointers'):
   assert source['path'].endswith('/bind464/contracts/version.fork.bundle.schema.json')
   for pointer in source['schemaRegistrationPointers']:
    selected=node
    for key in pointer.strip('/').split('/'):selected=selected[int(key)] if isinstance(selected,list) else selected[key.replace('~1','/').replace('~0','~')]
    visit(selected,source['path'],pointer)
  else:visit(node,source['path'])
 else:evidence_only.append(source['path'])
conflicts=[{'uri':uri,'variants':[{'nodeSha256':digest,'positions':pins} for digest,pins in groups.items()]} for uri,groups in versions.items() if len(groups)>1]
result={'revision':'VIS-0001','scope':'本次实际注册Schema的$id完整节点归一核对；bind464混合历史分叉包只核显式选择的两个输入资源，不注册未选历史节点；比较输入/历史证据中的内嵌Schema不注册为现行资源。不是Schema引擎或业务语义验收','sourceFiles':len(forms['sources']),'resourceIds':len(versions),'conflictingIds':len(conflicts),'conflicts':conflicts,'nonSchemaEvidenceFiles':evidence_only}
(V/'核查/Schema资源身份核查.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k not in ['conflicts','nonSchemaEvidenceFiles']},ensure_ascii=False))

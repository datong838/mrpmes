# coding: utf-8
from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle';c=json.loads((D/'bomContractCatalog.json').read_text());docs={p['path']:json.loads((R/p['path']).read_text()) for p in c['sources']};reg={}
def register(v,file,ptr=''):
 if isinstance(v,dict):
  if '$id'in v:reg[v['$id']]=(file,ptr)
  for k,x in v.items():register(x,file,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(v,list):
  for i,x in enumerate(v):register(x,file,ptr+'/'+str(i))
for p,d in docs.items():register(d,p)
def at(p,s):
 v=docs[p]
 for k in s.strip('/').split('/') if s else []:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
def expand(v,p):
 if isinstance(v,dict):
  if '$ref'in v:
   uri,_,frag=v['$ref'].partition('#');f,ptr=reg[uri] if uri else (p,'');res=expand(at(f,ptr+frag),f);siblings={k:x for k,x in v.items() if k!='$ref'};return {'allOf':[res,expand(siblings,p)]} if siblings else res
  return {k:expand(x,p) for k,x in v.items()}
 if isinstance(v,list):return [expand(x,p) for x in v]
 return v
checks=[]
for p in c['sources']:checks.append({'source':p['path'],'shaMatches':hashlib.sha256((R/p['path']).read_bytes()).hexdigest()==p['sha256']})
roles=[]
for x in c['manifest']:
 phase='create' if x['command'].endswith('createDraft') else 'revise';roles.append({'command':x['command'],'role':x['role'],'path':x['path'],'pointer':x['pointer'],'exactValueMatch':expand(at(x['path'],x['pointer']),x['path'])==c['identities'][phase]['schemas'][x['role']]})
content=c['contentCodec'];cc=[]
for x,key in zip(content['manifest'][:2],['contentSchema','lineSchema']):cc.append({'role':x['role'],'exact':at(x['path'],x['pointer'])==content[key]})
result={'scope':'Independent exact source dereference/value comparisons, no source edits, not producer eligibility','sources':checks,'roles':roles,'contentLine':cc,'passed':all(x['shaMatches'] for x in checks) and all(x['exactValueMatch'] for x in roles) and all(x['exact'] for x in cc)};(O/'06-schema-sources-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'sources':len(checks),'roles':len(roles),'contentLine':len(cc),'pass':result['passed']}));assert result['passed']

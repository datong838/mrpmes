# -*- coding: utf-8 -*-
from pathlib import Path
import json,re
V=Path(__file__).resolve().parents[1];forms=json.loads((V/'原型/public/data/forms.json').read_text())['actions'];model=json.loads((V/'原型/public/data/model.json').read_text())['source'];records=[]
def same(a,b):return a==b
def primitive(x):return x is None or isinstance(x,(str,int,float,bool))
def node_at(schema,relative):
 x=schema
 for name in relative.split('.') if relative else []:
  x=x.get('properties',{}).get(name)
  if not isinstance(x,dict):return None
 return x
for form in forms:
 if form.get('selectedDeltas') or form.get('semanticDelta') or form.get('overlayFields'):continue
 def walk(branches):
  for b in branches:
   if b.get('kind')=='oneOf' and re.fullmatch(r'[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*',b['at']) and isinstance(b.get('schema'),list):
    variants=[];bs=b['source'];fs=form['rootSource']
    if bs['path']==fs['path'] and bs['sha256']==fs['sha256'] and bs.get('pointer','').startswith(fs['pointer']+'/'):
     for v in b.get('variants',[]):
      fields=[];schema=b['schema'][v['index']];base=bs['pointer']+'/oneOf/'+str(v['index'])
      for f in v['fields']:
       path=f['path'];source=f['source'];c=f.get('constraints',{})
       if '[]' in path or not (path==b['at'] or path.startswith(b['at']+'.')):continue
       if source['path']!=bs['path'] or source['sha256']!=bs['sha256'] or not(source['pointer']==base or source['pointer'].startswith(base+'/')):continue
       node=node_at(schema,path[len(b['at']):].lstrip('.'))
       if not isinstance(node,dict):continue
       const='const' in c and c['const'] is not None and primitive(c['const']) and 'const' in node and same(c['const'],node['const'])
       enum=isinstance(c.get('enum'),list) and c['enum'] and all(primitive(x) for x in c['enum']) and same(c['enum'],node.get('enum'))
       if const or enum:fields.append({'path':path,'source':source,'constraints':{k:c[k] for k in ['const','enum'] if k in c},'type':f['type']})
      if fields:variants.append({'index':v['index'],'fields':fields})
     if variants:records.append({'unit':form['unit'],'av':form['av'],'code':form['code'],'selection':form['selection'],'rootSource':form['rootSource'],'at':b['at'],'source':bs,'branchSchema':b['schema'],'variants':variants})
   for v in b.get('variants',[]):walk(v.get('branches',[]))
 walk(form.get('branches',[]))
counts={'branches':len(records),'units':len(set(x['unit'] for x in records)),'variants':sum(len(x['variants']) for x in records),'positions':sum(len(v['fields']) for x in records for v in x['variants'])};out={'kind':'current_source_pinned_structural_candidates_not_business_validation','modelSource':model,'counts':counts,'branches':records};(V/'原型/src/direct-branch-trial-sources.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(counts)

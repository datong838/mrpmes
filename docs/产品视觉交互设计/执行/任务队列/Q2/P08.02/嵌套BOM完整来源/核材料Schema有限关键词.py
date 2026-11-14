# -*- coding: utf-8 -*-
"""Read-only finite keyword audit of this exact source corpus; not a public validator."""
import json,re,datetime
from pathlib import Path
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'docs/project-memory/README.md').is_file())
BASE=ROOT/'docs/产品视觉交互设计'; HERE=Path(__file__).resolve().parent
c=json.loads((BASE/'交互原型/src/domains/engineeringBundle/nestedSourceContractCatalog.json').read_text())
m=json.loads((HERE/'初始完整材料原件.json').read_text())['observation']['materials'];seen=set()
def test(v,s,path='$'):
 if s is True:return []
 if s is False:return [path+':false schema']
 seen.update(s)
 types={'object':lambda x:isinstance(x,dict),'array':lambda x:isinstance(x,list),'string':lambda x:isinstance(x,str),'integer':lambda x:type(x)==int,'boolean':lambda x:type(x)==bool,'null':lambda x:x is None,'number':lambda x:type(x) in (float,int)}
 if 'type' in s and not types[s['type']](v):return [path+':type']
 errors=[]
 if 'const' in s and v!=s['const']:errors.append(path+':const')
 if 'enum' in s and v not in s['enum']:errors.append(path+':enum')
 if 'allOf' in s:
  for x in s['allOf']:errors+=test(v,x,path)
 if 'anyOf' in s and not any(not test(v,x,path) for x in s['anyOf']):errors.append(path+':anyOf')
 if 'oneOf' in s and sum(not test(v,x,path) for x in s['oneOf'])!=1:errors.append(path+':oneOf')
 if 'not' in s and not test(v,s['not'],path):errors.append(path+':not')
 if 'if' in s:
  branch='then' if not test(v,s['if'],path) else 'else'
  if branch in s:errors+=test(v,s[branch],path)
 if isinstance(v,dict):
  errors += [path+':missing '+k for k in s.get('required',[]) if k not in v]
  for k,x in v.items():
   if k in s.get('properties',{}):errors+=test(x,s['properties'][k],path+'/'+k)
   elif s.get('additionalProperties') is False:errors.append(path+':extra '+k)
 if isinstance(v,list):
  if len(v)<s.get('minItems',0):errors.append(path+':minItems')
  if len(v)>s.get('maxItems',float('inf')):errors.append(path+':maxItems')
  if 'items' in s:
   for i,x in enumerate(v):errors+=test(x,s['items'],path+'/'+str(i))
 if isinstance(v,str):
  if 'pattern' in s and not re.search(s['pattern'],v):errors.append(path+':pattern')
  if len(v)>s.get('maxLength',float('inf')):errors.append(path+':maxLength')
  if len(v)<s.get('minLength',0):errors.append(path+':minLength')
  if s.get('format')=='uuid' and not re.fullmatch('[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}',v):errors.append(path+':uuid')
  if s.get('format')=='date-time':
   try:datetime.datetime.fromisoformat(v.replace('Z','+00:00'))
   except ValueError:errors.append(path+':date-time')
 if type(v) in (int,float) and (v<s.get('minimum',-float('inf')) or v>s.get('maximum',float('inf'))):errors.append(path+':bounds')
 return errors
results=[]
for k,n in m['nodes'].items():results.append({'role':'formalNested','node':k,'errors':test(n['content'],c['schemas']['formalNested'])})
for table,key in [('bom_revision','bomRevisionSource'),('bom_line','bomLineSource'),('bom_component_resolution','resolutionSource')]:
 for i,x in enumerate(m['rawSources'][table]):results.append({'role':key,'index':i,'errors':test(x,c['schemas'][key])})
results.append({'role':'childEdges','errors':test(m['childEdges'],c['schemas']['selectedBomEdges'])})
# Deliberate semantic edge negatives: registered must have actual line UUID;
# a future root draft edge must use NULL, never a freshly invented physical row.
edge=m['childEdges'][0]
registered_bad={**edge,'sourceLineId':None}
draft_good={**edge,'fromNodeKind':'draft','sourceLineId':None}
draft_bad={**edge,'fromNodeKind':'draft'}
edgeSchema=c['schemas']['selectedBomEdges']['items']
negatives={'registered_missing_line_rejected':bool(test(registered_bad,edgeSchema)),'draft_null_line_accepted':not test(draft_good,edgeSchema),'draft_fake_line_rejected':bool(test(draft_bad,edgeSchema))}
allowed={'$schema','$id','title','description','type','properties','additionalProperties','required','items','minItems','maxItems','const','enum','oneOf','anyOf','allOf','not','if','then','else','pattern','format','minimum','maximum','minLength','maxLength'}
out={'scope':'finite exact source keyword audit incl allOf; not official checker or generic JSON Schema engine','priorOutput':'共享窗口只读准确Schema核查.json retains unsupported-allOf failure, not overwritten','checks':results,'edgeNegatives':negatives,'unsupportedKeywords':sorted(seen-allowed),'passed':not any(x['errors'] for x in results) and not seen-allowed and all(negatives.values())}
(HERE/'共享窗口只读准确Schema补全核查.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(results),'edgeNegatives':negatives,'unsupported':out['unsupportedKeywords'],'passed':out['passed']},ensure_ascii=False));assert out['passed']

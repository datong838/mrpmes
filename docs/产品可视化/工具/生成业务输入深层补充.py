#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Finite original depth markers in twelve actually visible manual forms only."""
import argparse, collections, hashlib, json, re
from pathlib import Path
R=Path(__file__).resolve().parents[3];S=R/'docs/产品可视化/原型/src';OUT=S/'business-depth-supplements.json'
AUDIT='docs/产品可视化/核查/VIS340-全部端面与任务形态交付审计.json'
FORMS='docs/产品可视化/原型/public/data/forms.json';PRODUCT='docs/产品可视化/原型/public/data/product.json'
MODEL_SHA='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
HIDDEN_AVS={'AV458-4880551a17c57f6e3e22','AV458-9643de71e897f9286b84','AV458-59d693c70f338d301218','AV458-45446c4f79813ce40a7c','AV458-50fc86312dcbfc4c2259'}
cache={}
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def load(p):
 if p not in cache:cache[p]=json.loads((R/p).read_bytes())
 return cache[p]
def at(x,p):
 for key in p.split('/')[1:]:
  key=key.replace('~1','/').replace('~0','~');x=x[int(key)] if isinstance(x,list) else x[key]
 return x
def checked(r):
 assert sha(r['path'])==r['sha256'],r
 return at(load(r['path']),r.get('pointer',''))
def source(p,pointer=''):return {'path':p,'sha256':sha(p),'pointer':pointer}
def canonical_sha(value):
 return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def context(form,pointer):
 """Root and selected variant field scopes, not all alternate variants mixed together."""
 out=[form];cur=form
 for k in pointer.split('/')[1:]:
  cur=cur[int(k)] if isinstance(cur,list) else cur[k]
  if isinstance(cur,dict) and 'fields'in cur:out.append(cur)
 return out

def generate():
 state=load('docs/project-memory/10-当前设计状态.json');model=state['working_model'];assert model['version']=='161-integrated516' and model['sha256']==MODEL_SHA;checked(model)
 rows=load(AUDIT)['depthAudit']['rows'];rows=[r for r in rows if r['actuallyVisibleDesktop']];assert len(rows)==122
 forms=load(FORMS)['actions'];prod=load(PRODUCT);bindings=[];totals=collections.Counter();allfields=0;leafcount=0
 for unit in dict.fromkeys(r['unit'] for r in rows):
  audit=[r for r in rows if r['unit']==unit];form=next(f for f in forms if f['unit']==unit);assert form['av']not in HIDDEN_AVS and form['code']!='delivery.postShipment'
  action=next(a for a in prod['actions'] if a['unit']==unit);page=next(p for p in prod['pages'] if p['pageId']==audit[0]['pageId']);surface=next(a for a in page['actualActions'] if a['unit']==unit)
  assert action['av']==form['av']==audit[0]['av'] and action['code']==form['code'] and action['caller'] in ['interactive_main','interactive_subtask'] and surface['exposedAsButton'] is True
  assert form['rootSource']==audit[0]['formRootSource'] and form['selection']==audit[0]['formSelection'];checked(form['rootSource']);checked(action['source'])
  entries=[]
  for row in audit:
   marker=at(form,row['markerPointer']);assert marker['kind']=='depth-limit' and marker['at']==row['at'] and marker['source']==row['source'];raw=checked(marker['source']);assert raw==row['originalSchema']
   scopes=context(form,row['markerPointer']);available=[f for sc in scopes for f in sc['fields']];bounds=[]
   for match in re.finditer(r'\[\]',marker['at']):
    arrpath=marker['at'][:match.start()];found=[]
    for sc in reversed(scopes):
     found=[f for f in sc['fields'] if f['path']==arrpath and f['type']=='array']
     if found:break
    assert found,('array ancestor absent',arrpath)
    unique={json.dumps(f['source'],sort_keys=True):f for f in found};assert len(unique)==1,('ambiguous array source',arrpath)
    field=next(iter(unique.values()));original=checked(field['source']);maximum=original.get('maxItems');assert original.get('type')=='array' and isinstance(maximum,int) and maximum>0
    bounds.append({'path':arrpath,'source':field['source'],'maxItems':maximum,'minItems':original.get('minItems')})
   assert len(bounds)==marker['at'].count('[]') and len(bounds) in [2,3]
   nearest=sorted([f for f in available if marker['at'].startswith(f['path']+'.')],key=lambda f:len(f['path']),reverse=True)
   inherited=bool(nearest and nearest[0].get('ancestorRequired') and nearest[0].get('required'))
   fields=[];branches=[];roles=[]
   def project(node,name,pointer,required=True,ancestor=inherited):
    assert not any(k in node for k in ['$ref','items','oneOf','anyOf','allOf']),('unsupported finite node',name)
    typ=node.get('type') or ('object' if 'properties'in node else 'unspecified')
    assert typ in ['string','integer','object','unspecified'];constraints={k:node[k] for k in ['enum','const','format','pattern','minimum','maximum','minLength','maxLength','minItems','maxItems','additionalProperties'] if k in node}
    sr={**marker['source'],'pointer':pointer};assert checked(sr)==node
    field={'path':name,'type':typ,'required':required,'ancestorRequired':ancestor,'description':node.get('title') or node.get('description') or '', 'roleUri':None,'constraints':constraints,'source':sr};fields.append(field)
    if typ=='object':
     assert row['category']=='original_branch_container' and form['code']=='auxMaterial.postReturn' and name==marker['at']
     assert set(node['properties']) in [{'kind'},{'kind','coordinateUomId','from','before','measurementDocumentRevisionId'}], 'only two actual original selection objects'
     assert node.get('additionalProperties') is False
     for k,v in node['properties'].items():project(v,name+'.'+k,pointer+'/properties/'+k,k in node.get('required',[]),ancestor and required)
    else:
     role='explicit_branch_constant' if 'const'in node else 'source_bound_reference' if node.get('format')=='uuid' or name.endswith('.expectedVersion') else 'business_scalar_choice'
     assert not any(x in name.split('.') for x in ['actorId','tenantId','proof','passed','writeAdmission','sourceContext'])
     roles.append({'path':name,'source':sr,'category':role,'userWriteBoundary':('仅显式分支定义，不自动写常量' if role=='explicit_branch_constant' else '真实既有引用/读取版本/单位/原测量原件；不生成、不自证有效' if role=='source_bound_reference' else '保原标量类型、精度与字符串；0/空/NULL/未知不互换')})
    if 'not'in node:branches.append({'at':name,'kind':'not','schema':node['not'],'source':sr,'variants':[]})
   # 必填取实际原父properties/required；原标记只是深度截点不含校验结论。
   prop=marker['source']['pointer'].rsplit('/properties/',1)
   required=True
   if len(prop)==2 and '/'not in prop[1]:required=prop[1] in at(load(marker['source']['path']),prop[0]).get('required',[])
   project(raw,marker['at'],marker['source']['pointer'],required)
   for role in roles:totals[role['category']]+=1
   allfields+=len(fields);leafcount+=len(roles)
   branch_guards=[];cur=form;walk=''
   for part in row['markerPointer'].split('/')[1:]:
    cur=cur[int(part)] if isinstance(cur,list) else cur[part];walk+='/'+part
    if isinstance(cur,dict) and 'kind'in cur and 'source'in cur and cur['kind']!='depth-limit':
     original_branch=checked(cur['source']);assert original_branch[cur['kind']]==cur['schema']
     branch_guards.append({'at':walk,'identity':{k:cur[k] for k in ['at','kind','source']},'schemaSha256':canonical_sha(cur['schema'])})
   field_guards=[];cur=form;walk=''
   for part in ['']+row['markerPointer'].split('/')[1:]:
    if part:cur=cur[int(part)] if isinstance(cur,list) else cur[part];walk+='/'+part
    if isinstance(cur,dict) and 'fields'in cur:
     for fi,field in enumerate(cur['fields']):
      if marker['at']==field['path'] or marker['at'].startswith(field['path']+'.') or marker['at'].startswith(field['path']+'[]'):
       field_guards.append({'at':walk+'/fields/'+str(fi),'field':field})
   entries.append({'branchGuards':branch_guards,'fieldGuards':field_guards,'marker':marker,'markerPointer':row['markerPointer'],'rawSchema':raw,'category':row['category'],'fields':fields,'branches':branches,'roles':roles,'leafPaths':[r['path'] for r in roles],'parent':marker['at'].rsplit('.',1)[0],'rowBounds':bounds,'actualReferenceRead':False,'businessValidated':False})
  guard_pool={}
  for entry in entries:
   for name in ['branchGuards','fieldGuards']:
    keys=[]
    for guard in entry.pop(name):
     key=canonical_sha(guard);guard_pool[key]=guard;keys.append(key)
    entry[name+'Keys']=keys
  bindings.append({'guardPool':guard_pool,'unit':unit,'av':form['av'],'code':form['code'],'pageId':page['pageId'],'caller':action['caller'],'selection':form['selection'],'rootSource':form['rootSource'],'formIdentity':{k:form[k] for k in ['unit','av','code','selection','rootSource']},'actionSource':action['source'],'surface':surface,'entries':entries})
 assert len(bindings)==12 and sum(len(b['entries']) for b in bindings)==122
 return {'modelSource':model,'purpose':'12实际可见人工任务中122原深度截点的有限字段投影；不修改原forms/Schema、不生成值或可信证明','auditInput':source(AUDIT,'/depthAudit/rows'),'formsSource':source(FORMS),'excluded':{'deliveryUnit':'UNIT515-4ec0d97ae7276c0045ac520e','hiddenCorrectionAVs':sorted(HIDDEN_AVS)},'counts':{'units':12,'markers':122,'fields':allfields,'scalarLeaves':leafcount,'leafRoles':dict(totals)},'bindings':bindings,'limits':['原oneOf所在父分支仍由原forms选择；同path不同source不合并','仅原标量/2个closed selection对象，禁止通用任意深度外部包扩展','不自动写const/NULL/default/ID/CAS/单位或测量','原件的格式和引用形状不证明当前权限、完整性、批准或实际有效']}
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();out=generate();data=(json.dumps(out,ensure_ascii=False,indent=2)+'\n').encode()
 if args.check:assert OUT.read_bytes()==data,'supplement changed; regenerate after reviewing exact source'
 else:OUT.write_bytes(data)
 print(json.dumps({'status':'PASS','mode':'check' if args.check else 'generate','counts':out['counts'],'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)},ensure_ascii=False))

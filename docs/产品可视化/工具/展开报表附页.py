#!/usr/bin/env python3
"""Extract selected companion contracts for reading; never fabricate report rows."""
from pathlib import Path
import collections,hashlib,json

ROOT=Path(__file__).resolve().parents[3]
V=ROOT/'docs/产品可视化'
# This exact catalogue is linked by the selected 462 report design. No latest-number search.
CATALOG='docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/22主行59辅助与参数来源分片角色目录.json'
cache={}
def load(path):
 if path not in cache:
  raw=(ROOT/path).read_bytes();cache[path]=(json.loads(raw),hashlib.sha256(raw).hexdigest())
 return cache[path][0]
def pin(path,pointer=''):
 load(path);return {'path':path,'sha256':cache[path][1],'pointer':pointer}
def resolve(reference):
 node=load(reference['path'])
 if reference.get('sha256'):assert cache[reference['path']][1]==reference['sha256'],reference['path']
 for part in reference.get('pointer','').strip('/').split('/') if reference.get('pointer') else []:
  part=part.replace('~1','/').replace('~0','~');node=node[int(part)] if isinstance(node,list) else node[part]
 return node

state=load('docs/project-memory/10-当前设计状态.json')
selection=state[state['current_candidate_product_read_unification_key']]
product=resolve(selection)
catalog=load(CATALOG);roles={row['uri']:row for row in catalog['schemas']}
assert len(roles)==len(catalog['schemas'])
package_path=str(Path(CATALOG).parent/'22输出完整本地角色依赖与旧输出接口采用包.json')
package=load(package_path);assert package['networkResolutionAllowed'] is False
reference_roles={**roles,**{row['uri']:row for row in package['immutableExternalDependencies']}}
def fixed_reference(uri):
 base,_,fragment=uri.partition('#')
 role=reference_roles.get(base)
 if not role:return None
 schema=resolve({**role,'pointer':fragment})
 assert load(role['path'])['$id']==base
 return {'uri':uri,'source':pin(role['path'],fragment),'schema':schema}
reports=[];kinds=collections.Counter()
for report in product['reports']:
 definition=resolve(report['pin']);assert definition['reportId']==report['reportId']
 base,fragment=definition['dataPartUri'].split('#',1)
 part_role=roles[base];part=resolve({**part_role,'pointer':fragment})
 block_uris={row['$ref'] for row in part['properties']['block']['oneOf']}
 companions=[]
 for section in report['companions']:
  candidates=[row for row in catalog['schemas'] if row.get('reportId')==report['reportId'] and row.get('section')==section]
  assert len(candidates)==1,(report['reportId'],section)
  role=candidates[0];schema=resolve(role)
  assert schema['$id']==role['uri'] and role['uri'] in block_uris
  props=schema['properties']
  assert props['reportCode']['const']==report['reportId'] and props['sectionKey']['const']==section
  array_key='rows' if 'rows' in props else 'cases' if 'cases' in props else None
  assert array_key and props[array_key]['type']=='array'
  row=props[array_key]['items'];row_props=row['properties']
  body='cells' if 'cells' in row_props else 'values' if 'values' in row_props else 'cases'
  fields=row_props[body]['properties'] if body in ['cells','values'] else row_props
  field_prefix='/properties/'+array_key+'/items'+('/properties/'+body if body in ['cells','values'] else '')+'/properties/'
  columns=[{'name':name,'schema':node,'source':pin(role['path'],field_prefix+name.replace('~','~0').replace('/','~1'))} for name,node in fields.items()]
  for column in columns:
   if column['schema'].get('$ref'):
    column['resolvedReference']=fixed_reference(column['schema']['$ref'])
  kinds[body]+=1
  companions.append({'section':section,'kind':body,'arrayKey':array_key,'source':pin(role['path']),
   'dataPartSource':pin(part_role['path'],fragment),'uri':role['uri'],'columns':columns,
   'selectedColumnVocabulary':props.get('selectedColumns',{}).get('items',{}).get('enum'),
   'rowIdentityFields':{name:node for name,node in row_props.items() if name not in ['cells','values']},
   'requiredRowFields':row.get('required',[]),'rowLimit':props[array_key].get('maxItems'),
   'parentBindings':[row for row in definition.get('companionParentBindings',[]) if row['section']==section],
   'wireSchema':schema,'businessRowsRead':False,'semanticReviewComplete':False})
 reports.append({'reportId':report['reportId'],'name':report['name'],'source':report['pin'],
  'companions':companions,'groupIndexRule':definition.get('groupIndexRule'),
  'privateRowIdentityRule':definition.get('privateRowIdentityRule')})
assert len(reports)==22 and sum(len(report['companions']) for report in reports)==59
assert kinds=={'cells':46,'values':12,'cases':1}
result={'revision':'VIS-COMPANION-0001','businessRevision':state['revision'],'selection':selection,
 'catalogSource':pin(CATALOG),'reports':reports,'counts':{'reports':22,'companions':59,'kinds':dict(kinds)},
 'scope':'明确选择的附页结构机器阅读；不等59项正文语义完成、真实业务行读取、父索引授权或实际渲染',
 'businessRowsRead':False,'productRuntimeImplemented':False}
examples_path='docs/system/新MES系统设计/全波次设计附件/U23受控规则/simulation320/四族精确输入人工预期十例.json'
examples=load(examples_path)
result['referencePackageSource']=pin(package_path)
result['resolvedReferenceContentPositions']=sum(len(c['resolvedReference']['schema'].get('properties',{})) for report in reports for section in report['companions'] for c in section['columns'] if c.get('resolvedReference'))
result['designExamples']={'cutting':{'source':pin(examples_path),'status':examples['status'],'cases':[row for row in examples['cases'] if row['parameterFamily']=='cutting']}}
raw=json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n'
for path in [V/'数据/22输出59附页结构阅读数据.json',V/'原型/public/data/report-companions.json']:
 path.write_text(raw)
print(json.dumps({'reports':22,'companions':59,'kinds':dict(kinds),'bytes':len(raw.encode())},ensure_ascii=False))

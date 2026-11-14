# coding: utf-8
import json,hashlib,re
from pathlib import Path
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=Path(__file__).parent
sources={};docs={};id_index={};errors=[]
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def ptr_get(x,ptr):
 for key in ptr[1:].split('/') if ptr else []:
  key=key.replace('~1','/').replace('~0','~');x=x[int(key)] if isinstance(x,list) else x[key]
 return x
def walk_ids(x,path,ptr):
 if isinstance(x,dict):
  if isinstance(x.get('$id'),str):id_index.setdefault(x['$id'],[]).append((path,ptr))
  for k,v in x.items():walk_ids(v,path,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):walk_ids(v,path,ptr+'/'+str(i))
def load(path):
 if path not in docs:
  raw=(root/path).read_bytes();docs[path]=json.loads(raw);sources[path]={'path':path,'sha256':hashlib.sha256(raw).hexdigest()};walk_ids(docs[path],path,'')
 return docs[path]
def source_node(path,ptr):return ptr_get(load(path),ptr)
def resolve_uri(ref,base):
 if ref.startswith('#'):return base.split('#',1)[0]+ref
 if re.match(r'^[A-Za-z][A-Za-z0-9+.-]*:',ref):return ref
 raise ValueError('unsupported local relative ref '+ref+' from '+base)
def locate(uri):
 if uri in id_index:
  candidates=id_index[uri];content={canon(source_node(p,ptr)) for p,ptr in candidates}
  if len(content)!=1:raise ValueError('conflicting exact$id '+uri+' at '+str(candidates))
  return candidates[0]
 base,sep,frag=uri.partition('#')
 if sep and base in id_index:
  p,ptr=locate(base)
  if not frag.startswith('/'):raise ValueError('unsupported anchor '+uri)
  full=ptr+frag;source_node(p,full);return p,full
 raise ValueError('unresolved local URI '+uri)
# Bootstrap only the actual selected516 nodes, never output350 or network.
mem='docs/project-memory/10-当前设计状态.json';memory=load(mem);selection_ref=memory['candidate_submission_selection516'];selection=load(selection_ref['path']);assert sources[selection_ref['path']]['sha256']==selection_ref['sha256']
commands=['dataset.createDraft','dataset.reviseDraft','dataset.publish','template.createDraft','template.reviseDraft','template.publish'];roots={};selected=[]
for i,command in enumerate(commands):
 entry=selection['entries'][341+i];assert entry['commandCode']==command;override=ptr_get(selection,entry['localOverridePointer']);detail_ref=override['detailedDesign'];detail=load(detail_ref['path']);assert sources[detail_ref['path']]['sha256']==detail_ref['sha256'];e=ptr_get(detail,detail_ref['pointer']);assert e['commandCode']==command and e['unitKey']==entry['unitKey'] and e['actionVariantKey']==entry['actionVariantKey']
 row={};
 for alias,key in [('nativeB','actualB'),('nativeR','actualR'),('nativeEvent','actualEvent')]:
  r=e[key];load(r['path']);row[alias]={'uri':r['uri'],'path':r['path'],'pointer':r['pointer']}
 for role,r in e['fiveRoles'].items():load(r['path']);row[role]={'uri':r['uri'],'path':r['path'],'pointer':r['pointer']}
 execution=source_node(row['execution']['path'],row['execution']['pointer']);projection=execution['properties']['selectedResultProjectionSchemaUri']['const'];row['selectedResultProjection']={'uri':projection}
 if command.endswith('.publish'):
  ev=source_node(row['nativeEvent']['path'],row['nativeEvent']['pointer']);row['effectRecord']={'uri':ev['properties']['effectRecord']['x-contentSchemaUri']}
 roots[command]=row;selected.append({'selectionPointer':'/entries/'+str(341+i),'override':entry['localOverridePointer'],'selectionSource':{**sources[selection_ref['path']],'pointer':'/entries/'+str(341+i)},'overrideSource':{**sources[selection_ref['path']],'pointer':entry['localOverridePointer']},'authoritySource':{**sources[mem],'pointer':'/candidate_submission_selection516'},'detailSource':detail_ref,'unitKey':entry['unitKey'],'actionVariantKey':entry['actionVariantKey'],'commandCode':command})
# The exact native R uses this broad type vocabulary. Its full root is required
# by the original oneOf, but it is not an authorization or row-reader grant.
load('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json')
# All fragments must resolve from only these local source files.
resources=[];resource_keys={};records=[];record_by_uri={};graphs={};uri_fields={'nativeRequestSchemaUri','logicalRequestSchemaUri','responseSchemaUri','selectedResultProjectionSchemaUri','requestSchemaUri'}
def record(uri,explicit=None):
 if uri in record_by_uri:
  index=record_by_uri[uri]
  if explicit and canon(source_node(*explicit))!=canon(source_node(records[index]['source']['path'],records[index]['source']['pointer'])):raise ValueError('selected root conflicts '+uri)
  return index
 path,ptr=explicit or locate(uri);node=source_node(path,ptr)
 # Reuse a containing original resource instead of duplicating its subtrees.
 owners=[(len(r['pointer']),i) for i,r in enumerate(resources) if r['path']==path and (ptr==r['pointer'] or ptr.startswith(r['pointer']+'/') or r['pointer']=='')]
 if owners:owner=max(owners)[1]
 else:
  owner=len(resources);resources.append({'path':path,'pointer':ptr,'node':node})
 relative=ptr[len(resources[owner]['pointer']):]
 index=len(records);record_by_uri[uri]=index;records.append({'uri':uri,'source':{**sources[path],'pointer':ptr},'resource':owner,'relativePointer':relative});return index
# Prefer all explicitly selected roots as their exact516 source locations first.
for command,roles in roots.items():
 for role,r in roles.items():r['index']=record(r['uri'],(r['path'],r['pointer']) if 'path'in r else None)
for command,roles in roots.items():
 graphs[command]={}
 for role,r in roles.items():
  first=r['index'];queue=[first];seen=set();edges=[];edge_keys=set();meta_uris=set()
  while queue:
   index=queue.pop(0)
   if index in seen:continue
   seen.add(index);rec=records[index];node=source_node(rec['source']['path'],rec['source']['pointer'])
   def visit(x,ptr,base):
    if isinstance(x,list):
     for j,v in enumerate(x):visit(v,ptr+'/'+str(j),base)
     return
    if not isinstance(x,dict):return
    if isinstance(x.get('$id'),str):base=resolve_uri(x['$id'],base)
    if isinstance(x.get('$schema'),str):meta_uris.add(x['$schema'])
    targets=[]
    if isinstance(x.get('$ref'),str):targets.append(('$ref',x['$ref']))
    if isinstance(x.get('x-contentSchemaUri'),str):targets.append(('x-contentSchemaUri',x['x-contentSchemaUri']))
    if isinstance(x.get('properties'),dict):
     for key,schema in x['properties'].items():
      if key in uri_fields and isinstance(schema,dict) and isinstance(schema.get('const'),str):targets.append(('const:'+key,schema['const']))
    for keyword,ref in targets:
     target=resolve_uri(ref,base);j=record(target);key=(rec['source']['path'],ptr,keyword,target)
     if key not in edge_keys:
      edge_keys.add(key);edges.append({'fromUri':rec['uri'],'baseUri':base,'sourcePointer':ptr,'keyword':keyword,'ref':ref,'resolvedUri':target,'target':j})
     queue.append(j)
    for key,value in x.items():visit(value,ptr+'/'+key.replace('~','~0').replace('/','~1'),base)
   visit(node,rec['source']['pointer'],rec['uri'])
  graphs[command][role]={'root':first,'closure':sorted(seen-{first}),'refPins':edges,'metaSchemaAnnotationsNotFetched':sorted(meta_uris)}
# Validate no source digest or selected root changes during extraction.
for path,entry in sources.items():assert hashlib.sha256((root/path).read_bytes()).hexdigest()==entry['sha256']
for command,roles in graphs.items():
 for role,g in roles.items():
  allowed={g['root'],*g['closure']};assert all(e['target'] in allowed for e in g['refPins'])
  assert all('output350' not in records[i]['source']['path'] for i in allowed)
# Only schema resource sources are embedded; selection sources remain pins.
# Pool repeated committed-object reference edges across the56 role graphs.
ref_pool=[];ref_keys={};packed_graphs={}
for command,roles in graphs.items():
 packed_graphs[command]={}
 for role,g in roles.items():
  indices=[]
  for edge in g['refPins']:
   key=canon(edge)
   if key not in ref_keys:ref_keys[key]=len(ref_pool);ref_pool.append(edge)
   indices.append(ref_keys[key])
  packed_graphs[command][role]={**g,'refPins':indices}
payload={'resources':resources,'nodes':records,'graphs':packed_graphs,'refPins':ref_pool,'selectionPins':selected,'sources':list(sources.values())}
(out/'02-闭包提取与原ref定位数据.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2))
summary={'scope':'author extraction only, not independent audit/registration/issuer/native qualification','commands':commands,'roles':list(dict.fromkeys(role for rs in graphs.values() for role in rs)),'selectedRootCount':sum(map(len,graphs.values())),'originalResourceCount':len(resources),'addressableNodeCount':len(records),'sources':list(sources.values()),'selectedPins':selected,'graphs':{c:{role:{'uri':records[g['root']]['uri'],'source':records[g['root']]['source'],'closureNodes':len(g['closure']),'referenceEdges':len(g['refPins']),'refKeywords':sorted(set(e['keyword'] for e in g['refPins']))} for role,g in roles.items()} for c,roles in graphs.items()},'conflicts':[],'danglingRefs':[],'networkUsed':False,'uniqueReferenceEdges':len(ref_pool),'metaSchemaAnnotationsNotFetched':sorted({u for rs in graphs.values() for g in rs.values() for u in g['metaSchemaAnnotationsNotFetched']})}
(out/'03-作者本地闭包提取结果.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
header='''// Author extraction of the exact selected516 six definition contracts. Data
// and readonly local resolution only: no UUID birth, registration, publisher,
// manifest issuance, approval, command execution or source qualification.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
const data=freeze(JSON.parse('''
# JSON.parse preserves any ordinary JSON __proto__ keys without object-literal semantics.
js=header+json.dumps(json.dumps(payload,ensure_ascii=False,separators=(',',':')),ensure_ascii=True)+'''));
export const payrollReportDefinitionContractCommands=freeze(Object.keys(data.graphs));
export const payrollReportDefinitionContractRoles=freeze(['nativeB','nativeR','nativeEvent','transport','logicalRequest','execution','response','event','selectedResultProjection','effectRecord']);
function graph(commandCode,role){if(typeof commandCode!=='string'||!Object.hasOwn(data.graphs,commandCode)||typeof role!=='string'||!Object.hasOwn(data.graphs[commandCode],role))throw Error('未选择的定义命令或合同角色');return data.graphs[commandCode][role];}
function pointer(node,path){for(const raw of path.slice(1).split('/').filter((_,i)=>path!=='')){const key=raw.replaceAll('~1','/').replaceAll('~0','~');node=node[key];}return node;}
function node(index){const n=data.nodes[index];return Object.freeze({uri:n.uri,source:n.source,node:pointer(data.resources[n.resource].node,n.relativePointer)});}
export function getPayrollReportDefinitionContract(commandCode,role){const g=graph(commandCode,role),root=node(g.root);return Object.freeze({commandCode,role,...root,selection:data.selectionPins.find(s=>s.commandCode===commandCode),closure:Object.freeze(g.closure.map(node)),refPins:Object.freeze(g.refPins.map(index=>{const r=data.refPins[index],from=data.nodes.find(n=>n.uri===r.fromUri);return Object.freeze({...r,fromSource:Object.freeze({...from.source,pointer:r.sourcePointer}),targetSource:data.nodes[r.target].source});})),metaSchemaAnnotationsNotFetched:g.metaSchemaAnnotationsNotFetched});}
export function resolvePayrollReportDefinitionContractLocalRef(commandCode,role,ref,fromUri){const g=graph(commandCode,role);if(typeof ref!=='string'||!ref||ref.trim()!==ref)throw Error('须准确本地合同引用');const allowed=[g.root,...g.closure],base=fromUri===undefined?data.nodes[g.root].uri:fromUri;if(typeof base!=='string'||!allowed.some(i=>data.nodes[i].uri===base))throw Error('引用基准不在此角色闭包');const uri=ref.startsWith('#')?base.split('#')[0]+ref:ref,index=allowed.find(i=>data.nodes[i].uri===uri);if(index===undefined)throw Error('引用不在此角色本地闭包，禁止网络补取');return node(index);}
'''
file=root/'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionContractBundle.mjs';file.write_text(js)
print(json.dumps({'roots':summary['selectedRootCount'],'resources':len(resources),'nodes':len(records),'sourceCount':len(sources),'moduleBytes':file.stat().st_size,'dangling':0,'conflicts':0},ensure_ascii=False))

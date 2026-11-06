"""Versioned LOCAL161 contract closure for the exact existing submit tuple.
Original resources are verified and never edited. No runtime publication IDs.
"""
import argparse,copy,hashlib,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[6]
HERE=Path(__file__).parent
PREFIX='urn:mrpmes:local:purchase-submit161:1:'
AV='AV458-87af8b134681142b35dc'; UNIT='UNIT515-b8010562e574f88f23666243'; COMMAND='purchase.submitRequestDraft'
MODEL='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
OLD_MODEL='62d7c5b6c109b5a77e3e2d2b7d82ac1547cb45c24fb21adffedbf36e9bcde7b3'
OLD_152='13cf6f6e83a07bf209dc0d40478b2b7e07886e0152fad44184485b3ad1b0be8e'
CATALOG_SHA='600026b0c07a3b3d8c228bcb95ccae0a259c7d21945be1e4901bc0441dfe2658'
MODEL_PATH=Path('docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json')
TARGET={'designProfileKey':AV,'actionVariantKey':AV,'unitKey':UNIT,'commandCode':COMMAND}
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def load(path,expected=None):
 raw=path.read_bytes();sha=hashlib.sha256(raw).hexdigest()
 if expected:assert sha==expected,('source_changed',str(path),sha)
 return json.loads(raw),sha

def pointer(doc,frag):
 if not frag:return doc
 assert frag.startswith('/'),('unsupported_anchor',frag)
 for p in frag.split('/')[1:]:
  p=p.replace('~1','/').replace('~0','~');doc=doc[int(p)] if isinstance(doc,list) else doc[p]
 return doc

def walk(x):
 yield x
 if isinstance(x,dict):
  for value in x.values():yield from walk(value)
 elif isinstance(x,list):
  for value in x:yield from walk(value)

def compatible(node):
 if not isinstance(node,dict):return True
 props=node.get('properties',{})
 if not any(k in props for k in ['designProfileKey','actionVariantKey','unitKey']):return True
 for k,value in TARGET.items():
  rule=props.get(k,{})
  if 'const' in rule and rule['const']!=value:return False
  if 'enum' in rule and value not in rule['enum']:return False
 return True

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args()
 old,_=load(HERE/'corePurchaseContractCatalog.json',CATALOG_SHA);model,_=load(ROOT/MODEL_PATH,MODEL)
 resources={r['resourceId']:r for r in old['schemaResources']}
 # The originals are inspected through their exact source file and node, not only
 # trusted because they were copied into the prior extracted catalog.
 for uri,r in resources.items():
  doc,_=load(ROOT/r['pin']['path'],r['pin']['sha256']);assert pointer(doc,r['pin']['pointer'])==r['schema'],uri
 entry=next(e for e in old['entries'] if e['identity']['commandCode']==COMMAND)
 rows,row_file_sha=load(HERE/'corePurchaseSubmit161Rows.schema.json');raw,raw_file_sha=load(HERE/'corePurchaseSubmit161Raw.schema.json')
 assert rows['$id']==PREFIX+'source.rows' and raw['$id']==PREFIX+'source.raw'
 assert raw['properties']['modelSha256']['const']==MODEL
 assert set(raw['properties']['sets']['properties'])=={t['name'] for t in model['tables']}
 layout=raw['properties']['layoutDigest']['const']
 mapping={}
 for uri in resources:
  if uri.startswith('urn:mrpmes:purchasePhase485:'):
   suffix=uri.split('urn:mrpmes:purchasePhase485:')[1]
   if suffix.startswith('execution.'):
    if suffix!='execution.'+AV:continue
    suffix='execution'
   mapping[uri]=PREFIX+suffix
  elif uri.startswith('urn:mrpmes:sourcePhase485:') and not uri.endswith((':152.raw',':152.rows')):mapping[uri]=PREFIX+'phase.'+uri.split('urn:mrpmes:sourcePhase485:')[1]
  elif uri in ['urn:mrpmes:purchase477:source.used','urn:mrpmes:purchase477:result.'+AV,'urn:mrpmes:purchase477:response.'+AV]:mapping[uri]=PREFIX+('source.used' if uri.endswith('source.used') else uri.split(':')[-1].split('.')[0])
 for uri in resources:
  if uri.endswith(':source.rows') or uri.endswith(':152.rows'):mapping[uri]=PREFIX+'source.rows'
  if uri.endswith(':source.raw') or uri.endswith(':152.raw'):mapping[uri]=PREFIX+'source.raw'
 old_layouts={resources[u]['schema']['properties']['layoutDigest']['const'] for u in ['urn:mrpmes:pricing474:source.raw','urn:mrpmes:sourcePhase485:152.raw']}
 versions={}
 for uri,new in mapping.items():
  rule=resources[uri]['schema'].get('properties',{}).get('schemaVersion',{})
  if 'const' not in rule:continue
  value=raw['properties']['schemaVersion']['const'] if new==PREFIX+'source.raw' else 'local.purchase-submit161.'+new.removeprefix(PREFIX)+'.1'
  if rule['const'] in versions:assert versions[rule['const']]==value
  versions[rule['const']]=value
 changes=[]
 def rewrite(x,path=''):
  if isinstance(x,str):
   if x in [OLD_MODEL,OLD_152]:return MODEL
   if x in old_layouts:return layout
   if x in versions:return versions[x]
   if x=='complete151_source_predicates_and_truthful_absence':return 'complete161_source_predicates_and_truthful_absence'
   base,sep,frag=x.partition('#')
   if base in mapping:return mapping[base]+(sep+frag if sep else '')
   return x
  if isinstance(x,list):return [rewrite(v,path+'/'+str(i)) for i,v in enumerate(x)]
  if not isinstance(x,dict):return x
  out={}
  for k,v in x.items():
   if k=='allOf':
    kept=[]
    for i,item in enumerate(v):
     if isinstance(item,dict) and 'if' in item and not compatible(item['if']):
      changes.append({'path':path+'/allOf/'+str(i),'change':'remove_other_tuple_conditional'});continue
     kept.append(rewrite(item,path+'/allOf/'+str(i)))
    out[k]=kept
   elif k in ['oneOf','anyOf']:
    kept=[item for item in v if compatible(item)]
    if not kept:return False
    if len(kept)!=len(v):changes.append({'path':path+'/'+k,'change':'restrict_exact_tuple_branches','before':len(v),'after':len(kept)})
    candidates=[rewrite(item,path+'/'+k+'/'+str(i)) for i,item in enumerate(kept)];out[k]=list({canonical(item):item for item in candidates}.values())
   else:
    out[k]=rewrite(v,path+'/'+k)
    if k=='enum' and isinstance(out[k],list):out[k]=list({canonical(item):item for item in out[k]}.values())
  props=out.get('properties',{})
  for k in ['actualBusinessProjectionSchemaUri','businessResultSchemaUri']:
   if k in props and 'enum' in props[k]:
    selected=[v for v in props[k]['enum'] if v.endswith('/result.'+AV) or v.endswith('/$defs/result.'+AV)]
    if selected:props[k]={'const':selected[0]}
  return out
 generated={rows['$id']:rows,raw['$id']:raw};origins={};
 for uri,new in mapping.items():
  if new in [rows['$id'],raw['$id']]:continue
  converted=rewrite(copy.deepcopy(resources[uri]['schema']),uri);converted['$id']=new;converted['$schema']='https://json-schema.org/draft/2020-12/schema'
  for key,value in TARGET.items():
   if key in converted.get('properties',{}):converted['properties'][key]={'const':value}
  assert new not in generated;generated[new]=converted;origins[new]={'originalURI':uri,'pin':resources[uri]['pin'],'originalNodeDigest':digest(resources[uri]['schema']),'newNodeDigest':digest(converted)}
 # Reuse only the exact unaffected original roots reachable from the selected
 # roles. Entire old execution/source/response branches cannot be fallback IDs.
 originals={u:r['schema'] for u,r in resources.items()};all_nodes={**originals,**generated}
 roles={'business':'urn:mrpmes:purchase475:business#/$defs/business.'+AV,'businessResult':'urn:mrpmes:purchase475:business#/$defs/result.'+AV,'logicalRequest':entry['fiveRolePins']['logicalRequest']['uri'],'transport':entry['fiveRolePins']['transport']['uri'],'event':entry['fiveRolePins']['event']['uri'],'execution':PREFIX+'execution','response':PREFIX+'response','result':PREFIX+'result','sourceUsed':PREFIX+'source.used','source':PREFIX+'source','preparedPlan':PREFIX+'prepared.plan','finalEvaluation':PREFIX+'final.evaluation'}
 needed=set();edges=[]
 def resolve(uri,base):
  head,sep,frag=uri.partition('#');head=head or base
  assert head in all_nodes,('unresolved_resource',base,uri)
  node=pointer(all_nodes[head],frag) if sep else all_nodes[head]
  return head,node
 def add(uri,base=''):
  head,node=resolve(uri,base)
  if head in needed:return
  assert head not in mapping or head in generated,('old_affected_resource_reachable',head)
  needed.add(head)
  for item in walk(all_nodes[head]):
   if isinstance(item,dict) and '$ref' in item:
    target,_=resolve(item['$ref'],head);edges.append({'from':head,'ref':item['$ref'],'target':target});add(item['$ref'],head)
 for uri in roles.values():add(uri)
 # All semantic source/phase/proof resource IDs are registered even where a
 # documentRef rather than $ref links their bodies. Every literal mapped URI is
 # verified resolvable; no old affected URI is hidden in an enum or schema tag.
 for uri in generated:add(uri)
 for uri in list(needed):
  for value in walk(all_nodes[uri]):
   if isinstance(value,str):
    base=value.partition('#')[0]
    assert base not in mapping or base in generated,('old_semantic_schema_role',uri,value)
    if base.startswith(PREFIX):resolve(value,uri)
    assert value not in [OLD_MODEL,OLD_152],('old_model_constant',uri)
 schemas=[{'uri':u,'schema':all_nodes[u],'digest':digest(all_nodes[u]),'canonicalBytes':len(canonical(all_nodes[u]).encode()),'origin':origins.get(u,{'kind':'new_exact161_rows' if u in generated else 'unchanged_original','pin':resources[u]['pin'] if u in resources else None})} for u in sorted(needed)]
 assert all(x['canonicalBytes']<2*1024*1024 for x in schemas),[(x['uri'],x['canonicalBytes']) for x in schemas if x['canonicalBytes']>=2*1024*1024]
 data={'profile':'LOCAL-PURCHASE-SUBMIT161-CONTRACT.1','identity':entry['identity'],'model':{'path':str(MODEL_PATH),'sha256':MODEL,'tableCount':len(model['tables'])},'originalCatalogSHA256':CATALOG_SHA,'scope':'one exact tuple; private current source/role shape is not execution permission','rawLayoutDigest':layout,'rawInputs':{'rowsFileSHA256':row_file_sha,'rawFileSHA256':raw_file_sha},'roles':roles,'roleDigests':{k:digest(resolve(u,'')[1]) for k,u in roles.items()},'originalRolePins':entry['fiveRolePins'],'originalBusinessPin':entry['businessPin'],'originalBusinessResultPin':entry['businessResultPin'],'newResourceMapping':mapping,'resources':schemas,'referenceClosure':{'resolvedEdges':edges,'unresolved':[]},'scopeChanges':changes,'registrationPending':True,'nativeBindingSatisfied':False,'producerAccepted':False}
 text=json.dumps(data,ensure_ascii=False,indent=2)+'\n';target=HERE/'corePurchaseSubmit161ContractCatalog.json'
 if args.check:assert target.read_text()==text,'generated_contract_catalog_differs'
 else:target.write_text(text)
 print(json.dumps({'mode':'check' if args.check else 'generate','schemas':len(schemas),'new':len(generated),'originalReused':len(needed-set(generated)),'edges':len(edges),'largestSchemaBytes':max(x['canonicalBytes'] for x in schemas),'tableCount':911,'producerAccepted':False}))
if __name__=='__main__':main()

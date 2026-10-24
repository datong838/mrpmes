#!/usr/bin/env python3
"""Read selected result definitions; never generate business result instances."""
from pathlib import Path
import ast,json,hashlib,subprocess,re,collections
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化'
product=json.loads((V/'数据/现行产品与准确动作.json').read_text())
readingChoices=json.loads((V/'数据/结果阅读现行差异采用.json').read_text())
adoptions=readingChoices['entries']
# Reuse only the existing read-only URI/resource helpers. Do not run its input generation loop.
utility=V/'工具/展开业务表单.py'
names={'walkids','load','at','ref_uri','pinread','expand'}
nodes=[n for n in ast.parse(utility.read_text()).body if isinstance(n,ast.FunctionDef) and n.name in names]
assert len(nodes)==6
env={'ROOT':ROOT,'product':product,'cache':{},'ids':{},'misses':set(),'sources':{},'Path':Path,'json':json,'hashlib':hashlib,'subprocess':subprocess,'re':re}
exec(compile(ast.Module(body=nodes,type_ignores=[]),str(utility),'exec'),env)
pinread,expand,ref_uri=env['pinread'],env['expand'],env['ref_uri']
def choose(a):
 d=a['detail']
 for adoption in adoptions:
  if adoption['unit']!=a['unit']:continue
  assert all(adoption[k]==a[k] for k in ['unit','av','code'])
  assert adoption['actionSource']==a['source'],'result adoption action source changed'
  selected,_,_=pinread(adoption['selectionSource'])
  assert selected['detailedDesign']==a['source'] and selected['selectedAsDesignCandidate'] is True,'result adoption not current selected candidate'
  authority=adoption['authority'];raw=(ROOT/authority['path']).read_bytes()
  assert hashlib.sha256(raw).hexdigest()==authority['sha256'],'result adoption authority changed'
  if adoption['selectorField']=='branchRule':assert adoption['deltaCode'] in d.get('branchRule',''),'result adoption no longer selected'
  else:
   catalog,_,_=pinread({**a['source'],'pointer':''})
   delta=next(x for x in catalog['minimalCandidateDeltas'] if x['id']==adoption['deltaCode'])
   assert a['unit'] in delta['affectedUnits'] and delta['evidence']['modernResponse']==adoption['resultSource'],'result delta selection changed'
  n,p,q=pinread(adoption['resultSource'])
  assert n['properties'][adoption['versionField']]['const']==adoption['versionLiteral']
  assert n['properties']['receipt']['properties']['commandCode']['const']==a['code']
  assert set(n['properties']['result']['properties'])==set(adoption['expectedFields'])
  return n,p,q,'explicit_current_delta_response'
 if d.get('resultPrimaryShape',{}).get('source'):
  return (*pinread(d['resultPrimaryShape']['source']),'explicit_primary_result')
 if d.get('pins',{}).get('actualResponse',{}).get('path'):
  return (*pinread(d['pins']['actualResponse']),'pinned_actual_response')
 for key in ['actualResult','actualR']:
  if isinstance(d.get(key),dict) and d[key].get('path'):return (*pinread(d[key]),key)
 if d.get('canonicalResponseSchema'):
  root,p,q=pinread(d['canonicalResponseSchema'])
  uri=d.get('nativeResultProjectionSchemaUri') or d.get('actualBusinessResultProjectionSchemaUri')
  return (*ref_uri(uri,p),'explicit_native_result_uri') if uri else (root,p,q,'canonical_response_root')
 if d.get('responseOriginal'):return (*pinread(d['responseOriginal']),'selected_original_response')
 if d.get('actualBusinessResult',{}).get('projectionUri'):
  base=d.get('nativeInput',{}).get('path') or a['source']['path']
  env['load'](base)
  node,p,q=ref_uri(d['actualBusinessResult']['projectionUri'],base)
  for name in d['actualBusinessResult'].get('unwrapPath',[]):
   node,p,q=expand(node,p,q);node=node['properties'][name];q+='/properties/'+name
  return node,p,q,'explicit_business_result_uri.declared_unwrap'
 if d.get('originalResultSchemaUri'):return (*ref_uri(d['originalResultSchemaUri'],a['source']['path']),'selected_original_result_uri')
 raise ValueError('no explicit result selection')
def source(p,q):return {**env['sources'][p],'pointer':q}
def fields_at(node,p,q):
 out=[]
 for name,field in node.get('properties',{}).items():
  f,fp,fq=expand(field,p,q+'/properties/'+name.replace('~','~0').replace('/','~1'))
  out.append({'name':name,'declaredSource':source(p,q+'/properties/'+name.replace('~','~0').replace('/','~1')),'type':f.get('type') or ('object' if 'properties' in f else 'union' if any(k in f for k in ['oneOf','anyOf']) else 'reference' if '$ref' in f else 'unspecified'),
   'required':name in node.get('required',[]),'description':f.get('description',''),'constraints':{k:f[k] for k in ['const','enum','format','minItems','maxItems','minimum','maximum'] if k in f},'source':source(fp,fq)})
 return out
results=[]
for a in product['actions']:
 rec={'unit':a['unit'],'av':a['av'],'code':a['code'],'actionSource':a['source'],'manualSemanticReviewComplete':False}
 try:
  original,_,_=pinread(a['source'])
  for key,value in [('unitKey',a['unit']),('actionVariantKey',a['av']),('commandCode',a['code'])]:
   if isinstance(original,dict) and isinstance(original.get(key),str):assert original[key]==value,'action source identity mismatch '+key
  n,p,q,selection=choose(a);n,p,q=expand(n,p,q)
  rec.update(selection=selection,rootSource=source(p,q),kind='result_definition',fields=fields_at(n,p,q),branches=[])
  # Keep wrapper and business payload distinct. Expand only an explicit direct result member.
  if selection in ['explicit_current_delta_response','selected_original_response','actualR','canonical_response_root','pinned_actual_response','selected_original_result_uri'] and 'result' in n.get('properties',{}):
   child,cp,cq=expand(n['properties']['result'],p,q+'/properties/result')
   rec['businessSection']={'at':'result','source':source(cp,cq),'fields':fields_at(child,cp,cq)}
  for kind in ['oneOf','anyOf','allOf']:
   if isinstance(n.get(kind),list):rec['branches'].append({'kind':kind,'count':len(n[kind]),'source':source(p,q+'/'+kind)})
  rec['status']='structure_only'
  expected=a['detail'].get('actualBusinessResult',{}).get('fields') or a['detail'].get('resultPrimaryShape',{}).get('fields')
  if expected is not None:assert set(expected)=={f['name'] for f in rec['fields']},'selected declared result fields differ from resolved node'
  if selection=='explicit_current_delta_response':
   adoption=next(x for x in adoptions if x['unit']==a['unit'])
   rec['currentDeltaAdoption']=adoption
   rec['note']=adoption['note']
  elif a['code']=='output.createJob' and 'D516-P2-01' in a['detail'].get('branchRule',''):
   rec['status']='pending_current_delta';rec['note']='当前输出创建方案已另选新版密封输入；此原结果结构仅作参考，结果差异尚未核齐。';rec['deltaCodes']=['D516-P2-01']
  if a['detail'].get('caseMeasureDelta')=='D515-P2-01':
   rec['status']='pending_current_delta';rec['note']='当前措施身份、真实完成时刻及结果版本已有明确补充；旧共享结构不能证明这些补充已落到字段。';rec['deltaCodes']=['D515-P2-01']
  if a['code'] in ['hedge.recordTrade','exposure.publishSnapshot'] and selection!='explicit_current_delta_response':
   rec['status']='pending_current_delta';rec['note']='当前敞口或商品合约方案有明确候选补充；本目录仍须逐字段核对采用范围。';rec['deltaCodes']=['C01' if a['code']=='exposure.publishSnapshot' else 'C02']
  review=next((r for r in readingChoices.get('proseReviews',[]) if r['unit']==a['unit']),None)
  if review:
   assert all(review[k]==a[k] for k in ['unit','av','code']) and review['actionSource']==a['source'],'prose review action source changed'
   authority=review['authority'];assert hashlib.sha256((ROOT/authority['path']).read_bytes()).hexdigest()==authority['sha256'],'prose review authority changed'
   selected,_,_=pinread(review['selectionSource']);assert selected['unitKey']==a['unit'] and selected['actionVariantKey']==a['av'],'prose review central identity changed'
   if review.get('inheritedSelectionSource'):
    selected,_,_=pinread(review['inheritedSelectionSource'])
   assert (selected.get('detailedDesign') or selected.get('selectedDetailedDesign'))==a['source'] and selected['selectedAsDesignCandidate'] is True,'prose review selected detail changed'
   delta,_,_=pinread(review['deltaSource']);model,_,_=pinread(review['modelSource'])
   if review['disposition']=='prose_result_delta_not_materialized':
    assert delta['notMaterializedToSharedSchemas'] is True and delta['outputDelta']['preserve']=='/measureId'
    assert delta['outputDelta']['append']==['/measureVersion（quality_case_measure.row_version）'] and model['name']=='quality_case_measure'
   else:
    assert delta['id']=='C02' and a['unit'] in delta['affectedUnits'] and a['detail']['originalResultFields']==['tradeId'] and model['name']=='commodity_trade'
    assert {f['name'] for f in rec['businessSection']['fields']}=={'tradeId'}
    rec['status']='structure_only';rec.pop('deltaCodes',None)
   rec['proseReview']=review;rec['note']=review['note']
 except (ValueError,KeyError,FileNotFoundError,AssertionError,TypeError) as e:
  rec.update(status='pending_source',fields=[],error=str(e)[:350])
 results.append(rec)
out={'revision':'VIS-0001','purpose':'现行明确选择的结果结构阅读目录；不产生真实结果，不等逐项语义阅读/运行验收','actions':results,'sources':list(env['sources'].values()),'resolverSource':{'path':utility.relative_to(ROOT).as_posix(),'sha256':hashlib.sha256(utility.read_bytes()).hexdigest(),'scope':'only six read-only helper definitions, no input-generation loop'},'manualSemanticReviewComplete':False}
for p in [V/'数据/准确结果阅读目录.json',V/'原型/public/data/result-guides.json']:
 p.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps({'statuses':dict(collections.Counter(r['status'] for r in results)),'fields':sum(len(r['fields'])+len(r.get('businessSection',{}).get('fields',[])) for r in results),'sources':len(out['sources']),'pending':[(r['code'],r.get('error')) for r in results if r['status']=='pending_source'][:12]},ensure_ascii=False))

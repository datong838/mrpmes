"""Exact, execution-directory-only reading extraction for eight P07.01 identities.

No schema repairs, runtime imports, source passed, approval or writer issuance.
Current five roles are selected from actual sourceRole pins, not numeric guesses.
"""
import argparse, copy, hashlib, json
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').is_file())
U25='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
SELECT=U25+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
COMMANDS=['demand.createDraft','demand.reviseDraft','demand.importPreview','demand.authorizeDraft','demand.convertToOrder','master.partner.createDraft','master.partner.reviseDraft','master.partner.publishDraft']
OUT=HERE/'demandPartnerContractCatalog.json'

def build():
 docs,pins,registry,duplicates={},{},{},{}
 def at(path,pointer=''):
  value=load(path)
  for key in pointer.split('/')[1:] if pointer else []:
   key=key.replace('~1','/').replace('~0','~');value=value[int(key)]if isinstance(value,list)else value[key]
  return value
 def register(v,path,p=''):
  if isinstance(v,dict):
   if '$id'in v:
    uri=v['$id'];loc=(path,p)
    if uri in registry and registry[uri]!=loc:duplicates.setdefault(uri,[registry[uri]]).append(loc)
    else:registry[uri]=loc
   for k,c in v.items():register(c,path,p+'/'+k.replace('~','~0').replace('/','~1'))
  elif isinstance(v,list):
   for i,c in enumerate(v):register(c,path,p+'/'+str(i))
 def load(path,expected=None):
  if path not in docs:
   raw=(ROOT/path).read_bytes();pins[path]=hashlib.sha256(raw).hexdigest();docs[path]=json.loads(raw);register(docs[path],path)
  if expected:assert pins[path]==expected,('source pin changed',path)
  return docs[path]
 def locate(pin):load(pin['path'],pin.get('sha256'));return pin['path'],pin.get('pointer','')
 def uri_location(ref,base=''):
  uri,_,fragment=ref.partition('#');uri=uri or base
  if uri in duplicates:
   locs=duplicates[uri];assert all(at(*x)==at(*locs[0])for x in locs),('conflicting URI',uri)
  assert uri in registry,('unresolved URI',uri)
  path,pointer=registry[uri];return path,pointer+fragment
 def resolved_location(path,pointer,trace,base=''):
  v=at(path,pointer);base=v.get('$id',base)if isinstance(v,dict)else base
  while isinstance(v,dict)and '$ref'in v:
   target=uri_location(v['$ref'],base);trace.append({'path':path,'pointer':pointer,'ref':v['$ref'],'targetPath':target[0],'targetPointer':target[1]});path,pointer=target;v=at(path,pointer);base=v.get('$id',base)
  return path,pointer
 def descend(path,pointer,keys,trace):
  path,pointer=resolved_location(path,pointer,trace)
  for key in keys:path,pointer=resolved_location(path,pointer+'/properties/'+key,trace,at(path,pointer).get('$id',''))
  return path,pointer
 def inline(v,path,pointer,trace,base='',seen=()):
  if isinstance(v,dict):
   base=v.get('$id',base)
   if '$ref'in v:
    ref=v['$ref'];target=uri_location(ref,base);trace.append({'path':path,'pointer':pointer,'ref':ref,'targetPath':target[0],'targetPointer':target[1]})
    if ref=='urn:mrpmes:bind464:committed.objects':return copy.deepcopy(v)
    assert target not in seen,('recursive',target)
    item=inline(at(*target),*target,trace,ref.partition('#')[0]or base,seen+(target,));siblings={k:c for k,c in v.items()if k!='$ref'}
    return {'allOf':[item,inline(siblings,path,pointer,trace,base,seen)]}if siblings else item
   return {k:inline(c,path,pointer+'/'+k.replace('~','~0').replace('/','~1'),trace,base,seen)for k,c in v.items()if k!='$defs'}
  if isinstance(v,list):return[inline(c,path,pointer+'/'+str(i),trace,base,seen)for i,c in enumerate(v)]
  return copy.deepcopy(v)
 def projection(path,pointer,trace=None):
  trace=list(trace or []);schema=inline(at(path,pointer),path,pointer,trace)
  return {'path':path,'pointer':pointer,'sha256':pins[path],'schema':schema,'referenceTrace':trace}
 memory=load('docs/project-memory/10-当前设计状态.json');assert memory['current_candidate_submission_selection_key']=='candidate_submission_selection516'
 selection=load(SELECT,memory['candidate_submission_selection516']['sha256']);basePath=selection['base515']['path'];base=load(basePath,selection['base515']['sha256'])
 pagePath=memory['candidate_product_read517']['path'];pageDoc=load(pagePath,memory['candidate_product_read517']['sha256']);pageIndex=next(i for i,p in enumerate(pageDoc['pages'])if p['pageId']=='SAL-01');page=pageDoc['pages'][pageIndex]
 for suffix in ['native489/contracts/future139.entry.bundle.schema.json','boundary509/contracts/five-role.bundle.schema.json','envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json','bind464/contracts/version.fork.bundle.schema.json','bind464/contracts/committed.objects.schema.json']:load(U25+suffix)
 load('docs/system/新MES系统设计/全波次设计附件/U21完整契约/adapters451/contracts/effect.receipt.schema.json')
 for command in COMMANDS[:5]:load('docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/business.'+command+'.schema.json')
 result={'revision':'Q2-P07.01-demand-partner-reading-1','scope':'Eight selected identities only; original P07.01 includes quote/order/customer-engineering/change/fulfilment and is not reduced','runtimePermissionIssued':False,'identities':{},'sources':[]}
 for command in COMMANDS:
  index=next(i for i,e in enumerate(selection['entries'])if e['commandCode']==command);entry=selection['entries'][index];assert entry['inheritFrom']=={'source':'base515','pointer':'/entries/'+str(index)}
  inherited=base['entries'][index];override=at(basePath,inherited['localOverridePointer']);detailPin=override['selectedDetailedDesign'];detail=at(*locate(detailPin));oldPin=override['oldGlobalPosition'];old=at(*locate(oldPin))
  for e in[inherited,override,detail,old]:assert e['commandCode']==command and e['actionVariantKey']==entry['actionVariantKey']
  matching=[(i,a)for i,a in enumerate(page['actualActions'])if a['command']==command];assert len(matching)==1;pageActionIndex,pageAction=matching[0];assert pageAction['av']==entry['actionVariantKey']and pageAction['unit']==entry['unitKey'];assert pageAction['selectedPosition']['pointer']=='/entries/'+str(index)
  roles={};five=old['selectedFiveSchemaRoles']
  for role,desc in five.items():path,pointer=locate(desc['sourceRole']);roles[role]=projection(path,pointer)
  native=detail['nativeInput'];load(native['path']);nativePath,nativePointer=uri_location(native['uri']);assert nativePath==native['path'];roles['nativeInputFull']=projection(nativePath,nativePointer)
  trace=[];path,pointer=descend(nativePath,nativePointer,native['resolvedInnerPath'],trace);roles['nativeRequest']=projection(path,pointer,trace)
  response=detail['actualBusinessResult'];load(U25+'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json');path,pointer=uri_location(response['projectionUri']);trace=[];path,pointer=descend(path,pointer,response['unwrapPath'][:-1],trace);roles['nativeResponse']=projection(path,pointer,trace)
  trace=[];path,pointer=descend(path,pointer,response['unwrapPath'][-1:],trace);roles['nativeBusinessResult']=projection(path,pointer,trace)
  path,pointer=locate(five['logicalRequest']['sourceRole']);trace=[];path,pointer=descend(path,pointer,['business'],trace);roles['pureBusiness']=projection(path,pointer,trace)
  for role,key in [('historicalLogical428','logicalRequest'),('historicalResponse428','response')]:path,pointer=locate(five[key]);roles[role]=projection(path,pointer)
  assert roles['logicalRequest']['schema']['properties']['commandCode']['const']==command
  assert 'idempotencyKey'not in roles['logicalRequest']['schema']['properties'];assert 'idempotencyKey'in roles['transport']['schema']['properties']
  chain=[{'path':SELECT,'pointer':'/entries/'+str(index),'sha256':pins[SELECT]},{'path':basePath,'pointer':'/entries/'+str(index),'sha256':pins[basePath]},{'path':basePath,'pointer':inherited['localOverridePointer'],'sha256':pins[basePath]},detailPin,oldPin,{'path':pagePath,'pointer':'/pages/'+str(pageIndex)+'/actualActions/'+str(pageActionIndex),'sha256':pins[pagePath]}]
  result['identities'][command]={'identity':entry,'selectionChain':chain,'businessReview':detail['businessReview'],'selectedDetailedDesign':detail,'currentFiveRoleSelections':five,'roles':roles}
 committed=U25+'bind464/contracts/committed.objects.schema.json';result['sharedReferenceSchemas']=[{'path':committed,'pointer':'','sha256':pins[committed],'schema':copy.deepcopy(docs[committed])}]
 result['sources']=[{'path':p,'sha256':h}for p,h in sorted(pins.items())]
 archive=json.loads((HERE/'旧需求工作区原字节.json').read_text());result['protectedRuntimePins']=[]
 for name,old in archive.items():path='docs/产品视觉交互设计/交互原型/src/domains/'+name;actual=hashlib.sha256((ROOT/path).read_bytes()).hexdigest();assert actual==old['sha256'];result['protectedRuntimePins'].append({'path':path,'sha256':actual})
 scope=json.loads((HERE/'P07.01原范围与准确来源入口.json').read_text());result['originalScope']={'identityCount':len(scope['inputs']['exactIdentitySelection']),'allCommands':[v['command']for v in scope['inputs']['exactIdentitySelection']],'workspaces':scope['inputs']['workspaces']}
 result['limitations']=['Full selected current five roles and native inner/full roots are distinct from historical428 projections.','Expanded views resolve every ref except committed.objects retained in full once; $defs omitted only after expansion, originals pinned.','Source/source139 current137 wrappers are schema evidence, not actual source passed/guard/IAM/rolebinding proof.','Quantity and revise contentDigest semantics must be read from exact branches/details; no route/BOM inference.','Eight identities do not complete P07.01; no runtime edits, fabricated validation/approval/publish or formal order effects.']
 return json.dumps(result,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();text=build()
 if args.check:assert OUT.read_text()==text;print('PASS eight exact demand/partner identities, selected five roles, native and historical roots')
 else:OUT.write_text(text);print('Wrote',OUT)

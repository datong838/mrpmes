"""Exact selected516 publication roles, local closure only; never registration."""
from pathlib import Path
import json,hashlib,sys
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').is_file())
STATE='docs/project-memory/10-当前设计状态.json'
SELECTION='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
DETAIL='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/P2-文件知识输出52/52准确入口来源事务岗位与159承载目录516.json'
PIN='85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee'
COMMANDS=['document.publication.createDraft','document.publication.reviseDraft','document.publishRevision']
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
sha=lambda p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def at(value,pointer):
 for token in pointer.split('/')[1:]:value=value[int(token)] if isinstance(value,list) else value[token.replace('~1','/').replace('~0','~')]
 return value

def build():
 state=json.loads((ROOT/STATE).read_text());assert state['candidate_submission_selection516']['path']==SELECTION and sha(SELECTION)==PIN
 chosen=json.loads((ROOT/SELECTION).read_text());detail=json.loads((ROOT/DETAIL).read_text());docs={};index={}
 def walk(value,path,pointer=''):
  if isinstance(value,dict):
   if isinstance(value.get('$id'),str):index.setdefault(value['$id'],[]).append((path,pointer,value))
   for k,v in value.items():walk(v,path,pointer+'/'+str(k).replace('~','~0').replace('/','~1'))
  elif isinstance(value,list):
   for i,v in enumerate(value):walk(v,path,pointer+'/'+str(i))
 for folder in ['U21完整契约','U25整轮审查']:
  for p in sorted((ROOT/'docs/system/新MES系统设计/全波次设计附件'/folder).rglob('*.schema.json')):
   path=str(p.relative_to(ROOT));doc=json.loads(p.read_text());docs[path]=doc;walk(doc,path)
 model=state['working_model'];assert model['version']=='161-integrated516' and sha(model['path'])==model['sha256']
 rule=state['candidate_source_column_deltas516'];assert sha(rule['path'])==rule['sha256']
 resources={};sources={STATE:sha(STATE),SELECTION:sha(SELECTION),DETAIL:sha(DETAIL),model['path']:model['sha256'],rule['path']:rule['sha256']}
 def insert(path,pointer,node):
  uri=node.get('$id');assert uri,'Referenced schema root needs its original $id'
  if uri in resources:assert canon(resources[uri]['schema'])==canon(node),'Conflicting URI '+uri;return uri
  resources[uri]={'uri':uri,'path':path,'pointer':pointer,'sourceSha256':sha(path),'schema':node};sources[path]=sha(path)
  def refs(value,baseNode,basePointer):
   if isinstance(value,dict):
    if '$id' in value and value is not baseNode:baseNode=value;basePointer=None
    assert '$dynamicRef' not in value and '$recursiveRef' not in value,'Unsupported dynamic reference requires explicit resolver'
    if '$ref' in value:
     ref=value['$ref']
     if ref.startswith('#'):
      target=at(baseNode,ref[1:]) if ref!='#' else baseNode
      # Local pointer stays inside this original resource and is resolved by AJV.
      assert isinstance(target,(dict,bool))
     else:
      base,_,fragment=ref.partition('#');matches=index.get(base,[]);assert matches,'Unresolved local URI '+ref
      distinct={canon(n)for _,_,n in matches};assert len(distinct)==1,'Ambiguous original URI '+base
      p,ptr,n=sorted(matches,key=lambda x:(x[0],x[1]))[0];insert(p,ptr,n)
      if fragment:assert isinstance(at(n,fragment),(dict,bool))
    for v in value.values():refs(v,baseNode,basePointer)
   elif isinstance(value,list):
    for v in value:refs(v,baseNode,basePointer)
  refs(node,node,pointer);return uri
 commands={}
 for code in COMMANDS:
  picks=[(i,e)for i,e in enumerate(chosen['entries'])if e.get('commandCode')==code];assert len(picks)==1
  selectionIndex,selected=picks[0];override=at(chosen,selected['localOverridePointer']);assert override['detailedDesign']['path']==DETAIL and override['detailedDesign']['sha256']==sha(DETAIL)
  entry=at(detail,override['detailedDesign']['pointer']);assert entry['actionVariantKey']==selected['actionVariantKey']
  roles={**{k:entry[v]for k,v in [('nativeB','actualB'),('nativeR','actualR'),('nativeEvent','actualEvent')]},**entry['fiveRoles']};out={}
  for role,ref in roles.items():
   node=at(docs[ref['path']],ref['pointer']);uri=insert(ref['path'],ref['pointer'],node);assert uri==ref['uri'];out[role]=uri
  execution=at(docs[roles['execution']['path']],roles['execution']['pointer'])
  projectionUri=execution['properties']['selectedResultProjectionSchemaUri']['const']
  matches=index.get(projectionUri,[]);assert matches and len({canon(n)for _,_,n in matches})==1
  path,pointer,node=sorted(matches,key=lambda item:(item[0],item[1]))[0]
  out['selectedResultProjection']=insert(path,pointer,node)
  commands[code]={'unitKey':selected['unitKey'],'actionVariantKey':selected['actionVariantKey'],'selectionPointer':'/entries/'+str(selectionIndex),'detailPointer':override['detailedDesign']['pointer'],'roles':out}
 return {'profile':'document.publication-selected-contracts.161.516.local.1','workingModel':{'path':model['path'],'sha256':model['sha256'],'version':model['version']},'commands':commands,'resources':[resources[k]for k in sorted(resources)],'sources':[{'path':p,'sha256':s}for p,s in sorted(sources.items())],'scope':'Exact selected original schema content only. No registration, source completeness, issuer, scan, approval, writer or publication.'}

if __name__=='__main__':
 content=json.dumps(build(),ensure_ascii=False,indent=2)+'\n';out=HERE/'documentPublicationContracts161.json'
 if '--check' in sys.argv:assert out.read_text()==content;print('PASS exact selected publication role closure')
 else:out.write_text(content);print('Wrote publication contracts',len(content.encode()))

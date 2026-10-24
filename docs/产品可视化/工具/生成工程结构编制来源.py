#!/usr/bin/env python3
"""VIS336 bounded structure teaching sources; original business files read only."""
import json,hashlib
from functools import lru_cache
from pathlib import Path
R=Path(__file__).resolve().parents[3];D=R/'docs/产品可视化';O=D/'原型/src/engineering-structure-draft-sources.json';E=D/'核查/VIS336-工程结构编制来源.json';checks=[]
def req(ok,msg):
 if not ok:raise ValueError(msg)
 checks.append(msg)
@lru_cache(maxsize=None)
def load(p):return json.loads((R/p).read_text())
@lru_cache(maxsize=None)
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ptr(x,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x
def checked(ref):
 req(sha(ref['path'])==ref['sha256'],'original SHA '+ref['path']);return ptr(load(ref['path']),ref.get('pointer',''))
s=load('docs/project-memory/10-当前设计状态.json');req(s['working_model']['version']=='161-integrated516','current explicit161');checked(s['working_model']);cat=checked(s[s['current_candidate_submission_selection_key']]);p=load('docs/产品可视化/原型/public/data/product.json');forms=load('docs/产品可视化/原型/public/data/forms.json')['actions'];results=load('docs/产品可视化/原型/src/engineering-result-definitions.json')['variants'];page=next(x for x in p['pages'] if x['pageId']=='ENG-02');entries=[];refs=[];positions=[]
for kind,mode,u,av in [('route','create','UNIT515-4aa8cc194af07a6ac2b45917','AV458-3e016a2fc4176a72cddc'),('route','revise','UNIT515-0018ee87f77aae540287cecd','AV458-8867ea25977c3c5a381c'),('bom','create','UNIT515-4ca5247b116041255e6d181f','AV458-b26a08feefb058665217'),('bom','revise','UNIT515-0943646a0f707b0cfc9ee7f9','AV458-8cc0892a1e312ae581f4')]:
 a=next(x for x in p['actions'] if x['unit']==u);f=next(x for x in forms if x['unit']==u);g=next(x['guard'] for x in results if x['guard']['unit']==u);surface=next(x for x in page['actualActions'] if x['unit']==u);entry=checked(surface['selectedPosition']);req(a['av']==av and f['av']==av and g['av']==av and surface['av']==av,'exact four identities '+kind+mode);req(a['caller']=='interactive_main' and surface['exposedAsButton'] and entry['runtimePermissionIssued'] is False,'current exposed candidate not runtime '+kind+mode);req(f['selection']=='515-selected-native-inner.business-projection','exact native inner B');checked(a['source']);b=checked(f['rootSource']);response=checked(g['rootSource']);task=kind+'-'+mode
 entries.append({'id':task,'kind':kind,'mode':mode,'action':a,'surface':surface,'form':f,'B':f['rootSource'],'R':g['rootSource']});refs.extend([{'key':task+'-B','title':task+' 输入原件','reference':f['rootSource'],'schema':b},{'key':task+'-R','title':task+' 草稿结果原件','reference':g['rootSource'],'schema':response},{'key':task+'-surface','title':task+' 当前准确任务','reference':surface['selectedPosition']}])
 def walk(o):
  for field in o.get('fields',[]):
   checked(field['source']);positions.append({'unit':u,'av':av,'task':task,'path':field['path'],'source':field['source']})
  for branch in o.get('branches',[]):
   node=checked(branch['source']);req(branch['kind']!='depth-limit' and node[branch['kind']]==branch['schema'],'exact original branch '+branch['at'])
   for v in branch.get('variants',[]):walk(v)
 walk(f)
 payload=b['properties']['payload'];row=payload['properties']['steps' if kind=='route' else 'lines'];req(row['maxItems']==500 and row['minItems']==1,'actual row budget '+task)
 if kind=='bom':req('parentLineKey' not in row['items']['properties'] and 'parentId' not in row['items']['properties'],'no invented BOM parent field '+task)
 for key,pointer in ([('steps','/properties/payload/properties/steps'),('parameters','/properties/payload/properties/steps/items/properties/parameters')] if kind=='route' else [('lines','/properties/payload/properties/lines'),('component','/properties/payload/properties/lines/items/properties/componentResolution'),('quantity','/properties/payload/properties/lines/items'),('basis','/properties/payload/properties/quantityBasis')]):
  reference={**f['rootSource'],'pointer':f['rootSource']['pointer']+pointer};node=checked(reference);refs.append({'key':task+'-'+key,'title':task+' '+key+' 原结构','reference':reference,'schema':node})
prose=[]
for name,scope in [('316-U22工程计划与现场十类页面详细设计.md','Full text read in prior VIS336 scope review; ENG02 reread for implementation'),('全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md','Full text read for scope review; engineering duties33-46 and source/writer/product boundaries used')]:
 path='docs/system/新MES系统设计/'+name;ref={'path':path,'sha256':sha(path),'pointer':''};prose.append({**ref,'actualReading':scope});refs.append({'key':'prose'+str(len(prose)),'title':name,'reference':ref})
terminal=load('docs/产品可视化/原型/src/terminal-design.json');terminalRows=[next(x for x in terminal['rows'] if x['unit']==e['action']['unit']) for e in entries];req(all(x['desktop'] and x['web'] and not any(x[k] for k in ['mobile','touch','management','edge']) for x in terminalRows),'desktop web only four candidates');req(terminal['offlineFormalAllowlist']==[],'empty formal offline allowlist')
teaching=load('docs/产品可视化/原型/src/engineering-structure-draft-teaching-data.json');req(len(teaching['cases'])==5,'five bounded cases');out={'modelSource':s['working_model'],'page':page,'entries':entries,'refs':refs,'positions':positions,'actualReading':prose,'terminal':terminalRows,'teaching':teaching,'runtimePermissionIssued':False};O.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');E.write_text(json.dumps({'status':'FINITE_EXACT_SOURCE_PINNING_NOT_BROWSER_OR_RUNTIME','finiteChecks':len(checks),'checks':checks,'actions':4,'positions':len(positions),'refs':len(refs),'actualReading':prose,'output':{'path':str(O.relative_to(R)),'sha256':sha(str(O.relative_to(R)))},'sharedChanged':False},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'positions':len(positions),'refs':len(refs)}))

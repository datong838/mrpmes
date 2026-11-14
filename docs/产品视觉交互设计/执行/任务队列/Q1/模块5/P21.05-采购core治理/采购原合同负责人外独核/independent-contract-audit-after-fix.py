import ast, json, hashlib, re, uuid, subprocess
from pathlib import Path
from datetime import date,datetime
from urllib.parse import unquote
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
C=json.loads((D/'corePurchaseContractCatalog.json').read_bytes());docs={};tests=[];reds=[]
def assert_check(label,condition,detail=None):
 item={'name':label,'passed':bool(condition)}
 if detail is not None:item['detail']=detail
 tests.append(item)
 if not condition:reds.append(item)
def dig(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def point(node,p):
 if p=='':return node
 assert p.startswith('/')
 for token in p[1:].split('/'):
  token=token.replace('~1','/').replace('~0','~');node=node[int(token)]if isinstance(node,list)else node[token]
 return node
for pin in C['sourcePins']:
 raw=(R/pin['path']).read_bytes();docs[pin['path']]=json.loads(raw);assert_check('actual source SHA '+pin['path'],hashlib.sha256(raw).hexdigest()==pin['sha256'])
assert_check('18 distinct source paths',len(docs)==len(C['sourcePins'])==18)
resources={};resource_original_locations={}
def index(node,path,pointer=''):
 if isinstance(node,dict):
  if '$id'in node:
   uri=node['$id'];resource_original_locations.setdefault(uri,[]).append((path,pointer));resources[uri]=node
  for k,v in node.items():index(v,path,pointer+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(node,list):
  for i,v in enumerate(node):index(v,path,pointer+'/'+str(i))
for path,doc in docs.items():index(doc,path)
registered={r['resourceId']:r for r in C['schemaResources']}
assert_check('46 registered unique root ids',len(registered)==len(C['schemaResources'])==46)
for uri,x in registered.items():
 p=x['pin'];assert_check('exact resource source '+uri,point(docs[p['path']],p['pointer'])==x['schema'] and resources[uri]==x['schema']);assert_check('resource unique original location '+uri,resource_original_locations[uri]==[(p['path'],p['pointer'])])
seen={}
def refs(node,path,loc,base):
 if isinstance(node,dict):
  base=node.get('$id',base)
  if '$ref'in node:
   origin=(path,loc+'/$ref');v=(node['$ref'],base)
   assert origin not in seen or seen[origin]==v;seen[origin]=v
  for k,v in node.items():refs(v,path,loc+'/'+k.replace('~','~0').replace('/','~1'),base)
 elif isinstance(node,list):
  for i,v in enumerate(node):refs(v,path,loc+'/'+str(i),base)
for uri,x in registered.items():refs(x['schema'],x['pin']['path'],x['pin']['pointer'],uri)
assert_check('13148 complete distinct ref origins',len(seen)==len(C['referenceClosure']['resolvedEdges'])==13148)
for e in C['referenceClosure']['resolvedEdges']:
 origin=(e['from']['path'],e['from']['pointer']);assert seen[origin]==(e['ref'],e['baseResourceId']);name,sep,frag=e['ref'].partition('#');uri=name or e['baseResourceId'];assert uri in registered
 dest=registered[uri];ptr=dest['pin']['pointer']+(unquote(frag)if sep else'');assert e['to']=={**dest['pin'],'pointer':ptr};assert point(docs[e['to']['path']],ptr)==point(resources[uri],unquote(frag)if sep else'')
assert_check('each ref original lexical scope and true target pin resolved',True)
memory=json.loads((R/'docs/project-memory/10-当前设计状态.json').read_bytes());sel=memory[memory['current_candidate_submission_selection_key']]
assert_check('memory current selected source exact',sel['path']==C['selection']['path']and sel['sha256']==C['selection']['sha256'])
ids=[('purchase.request.createDraft','AV458-049e95d0a3755c9f0069','UNIT515-f431da9ad1840f6387e1d3bb'),('purchase.request.reviseDraft','AV458-c02a25b13c904d7efc97','UNIT515-8b90c72aaf382a7fb7512235'),('purchase.submitRequestDraft','AV458-87af8b134681142b35dc','UNIT515-b8010562e574f88f23666243')]
for i,(code,av,unit)in enumerate(ids):
 e=C['entries'][i];path=sel['path'];ptr='/entries/'+str(134+i);chain=[]
 while True:
  doc=docs[path];row=point(doc,ptr);assert(row['commandCode'],row['actionVariantKey'])==(code,av);assert row.get('unitKey',unit)==unit;chain.append((path,ptr,row))
  if 'localOverridePointer'in row:ptr=row['localOverridePointer'];continue
  if 'inheritFrom'not in row:break
  r=row['inheritFrom'];src=doc[r['source']];path=src['path'];ptr=r['pointer'];assert dig(R/path)==src['sha256']
 assert_check('true inherited 516-515-502 '+code,len(chain)==3 and all(x[1]=='/entries/'+str(134+i)for x in chain)and e['identity']['pageId']=='BUY-01'and e['identity']['futureMode']=='interactive_main')
 assert_check('terminal five roles are exact selected '+code,e['fiveRolePins']==chain[-1][2]['selectedFiveSchemaRoles'])
 for role,pin in e['fiveRolePins'].items():
  original=point(docs[pin['path']],pin['pointer']);assert_check('role projection '+code+' '+role,original==e['fiveRoleSchemas'][role] and original['$id']==pin['uri'] and original['properties']['actionVariantKey']['const']==av and ('purchasePhase485:execution.'in pin['uri'] if role=='execution'else'purchase477:'in pin['uri']))
 for key,pink in [('B','businessPin'),('businessResult','businessResultPin'),('R','responsePin')]:assert_check('exact '+code+' '+key,point(docs[e[pink]['path']],e[pink]['pointer'])==e[key])
assert_check('no standard compile/producer accepted asserted',C['standardValidatorCompile']is False and C['producerAccepted']is False)
# Isolate only evaluator functions by AST; never execute author's tests or overwrite its evidence.
helper=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/Schema闭包/verify_core_catalog.py'
source=helper.read_text();tree=ast.parse(source);allowed_functions={'inspect','format_valid','json_equal','pattern_valid','valid'};tree=ast.Module(body=[x for x in tree.body if isinstance(x,ast.FunctionDef)and x.name in allowed_functions],type_ignores=[])
ALLOWED={'$defs','$id','$ref','$schema','additionalProperties','allOf','const','description','else','enum','format','if','items','maxItems','maxLength','minItems','minLength','not','oneOf','pattern','properties','required','then','title','type'};seen_keywords=set();formats=set();RESOURCES=resources
exec(compile(tree,str(helper),'exec'),globals())
u='22222222-2222-4222-8222-222222222222';ref={'id':u,'expectedVersion':'2'}
base={'businessDate':'2026-10-27','reason':'独立反例','payload':{'site':ref,'requestedOn':'2026-10-27','lines':[{'clientLineKey':'CASE-A','item':ref,'purpose':'office','quantity':{'value':'2','uomId':u},'neededOn':'2026-10-31','currencyCode':'CNY','requestedPriceUomId':None}],'draftPolicyRevisionId':u}}
import copy
for i,e in enumerate(C['entries']):
 s=e['B'];inspect(s)
 sample=copy.deepcopy(base)if i<2 else{'businessDate':'2026-10-27','reason':'独立提交','payload':{'draft':copy.deepcopy(ref),'contentDigest':'a'*64,'validationReportId':u}}
 if i==1:sample['payload'].update({'draft':copy.deepcopy(ref),'contentDigest':'a'*64})
 assert_check('independent B valid baseline '+str(i),valid(s,sample))
 bad=copy.deepcopy(sample);refnode=bad['payload']['site']if i<2 else bad['payload']['draft'];refnode['expectedVersion']='2\n'
 pattern=(s['properties']['payload']['properties']['site'if i<2 else'draft']['properties']['expectedVersion']['pattern']);node=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','-e','const x=JSON.parse(process.argv[1]);process.stdout.write(String(new RegExp(x.pattern).test(x.value)))',json.dumps({'pattern':pattern,'value':'2\n'})],capture_output=True,text=True,check=True).stdout
 assert_check('B expectedVersion final newline evaluator equals ECMAScript '+str(i),valid(s,bad)==(node=='true'),{'authorFiniteValid':valid(s,bad),'originalEcmaPatternValid':node=='true','pattern':pattern,'input':bad,'businessPin':e['businessPin']})
 if i<2:
  bad=copy.deepcopy(sample);bad['payload']['lines'][0]['quantity']['value']='2\n';p=s['properties']['payload']['properties']['lines']['items']['properties']['quantity']['properties']['value']['pattern'];node=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','-e','const x=JSON.parse(process.argv[1]);process.stdout.write(String(new RegExp(x.pattern).test(x.value)))',json.dumps({'pattern':p,'value':'2\n'})],capture_output=True,text=True,check=True).stdout
  assert_check('B decimal final newline evaluator equals ECMAScript '+str(i),valid(s,bad)==(node=='true'),{'authorFiniteValid':valid(s,bad),'originalEcmaPatternValid':node=='true','patternCodepoints':[ord(x)for x in p],'input':bad,'businessPin':e['businessPin']})
  dot=p.index('[') # record actual original pattern; no double-escape claim
assert_check('ECMA ASCII digit rejects nonASCII digit',pattern_valid(r'^\d+$','１２３')is False and pattern_valid(r'^\d+$','123')is True)
assert_check('ECMA unicode astral dot supports scalar',pattern_valid(r'^.$','😀')is True)
out={'scope':'independent cached source/selection/resource/ref checks and fresh ECMAScript differential cases; not complete validator/producer','authorHelperPin':{'path':str(helper.relative_to(R)),'sha256':dig(helper)},'catalogSha256':dig(D/'corePurchaseContractCatalog.json'),'extractorSha256':dig(D/'buildCorePurchaseContractCatalog.py'),'checks':tests,'redCount':len(reds),'greenCount':len(tests)-len(reds)}
(P/'修复后独立原核与ECMA差分.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'greenCount':out['greenCount'],'redCount':out['redCount'],'reds':[x['name']for x in reds]},ensure_ascii=False))

import pathlib,json,hashlib,copy,subprocess,sys
from jsonschema import Draft202012Validator,validators,FormatChecker,exceptions
from referencing import Registry
ROOT=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes'); OUT=pathlib.Path(__file__).parent
BASE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/06-部门行政班组完整原包'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
pins={}; checks=[];nodes=[]
def read(p):
 p=pathlib.Path(p);p=p if p.is_absolute() else ROOT/p
 pins[str(p.relative_to(ROOT))]=sha(p);return json.loads(p.read_text())
def ck(name,yes,detail=None):
 checks.append(dict(name=name,passed=bool(yes),detail=detail));assert yes,(name,detail)
def at(d,p):
 for k in p.strip('/').split('/') if p else []:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
entries=read(BASE/'六准确身份原请求响应事件与选择.json')
sourcepin=read(BASE/'接活源码与证据截点.json'); scopeExclusions=[]
for p in sourcepin['sources']:
 live=ROOT/p['path'];snap=ROOT/p['snapshot'];pins[p['snapshot']]=sha(snap)
 ck('original snapshot '+snap.name,sha(snap)==p['sha256'])
 if live.name in ['PeopleQualificationsWorkspace.jsx','OrganizationCasePanel.jsx','assignmentCase.css']:scopeExclusions.append({'path':p['path'],'currentSha':sha(live),'archiveSha':p['sha256'],'reason':'outside this contract/schema review; parent and current UI not adopted'});continue
 pins[p['path']]=sha(live);ck('current scoped source '+live.name,sha(live)==p['sha256'])
 if live.suffix in ['.mjs','.jsx'] and live.name in ['organizationCase.mjs','organizationSources.mjs']:
  (OUT/('source-'+live.name)).write_bytes(live.read_bytes())
selected=read('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json')
base=read(selected['base515']['path']);ck('515 whole file hash',sha(ROOT/selected['base515']['path'])==selected['base515']['sha256'])
fragments={}
for row in entries:
 c=row['selectionChain'];command=c['command'];sel=next(x for x in selected['entries'] if x['actionVariantKey']==c['av'])
 ck(command+' exact516 selection',sel==c['selection']);prev=at(base,sel['inheritFrom']['pointer']);ck(command+' inherited515 entry',prev==c['baseSelection']);override=at(base,prev['localOverridePointer']);ck(command+' exact515 override',override==c['selectedOverride'])
 p=override['selectedDetailedDesign'];detaildoc=read(p['path']);ck(command+' detailed515 hash',pins[p['path']]==p['sha256']);detail=at(detaildoc,p['pointer']);ck(command+' detailed source',detail==c['selectedDetail']);ck(command+' exact sourceGroups',detail['sourceGroups']==['organization_archive','current_policy_and_authority']);nodes.append({'command':command,'detail':detail,'sourceGroups':{k:detaildoc['sourceGroups'][k] for k in detail['sourceGroups']}})
 for role,record in row['roles'].items():
  p=record['pin'];doc=read(p['path']);ck(command+' '+role+' pin',pins[p['path']]==p['sha256']);raw=at(doc,p['pointer']);ck(command+' '+role+' node',raw==record['definition']);nodes.append({'command':command,'role':role,'pin':p,'node':raw})
  if role=='nativeInput':
   ck(command+' explicit dialect',raw['$schema']=='https://json-schema.org/draft/2020-12/schema');fragments.setdefault(command,{})['business']={'$schema':raw['$schema'],'type':'object','additionalProperties':False,'properties':{k:v for k,v in raw['properties'].items() if k not in ['schemaVersion','idempotencyKey']},'required':[k for k in raw['required'] if k not in ['schemaVersion','idempotencyKey']]}
  if role=='actualResponse':fragments.setdefault(command,{})['result']={'$schema':raw['$schema'],**raw['properties']['result']}
  if role=='event':ck(command+' actual event type',raw['properties']['eventType']['const']==command+'.completed')
 ck(command+' top approval distinction',('approvalRef' in fragments[command]['business']['required'])==command.endswith('.publishDraft'))
# no network retrieval; ECMA pattern delegated to actual Node.
bridge=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';pins[str(bridge.relative_to(ROOT))]=sha(bridge)
ck('Node bridge fixed bytes',sha(bridge)=='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23')
proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);calls=0
def pattern(v,p,instance,schema):
 global calls
 if not isinstance(instance,str):return
 proc.stdin.write(json.dumps({'pattern':p,'value':instance})+'\n');proc.stdin.flush();res=json.loads(proc.stdout.readline());assert res['ok'],res;calls+=1
 if not res['matched']:yield exceptions.ValidationError('Node ECMA pattern mismatch')
V=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(V)
retrievals=[]
def deny(uri):retrievals.append(uri);raise RuntimeError('unapproved retrieval '+uri)
registry=Registry(retrieve=deny);fc=FormatChecker(formats=['uuid','date','date-time']);cases=[]
def run(c,role,value,expected,name):
 schema=fragments[c][role];Draft202012Validator.check_schema(schema)
 errors=list(V(schema,registry=registry,format_checker=fc).iter_errors(value));valid=not errors
 cases.append({'name':name,'command':c,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message} for e in errors]});assert valid==expected,(name,c,errors)
groups=[]
for file in ['部门三原结果完整当前.json','班组三原结果完整当前.json','根部门两已知一未知完整原件.json','班组变更两已知一未知完整原件.json']:
 g=read(BASE/'实际浏览器'/file);groups.append(g)
 for i,a in enumerate(g['attempts']):
  run(a['commandCode'],'business',a['business'],True,file+' B '+str(i))
  if a['status']=='recorded':run(a['commandCode'],'result',a['result'],True,file+' R '+str(i))
  else:ck(file+' unknown no fabricated result',all(a[k] is None for k in ['result','receiptId','resultDigest']))
for g in groups[:2]:
 create,revise,publish=g['attempts'];c=create['commandCode'];b=copy.deepcopy(create['business'])
 # original B allows omission, explicitly excludes NULL for refs.
 for name,path,val,valid in [('target NULL',['payload','target'],None,False),('parent NULL',['payload','fields','parentId'],None,False)] if '.department.' in c else [('target NULL',['payload','target'],None,False),('department NULL',['payload','fields','departmentId'],None,False)]:
  x=copy.deepcopy(b);d=x
  for k in path[:-1]:d=d[k]
  d[path[-1]]=val;run(c,'business',x,valid,name)
 x=copy.deepcopy(b);x['payload'].pop('target',None);run(c,'business',x,True,'create target omitted')
 if '.department.' in c:
  x=copy.deepcopy(b);x['payload']['fields'].pop('parentId',None);run(c,'business',x,True,'parent omitted')
 for k in ['dependencySnapshotId','approvalRef']:
  x=copy.deepcopy(b);x[k]='19060000-0000-4000-8000-000000000999';run(c,'business',x,True,'original optional '+k+' remains legal')
 x=copy.deepcopy(publish['business']);del x['approvalRef'];run(publish['commandCode'],'business',x,False,'publish approval missing')
 x=copy.deepcopy(publish['business']);x['approvalRef']=None;run(publish['commandCode'],'business',x,False,'publish approval NULL')
 x=copy.deepcopy(revise['business']);del x['payload']['contentDigest'];run(revise['commandCode'],'business',x,False,'revise replacement digest required')
 x=copy.deepcopy(publish['result']);x['draftId']=create['result']['draftId'];run(publish['commandCode'],'result',x,False,'publish not draft result')
 x=copy.deepcopy(publish['result']);x['objectVersion']=1;run(publish['commandCode'],'result',x,False,'CAS bigint string not number')
 limit=fragments[c]['business']['properties']['payload']['properties']['fields']['properties']['name']['maxLength'];x=copy.deepcopy(b);x['payload']['fields']['name']='😀'*limit;run(c,'business',x,True,'actual maximum Unicode codepoints')
 x['payload']['fields']['name']='😀'*(limit+1);run(c,'business',x,False,'actual maximum plus one Unicode codepoints')
 ck(c+' publication actual link',g['current']['publications'][0]['id']==publish['result']['publishedRevisionId'] and g['current']['publications'][0]['sourceDraftRevisionId']!=publish['result']['publishedRevisionId'])
proc.stdin.close();proc.wait();assert not retrievals
# archive only read nodes, not 9MB whole model; whole hash once against existing source evidence.
physical=read(BASE/'161组织及草稿完整物理定义.json');model=ROOT/physical['path'];pins[physical['path']]=sha(model);ck('161 whole file existing archive hash',sha(model)==physical['sha256']);nodes.append({'physicalReadNodes':physical['tables'],'wholeModel':{'path':physical['path'],'sha256':physical['sha256']}})
guard=ROOT/'docs/system/新MES系统设计/238-U21工程主数据维护责任与完整发布事务算法.md';pins[str(guard.relative_to(ROOT))]=sha(guard);(OUT/'02-238-read.md').write_bytes(guard.read_bytes())
(OUT/'02-read-nodes.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2))
(OUT/'02-start-pins.json').write_text(json.dumps(pins,ensure_ascii=False,indent=2))
(OUT/'03-independent-schema-results.json').write_text(json.dumps({'checks':checks,'schemaCases':cases,'nodePatternCalls':calls,'networkRetrievals':retrievals,'parentExcluded':scopeExclusions,'actualFullNativeOuterValidated':False,'actualEventsProduced':False},ensure_ascii=False,indent=2))
end={p:sha(ROOT/p) for p in pins};(OUT/'03-end-pins.json').write_text(json.dumps(end,ensure_ascii=False,indent=2));assert end==pins
print(json.dumps({'checks':len(checks),'schemaCases':len(cases),'validActualB':12,'validActualR':10,'NodePatternCalls':calls,'pins':len(pins),'stable':True},ensure_ascii=False))

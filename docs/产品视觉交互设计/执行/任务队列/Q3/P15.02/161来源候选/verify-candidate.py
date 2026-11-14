from pathlib import Path
from copy import deepcopy
import json,hashlib,urllib.parse,re
P=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text())
base=load(P.parent/'准确合同读核/schema-catalog.json')['registry'];candidate=load(P/'candidate-registry.json');reg=candidate['registry'];mapping=load(P/'old-to-new-uri-map.json');changes=load(P/'exact-json-differences.json');checks=[]
def check(name,ok):
 assert ok,name
 checks.append({'name':name,'passed':True})
check('all original IDs preserve exact original node values',all(reg[k]==v for k,v in base.items()))
check('all changed IDs use distinct LOCAL namespace',all(v.startswith('urn:local:mrpmes:p15-02:source161-candidate.1:')and v!=k and v not in base for k,v in mapping['mapping'].items()))
for c in changes:
 out=deepcopy(base[c['oldUri']])
 for change in c['changes']:
  keys=[s.replace('~1','/').replace('~0','~')for s in change['path'].lstrip('/').split('/')];parent=out
  for k in keys[:-1]:parent=parent[int(k)]if isinstance(parent,list)else parent[k]
  k=int(keys[-1])if isinstance(parent,list)else keys[-1]
  if change['op']=='remove':del parent[k]
  else:parent[k]=deepcopy(change['after'])
 check('exact recorded JSON changes reproduce '+c['newUri'],out==reg[c['newUri']])
def walk(x,p=''):
 yield p,x
 if isinstance(x,dict):
  for k,v in x.items():yield from walk(v,p+'/'+k)
 elif isinstance(x,list):
  for i,v in enumerate(x):yield from walk(v,p+'/'+str(i))
seen=set();todo=list(candidate['candidateRoots']);edges=[]
while todo:
 uri=todo.pop()
 if uri in seen:continue
 check('reachable resource registered '+uri,uri in reg);seen.add(uri)
 for p,x in walk(reg[uri]):
  if isinstance(x,dict)and '$ref'in x:
   dest,fragment=urllib.parse.urldefrag(x['$ref']);dest=dest or uri;check('ref target exists '+uri+p,dest in reg)
   if fragment:
    value=reg[dest]
    for k in urllib.parse.unquote(fragment).lstrip('/').split('/'):value=value[int(k)]if isinstance(value,list)else value[k.replace('~1','/').replace('~0','~')]
   edges.append({'from':uri,'pointer':p+'/$ref','ref':x['$ref']});todo.append(dest)
  if isinstance(x,str):
   target,_=urllib.parse.urldefrag(x)
   if uri.startswith('urn:local:') and target in mapping['mapping']:raise AssertionError('changed old semantic URI left '+uri+p)
   if p.endswith('/modelSha256/const'):check('candidate current model pin '+uri+p,x=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63')
subject=reg[mapping['mapping']['urn:mrpmes:moldParents493:row.business_subject']]
check('exact six current directory columns',set(subject['properties'])=={'id','tenant_id','created_at','row_version','subject_kind','object_id'} and set(subject['required'])==set(subject['properties']) and subject['additionalProperties'] is False)
pattern=re.compile(subject['properties']['row_version']['pattern'])
for value in ['1','9223372036854775807']:check('positive directory Schema accepts '+value,pattern.fullmatch(value)is not None)
for value in ['0','-1','01','9223372036854775808']:check('positive directory Schema rejects '+value,pattern.fullmatch(value)is None)
for command in mapping['publicSelected']:
 for role in ['business','businessResult','logicalRequest','transport','response','event']:
  check('public original unchanged '+command['commandCode']+'/'+role,command['roles'][role]['original']==command['roles'][role]['candidate'])
 check('private execution reidentified '+command['commandCode'],command['roles']['execution']['original']!=command['roles']['execution']['candidate'])
check('new current source has only custody interpreter',reg[mapping['mapping']['urn:mrpmes:moldJoint493:source']]['properties']['nativeInterpretation']=={'$ref':mapping['mapping']['urn:mrpmes:moldJoint493:native.custody']})
expected_commands=set(candidate['supportedCommands'])
expected_avs={x['roles']['logicalRequest']['original'].split('logical.',1)[1]for x in mapping['publicSelected']}
for old in ['urn:mrpmes:moldJoint493:source','urn:mrpmes:moldJoint493:native.custody','urn:mrpmes:moldPhase493:current.raw']:
 props=reg[mapping['mapping'][old]]['properties']
 check('six command scope '+old,set(props['commandCode']['enum'])==expected_commands)
 check('six AV scope '+old,set(props['profileKey']['enum'])==expected_avs)
check('profile formal/global/sql/provider remain false',all(candidate[k] is False for k in ['formal493Compatible','global139','SQL','protectedProviderInstalled']))
g=load(P/'generation-check.json');check('no current161 projected column absent',not g['projectionColumnGapsAgainstCurrent161']);check('new layout exact raw digest',hashlib.sha256((P/g['newLayout']['file']).read_bytes()).hexdigest()==g['newLayout']['sha256'])
for d in g['current161TableConstraintDeltas']:
 check('semantic FK/CHECK row receives own LOCAL identity '+d['table'],d['schemaUri']in mapping['mapping'])
 check('actual current predicate evaluation not replaced by shape '+d['table'],reg[mapping['mapping'][d['schemaUri']]]['x-localCurrent161TableConstraintBinding']['actualConstraintEvaluationRequired']is True)
modelpin=next(x for x in load(P/'source-pins-before.json')if x['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63')
root=P
while not(root/'AGENTS.md').exists():root=root.parent
model=load(root/modelpin['path'])
for d in g['current161TableConstraintDeltas']:
 binding=reg[mapping['mapping'][d['schemaUri']]]['x-localCurrent161TableConstraintBinding'];index=int(binding['modelTablePointer'].split('/')[-1]);table=model['tables'][index]
 check('constraint binding points to actual current table '+d['table'],table['name']==d['table'])
 data={k:table.get(k)for k in ['primary_key','unique','check_constraints','partial_unique_indexes','foreign_keys']}
 calculated=hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
 check('constraint digest equals actual current complete predicate '+d['table'],calculated==binding['currentConstraintDigest'])
result={'scope':'independent JSON relation/reference/difference checks only, not full Schema engine or domain admission','passed':True,'checks':checks,'candidateReachableResources':len(seen),'candidateReferenceOccurrences':len(edges),'reachableURIs':sorted(seen),'edges':edges,'actualProducerExecuted':False}
(P/'schema-verification-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'passed':True,'checks':len(checks),'reachable':len(seen),'refs':len(edges)}))

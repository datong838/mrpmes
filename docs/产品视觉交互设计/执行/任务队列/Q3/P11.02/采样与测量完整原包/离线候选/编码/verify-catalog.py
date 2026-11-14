"""Original-node equality/ref audit; does not validate business qualification."""
import hashlib,json,pathlib
here=pathlib.Path(__file__).resolve().parent
origin=here.parent.parent/'合同读源'
catalog=json.loads((origin/'schema-catalog.json').read_text())
encoding=json.loads((origin/'encoding-contracts.json').read_text())
actual=json.loads((here/'physicalContracts.json').read_text())
checks=[]
def check(name,condition):
 checks.append({'name':name,'pass':bool(condition)})
 if not condition:raise AssertionError(name)
for k,v in actual['registry'].items():check('original node '+k,v==catalog['registry'][k])
seen=set()
def audit(s,base):
 if isinstance(s,dict):
  base=s.get('$id',base)
  if '$ref'in s:
   ref=s['$ref'];key,_,fragment=ref.partition('#');key=key or base
   node=actual['registry'][key]
   if fragment:
    for p in fragment.lstrip('/').split('/'):node=node[p.replace('~1','/').replace('~0','~')]
   seen.add(ref)
  for v in s.values():audit(v,base)
 elif isinstance(s,list):
  for v in s:audit(v,base)
for k,s in actual['registry'].items():audit(s,k)
for kind,q in zip(['record','reserve','start','cancel','outcome','reconcile'],encoding):
 a=actual['commands'][kind]
 for f in ['command','av','logicalConstants','businessConstants','responseConstants','domainConstants','nativeResponseConstants']:
  check(kind+' '+f,a[f]==q[f])
 check(kind+' payload unchanged',a['payloadSchema']==q['payloadSchema'])
 check(kind+' result unchanged',a['resultSchema']==q['nativeResponseSchema']['properties']['result'])
 check(kind+' logical root unchanged',actual['registry'][a['requestId']]==q['logicalSchema'])
 check(kind+' response root unchanged',actual['registry'][a['responseId']]==q['responseSchema'])
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
report={'resources':len(actual['registry']),'distinctReferences':len(seen),'checks':checks,'originalRefsUnchanged':True,'sourceGuardAndBodyAdoptionComplete':False,'standardEngineRun':False,'files':[{'path':str(p),'sha256':sha(p)} for p in [origin/'schema-catalog.json',origin/'encoding-contracts.json',here.parent/'physicalCodec.mjs',here/'physicalContracts.json',here/'physicalSchema.mjs',here/'physicalWire.mjs',here/'verify.mjs',here/'verify-catalog.py']]}
(here/'原节点与文件SHA验证.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'resources':len(actual['registry']),'references':len(seen),'passed':len(checks)}))

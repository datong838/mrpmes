"""Candidate self-review only, grouped; Node ECMA pattern, no original source edits."""
from pathlib import Path
import json,copy,hashlib,functools,subprocess
from jsonschema import Draft202012Validator,validators,FormatChecker,ValidationError
P=Path(__file__).parent;R=next(x for x in P.parents if(x/'HANDOFF.md').is_file())
def read(n):return json.loads((P/n).read_bytes())
files={p.name:json.loads(p.read_bytes())for p in P.glob('*.schema.json')};resources={x['$id']:x for x in files.values()};assert len(resources)==len(files)==12
for s in files.values():Draft202012Validator.check_schema(s)
@functools.lru_cache(maxsize=None)
def ecma(p,v):
 out=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--input-type=module','-e','let s="";for await(const c of process.stdin)s+=c;const [p,v]=JSON.parse(s);process.stdout.write(String(new RegExp(p,"u").test(v)));'],input=json.dumps([p,v]),capture_output=True,text=True,check=True).stdout
 assert out in ['true','false'];return out=='true'
def pattern(validator,p,instance,schema):
 if isinstance(instance,str)and not ecma(p,instance):yield ValidationError('ECMA pattern failed')
V=validators.extend(Draft202012Validator,{'pattern':pattern})
def expanded(s,stack=()):
 if isinstance(s,list):return[expanded(v,stack)for v in s]
 if not isinstance(s,dict):return s
 if '$ref'in s:
  assert set(s)=={'$ref'}and s['$ref']in resources and s['$ref']not in stack
  return expanded(resources[s['$ref']],stack+(s['$ref'],))
 return{k:expanded(v,stack)for k,v in s.items()if k not in ['$id','$schema']}
def valid(file,x):return V(expanded(files[file]),format_checker=FormatChecker()).is_valid(x)
groups={}
def test(group,label,result):
 assert result,(group,label);groups.setdefault(group,[]).append({'name':label,'passed':True})
original=read('exact-original-B-pins.json');vectors=read('codec-actual-byte-vectors.json');T=vectors['witnesses'][2]['projection'];B=vectors['witnesses'][0]['projection']['originalBusiness'];nextT=vectors['revise']['newT'];revB=vectors['revise']['originalB'];refs=next(x for x in vectors['witnesses']if x['role']=='reference')['projection']
for pin in original['sourcePins']:test('sources','source SHA '+pin['path'],hashlib.sha256((R/pin['path']).read_bytes()).hexdigest()==pin['sha256'])
for p in read('candidate-registry.json')['schemas']:test('sources','candidate Schema SHA '+p['file'],hashlib.sha256((P/p['file']).read_bytes()).hexdigest()==p['sourceFileSha256'])
test('schemas','all 12 original candidate meta-Schemas valid',True)
test('body','pure source T equals original create payload schema', {k:v for k,v in files['body.source475.schema.json'].items()if k not in ['$id','$schema','$comment','title']}=={k:v for k,v in original['entries']['create']['B']['properties']['payload'].items()if k!='title'})
test('body','local body/line normal vectors',valid('body.local.schema.json',T)and all(valid('line.local.schema.json',l)for l in T['lines']))
test('body','new replacement normal and omitted supplier truly absent',valid('body.local.schema.json',nextT)and len(nextT['lines'])==1 and 'requestedSupplier'not in nextT['lines'][0])
for n,oldPass in [(128,True),(129,True),(2000,True),(2001,False)]:
 x=copy.deepcopy(T);x['lines'][0]['clientLineKey']='😀'*n
 test('representation','linekey '+str(n)+' original/source vs explicit local',valid('body.source475.schema.json',x)==oldPass and valid('body.local.schema.json',x)==(n==128))
x=copy.deepcopy(T);x['lines'][0]['clientLineKey']='a\u0000b';test('representation','NUL explicit local only rejection',valid('body.source475.schema.json',x)and not valid('body.local.schema.json',x))
x=copy.deepcopy(T);x['draft']={'id':'11111111-1111-4111-8111-000000000020','expectedVersion':'9'};test('body','T cannot include control draft',not valid('body.local.schema.json',x))
x=copy.deepcopy(T);x['contentDigest']='a'*64;test('body','T cannot include observation digest',not valid('body.local.schema.json',x))
test('references','complete vector set shape',valid('logical-reference-set.local.schema.json',refs))
for role_ref in refs:test('references','logical ref positive '+role_ref['path'],valid('logical-reference.local.schema.json',role_ref))
for key,edit in [('cas-null',lambda x:x.update(expectedVersion=None)),('content-mode',lambda x:x.update(referenceMode='content')),('wrong-kind',lambda x:x.update(targetKind='business_partner')),('wrong-path',lambda x:x.update(path='/lines/0/item')),('wrong-line-key',lambda x:x.update(lineKey='not-top')),('extra-raw-id',lambda x:x.update(resolvedSubjectId='11111111-1111-4111-8111-000000000020'))]:
 x=copy.deepcopy(refs[0]);edit(x);test('references',key,not valid('logical-reference.local.schema.json',x))
x=copy.deepcopy(next(r for r in refs if r['role']=='draftPolicyRevision'));x['referenceMode']='cas';test('references','policy cannot masquerade CAS in v1',not valid('logical-reference.local.schema.json',x))
for action,body in [('create',B),('revise',revB)]:
 request={'authorRevision':'Q1-PURCHASE-AUTHOR.local.1','action':action,'business':body};test('author-version',action+' new request positive',valid(action+'.local.request.schema.json',request));bad=copy.deepcopy(request);bad['authorRevision']='old475';test('author-version',action+' old wrapper not silently new author',not valid(action+'.local.request.schema.json',bad))
 test('compatibility',action+' preserved original B still valid original B shape',V(original['entries'][action]['B'],format_checker=FormatChecker()).is_valid(body))
test('observation','same-frame vector Schema',valid('old-observation-frame.local.schema.json',vectors['revise']['sameFrameTestLiteral']))
test('scope','candidate scope vector shape only actual scopeDigest null',valid('candidate-scope.local.schema.json',next(x for x in vectors['witnesses']if x['role']=='scope')['projection'])and vectors['scopeDigest']is None)
test('boundaries','registry never adopted/registered',read('candidate-registry.json')['adopted']is False and read('candidate-registry.json')['runtimeRegistered']is False)
for w in vectors['schemaCanonicalWitnesses']:
 test('schema-digest','fileSHA separate canonical schemaDigest '+w['file'],hashlib.sha256((P/w['file']).read_bytes()).hexdigest()==w['sourceFileSha256']and bytes.fromhex(w['utf8Hex']).decode()==w['canonicalSchemaDocumentBytes']and hashlib.sha256(bytes.fromhex(w['utf8Hex'])).hexdigest()==w['schemaDigest']and next(x for x in read('candidate-registry.json')['schemas']if x['file']==w['file'])['schemaDigest']==w['schemaDigest'])
for w in vectors['witnesses']:
 test('codec','canonical bytes/hex/SHA '+w['role'],bytes.fromhex(w['utf8Hex']).decode()==w['canonicalEnvelopeBytes']and hashlib.sha256(bytes.fromhex(w['utf8Hex'])).hexdigest()==w['sha256'])
report={'scope':'candidate author self-review, grouped; expanded local refs only for test copy with original candidate meta-schema checked, no source mutation/registration/writer/actor/collector','groups':groups,'counts':{k:len(v)for k,v in groups.items()},'writerVectorPredicates':vectors['checks'],'adopted':False,'scopeDigest':None,'reportAuthorized':False,'whole475CompatibilityProven':False}
(P/'分组自审与标准Schema核.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report['counts'],ensure_ascii=False))

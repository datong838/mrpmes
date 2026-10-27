from pathlib import Path
import json,hashlib,subprocess,importlib.util
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/完整作者命令角色候选-修订2/摘要算法核对';S=P.parent/'物理接缝正反例';load=lambda p:json.loads(p.read_bytes());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();entry=load(P/'稳定入口.json');paths=[P/'稳定入口.json',S/'物理接缝证明说明.md']+[p for p in S.iterdir()if p.is_file()and p.suffix in ['.json','.py','.md']]
for x in entry['sourcePins']+entry['files']+[entry['peerPin']]:
 p=R/x['path'];assert sha(p)==x['sha256'],('pin mismatch',str(p));paths.append(p)
paths=sorted(set(paths));before=[{'path':str(p),'sha256':sha(p)}for p in paths]
if not(O/'起点指纹.json').exists():
 (O/'起点指纹.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');snap=O/'固定源字节';snap.mkdir(exist_ok=True)
 for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
else:assert before==load(O/'起点指纹.json'),'source drift stop'
# Execute definitions in-memory, no imports that write pycache/candidate reports.
env={'__name__':'frozen_candidate_codec'};exec(compile((P/'independent_canonical.py').read_text(),str(P/'independent_canonical.py'),'exec'),env)
vec=[]
def case(name,raw,expect=True,physical=True,declared=None):vec.append({'name':name,'raw':raw,'physical':physical,'declared':declared,'expected':expect})
case('ASCII numeric-like keys lexicographic', '{"2":2,"10":10,"01":1,"A":3,"a":4,"_":5}')
case('all JSON controls canonical, NUL allowed at encoding layer',json.dumps({'s':''.join(map(chr,range(32)))},ensure_ascii=False),physical=False)
case('all representable controls physical excludes NUL',json.dumps({'s':''.join(map(chr,range(1,32)))},ensure_ascii=False))
case('quotes slash backslash Unicode non-BMP',json.dumps({'s':'"\\/中文é🙂\u2028\u2029'},ensure_ascii=False))
case('no NFC composed', '{"s":"é"}');case('no NFC decomposed','{"s":"e\\u0301"}')
case('precise string values and safe integers','{"a":["1.0","1.00","9007199254740993",9007199254740991,-9007199254740991,true,false,null]}')
case('array order one','{"a":[1,2]}');case('array order two','{"a":[2,1]}')
case('escaped valid surrogate pair','{"s":"\\ud83d\\ude00"}')
case('whitespace canonicalized','  { "z" : 0, "a" : [ 1 ] } \n')
case('decoded same key duplicate','{"a":1,"\\u0061":1}',False)
case('direct duplicate','{"a":1,"a":2}',False)
for name,raw in [('float','{"n":1.0}'),('exp','{"n":1e0}'),('NaN','{"n":NaN}'),('Inf','{"n":Infinity}'),('unsafe','{"n":9007199254740992}'),('negative-zero','{"n":-0}'),('lone-high','{"s":"\\ud800"}'),('lone-low','{"s":"\\udc00"}'),('nonASCIIkey','{"é":1}'),('BOM','\ufeff{"a":1}'),('leadingZero','{"n":01}')]:case(name,raw,False)
case('NUL physically refused','{"s":"\\u0000"}',False)
case('declared key positive','{"a":1}',declared={'$':['a']});case('undeclared ASCII key','{"a":1,"extra":2}',False,declared={'$':['a']})
case('64 depth finite boundary','['*64+'0'+']'*64);case('65 depth outside tool profile','['*65+'0'+']'*65,False)
# Budget is a tool limit, never a business maximum. Keep output evidence compact.
case('4MiB ASCII exact output',json.dumps('x'*(4194304-2)),True);case('4MiB plus one refusal',json.dumps('x'*(4194304-1)),False)
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';ns=json.loads(subprocess.check_output([node,str(O/'独立Node向量.mjs')],input=json.dumps(vec,ensure_ascii=False),text=True));records=[]
for t,n in zip(vec,ns):
 try:
  b=env['fixed_bytes'](env['parse_strict'](t['raw']),t['physical'],t['declared']);py={'ok':True,'utf8Hex':b.hex(),'digest':hashlib.sha256(b).hexdigest(),'canonical':b.decode()}
 except Exception as e:py={'ok':False,'error':str(e)}
 assert py['ok']==n['ok']==t['expected'],(t['name'],py,n)
 if py['ok']:assert py['utf8Hex']==n['utf8Hex']and py['digest']==n['digest'],t['name']
 record={'name':t['name'],'expectedAccepted':t['expected'],'pythonAccepted':py['ok'],'nodeAccepted':n['ok'],'sameBytesAndHash':py['ok'],'inputSha256':hashlib.sha256(t['raw'].encode()).hexdigest()}
 if py['ok']:
  record.update(byteCount=len(bytes.fromhex(py['utf8Hex'])),digest=py['digest'])
  if len(py['canonical'])<2000:record.update(canonical=py['canonical'],utf8Hex=py['utf8Hex'])
 else:record.update(pythonError=py['error'],nodeError=n['error'])
 records.append(record)
# Whole logical + whole initial R, no role envelope. Peer is hypothetical, not source authority.
peer=load(S/'physical-positive-witness.json');cross=[]
for action,a in peer['actions'].items():
 for role,field in [('L','logical'),('R','response')]:
  value=a[field];raw=json.dumps(value,ensure_ascii=False);w=env['command_witness'](raw,fixed_choice=True);b=env['fixed_bytes'](value,True);assert w['candidateDigest']==hashlib.sha256(b).hexdigest();assert env['command_witness'](raw)['digest']is None;cross.append({'action':action,'role':role,'fullInput':True,'canonicalSha256':w['candidateDigest'],'defaultDigestNone':True,'proof':'finite proposal bytes only, no issuer/Schema/actual business authority'})
fullTasks=[];fullExpected=[]
for action,a in peer['actions'].items():
 for field,digestName in [('logical','payloadDigest'),('response','responseDigest'),('transport','transportDigest'),('execution','executionDigest')]:
  raw=json.dumps(a[field],ensure_ascii=False);b=env['fixed_bytes'](a[field],True);h=hashlib.sha256(b).hexdigest();assert h==a['digests'][digestName];fullTasks.append({'name':action+' '+field,'raw':raw});fullExpected.append((b.hex(),h))
fullNode=json.loads(subprocess.check_output([node,str(O/'独立Node向量.mjs')],input=json.dumps(fullTasks,ensure_ascii=False),text=True))
for t,n,(hex_,h)in zip(fullTasks,fullNode,fullExpected):
 assert n['ok']and n['utf8Hex']==hex_ and n['digest']==h,t['name']
 cross.append({'name':t['name'],'peerPhysicalDigestMatched':True,'pythonNodeSameFullBytes':True,'digest':h})
# Known exact escaping independent checks, beyond cross-implementation agreement.
look={x['name']:x for x in records};assert look['ASCII numeric-like keys lexicographic']['canonical']=='{"01":1,"10":10,"2":2,"A":3,"_":5,"a":4}'
control=look['all JSON controls canonical, NUL allowed at encoding layer']['canonical'];assert '\\b' in control and '\\f'in control and '\\n'in control and '\\r'in control and '\\t'in control and '\\u000b'in control and '\\u001f'in control
assert look['no NFC composed']['digest']!=look['no NFC decomposed']['digest'];assert look['array order one']['digest']!=look['array order two']['digest']
# Runtime Python values cannot retain a negative-zero integer token; raw parser refuses it.
assert env['parse_strict']('{"n":0}')=={'n':0}
(O/'独立向量结果.json').write_text(json.dumps({'scope':'fixed byte choice within conservative tool domain; not global306 compatibility or business schema limits','vectorCount':len(records),'vectors':records,'fullPeerChecks':cross,'newSchemaReviewed':False,'issuerOrWriterProven':False},ensure_ascii=False,indent=2)+'\n');after=[{**x,'afterSha256':sha(Path(x['path'])),'stable':sha(Path(x['path']))==x['sha256']}for x in before];assert all(x['stable']for x in after),'source drift stop';(O/'终点指纹.json').write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n');print({'crossLanguageVectors':len(records),'fullLAndRNoRoleEnvelope':4,'fourPhysicalCrossLanguage':8,'pinsStable':len(after)})

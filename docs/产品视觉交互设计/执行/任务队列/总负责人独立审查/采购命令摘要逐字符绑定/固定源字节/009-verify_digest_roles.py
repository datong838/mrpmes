from pathlib import Path
import hashlib,json,copy
from independent_canonical import parse_strict,fixed_bytes,execution_witness,command_witness,CanonicalRefusal,PhysicalJsonbRefusal
P=Path(__file__).parent;R=next(x for x in P.parents if(x/'HANDOFF.md').is_file());sha=lambda b:hashlib.sha256(b).hexdigest();groups={}
def ck(group,name,ok):
 assert ok,(group,name);groups.setdefault(group,[]).append({'name':name,'passed':True})
paths=['docs/system/新MES系统设计/306-U21客户工程确认端云操作原归档与有权读取完整契约.md','docs/system/新MES系统设计/468-原执行上下文与实际回执强关联整体设计.md','docs/system/新MES系统设计/509-全入口五Schema端云职责与单回执候选设计.md','docs/system/新MES系统设计/全波次设计附件/U21完整契约/customer-confirmation306/新profile原请求响应规范化详细约定.json','docs/system/新MES系统设计/全波次设计附件/U21完整契约/customer-confirmation306/customerConfirmation.freezePackage.manifest.json','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/boundary509/五Schema装配防重摘要与单领域工作单元程序.json','docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json','docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5完整作者命令角色候选/独立退回结论.md']
pins=[{'path':path,'sha256':sha((R/path).read_bytes())}for path in paths];model=json.loads((R/paths[6]).read_bytes());ck('sources','selected161 exact',pins[6]['sha256']=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63')
tables={str(i):model['tables'][i]for i in[221,641,847]};ck('sources','641 algorithm fixedcommand',tables['641']['check_constraints'][1]['expression']=="canonicalization_code='mes.command-envelope.1'");ck('sources','847 algorithm fixedexecution',tables['847']['check_constraints'][0]['expression']=="canonicalization_code='mes.execution-context.1'")
spec=json.loads((R/paths[3]).read_bytes());ck('sources','306 exact spec canonical detail pin',sha((R/paths[3]).read_bytes())=='ed296d4eaa0b230a34c0e9c90f8431a107e88b114cb806fcd1682d0d59fd6976');ck('sources','306 response digest not omitted','response_digest'in spec['hash'])
# Search bounded original306 directory for missing algorithm/golden witnesses.
dir_=R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/customer-confirmation306';inventory={'directory':str(dir_.relative_to(R)),'implementationFiles':[str(p.relative_to(R))for p in dir_.rglob('*')if p.is_file()and p.suffix in['.py','.js','.mjs']],'canonicalNamedFiles':[str(p.relative_to(R))for p in dir_.rglob('*')if p.is_file()and any(k in p.name.lower()for k in['canonical','规范化','字节'])],'scope':'bounded directory scan, not proof that no other normative document exists'}
examples=json.loads((dir_/'合成请求与回执结构样例.json').read_bytes());gold=[]
def scan(x,path=''):
 if isinstance(x,dict):
  for k,v in x.items():
   if any(s in k.lower()for s in['canonicalbytes','utf8hex','expectedcanonical','expecteddigest']):gold.append(path+'/'+k)
   scan(v,path+'/'+k)
 elif isinstance(x,list):
  for i,v in enumerate(x):scan(v,path+'/'+str(i))
scan(examples);inventory['explicitGoldenByteFieldMatchesInOriginalExamples']=gold
vectors=[]
for name,value in [('integer-key-ASCII-order',{'2':2,'10':10,'a':False}),('unicode-values-not-keys',{'text':'汉字😀é é/'}),('control-escape',{'text':'\b\f\n\r\t\x01"\\/'}),('string-decimals',{'a':'1.0','b':'1.00','version':'9223372036854775807'}),('arrays-original-order',{'x':[None,False,'',0]})]:
 raw=json.dumps(value,ensure_ascii=False,separators=(',',':'));w=execution_witness(raw);vectors.append({'name':name,'input':value,**w});ck('execution-known',name,sha(bytes.fromhex(w['utf8Hex']))==w['digest'])
ck('execution-known','ASCII numeric-like keys sorted lexically',vectors[0]['canonicalUtf8']=='{"10":10,"2":2,"a":false}')
ck('execution-known','specified short escapes, lowercase unicode control, slash raw',vectors[2]['canonicalUtf8']=='{"text":"\\b\\f\\n\\r\\t\\u0001\\"\\\\/"}')
ck('execution-known','NFC not applied',fixed_bytes({'x':'é'})!=fixed_bytes({'x':'é'}))
ck('execution-known','array order not changed',fixed_bytes({'x':[1,2]})!=fixed_bytes({'x':[2,1]}))
for name,raw in [('duplicate','{"a":1,"a":2}'),('escaped duplicate','{"a":1,"\\u0061":2}'),('float','{"a":1.0}'),('exponent','{"a":1e0}'),('unsafe','{"a":9007199254740992}'),('nonfinite','{"a":NaN}'),('lone surrogate','{"a":"\\ud800"}'),('nonASCII key','{"字段":1}'),('negative zero finite-profile','{"a":-0}')]:
 try:execution_witness(raw)
 except CanonicalRefusal:ck('refusals',name,True)
 else:raise AssertionError(name)
try:execution_witness('{"known":1,"undeclared":2}',declared_keys={'$':['known']})
except CanonicalRefusal:ck('refusals','actual declared-key policy separate from ASCII encoding',True)
else:raise AssertionError('unknown key allowed')
b=fixed_bytes(parse_strict('{"x":"\\u0000"}'),physical_jsonb=False);ck('physical-vs-algorithm','NUL has canonical JSON bytes',b==b'{"x":"\\u0000"}')
try:execution_witness('{"x":"\\u0000"}',physical_jsonb=True)
except PhysicalJsonbRefusal:ck('physical-vs-algorithm','but NUL cannot physical JSONB',True)
else:raise AssertionError('physical NUL')
# 306 has no explicit escape details. Distinct legal choices demonstrate gap.
value={'x':'é/\n'};choice=fixed_bytes(value);alternative=json.dumps(value,ensure_ascii=True,separators=(',',':')).replace('/',r'\/').encode();ck('306-unresolved','same parsed values different escape bytes/digest',json.loads(choice)==json.loads(alternative)and choice!=alternative and sha(choice)!=sha(alternative));ck('306-unresolved','no default physical request or response digest invented',command_witness('{"x":"plain"}')['digest']is None)
choices={'value':value,'candidateFixedChoice':choice.decode(),'candidateFixedChoiceSHA':sha(choice),'otherJSONChoice':alternative.decode(),'otherJSONChoiceSHA':sha(alternative),'conclusion':'306统一/固定JSON转义未逐字符冻结，不能以468实现替代其已证明完整兼容；须根裁定新local2绑定。'}
# Read-only cross-check peer teaching witness, all four physical and localL separate.
peer=P.parent/'物理接缝正反例/physical-positive-witness.json';rawPeer=peer.read_bytes();peerDoc=json.loads(rawPeer);peerResults=[]
for action,x in peerDoc['actions'].items():
 result={'action':action,'physicalAlgorithmAssignments':x['algorithmAssignments'],'checks':[]}
 for digestKey,msgKey in [('payloadDigest','logical'),('responseDigest','response'),('transportDigest','transport'),('executionDigest','execution')]:
  raw=json.dumps(x[msgKey],ensure_ascii=False,separators=(',',':'))
  w=command_witness(raw,fixed_choice=True)if digestKey in['payloadDigest','responseDigest']else execution_witness(raw)
  actual=w.get('digest',w.get('candidateDigest'));preimage=w['canonicalUtf8'];match=actual==x['digests'][digestKey]and preimage==x['digestPreimages'][digestKey]
  ck('peer-five-separation',action+' '+digestKey+' byte recompute',match)
  result['checks'].append({'field':digestKey,'inputRole':msgKey,'actualValue':actual,'sameAsPeer':match,'eligibility':'conditional fixed escape choice only; original306 full compatibility unresolved'if digestKey in['payloadDigest','responseDigest']else'468 serialization within finite profile; no Schema/issuer/writer proof'})
 localBytes=x['digestPreimages']['authorLocalL'];localValue=sha(localBytes.encode('utf8'));ck('peer-five-separation',action+' localL independent bytes sha',localValue==x['digests']['authorLocalL']);env=parse_strict(localBytes);ck('peer-five-separation',action+' localL has actual author role envelope',env['role']=='L'and env['projection']['profile']=='q1.purchase.author.canonical.local.1'and env['projection']['value']==x['logical']);ck('peer-five-separation',action+' localL not physical payloadDigest',localValue!=x['digests']['payloadDigest'])
 row=x['receiptRow'];snap=x['snapshotRow'];binding=x['executionBindingRow'];ck('peer-five-separation',action+' table payload equality does not replace byte proof',row['payload_digest']==snap['payload_digest']==binding['payload_digest']==x['digests']['payloadDigest']);ck('peer-five-separation',action+' responseDigest present only fullR snapshot',snap['response_digest']==x['digests']['responseDigest']);ck('peer-five-separation',action+' transport/execution bound independently',binding['transport_digest']==x['digests']['transportDigest']and binding['execution_digest']==x['digests']['executionDigest']);peerResults.append(result)
ck('peer-five-separation','peer witness unchanged',sha(peer.read_bytes())==sha(rawPeer))
report={'scope':'independent finite serialization/sha and teaching witness crosscheck, not standards Schema/issuer/source/DB/writer validation','groups':groups,'counts':{k:len(v)for k,v in groups.items()},'mesCommandEnvelopeCompleteByteSpecificationProven':False,'mesExecutionContextFiniteSerializationImplemented':True,'actualWriterEligible':False,'peerPin':{'path':str(peer.relative_to(R)),'sha256':sha(rawPeer)}}
outputs={'准确来源与221-641-847映射输入.json':{'pins':pins,'tables':tables,'source306Spec':spec,'bounded306Inventory':inventory},'有限独立向量与306差异.json':{'executionVectors':vectors,'commandFixedEscapeAmbiguity':choices,'sourceVsPhysicalNul':'algorithm supports escapedNUL; JSONB storage refuses; no original publicB mutation'},'物理四摘要与authorL交叉.json':{'peerPin':report['peerPin'],'results':peerResults,'actualDBRowsWritten':False,'original306CompatibilityProven':False},'分组有限自审结果.json':report}
for name,out in outputs.items():(P/name).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report['counts'],ensure_ascii=False))

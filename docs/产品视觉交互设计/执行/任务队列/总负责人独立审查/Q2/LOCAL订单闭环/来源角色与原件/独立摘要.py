import pathlib,json,hashlib,uuid
p=pathlib.Path(__file__).parent;d=json.loads(next(p.glob('独立真实19原件与两原B-R-*')).read_text());i=json.loads(next(p.glob('真实issuer与archive链-*')).read_text());cs=[]
def canonical(v):
 if isinstance(v,dict):return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canonical(v[k]) for k in sorted(v,key=lambda s:s.encode('utf-16-be')))+'}'
 if isinstance(v,list):return '['+','.join(canonical(x) for x in v)+']'
 return json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def sha(v):return hashlib.sha256(canonical(v).encode()).hexdigest()
def ck(n,b):cs.append({'name':n,'pass':b})
v=d['final'];ck('独立Python全文archive摘要',sha(v['archive']['preimage'])==v['archive']['contentDigest']);ck('issuer definition全正文',sha(i['registry']['definition'])==i['registry']['definitionDigest']);
for sr in v['schemaRows']:ck('真实登记Schema全文'+sr['name'],sha(sr['schema'])==sr['digest'])
for sr in i['registry']['schemaRows']:ck('源issuer Schema全文'+sr['name'],sha(sr['schema'])==sr['digest'])
for doc in v['documents']:ck('独立Python文档前像'+doc['kind'],sha(doc['content'])==doc['contentDigest'])
for r in v['records']:ck('独立完整请求SHA'+r['command'],sha(r['request'])==r['requestDigest'])
for c in v['archive']['preimage']['customerFiles']:ck('独立客户文件SHA'+c['id'],sha(c['content'])==c['contentDigest'])
result={'scope':'independent Python canonical, UTF16 key sorting, SHA256, no producer hash/codec called','pass':sum(c['pass'] for c in cs),'fail':sum(not c['pass'] for c in cs),'checks':cs}
f='独立摘要-'+str(uuid.uuid4())+'.json'
with (p/f).open('x') as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail']},ensure_ascii=False))

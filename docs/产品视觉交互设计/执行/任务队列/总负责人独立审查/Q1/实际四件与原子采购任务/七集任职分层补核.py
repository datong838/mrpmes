import pathlib,json,hashlib,uuid
p=pathlib.Path(__file__).parent;w=json.loads(next(p.glob('独立真实四件与提交-*')).read_text());o=w['prepared']['commonObservation'];checks=[]
def canonical(x):
 if isinstance(x,dict):return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canonical(x[k])for k in sorted(x))+'}'
 if isinstance(x,list):return '['+','.join(canonical(y)for y in x)+']'
 return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def h(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def ck(n,b):checks.append({'name':n,'pass':b})
for k,rows in o['sets'].items():
 base=[r for r in rows if r['sourceName']!='local_current_employment'];hd=o['sourceHeaders'][k];ck('实际七源层count/digest '+k,len(base)==hd['count']and h(base)==hd['digest'])
employment=[json.loads(r['rowBytes'])for r in o['sets']['organization']if r['sourceName']=='local_current_employment'];ck('独立追加任职层完整SHA',h(employment)==o['employmentRowSetDigest']);c=o['actorContext'];match=[r for r in employment if all(r[k]==v for k,v in c.items())];ck('当前五维任职唯一本人精确匹配',len(match)==1 and match[0]['id']==o['employmentAssignmentId']);ck('四件不同实际SchemaID',len({d['original']['contentSchemaRevisionId']for d in w['four']['originals'].values()})==4)
x={'scope':'correct organization oracle only: raw seven-set headers exclude explicitly appended employment rows; both hashes independently checked','corrects':'prior original-source test organization full-augmented vs raw header mismatch, not source/product defect','pass':sum(c['pass']for c in checks),'fail':sum(not c['pass']for c in checks),'checks':checks}
f='七集任职分层补核-'+str(uuid.uuid4())+'.json'
with(p/f).open('x')as h:json.dump(x,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':x['pass'],'fail':x['fail']}))

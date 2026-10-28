import pathlib,json,re,datetime,uuid,hashlib
p=pathlib.Path(__file__).parent;w=json.loads(next(p.glob('独立真实四件与提交-*')).read_text());c=json.loads((p/'原字节/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalPurchaseWriteCatalog.json').read_text());cs=[]
def ck(n,v):cs.append({'name':n,'pass':bool(v)})
for name,t in c['tables'].items():
 for i,row in enumerate(w['state']['rows'][name]):
  for col in t['definition']['columns']:
   k=col['name'];v=row[k];typ=col['type'];ok=True
   if v is None:ok=col['nullable']
   elif typ=='uuid':
    try:uuid.UUID(v)
    except:ok=False
   elif typ.startswith('varchar('):ok=isinstance(v,str)and len(v)<=int(re.search(r'\d+',typ)[0])
   elif typ in ['integer','smallint']:ok=type(v)==int and (-32768<=v<=32767 if typ=='smallint'else -2147483648<=v<=2147483647)
   elif typ=='bigint':ok=isinstance(v,str)and re.fullmatch(r'-?(?:0|[1-9][0-9]*)',v)and -9223372036854775808<=int(v)<=9223372036854775807
   elif typ=='boolean':ok=type(v)==bool
   elif typ in ['timestamptz','date']:
    try:datetime.datetime.fromisoformat(v.replace('Z','+00:00')) if typ=='timestamptz'else datetime.date.fromisoformat(v)
    except:ok=False
   elif typ=='bytea':ok=isinstance(v,str)and re.fullmatch(r'\\x(?:[0-9a-f]{2})*',v)
   elif typ=='text':ok=isinstance(v,str)
   elif typ=='jsonb':ok=isinstance(v,(dict,list,str,int,bool,float))
   else:ok=False
   ck(name+'/'+str(i)+'/'+k+'/'+typ,ok)
rows=w['state']['rows'];rid=rows['command_receipt'][0]['id'];ck('847→641',rows['command_execution_binding'][0]['receipt_id']==rid);ck('221→641',rows['command_receipt_snapshot'][0]['receipt_id']==rid)
for e in rows['business_state_event']:
 data=next(x for x in rows['business_state_event_data']if x['id']==e['id']);ck('event848849同父',data['subject_id']==e['subject_id']and data['sequence_no']==e['sequence_no']and data['receipt_id']==rid)
for ref in rows['domain_draft_reference']:ck('domain reference真实subject',any(s['id']==ref['subject_id']and s['subject_kind']==ref['target_kind']for s in rows['business_subject']))
result={'scope':'independent finite scalar type/length/nullable and selected installed-parent checks; not all SQL CHECK/FK/transaction acceptance','pass':sum(x['pass']for x in cs),'fail':sum(not x['pass']for x in cs),'checks':cs};f='原列类型与局部父链独立-'+str(uuid.uuid4())+'.json'
with(p/f).open('x')as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail'],'failed':[x for x in cs if not x['pass']]},ensure_ascii=False))

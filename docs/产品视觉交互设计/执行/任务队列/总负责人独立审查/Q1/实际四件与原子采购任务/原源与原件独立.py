import pathlib,json,hashlib,uuid,copy
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
r=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');o=pathlib.Path(__file__).parent;src=o/'原字节/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';w=json.loads(next(o.glob('独立真实四件与提交-*')).read_text());cat=json.loads((src/'coreLocalPurchaseWriteCatalog.json').read_text());roles=json.loads((src/'corePurchaseRoleCatalog.json').read_text());body=json.loads((src/'corePurchaseBodyCatalog.json').read_text());checks=[];sources={};nodes={}
def canonical(x):
 if isinstance(x,dict):return '{'+','.join(json.dumps(k,ensure_ascii=False)+':'+canonical(x[k]) for k in sorted(x))+'}'
 if isinstance(x,list):return '['+','.join(canonical(y)for y in x)+']'
 return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def sha(x):return hashlib.sha256((x if isinstance(x,bytes) else x.encode())).hexdigest()
def h(x):return sha(canonical(x))
def ck(n,b,d=None):checks.append({'name':n,'pass':bool(b),'detail':d})
def val(n,s,v,reg=None):
 es=[e.message for e in Draft202012Validator(s,registry=reg or Registry(),format_checker=FormatChecker()).iter_errors(v)];ck(n,not es,es[:5])
def source(path):
 b=(r/path).read_bytes();sources[path]=sha(b);return json.loads(b)
def node(d,p):
 for k in p.split('/')[1:]:d=d[int(k)]if isinstance(d,list)else d[k.replace('~1','/').replace('~0','~')]
 return d
model=source(cat['source']);ck('实际161全SHA',sources[cat['source']]==cat['modelSHA256']);cols=0
for name,t in cat['tables'].items():
 n=node(model,t['pointer']);nodes[cat['source']+'#'+t['pointer']]=n;ck('原表节点逐值 '+name,n==t['definition']);cols+=len(n['columns']);columns={c['name']:c for c in n['columns']}
 for idx,row in enumerate(w['state']['rows'][name]):
  ck('完整原列集 '+name+'/'+str(idx),set(row)==set(columns))
  for key,v in row.items():
   c=columns[key];typ=c['type'];ok=v is not None or c['nullable'];
   if v is not None and typ=='bigint':ok=isinstance(v,str) and v.lstrip('-').isdigit() and -9223372036854775808<=int(v)<=9223372036854775807
   ck('原型/空值 '+name+'/'+str(idx)+'/'+key,ok)
ck('16表183列',len(cat['tables'])==16 and cols==183,{'tables':len(cat['tables']),'columns':cols})
reg=Registry().with_resources((uri,Resource.from_contents(s))for uri,s in roles['resources'].items())
logical=w['prepared']['logicalRequest'];action=logical['action'];cmd=next(x for x in roles['commands']if x['action']==action)
for role,value in [('logical',logical),('response',w['result']['response'])]:val('实际LOCAL完整'+role,roles['resources'][cmd['roles'][role]],value,reg)
for row in w['state']['rows']['command_execution_binding']:
 val('实际transport完整原件',roles['resources'][cmd['roles']['transport']],row['transport_json'],reg);val('实际execution完整原件',roles['resources'][cmd['roles']['execution']],row['execution_json'],reg)
for row in w['state']['rows']['outbox_event']:val('实际event完整原件',roles['resources'][cmd['roles']['event']],row['payload'],reg)
for role,d in w['four']['originals'].items():
 val('实际四件独立Schema '+role,w['fourSchemas'][d['schemaCode']],d['body']);ck('四件body原SHA '+role,sha(d['bodyBytes'])==d['original']['contentDigest']);ck('四件payload原SHA '+role,sha(d['body']['canonicalPayloadBytes'])==d['body']['payloadDigest']);ck('四件plan绑定 '+role,d['body']['writePlanDigest']==h(w['prepared']))
ids=[d['original']['contentSchemaRevisionId']for d in w['four']['originals'].values()];ck('四不同实际SchemaID',len(set(ids))==4)
for code,s in roles['resources'].items():
 if code in [x['code']for x in roles['roleSchemas']]:ck('实际R14登记schemaDigest '+code,h(s)==next(x['schemaDigest']for x in roles['roleSchemas']if x['code']==code))
for k,rows in w['prepared']['commonObservation']['sets'].items():
 hdr=w['prepared']['commonObservation']['sourceHeaders'][k];ck('七集实际全数组/count/digest '+k,len(rows)==hdr['count']and h(rows)==hdr['digest']);
 for row in rows:ck('七集每原行bytesSHA '+k+'/'+row['sourceKey'],sha(row['rowBytes'])==row['rowDigest'])
for doc in w['state']['rows']['command_result_document']:
 dat=next(v for v in w['state']['rows']['command_result_document_data']if v['id']==doc['id']);b=bytes.fromhex(dat['body_bytes'][2:]);ck('真实bytes字节长BIGINT与SHA '+doc['role_code'],len(b)==int(doc['byte_size'])and sha(b)==doc['content_digest']);dr=next(v for v in w['state']['rows']['document_revision']if v['id']==doc['document_revision_id']);ck('真实104/105父 '+doc['role_code'],dr['sha256']==doc['content_digest']and int(dr['byte_size'])==len(b))
original=body['entries']['create'];bnode=node(source(original['pin']['path']),original['pin']['pointer']);nodes[original['pin']['path']+'#'+original['pin']['pointer']]=bnode;ck('准确475原B逐值',bnode==original['B']);val('实际原B未换来源',bnode,logical['originalBusiness'])
# Read exact original role nodes as ancestry, not assert LOCAL response equals global native R.
rolepath='docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/完整作者命令角色候选-修订2/准确原角色与物理注册表.json';ancestry=source(rolepath)
for a in ancestry['originalRoles']:
 if a['action']!='create':continue
 for role,pin in a['originalRolePins'].items():
  if not isinstance(pin,dict)or'path'not in pin or'pointer'not in pin:continue
  root=source(pin['path']);n=node(root,pin['pointer']);nodes[pin['path']+'#'+pin['pointer']]=n;ck('原native角色准确源pin '+role,sources[pin['path']]==pin['sha256'])
nodefile='实际所读完整原节点-'+str(uuid.uuid4())+'.json'
with(o/nodefile).open('x')as f:json.dump(nodes,f,ensure_ascii=False,indent=2)
result={'scope':'actual selected161 nodes and exact475/native role ancestry; standards for actual LOCAL four/L/R/E/event; not global/native qualification','pass':sum(c['pass']for c in checks),'fail':sum(not c['pass']for c in checks),'checks':checks,'sourcePins':sources,'nodeFile':nodefile,'correctsFirstHelperErrors':['BIGINT byte_size string compared as integer exactly, not number===string','seven sets are arrays, count/digest in sourceHeaders, not sets.rows'],'nativeQualification':False}
f='原源与原件独立-'+str(uuid.uuid4())+'.json'
with(o/f).open('x')as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail'],'failed':[c for c in checks if not c['pass']]},ensure_ascii=False,indent=2))

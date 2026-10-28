import pathlib,json,uuid,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
r=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');p=pathlib.Path(__file__).parent;src=p/'原字节/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';catalog=json.loads((src/'corePurchaseRoleCatalog.json').read_text());body=json.loads((src/'corePurchaseBodyCatalog.json').read_text());d=json.loads(next(p.glob('修订与CAS独立-*')).read_text());reg=Registry().with_resources((k,Resource.from_contents(v))for k,v in catalog['resources'].items());cmd=next(c for c in catalog['commands']if c['action']=='revise');checks=[]
def val(name,s,v):
 es=[e.message for e in Draft202012Validator(s,registry=reg,format_checker=FormatChecker()).iter_errors(v)];checks.append({'name':name,'pass':not es,'errors':es[:3]})
raw=(r/body['entries']['revise']['pin']['path']).read_bytes();n=json.loads(raw)
for k in body['entries']['revise']['pin']['pointer'].split('/')[1:]:n=n[k]
checks.append({'name':'准确475 revise原节点逐值与原SHA','pass':n==body['entries']['revise']['B']and hashlib.sha256(raw).hexdigest()==body['entries']['revise']['pin']['sha256']})
for i,rev in enumerate(d['revisions']):
 val('rev'+str(i+2)+'actual原B',n,rev['input']['originalBusiness']);val('rev'+str(i+2)+'LOCAL完整L',catalog['resources'][cmd['roles']['logical']],rev['input']);val('rev'+str(i+2)+'LOCAL完整R',catalog['resources'][cmd['roles']['response']],rev['response']['response'])
for i,row in enumerate(d['state']['rows']['command_execution_binding'][1:]):
 val('rev'+str(i+2)+'E',catalog['resources'][cmd['roles']['execution']],row['execution_json']);val('rev'+str(i+2)+'transport',catalog['resources'][cmd['roles']['transport']],row['transport_json'])
for i,row in enumerate(d['state']['rows']['outbox_event'][1:]):val('rev'+str(i+2)+'event',catalog['resources'][cmd['roles']['event']],row['payload'])
result={'scope':'independent standards on actual three revise B/L/R/E/transport/events only; no live rerun','pass':sum(c['pass']for c in checks),'fail':sum(not c['pass']for c in checks),'checks':checks};f='修订原B-R标准补核-'+str(uuid.uuid4())+'.json'
with(p/f).open('x')as h:json.dump(result,h,ensure_ascii=False,indent=2)
print(json.dumps({'file':f,'pass':result['pass'],'fail':result['fail']}))

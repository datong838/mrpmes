import pathlib,json,gzip,hashlib,subprocess,re
from jsonschema import Draft202012Validator,validators,FormatChecker,ValidationError
r=pathlib.Path(__file__).parent;raw=gzip.decompress((r/'all30-originals-before-actor-audit.json.gz').read_bytes());full=json.loads(raw);schemas={};commands={};images=[]
def walk(v):
 if isinstance(v,list):
  for x in v:walk(x)
 elif isinstance(v,dict):
  if 'schema_document'in v and isinstance(v.get('id'),str) and isinstance(v['schema_document'],dict):schemas[v['id']]=v
  if isinstance(v.get('command_code'),str) and isinstance(v.get('request_schema_id'),str) and isinstance(v.get('id'),str):commands.setdefault(v['command_code'],{})[v['id']]=v
  if all(k in v for k in ['canonicalRowBytes','rowDigest','table']):images.append(v)
  for x in v.values():walk(x)
walk(full)
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';bridge=subprocess.Popen([node,str(r/'node-pattern-bridge.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);cache={}
def pattern(v,p,x,s):
 if not isinstance(x,str):return
 k=(p,x)
 if k not in cache:
  bridge.stdin.write(json.dumps({'pattern':p,'value':x})+'\n');bridge.stdin.flush();cache[k]=json.loads(bridge.stdout.readline());assert cache[k]['ok'],cache[k]
 if not cache[k]['matched']:yield ValidationError('ECMA Unicode pattern mismatch')
V=validators.extend(Draft202012Validator,{'pattern':pattern});fc=FormatChecker();checks=[];missing=[]
for record in full['records']:
 ids=record.get('schemas')
 if not isinstance(ids,dict)or not all(k in ids for k in ['request','response','event']):
  candidates=list(commands.get(record['command'],{}).values());c=next((c for c in candidates if c['id']==record.get('commandRevisionId')),None)or(candidates[0]if len(candidates)==1 else None)
  ids={k:c[k+'_schema_id']for k in ['request','response','event']}if c else {}
 for role in ['request','response','event']:
  sid=ids.get(role);s=schemas.get(sid)
  if not s:missing.append({'command':record['command'],'key':record['key'],'role':role,'schemaId':sid});continue
  Draft202012Validator.check_schema(s['schema_document']);es=list(V(s['schema_document'],format_checker=fc).iter_errors(record[role]));checks.append({'command':record['command'],'key':record['key'],'role':role,'schemaId':sid,'valid':not es,'errors':[e.message for e in es][:5]})
bridge.terminate();nodes=json.loads((r/'05-actual161-nodes.json').read_text())['nodes'];rows=[];seen=set()
for e in images:
 key=(e['table'],e['rowDigest'])
 if key in seen:continue
 seen.add(key);b=e['canonicalRowBytes'].encode();a=json.loads(b);errors=[]
 if hashlib.sha256(b).hexdigest()!=e['rowDigest']:errors.append('row byte sha mismatch')
 table=nodes.get(e.get('modelPointer'));cols=table['columns']if table else[]
 if table and set(a)!={c['name']for c in cols}:errors.append('full column set mismatch')
 if table:
  for c in cols:
   v=a.get(c['name']);t=c['type']
   if v is None:
    if not c['nullable']and t!='jsonb':errors.append(c['name']+': SQL NULL ambiguity/non-null')
    continue
   if t=='uuid'and(not isinstance(v,str)or not fc.conforms(v,'uuid')):errors.append(c['name']+': uuid')
   if t=='bigint'and(not isinstance(v,str)or not re.fullmatch(r'-?(?:0|[1-9][0-9]*)',v)or not -2**63<=int(v)<2**63):errors.append(c['name']+': exact bigint string')
   if t in ['integer','smallint']and(type(v)is not int):errors.append(c['name']+': integer')
   if t=='boolean'and type(v)is not bool:errors.append(c['name']+': boolean')
   if t=='timestamptz'and(not isinstance(v,str)or not fc.conforms(v,'date-time')):errors.append(c['name']+': timestamp')
   if t=='date'and(not isinstance(v,str)or not fc.conforms(v,'date')):errors.append(c['name']+': date')
   if t.startswith('varchar(')and(not isinstance(v,str)or len(v)>int(t[8:-1])):errors.append(c['name']+': text/codepoint budget')
 rows.append({'table':e['table'],'modelPointer':e.get('modelPointer'),'digest':e['rowDigest'],'schemaFieldsChecked':bool(table),'valid':not errors,'errors':errors})
result={'rawReadBytes':len(raw),'rawReadSHA':hashlib.sha256(raw).hexdigest(),'recordsReadCompletely':len(full['records']),'schemasDiscovered':len(schemas),'standardBRAndEvent':checks,'schemaNotResolvedInThisTraversal':missing,'uniquePhysicalRowImages':rows,'ECMAPatternUniqueCalls':len(cache),'scope':'Actual first new-world original30 read in full. jsonschema2020-12+NodeECMA; physical field/type/hash only, not SQL CHECK/FK/current authorization. Missing schema deliberately not green.'};(r/'10-independent-standard-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'B_RE':len(checks),'valid':sum(c['valid']for c in checks),'missing':len(missing),'rows':len(rows),'rowValid':sum(c['valid']for c in rows),'rowFailures':[c for c in rows if not c['valid']][:4]}));

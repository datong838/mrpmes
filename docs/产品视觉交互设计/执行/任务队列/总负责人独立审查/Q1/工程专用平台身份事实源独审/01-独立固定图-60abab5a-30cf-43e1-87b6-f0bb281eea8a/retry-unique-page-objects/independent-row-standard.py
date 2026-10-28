from pathlib import Path
import json,re,hashlib,subprocess
from jsonschema import Draft202012Validator,FormatChecker,validators,exceptions
H=Path(__file__).parent;bindings=json.loads((H/'bindings-complete.json').read_text());catPath=Path(next(x['frozen'] for x in bindings if x['canonical'].endswith('/coreLocalAuthorityIdentityCatalog.json')));cat=json.loads(catPath.read_text());a=json.loads((H/'02-independent-actual-results.json').read_text())['artifacts'];root=Path('/Users/ddt/work/projects/aiagent/mrpmes');sha=lambda x:hashlib.sha256(x).hexdigest()
modelPath=root/next(p for p in cat['sourcePins'] if p.endswith('/model-proposal.json'));b=modelPath.read_bytes();assert sha(b)==cat['sourcePins'][str(modelPath.relative_to(root))];model=json.loads(b);nodes=[]
for name,t in cat['tables'].items():
 ptr=t['pointer'];i=int(ptr.rsplit('/',1)[1]);actual=model['tables'][i];assert actual==t['definition'];nodes.append({'pointer':ptr,'actualDefinition':actual})
with (H/'04-actual-eight-model-nodes.json').open('x') as f:json.dump({'modelPath':str(modelPath),'modelSHA256':sha(b),'nodes':nodes},f,ensure_ascii=False,indent=2);f.write('\n')
prov=[]
for p,h in cat['sourcePins'].items():prov.append({'path':p,'expected':h,'actual':sha((root/p).read_bytes()),'match':sha((root/p).read_bytes())==h})
def bigint_pattern():
 m='9223372036854775807';terms=['[1-9][0-9]{0,17}']
 for i,ch in enumerate(m):
  lo=1 if i==0 else 0;hi=int(ch)-1
  if hi>=lo:terms.append(m[:i]+(str(lo) if lo==hi else '['+str(lo)+'-'+str(hi)+']')+('[0-9]{'+str(len(m)-i-1)+'}' if len(m)-i-1 else ''))
 terms.append(m);return '^(?:'+'|'.join(terms)+')$'
def shape(c):
 t=c['type'];s={'type':'string'}
 if t=='uuid':s['format']='uuid'
 elif t=='bigint':s['pattern']=bigint_pattern()
 elif t=='integer':s={'type':'integer','minimum':-2147483648,'maximum':2147483647}
 elif t=='timestamptz':s.update({'format':'date-time','pattern':r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z$'})
 elif t=='date':s['format']='date'
 elif t=='numeric(20,4)':s['pattern']=r'^-?(?:0|[1-9][0-9]{0,15})(?:\.[0-9]{1,4})?$'
 elif t=='text':pass
 elif (m:=re.fullmatch(r'(var)?char\(([0-9]+)\)',t)):
  s['maxLength']=int(m[2])
  if not m[1]:s['minLength']=int(m[2])
 else:raise ValueError('unsupported exact physical type '+t)
 return {'anyOf':[s,{'type':'null'}]} if c['nullable'] else s
schemas={}
for name,t in cat['tables'].items():
 d=t['definition'];props={c['name']:shape(c) for c in d['columns']};s={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:independent:platform-identity-row:'+name,'type':'object','additionalProperties':False,'properties':props,'required':list(props)};Draft202012Validator.check_schema(s);schemas[name]=s
bridgeSrc=root/'docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u6267\u884c/\u4efb\u52a1\u961f\u5217/Q1/\u6a21\u57575/P21.05-\u91c7\u8d2dcore\u6cbb\u7406/\u9694\u79bb\u6807\u51c6Schema\u5de5\u5177/node-pattern-bridge.mjs';assert sha(bridgeSrc.read_bytes())=='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23';bridge=H/'node-pattern-bridge.fixed.mjs';bridge.open('xb').write(bridgeSrc.read_bytes());proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,p,i,s):
 if not isinstance(i,str):return
 proc.stdin.write(json.dumps({'pattern':p,'value':i})+'\n');proc.stdin.flush();r=json.loads(proc.stdout.readline())
 if not r['ok'] or not r['matched']:yield exceptions.ValidationError('ECMA Unicode mismatch')
C=validators.extend(Draft202012Validator,{'pattern':pattern});checks=[];fc=FormatChecker(formats=['uuid','date','date-time'])
for row in a['observation']['rows']:
 errors=[{'path':list(e.path),'message':e.message} for e in C(schemas[row['table']],format_checker=fc).iter_errors(row['row'])];checks.append({'table':row['table'],'id':row['row']['id'],'valid':not errors,'errors':errors})
proc.stdin.close();proc.wait(timeout=10);assert all(x['valid'] for x in checks)
tables={n:[x['row'] for x in a['observation']['rows'] if x['table']==n] for n in cat['tables']};fks=[]
def equal(table,c,x,y):
 typ=next(v['type'] for v in cat['tables'][table]['definition']['columns'] if v['name']==c);return str(x).lower()==str(y).lower() if typ=='uuid' else x==y
for name,rs in tables.items():
 d=cat['tables'][name]['definition']
 for cs in [d['primary_key'],*d['unique']]:
  for i,row in enumerate(rs):
   if any(row[c] is None for c in cs):continue
   assert not any(all(equal(name,c,row[c],other[c]) for c in cs) for other in rs[:i])
 for row in rs:
  for fk in d['foreign_keys']:
   if any(row[c] is None for c in fk['columns']):continue
   matches=[p for p in tables[fk['target']] if all(equal(name,c,row[c],p[target]) for c,target in zip(fk['columns'],fk['target_columns']))];assert len(matches)==1;fks.append({'table':name,'rowId':row['id'],'columns':fk['columns'],'target':fk['target'],'matchedExactlyOne':True})
with (H/'05-independent-row-standard-and-FK.json').open('x') as f:json.dump({'engine':'jsonschema Draft202012 + explicit FormatChecker + pinned Node ECMA u patterns','schemas':schemas,'rowChecks':checks,'internalNonNullFKs':fks,'nativeSourcePins':prov,'all13RowsValid':True,'all8CatalogDefinitionsEqualActualModel':True,'scope':'test-derived physical row representation schemas, NOT issued contract Schema/SQL/CHECK execution/enterprise row qualification'},f,ensure_ascii=False,indent=2);f.write('\n')
print('rows',len(checks),'FK',len(fks),'sourcePins',all(x['match'] for x in prov))

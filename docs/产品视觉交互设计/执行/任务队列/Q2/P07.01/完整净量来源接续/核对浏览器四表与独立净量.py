"""Exact captured column schemas + local frame hash + independent Decimal sums.
Expected malformed input fixtures remain failures, not green business sources.
No external FK/receipt/approval/source completeness or native command is issued.
"""
from pathlib import Path
from decimal import Decimal,getcontext
import hashlib,json,re
from jsonschema import Draft202012Validator,FormatChecker
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file())
cat=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand/demandNetLedgerCatalog.json').read_text());assert hashlib.sha256((R/cat['source']).read_bytes()).hexdigest()==cat['sha256']
getcontext().prec=80
def basic(c):
 t=c['type']
 if t=='uuid':s={'type':'string','format':'uuid'}
 elif t=='bigint':s={'type':'string','pattern':r'^-?(?:0|[1-9][0-9]{0,18})$'}
 elif t=='timestamptz':s={'type':'string','format':'date-time','pattern':r'(Z|[+-][0-9]{2}:[0-9]{2})$'}
 elif t=='numeric(20,6)':s={'type':'string','pattern':r'^-?(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$'}
 elif t=='integer':s={'type':'integer','minimum':-2147483648,'maximum':2147483647}
 elif t=='text':s={'type':'string'}
 elif t.startswith('varchar('):s={'type':'string','maxLength':int(re.search(r'\d+',t).group())}
 else:raise AssertionError(t)
 return {'anyOf':[s,{'type':'null'}]}if c['nullable']else s
schemas={}
for name,p in cat['tables'].items():
 d=p['definition'];s={'type':'object','additionalProperties':False,'properties':{c['name']:basic(c)for c in d['columns']},'required':[c['name']for c in d['columns']]}
 if name=='demand_conversion':
  keys=['demand_revision_id','effective_at','command_receipt_id'];s['allOf']=[{'oneOf':[{'properties':{k:{'type':'null'}for k in keys}},{'properties':{k:{'type':'string'}for k in keys}}]}]
 schemas[name]=s
results=[];hashes={};total_rows=0;expected_invalid=[]
for path in sorted(H.glob('浏览器最终*.json')):
 data=json.loads(path.read_text())
 if not isinstance(data,dict)or not all(k in data for k in ['frame','frameDigest','result']):continue
 f=data['frame'];r=data['result'];encoded=json.dumps(f,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode();assert hashlib.sha256(encoded).hexdigest()==data['frameDigest'];errors=[];count=0
 for name,schema in schemas.items():
  rows=f['tables'].get(name)
  if rows is None:assert f['coverage'][name]['captured']is False;continue
  for row in rows:
   count+=1;errors.extend({'table':name,'path':list(e.path),'message':e.message}for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(row))
   for c in cat['tables'][name]['definition']['columns']:
    value=row.get(c['name'])
    if c['type']=='bigint'and value is not None:assert -(2**63)<=int(value)<=2**63-1
  d=cat['tables'][name]['definition']
  for keys in [d['primary_key'],*d['unique']]:
   seen=set()
   for row in rows:
    if any(row[k]is None for k in keys):continue
    values=tuple(row[k].lower()if next(c for c in d['columns']if c['name']==k)['type']=='uuid'else row[k]for k in keys)
    if values in seen:errors.append({'table':name,'path':keys,'message':'duplicate declared unique key'})
    seen.add(values)
 if errors:assert r['state']=='failed';expected_invalid.append(path.name)
 if r['state']=='incomplete':assert r['totals']is None
 if r['totals']is not None:
  assert all(c['complete']for c in f['coverage'].values());root=f['tables']['demand_request'][0];cur=next(x for x in f['tables']['demand_request_revision']if x['id']==root['current_revision_id']);legs=f['tables']['demand_conversion'];close=f['tables']['demand_closure_movement'];z=Decimal(0)
  q=Decimal(cur['quantity']);fw=sum((Decimal(x['quantity'])for x in legs if x['reverses_id']is None),z);rv=sum((Decimal(x['quantity'])for x in legs if x['reverses_id']is not None),z);cl=sum((Decimal(x['quantity'])for x in close if x['kind']=='close'),z);ro=sum((Decimal(x['quantity'])for x in close if x['kind']=='reopen'),z)
  values={'original':q,'forward':fw,'reverse':rv,'netConverted':fw-rv,'closed':cl,'reopened':ro,'netClosed':cl-ro,'remaining':q-fw+rv-cl+ro};assert {k:format(v,'.6f')for k,v in values.items()}==r['totals']
 assert r['canConvert']is False and r['availableToConvert']is None and r['sourceCompleteForBusiness']is False
 assert f['qualification']['approvedDemand']is False and f['qualification']['formalReceipts']is False
 hashes[path.name]=hashlib.sha256(path.read_bytes()).hexdigest();total_rows+=count;results.append({'file':path.name,'state':r['state'],'rowsStructurallyChecked':count,'knownInputErrors':errors,'remaining':r['totals']['remaining']if r['totals']else None})
for a,b in [('浏览器最终-many_rows-完整四表读取.json','浏览器最终504腿重读全量.json'),('浏览器最终-many_rows-完整四表读取.json','浏览器最终504腿撤读恢复后重读.json'),('浏览器最终-normal-完整四表读取.json','浏览器最终normal补全关闭后重读.json'),('浏览器最终-exact_zero-完整四表读取.json','浏览器最终-zero试算后固定原文.json')]:assert (H/a).read_bytes()==(H/b).read_bytes()
for b in ['浏览器最终修复后504腿补全.json','浏览器最终修复后504腿撤读恢复重读.json']:
 assert (H/'浏览器最终修复后-many_rows-完整四表读取.json').read_bytes()==(H/b).read_bytes()
final_matrix=json.loads((H/'最终修复后浏览器十五样张结果矩阵.json').read_text());assert len(final_matrix)==15 and all(x['canConvert']is False for x in final_matrix)
matrix=json.loads((H/'最终浏览器十四样张结果矩阵.json').read_text());assert len(matrix)==14 and all(x['canConvert']is False for x in matrix)
out={'scope':'captured local source column shapes/declared keys, frame SHA and independent Decimal arithmetic only; no full SQL/FK/receipt authority or formal conversion','fixtureCount':len(results),'capturedRowsChecked':total_rows,'schemaCount':len(schemas),'expectedMalformedFixtures':expected_invalid,'fullOriginalsAfterRereadRestoreAndPreviewExact':True,'allFrameHashesMatch':True,'allNumericDiagnosticsIndependentlyMatch':True,'historicalBrowserScenarioCount':len(matrix),'finalBrowserScenarioCount':len(final_matrix),'finalModelSha256':'7d9361d6875c522df80aeacce5cab2253bcbc3e1e0de64069f3127c34128c524','files':results,'fileSha256':hashes}
(H/'当前四表原件与独立Decimal复算.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print('PASS',len(results),'captured frames;',total_rows,'row projections;14 historical +15 final UI scenarios;expected invalid inputs retained;',len(expected_invalid),'malformed fixtures')

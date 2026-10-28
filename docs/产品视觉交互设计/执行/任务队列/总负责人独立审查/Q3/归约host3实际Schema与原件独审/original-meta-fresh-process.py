from pathlib import Path
import json
from jsonschema import Draft202012Validator
H=Path(__file__).parent;P=H/'01-\u5c01\u5b58\u8f93\u5165';resources={}
for f in sorted(P.glob('schema-body*.json')):
 s=json.loads(f.read_text())
 for uri,v in {**s.get('closure',{}),s['schemaUri']:s['schema']}.items():
  assert uri not in resources or resources[uri]==v
  resources[uri]=v
results=[]
for uri,s in resources.items():
 try:Draft202012Validator.check_schema(s);results.append({'uri':uri,'valid':True})
 except Exception as e:results.append({'uri':uri,'valid':False,'error':str(e)})
with (H/'11-original-meta-fresh-process-results.json').open('x') as f:json.dump({'scope':'fresh Python process, no Node extensions or dialect registration, unextended original jsonschema Draft202012Validator.check_schema','count':len(results),'allValid':all(x['valid'] for x in results),'results':results,'clarification':'05/06 originalEngineMeta called base-class API after process-local dialect mapping; use this separate process as exact unextended-original-meta evidence'},f,ensure_ascii=False,indent=2);f.write('\n')
print('fresh unextended meta',len(results),all(x['valid'] for x in results))

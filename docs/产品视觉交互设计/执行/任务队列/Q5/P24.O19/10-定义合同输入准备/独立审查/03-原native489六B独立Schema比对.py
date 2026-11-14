# coding: utf-8
import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
p=Path(__file__).parent;d=json.loads((p/'02-六原生B输入有界独立探针.actual.json').read_text());checks=[]
for c in d['checks']:
 if not c['rawNativeComparison']:continue
 errors=sorted(Draft202012Validator(d['selectedSchemas'][c['command']],format_checker=FormatChecker()).iter_errors(c['input']),key=lambda e:str(list(e.path)))
 accepted=not errors
 checks.append({'name':c['name'],'command':c['command'],'nativeSchemaAccept':accepted,'candidateAccept':c['accepted'],'candidatePass':c['pass'],'errors':[{'path':list(e.path),'validator':e.validator,'message':e.message} for e in errors]})
unsafe=[x for x in checks if x['candidateAccept'] and not x['nativeSchemaAccept']]
stricter=[{k:v for k,v in x.items() if k!='errors'} for x in checks if x['nativeSchemaAccept'] and not x['candidateAccept']]
r={'scope':'Independent original native489 B schemas only, with date/uuid format checks. Additional selected516 strict termination, duplicate-code and scale<=precision are expected to reject some schema-only-valid shapes. No UUID sample is a real parent or approval.','jsonInputCases':len(checks),'candidateAcceptButNativeInvalid':unsafe,'nativeAcceptButCandidateStricter':stricter,'checks':checks,'schemaSourcePins':d['sourcePins']}
(p/'04-原native489六B独立Schema比对.actual.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
print(json.dumps({'compared':len(checks),'unsafeAcceptCount':len(unsafe),'stricterCases':stricter},ensure_ascii=False,indent=2))
assert not unsafe

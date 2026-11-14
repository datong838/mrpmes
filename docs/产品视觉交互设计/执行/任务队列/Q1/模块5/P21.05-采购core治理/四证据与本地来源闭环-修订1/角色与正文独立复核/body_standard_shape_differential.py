# coding: utf-8
from pathlib import Path
import hashlib, importlib.metadata, json, subprocess, sys
from jsonschema import validators, FormatChecker, exceptions
from referencing import Registry

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').exists())
input_path = Path(sys.argv[1]).resolve()
assert input_path.parent == HERE, 'only this independent evidence directory'
data = json.loads(input_path.read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
node = '/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
bridge_path = ROOT / 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs'
bridge = subprocess.Popen([node, str(bridge_path)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)

def pattern(validator, rule, instance, schema):
    if type(instance) is not str:
        return
    bridge.stdin.write(json.dumps({'pattern': rule, 'value': instance}) + '\n')
    bridge.stdin.flush()
    answer = json.loads(bridge.stdout.readline())
    assert answer['ok'], answer
    if not answer['matched']:
        yield exceptions.ValidationError('Node ECMA pattern mismatch')

cls = validators.extend(validators.Draft202012Validator, {'pattern': pattern})
validators.validates('https://json-schema.org/draft/2020-12/schema')(cls)
formats = FormatChecker(formats=['uuid', 'date', 'date-time'])
retrievals = []

def deny(uri):
    retrievals.append(uri)
    raise ValueError('implicit retrieve denied')

registry = Registry(retrieve=deny)
meta = []
for code, schema in data['actualBodySchemas'].items():
    assert schema['$schema'] == 'https://json-schema.org/draft/2020-12/schema'
    cls.check_schema(schema, format_checker=formats)
    meta.append({'schemaCode': code, 'actualRuntimeDialect': schema['$schema'], 'checkSchema': True})
cases = []
try:
    for case in data['shapeCases']:
        errors = list(cls(data['actualBodySchemas'][case['schemaCode']], registry=registry, format_checker=formats).iter_errors(case['value']))
        valid = not errors
        cases.append({'role': case['role'], 'name': case['name'], 'schemaCode': case['schemaCode'],
                      'finiteShapeValid': case['finiteShapeValid'], 'standardShapeValid': valid,
                      'matched': valid == case['finiteShapeValid'],
                      'errors': [{'path': list(e.path), 'schemaPath': list(e.schema_path), 'message': e.message[:200]} for e in errors[:2]]})
finally:
    bridge.stdin.close()
    assert bridge.wait() == 0
assert not retrievals
report = {'scope': 'Four exact runtime body Schema shape differential only; raw/current-IAM semantics, completeness, private capture/issuer and final writer qualification are separate',
          'inputFile': input_path.name, 'inputSHA256': sha(input_path), 'capturedSourcePins': data['sourcePins'],
          'scriptSHA256': sha(Path(__file__)), 'nodePatternBridgeSHA256': sha(bridge_path),
          'toolVersions': {name: importlib.metadata.version(name) for name in ['jsonschema', 'referencing', 'rfc3339-validator', 'six']},
          'nodeVersion': subprocess.check_output([node, '--version'], text=True).strip(),
          'standardEngine': 'jsonschema4.26 Draft2020-12 with explicit same-dialect child validator registration and Node ECMA pattern extension; not original Python-regex compliance',
          'formatDomain': ['uuid', 'date', 'date-time'], 'resources': meta, 'implicitRetrieveAttempts': retrievals,
          'cases': cases, 'matched': sum(c['matched'] for c in cases), 'red': sum(not c['matched'] for c in cases)}
text = json.dumps(report, ensure_ascii=False, indent=2) + '\n'
output = HERE / (input_path.stem + '-standard-shape.json')
if '--check' in sys.argv:
    assert output.read_text() == text
else:
    with output.open('x') as handle:
        handle.write(text)
print(json.dumps({'input': input_path.name, 'output': output.name, 'cases': len(cases), 'matched': report['matched'], 'red': report['red'],
                  'redNames': [c['role'] + ': ' + c['name'] for c in cases if not c['matched']]}, ensure_ascii=False))

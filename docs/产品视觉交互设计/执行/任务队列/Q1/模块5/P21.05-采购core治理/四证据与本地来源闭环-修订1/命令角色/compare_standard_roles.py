# coding: utf-8
"""Compare finite JS runtime cases with the existing isolated standard engine."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from jsonschema import validators, exceptions, FormatChecker
from referencing import Registry, Resource

here = Path(__file__).resolve().parent
root = next(p for p in here.parents if (p / 'HANDOFF.md').is_file())
catalog_path = root / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseRoleCatalog.json'
catalog = json.loads(catalog_path.read_text())
case_path = here / sys.argv[1]
data = json.loads(case_path.read_text())
runtime_path = root / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js'
sha = lambda b: hashlib.sha256(b).hexdigest()
assert sha(runtime_path.read_bytes()) == data['runtimeCodeSHA256'], 'runtime changed after case run'
bridge_path = here.parent.parent / '隔离标准Schema工具/node-pattern-bridge.mjs'
assert sha(bridge_path.read_bytes()) == '61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23'
bridge = subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node', str(bridge_path)],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)


def pattern(validator, regex, value, schema):
    if not isinstance(value, str):
        return
    bridge.stdin.write(json.dumps({'pattern': regex, 'value': value}) + '\n')
    bridge.stdin.flush()
    result = json.loads(bridge.stdout.readline())
    assert result['ok'], result
    if not result['matched']:
        yield exceptions.ValidationError('real Node ECMA Unicode pattern mismatch')


cls = validators.extend(validators.Draft202012Validator, {'pattern': pattern})
validators.validates('https://json-schema.org/draft/2020-12/schema')(cls)
fc = FormatChecker(formats=['uuid', 'date', 'date-time'])
registry = Registry().with_resources((uri, Resource.from_contents(schema)) for uri, schema in catalog['resources'].items())
for schema in catalog['resources'].values():
    assert schema['$schema'] == 'https://json-schema.org/draft/2020-12/schema'
    cls.check_schema(schema, format_checker=fc)
results = []
try:
    for case in data['cases']:
        schema = catalog['resources'].get(case['schemaCode'])
        errors = list(cls(schema, registry=registry, format_checker=fc).iter_errors(case['input'])) if schema is not None else ['unregistered_schema']
        standard_valid = not errors
        assert standard_valid is case['expectedShapeValid'], (case['name'], [str(e)[:300] for e in errors[:2]])
        assert (case['runtimeResult']['status'] == 'shape_valid') is standard_valid
        results.append({'name': case['name'], 'standardShapeValid': standard_valid, 'runtimeMatched': True})
finally:
    bridge.stdin.close()
    assert bridge.wait() == 0
output = {'scope': 'standard/runtime agreement for supplied finite shape cases, not business source or writer qualification',
          'caseFile': case_path.name, 'caseFileSHA256': sha(case_path.read_bytes()),
          'catalogSHA256': sha(catalog_path.read_bytes()), 'runtimeCodeSHA256': data['runtimeCodeSHA256'],
          'resourcesChecked': len(catalog['resources']), 'allRootRoleCount': 14,
          'results': results, 'caseCount': len(results), 'fullSourceOrIssuerAuthorized': False}
target = here / ('standard-role-comparison-' + data['runId'] + '.json')
target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'caseCount': len(results), 'standardMatched': True, 'output': target.name}))

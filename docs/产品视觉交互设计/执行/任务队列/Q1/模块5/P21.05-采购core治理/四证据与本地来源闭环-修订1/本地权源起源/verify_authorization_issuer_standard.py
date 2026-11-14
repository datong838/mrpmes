from pathlib import Path
import json
import hashlib
import sys
import uuid
from jsonschema import Draft202012Validator, FormatChecker

source = Path(sys.argv[1]).resolve()
actual = json.loads(source.read_text())
schema = actual['schema']
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())
body = actual['artifacts']['normal']['current']['body']
validator.validate(body)
checks = [{'name': 'standard2020-12 metaschema and actual issued body', 'passed': True}]
for field in schema['required']:
    changed = dict(body)
    del changed[field]
    assert list(validator.iter_errors(changed))
    checks.append({'name': 'missing required ' + field, 'passed': True})
for field, value in [('extra', True), ('productionExecutionAuthorized', True), ('nativeBindingSatisfied', True),
                     ('issuedAt', '2026-02-30T00:00:00.000001Z'), ('issuerId', 'fake'), ('validUntil', '2026-10-28T05:00:10.1Z')]:
    changed = dict(body)
    changed[field] = value
    assert list(validator.iter_errors(changed))
    checks.append({'name': 'invalid ' + field + ' rejected', 'passed': True})
output = source.parent / ('authorization-issuer-standard-' + str(uuid.uuid4()) + '.json')
with output.open('x') as target:
    json.dump({'source': str(source), 'sourceSHA256': hashlib.sha256(source.read_bytes()).hexdigest(),
               'engine': 'jsonschema Draft202012Validator with FormatChecker', 'checks': checks,
               'scope': 'metaschema and actual body shape; not source or authorization semantic qualification'}, target, ensure_ascii=False, indent=2)
print(json.dumps({'checks': len(checks), 'output': str(output)}))

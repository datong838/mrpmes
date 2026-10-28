"""Actual registered LOCAL route bytes, checked with a separate schema engine."""
import datetime
import hashlib
import importlib.metadata
import json
from pathlib import Path
import re
import sys
import uuid

from jsonschema import Draft202012Validator, FormatChecker

source = Path(sys.argv[1]).resolve()
artifact = json.loads(source.read_text())
publication = artifact['publication']
checker = FormatChecker()

@checker.checks('utc6')
def utc6(value):
    if not isinstance(value, str):
        return True
    if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z', value):
        return False
    try:
        datetime.datetime.strptime(value, '%Y-%m-%dT%H:%M:%S.%fZ')
        return True
    except ValueError:
        return False

schemas = {}
records = []
for registration in publication['schemaRegistrations']:
    body = json.loads(registration['bytes'])
    assert hashlib.sha256(registration['bytes'].encode()).hexdigest() == registration['digest']
    Draft202012Validator.check_schema(body)
    schemas[registration['id']] = body
    records.append({'check': 'registered exact schema metaschema', 'schemaId': registration['id'], 'passed': True})

body_schema = next(s for s in schemas.values() if s['$id'].endswith(':body:1'))
Draft202012Validator(body_schema, format_checker=checker).validate(publication['route']['body'])
records.append({'check': 'actual full route body', 'passed': True})
for evaluation in publication['evaluations']:
    for direction in ('input', 'output'):
        value = json.loads(evaluation[direction + 'Bytes'])
        schema = schemas[evaluation[direction + 'SchemaId']]
        Draft202012Validator(schema, format_checker=checker).validate(value)
        records.append({'check': 'actual evaluation ' + direction, 'kind': evaluation['kind'], 'passed': True})

# Independent shape negatives; semantic person/Scope/lifecycle checks are not
# claimed as JSON Schema responsibilities.
for name, mutate in [
    ('unknown body field', lambda b: b.update({'approved': True})),
    ('future role instead of designated owner', lambda b: b['nodes'][0].update({'approverRoleId': str(uuid.uuid4())})),
    ('SQL condition', lambda b: b['nodes'][0].update({'condition': {'kind': 'sql', 'text': 'select true'}})),
    ('extra ordinary capability', lambda b: b['scope']['authorCapabilities'].append('purchase.submit')),
]:
    body = json.loads(json.dumps(publication['route']['body']))
    mutate(body)
    assert list(Draft202012Validator(body_schema, format_checker=checker).iter_errors(body)), name
    records.append({'check': name, 'expected': 'schema rejects', 'passed': True})

output = {'scope': 'registered local route and three evaluation IO schemas only',
          'engine': 'jsonschema ' + importlib.metadata.version('jsonschema'),
          'customFormat': 'utc6 calendar + six fraction digits; declared LOCAL format',
          'inputSHA256': hashlib.sha256(source.read_bytes()).hexdigest(),
          'routeSourceSHA256': artifact['routeSourceSHA256'], 'checks': records,
          'native161SchemaIssued': False, 'auth416GenesisExecuted': False}
path = source.parent / ('genesis-route-standard-' + str(uuid.uuid4()) + '.json')
path.write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'checks': len(records), 'outputPath': str(path)}))

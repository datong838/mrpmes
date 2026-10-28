import hashlib
import json
from pathlib import Path
import sys
import uuid
from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource

artifact_path = Path(sys.argv[1]).resolve()
x = json.loads(artifact_path.read_text())
here = Path(__file__).resolve().parent
material = here / '安装材料与父图'
resources = dict(json.loads((material / 'exact-material-sources.json').read_text())['schemas'])
canonical = lambda v: json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
digest = lambda v: hashlib.sha256(canonical(v).encode()).hexdigest()
checks = []
for path in (material / '显式LOCAL目标材料').glob('record-*.schema.json'):
    schema = json.loads(path.read_text())
    kind = path.name[len('record-'):-len('.schema.json')]
    assert digest(schema) == x['targetRecordSchemaDigests'][kind], kind
    Draft202012Validator.check_schema(schema)
    resources[schema['$id']] = schema

registry = Registry().with_resources((key, Resource.from_contents(schema)) for key, schema in resources.items())
for row in x['targetPublication']['records']:
    uri = 'urn:mrpmes:local:authority-target-record:' + row['carrierKind'] + ':1'
    validator = Draft202012Validator(resources[uri], registry=registry, format_checker=FormatChecker())
    validator.validate(row)
    assert list(validator.iter_errors(dict(row, unexpected=True)))
    checks.append({'kind': row['carrierKind'], 'id': row['id'], 'shape': True, 'extraRejected': True})

objects = x['actualInputObjects']
registered = {}
for registration in objects['schemaRegistrations']:
    schema = json.loads(registration['schemaDocumentBytes'])
    assert digest(schema) == registration['schemaDigest']
    Draft202012Validator.check_schema(schema)
    resources[schema['$id']] = schema
    registered[registration['id']] = schema
registry = Registry().with_resources((key, Resource.from_contents(schema)) for key, schema in resources.items())
document_checks = []
for document in objects['documents']:
    assert hashlib.sha256(document['bytes'].encode()).hexdigest() == document['sha256']
    value = json.loads(document['bytes'])
    Draft202012Validator(registered[document['schemaRevisionId']], registry=registry, format_checker=FormatChecker()).validate(value)
    if value.get('schemaVersion') == 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1':
        assert hashlib.sha256(value['payloadBytes'].encode()).hexdigest() == value['payloadSHA256']
    document_checks.append({'id': document['revisionId'], 'schemaRevisionId': document['schemaRevisionId'], 'valid': True})

result = {'scope': 'actual local target records and all actual input originals, exact schema pins; not complete IAM qualification',
          'inputSHA256': hashlib.sha256(artifact_path.read_bytes()).hexdigest(), 'checks': checks,
          'documentChecks': document_checks, 'actualRouteIntegrated': True,
          'completeCurrentIAMQualified': False, 'nativeBindingSatisfied': False}
output = here / ('actual-targets-standard-' + str(uuid.uuid4()) + '.json')
output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'recordChecks': len(checks), 'documentChecks': len(document_checks), 'outputPath': str(output)}))

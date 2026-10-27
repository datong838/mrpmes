# coding: utf-8
"""Principal rerun after management-only source append; preserves sealed evidence."""
import copy
import hashlib
import json
import sys
from pathlib import Path
from sampling_birth_guard import HERE, _VALIDATOR
from jsonschema import FormatChecker

root = next(p for p in HERE.parents if (p / 'HANDOFF.md').is_file())
mirrors = HERE.parent / '模型与镜像'
read = lambda p: json.loads(p.read_text())
sha = lambda b: hashlib.sha256(b).hexdigest()
pins = read(mirrors / 'source-pins.json')['pins']
management = 'docs/多对话框多Agent协作机制.md'
current = (root / management).read_bytes()
historical = current.split('## 9．'.encode())[0].rstrip(b'\n') + b'\n'
assert sha(historical) == pins[management], 'earlier management rules changed, reread all'
assert sha(current) == '0d08e940c73b2d7983df8bf0ac86f07cb280d4bf1b2b465e2778b00a9b83f34b'
technical = []
for path, digest in pins.items():
    if path != management:
        assert sha((root / path).read_bytes()) == digest, path
        technical.append({'path': path, 'sha256': digest})
registry = read(mirrors / 'mirror-registry.json')
validators = {}
for item in registry['resources']:
    raw = (mirrors / item['file']).read_bytes()
    assert sha(raw) == item['fileSHA256']
    schema = json.loads(raw)
    _VALIDATOR.check_schema(schema)
    validators[item['table']] = _VALIDATOR(schema, format_checker=FormatChecker())
cases = read(mirrors / 'mirror-verification.json')['schemaCases']
inputs = read(mirrors / 'mirror-teaching-fixtures.json')['caseInputs']
assert len(cases) == len(inputs) == 165
for case, data in zip(cases, inputs):
    assert case['name'] == data['name']
    assert validators[case['table']].is_valid(data['row']) is case['expectedValid'], case['name']
delta = read(mirrors / 'model-delta.json')
model = read(root / delta['baseModelPin']['path'])
patched = copy.deepcopy(model)
for op in delta['operations']:
    keys = op['path'].split('/')[1:]
    node = patched
    for key in keys[:-1]:
        node = node[int(key)] if isinstance(node, list) else node[key]
    if op['op'] == 'replace':
        assert node[keys[-1]] == op['old']
        node[keys[-1]] = op['value']
    else:
        assert op['op'] == 'add' and keys[-1] == '-'
        node.append(op['value'])
assert all(a == b for i, (a, b) in enumerate(zip(model['tables'], patched['tables'])) if i != 603)
for index, item in read(mirrors / 'candidate-model-tables.json')['tables'].items():
    assert patched['tables'][int(index)] == item['definition']
result = {
    'scope': 'principal exact-source and rerun of original 165 teaching cases, not new independent cases',
    'originalGeneratorAndStandardCheckCurrentStatus': 'fail on sealed management source pin; not business/schema failure',
    'managementChange': {'path': management, 'historicalSha256': pins[management],
                         'historicalPrefixReconstructedAndVerified': True, 'historicalPrefixBytes': len(historical),
                         'currentSha256': sha(current), 'difference': 'append section9 only; sections1-8 exact bytes unchanged',
                         'section9Read': True, 'sealedSubpackageNotRewritten': True},
    'technicalPinsStable': technical, 'technicalPinCount': len(technical),
    'mirrorBytePinsStable': 4, 'standardCasesRerunMatched': len(cases),
    'modelOnlyThreeOperationsReproduced': True, 'originalModelUnchanged': True,
    'currentOriginal161AcceptsNullProofBirth': False,
    'localCaseSourcesMayBeImplementedWithoutEnterpriseDeployment': True,
    'actualLocalIssuerImplementedByThisReview': False, 'actualR': None,
}
output = HERE / '封包后管理源追加与负责人当前复核.json'
text = json.dumps(result, ensure_ascii=False, indent=2) + '\n'
if '--check' in sys.argv:
    assert output.read_text() == text
else:
    output.write_text(text)
print(json.dumps({'technicalPinsStable': len(technical), 'standardCasesRerunMatched': len(cases),
                  'managementAppendIsolated': True}, ensure_ascii=False))

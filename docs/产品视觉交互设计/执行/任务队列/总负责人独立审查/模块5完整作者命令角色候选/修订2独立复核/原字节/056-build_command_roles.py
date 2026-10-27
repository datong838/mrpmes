"""Isolated design artifacts only. Never emits issued rows or calls product code."""
from pathlib import Path
from copy import deepcopy
import hashlib, json, subprocess, sys

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').exists())
DOMAIN = ROOT / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
FORMAT = HERE.parent / '采购正文注册完整候选'
NODE = '/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
load = lambda p: json.loads(p.read_text())
sha = lambda b: hashlib.sha256(b).hexdigest()
manifest = load(FORMAT / '最终交审SHA.json')
assert sha((FORMAT / '最终交审SHA.json').read_bytes()) == '3aa9126c990b73eb368f017a1643c984ab1c8cc5c42760e2d7fc9fdae06587e0'
for pin in manifest['files']:
    assert sha((FORMAT / pin['file']).read_bytes()) == pin['sha256'], pin['file']
catalog = load(DOMAIN / 'corePurchaseContractCatalog.json')
body_catalog = load(DOMAIN / 'corePurchaseBodyCatalog.json')
for pin in catalog['sourcePins']:
    assert sha((ROOT / pin['path']).read_bytes()) == pin['sha256'], pin['path']
MODEL_PATH = ROOT / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
assert sha(MODEL_PATH.read_bytes()) == '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
model = load(MODEL_PATH)
OLD = HERE.parent / '完整作者命令角色候选'
assert sha((OLD / '交审SHA.json').read_bytes()) == 'b4d649449325ac745c2d0dc98ad3ba2659adaf3b6f7216f8207fd656fb42f1e9'
for pin in load(OLD / '交审SHA.json')['files']:
    assert sha((OLD / pin['file']).read_bytes()) == pin['sha256'], pin['file']
WITNESS = HERE / '物理接缝正反例/physical-positive-witness.json'
assert sha(WITNESS.read_bytes()) == '8c9401500cd4654901512481bffa804d57c29890acc1765fbc10fd15577f4dfc'
for sample in load(WITNESS)['actions'].values():
    assert sample['response']['status'] == 'completed'
    assert sample['response']['receipt']['replayed'] is False
    assert sample['snapshotRow']['response_json'] == sample['response']
    assert sample['snapshotRow']['request_json'] == sample['logical']

DIALECT = 'https://json-schema.org/draft/2020-12/schema'
PREFIX = 'urn:mrpmes:local-candidate:purchase-author-command:2:'
AUTHOR = 'Q1-PURCHASE-AUTHOR.local.1'
UUID = {'type': 'string', 'format': 'uuid'}
HASH = {'type': 'string', 'pattern': '^[0-9a-f]{64}$'}
TEXT = {'type': 'string', 'minLength': 1}
TIME = {'type': 'string', 'format': 'date-time', 'pattern': r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$'}
UTC6 = {'type': 'string', 'format': 'date-time', 'pattern': r'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{6}Z$'}
KEY = {'type': 'string', 'minLength': 1, 'maxLength': 128, 'not': {'pattern': '\u0000'}}
DOC = {'$ref': 'urn:mrpmes:equivalence447:document.ref'}
schemas = {}

def obj(properties):
    # Return an independent tree, even when caller helpers share nodes.
    return deepcopy({'type': 'object', 'additionalProperties': False,
                     'properties': properties, 'required': list(properties)})

def ref(name):
    return {'$ref': PREFIX + name}

def add(name, value):
    schema = deepcopy(value)
    schema.update({'$id': PREFIX + name, '$schema': DIALECT,
                   '$comment': 'Unissued local command-role design. UUID fields are obligations, not issued rows. No source, issuer or writer authority follows from shape.'})
    schemas[name] = schema
    return schema

def typed_doc(role, code):
    return obj({'role': {'const': role}, 'schemaCode': {'const': code}, 'original': DOC})

evidence_codes = {
    'current_source': 'PurchaseAuthorCurrentSource.local.1',
    'authorization': 'PurchaseAuthorCurrentAuthorization.local.1',
    'reference_resolution': 'PurchaseAuthorReferenceResolution.local.1',
    'write_plan': 'PurchaseAuthorAtomicWritePlan.local.1',
}
add('private-evidence', obj({role: typed_doc(role, code) for role, code in evidence_codes.items()}))
registry = []
original_roles = []
for index, action in enumerate(['create', 'revise']):
    original = catalog['entries'][index]
    identity = body_catalog['entries'][action]['identity']
    assert identity['command'] == original['identity']['commandCode']
    request = load(FORMAT / f'{action}.local.request.schema.json')
    logical = add(action + '.logical', obj({
        'authorRevision': {'const': AUTHOR}, 'action': {'const': action},
        'identity': obj({k: {'const': v} for k, v in identity.items()}),
        'idempotencyKey': KEY, 'originalBusiness': request['properties']['business'],
    }))
    add(action + '.transport', obj({
        'schemaVersion': {'const': 'purchase-author.transport.local.2'},
        'commandRevisionId': UUID, 'logicalRequest': ref(action + '.logical'),
    }))
    # Existing full result obligations survive; this new result is not the frozen
    # proposal-only result, nor an alteration of any historical 475/477 result.
    result = deepcopy(original['businessResult'])
    extras = {'authorRevision': {'const': AUTHOR}, 'action': {'const': action},
              'bodySchemaRevisionId': UUID, 'lineSchemaRevisionId': UUID, 'scopeDigest': HASH}
    result['properties'].update(extras)
    result['required'] += list(extras)
    add(action + '.business-result', result)
    add(action + '.response', obj({
        'schemaVersion': {'const': 'purchase-author.response.local.2'},
        'authorRevision': {'const': AUTHOR}, 'action': {'const': action},
        'status': {'const': 'completed'},
        'receipt': obj({'receiptId': UUID, 'commandCode': {'const': identity['command']},
                        'idempotencyKey': KEY, 'completedAt': UTC6,
                        'replayed': {'type': 'boolean', '$comment': 'Canonical first snapshot always false; true is delivery-only under current authorized replay, never persisted or used to rewrite the original response digest.'}}),
        'snapshotId': UUID,
        'result': ref(action + '.business-result'),
    }))
    add(action + '.execution', obj({
        'schemaVersion': {'const': 'purchase-author.execution.local.2'},
        'tenantId': UUID, 'actorId': UUID, 'commandRevisionId': UUID,
        'logicalRequest': ref(action + '.logical'),
        'capturedAt': TIME, 'recheckedAt': TIME,
        'evidence': ref('private-evidence'),
        'oldObservation': {'type': 'null'} if action == 'create' else {'$ref': load(FORMAT / 'old-observation-frame.local.schema.json')['$id']},
        'logicalDigestL': HASH, 'contentDigest': HASH, 'scopeDigest': HASH,
    }))
    add(action + '.event', obj({
        'schemaVersion': {'const': 'purchase-author.event.local.2'},
        'authorRevision': {'const': AUTHOR}, 'action': {'const': action},
        'eventId': UUID, 'tenantId': UUID, 'receiptId': UUID,
        'businessResultDocument': DOC, 'sourceUsedDocument': DOC,
        'createsSecondBusinessEffect': {'const': False},
    }))
    registry.append({'action': action, 'identity': identity,
                     'roles': {role: PREFIX + action + '.' + role for role in ['transport', 'logical', 'execution', 'response', 'event']},
                     'actualCommandRevisionId': None, 'runtimeRegistered': False})
    original_roles.append({'action': action, 'originalRolePins': original['fiveRolePins'],
                           'originalBusinessResultPin': original['businessResultPin'],
                           'sourceResultRequiredFields': original['businessResult']['required']})

add('publisher-manifest', obj({
    'manifestVersion': {'const': 'PurchaseAuthorPublisherManifest.local.2'},
    'publisherCode': TEXT, 'productRelease': TEXT, 'issuedAt': TIME,
    'issuerTrustOriginal': typed_doc('issuer_trust', 'PurchaseAuthorIssuerTrustRoot.local.1'),
    'authorRevision': {'const': AUTHOR},
    'codecProfile': {'const': 'q1.purchase.author.canonical.local.1'},
    'schemaDeclarations': {'type': 'array', 'minItems': 1, 'maxItems': 100,
        'items': obj({'code': TEXT, 'schemaDigest': HASH})},
    'commandDeclarations': {'type': 'array', 'minItems': 2, 'maxItems': 2,
        'items': obj({'action': {'enum': ['create', 'revise']}, 'commandCode': TEXT,
                     'unit': TEXT, 'av': TEXT,
                     'roles': obj({role: obj({'schemaCode': TEXT, 'schemaDigest': HASH}) for role in ['transport', 'logical', 'execution', 'response', 'event']})})},
}))

digest_script = "import{coreCanonical}from './corePurchaseCodec.js';import{createHash}from 'node:crypto';let s='';for await(const c of process.stdin)s+=c;console.log(JSON.stringify(JSON.parse(s).map(x=>createHash('sha256').update(coreCanonical(x)).digest('hex'))));"
digests = json.loads(subprocess.check_output([NODE, '--input-type=module', '--eval', digest_script], input=json.dumps(list(schemas.values()), ensure_ascii=False), text=True, cwd=DOMAIN))
schema_pins = [{'file': name + '.schema.json', 'code': schema['$id'], 'schemaDigest': digests[i], 'actualSchemaRevisionId': None}
               for i, (name, schema) in enumerate(schemas.items())]
artifacts = {name + '.schema.json': schema for name, schema in schemas.items()}
artifacts['role-registry.candidate.json'] = {
    'status': 'unissued-offline-role-design', 'commands': registry, 'schemas': schema_pins,
    'commandRoleAmendment': 2,
    'sourceFormatManifestSha256': sha((FORMAT / '最终交审SHA.json').read_bytes()),
    'privateEvidenceProfilesNotYetIssued': evidence_codes,
    'issuerTrustProfileNotYetIssued': 'PurchaseAuthorIssuerTrustRoot.local.1',
    'manifestDigestRule': 'sha256 of coreCanonical(actual publisher-manifest body), no self digest or allocated Schema/command IDs in the preimage; not the signature or issuer proof',
    'physicalDigestAssignments': {
        '221.payload_digest': 'complete logicalRequest; mes.command-envelope.1',
        '641.payload_digest': 'same original 221 payload digest; complete request_json is L',
        '641.response_digest': 'complete canonical first response_json R; mes.command-envelope.1; stored receipt.replayed=false',
        '847.payload_digest': 'same original 221 payload digest, NOT execution-context hash or authorLocalL',
        '847.transport_digest': 'complete transport_json; mes.execution-context.1',
        '847.execution_digest': 'complete execution_json; mes.execution-context.1',
        'execution.logicalDigestL': 'diagnostic local author role envelope only; never a physical payload_digest',
    },
    'full306StringEncodingAdoptionProven': False,
    'proposed306FixedEscapingBinding': 'MesCommandEnvelopeFixedEscapingBinding.local.1; not adopted, default actual command digest remains unavailable',
    'physicalPositiveWitnessPin': {'path': '物理接缝正反例/physical-positive-witness.json', 'sha256': sha((HERE / '物理接缝正反例/physical-positive-witness.json').read_bytes())},
    'adopted': False, 'actualRowsCreated': False, 'writerImplemented': False,
    'reportAuthorized': False, 'newPublicUnitOrAV': False,
}
artifacts['准确原角色与物理注册表.json'] = {
    'originalRoles': original_roles,
    'modelPin': {'path': str(MODEL_PATH.relative_to(ROOT)), 'sha256': sha(MODEL_PATH.read_bytes())},
    'tables': [{'pointer': '/tables/' + str(i), 'definition': model['tables'][i]} for i in [221, 264, 265, 574, 641, 847]],
    'originalResourcePins': [{'resourceId': item['resourceId'], 'pin': item['pin']} for item in catalog['schemaResources']],
    'sourceCatalogPin': {'path': str((DOMAIN / 'corePurchaseContractCatalog.json').relative_to(ROOT)), 'sha256': sha((DOMAIN / 'corePurchaseContractCatalog.json').read_bytes())},
}
for name, value in artifacts.items():
    text = json.dumps(value, ensure_ascii=False, indent=2) + '\n'
    target = HERE / name
    if '--check' in sys.argv:
        assert target.read_text() == text, name
    else:
        target.write_text(text)
print(json.dumps({'mode': 'check' if '--check' in sys.argv else 'generate',
                  'schemas': len(schemas), 'commands': 2, 'newIssuedRows': 0, 'writerImplemented': False}))

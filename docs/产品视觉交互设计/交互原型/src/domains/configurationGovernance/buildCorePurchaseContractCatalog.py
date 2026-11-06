"""Extract exactly selected BUY-01 create/revise/submit original contract closure.

475 B/businessResult, 477 transport/logical/response/event and 485 execution stay
separate. Raw original resources/$id/$ref are preserved. No producer or permission.
"""
from pathlib import Path
from urllib.parse import unquote
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[6]
BASE = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
MEMORY = 'docs/project-memory/10-当前设计状态.json'
EXPECTED_SELECTION = BASE + 'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
EXPECTED = {'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json': '320e1dcbc58db717cb87c08ee351bde2b4bcef966d09a888385d190254b0d105',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/agreement469/contracts/source.rows.schema.json': '2540c30098bf8dbccc25a96efe3c1b1f66c0977558674e896f15608650d10bbb',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json': '169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json': '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/eventAdopt502/618入口仅48事件角色修正设计选择502.json': '9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/committed.objects.schema.json': '2ad1930e592b1d8630f4fb83f193eec694a6f3f2548b7f820936a7ccdc837f8f',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/source.rows.schema.json': 'bdee0859e72005e4ca216e182797c1b25a0ea99b9685baa233ca9a2874ef5f9b',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/committed.objects.schema.json': '160463b6e0548e031f188de15bcad6e0022e80aeaa10db1328b1456e6d97b614',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/source.raw.schema.json': '2abee094ca22876e01e1f4321b1ba7921ee7fcaf900777d3993cbe0448db85a6',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/source.rows.schema.json': '15564b7d6c2a659f5a590ff9c274eb6348f811e57cb6fccd216480ecf0af0f0a',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/procurement472/contracts/committed.objects.schema.json': '6848218cc89c20bcab7e1d0970073128f52e48636506f526c705d7813301db38',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/procurement472/contracts/source.rows.schema.json': 'de21d99eaaf1346cb767bef2d72c0e2b1a4d377ae90948269a10d2c74bb5125e',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json': 'd02d940071ec92d1e31a9a9376a255fe130a6986851ba48a88dd15081a3b37e6',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json': '014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/current-and-prior-committed-phase.bundle.schema.json': '4c322e86c510822f472b743737bc0148308f418632a39a13440dec1dacf9e4b4',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/purchase-private-source-execution-phase.schema.json': 'add40ba908000869b87c59bb23df9eb8aba8d93fa9236265415f3cbd148650f5',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/source152.raw.schema.json': '9289ebf3afbfc2a6038dd828c28e8f58d7f7806506c8325e29b24ece9e69fd61',
 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/source152.rows.schema.json': 'f57be92fa5838da6cba4ff94bfe488762e057638e16325673578175d0069fa34'}
IDENTITIES = [
    ('purchase.request.createDraft', 'AV458-049e95d0a3755c9f0069', 'UNIT515-f431da9ad1840f6387e1d3bb'),
    ('purchase.request.reviseDraft', 'AV458-c02a25b13c904d7efc97', 'UNIT515-8b90c72aaf382a7fb7512235'),
    ('purchase.submitRequestDraft', 'AV458-87af8b134681142b35dc', 'UNIT515-b8010562e574f88f23666243'),
]


def pointer(doc, location):
    assert location == '' or location.startswith('/'), ('unsupported fragment', location)
    for item in location.split('/')[1:]:
        item = item.replace('~1', '/').replace('~0', '~')
        doc = doc[int(item)] if isinstance(doc, list) else doc[item]
    return doc


def esc(x):
    return str(x).replace('~', '~0').replace('/', '~1')


class Repository:
    def __init__(self):
        self.docs, self.registry = {}, {}

    def read(self, path, sha=None):
        if path not in self.docs:
            raw = (ROOT / path).read_bytes()
            digest = hashlib.sha256(raw).hexdigest()
            assert path in EXPECTED, ('unfrozen source', path)
            assert digest == EXPECTED[path], ('source changed; re-read', path, digest)
            self.docs[path] = (digest, json.loads(raw))
        digest, doc = self.docs[path]
        assert sha is None or sha == digest, ('pin mismatch', path, sha, digest)
        return doc

    def pin(self, path, location=''):
        self.read(path)
        return {'path': path, 'sha256': self.docs[path][0], 'pointer': location}

    def index(self, path):
        doc = self.read(path)
        def visit(node, location):
            if isinstance(node, dict):
                if '$id' in node:
                    uri = node['$id']
                    assert uri.startswith('urn:'), ('relative resource not handled', uri)
                    current = (path, location, node)
                    assert uri not in self.registry or self.registry[uri][:2] == current[:2], ('conflicting resource', uri)
                    self.registry[uri] = current
                for k, v in node.items():
                    visit(v, location + '/' + esc(k))
            elif isinstance(node, list):
                for i, v in enumerate(node):
                    visit(v, location + '/' + str(i))
        visit(doc, '')

    def resource(self, uri):
        if uri not in self.registry:
            assert uri.startswith('urn:'), ('unsupported external uri', uri)
            # Search only frozen source paths; no arbitrary revision guessing.
            candidates = [p for p in EXPECTED if '"$id": ' + json.dumps(uri) in (ROOT / p).read_text()]
            assert len(candidates) == 1, ('missing or ambiguous exact $id', uri, candidates)
            self.index(candidates[0])
        return self.registry[uri]


def build():
    repo = Repository()
    memory = json.loads((ROOT / MEMORY).read_bytes())
    selection = memory[memory['current_candidate_submission_selection_key']]
    assert selection['path'] == EXPECTED_SELECTION
    selected = repo.read(selection['path'], selection['sha256'])
    rows = []
    seeds = []
    for code, av, unit in IDENTITIES:
        matches = [(i, r) for i, r in enumerate(selected['entries']) if r.get('actionVariantKey') == av]
        assert len(matches) == 1
        idx, identity = matches[0]
        assert (identity['commandCode'], identity['unitKey'], identity['pageId'], identity['futureMode']) == (code, unit, 'BUY-01', 'interactive_main')
        chain = []
        path, doc, location = selection['path'], selected, f'/entries/{idx}'
        while True:
            row = pointer(doc, location)
            assert row['actionVariantKey'] == av and row['commandCode'] == code
            chain.append({'pin': repo.pin(path, location), 'row': row})
            if 'localOverridePointer' in row:
                location = row['localOverridePointer']
                continue
            if 'inheritFrom' in row:
                ref = row['inheritFrom']; source = doc[ref['source']]
                path, location = source['path'], ref['pointer']
                doc = repo.read(path, source['sha256'])
                continue
            break
        roles = row['selectedFiveSchemaRoles']
        assert set(roles) == {'transport', 'logicalRequest', 'execution', 'response', 'event'}
        schemas = {}
        for role, pin in roles.items():
            source = repo.read(pin['path'], pin['sha256'])
            repo.index(pin['path'])
            schema = pointer(source, pin['pointer'])
            assert schema['$id'] == pin['uri']
            assert schema['properties']['actionVariantKey']['const'] == av
            assert schema['properties']['commandCode']['const'] == code
            if role == 'execution':
                assert pin['uri'].startswith('urn:mrpmes:purchasePhase485:execution.')
            else:
                assert pin['uri'].startswith('urn:mrpmes:purchase477:')
            schemas[role] = schema
            seeds.append((pin['path'], pin['pointer'], schema, pin['uri']))
        business_ref = schemas['logicalRequest']['properties']['business']['$ref']
        assert business_ref == f'urn:mrpmes:purchase475:business#/$defs/business.{av}'
        b_resource, _, b_fragment = business_ref.partition('#')
        b_path, b_root_pointer, b_root = repo.resource(b_resource)
        b_pointer = b_root_pointer + b_fragment
        business = pointer(b_root, b_fragment)
        # R is the 475 businessResult inside the selected 477 response, not full R.
        result_resource = schemas['response']['properties']['result']['$ref']
        rr_path, rr_pointer, rr = repo.resource(result_resource)
        result_ref = rr['properties']['businessResult']['$ref']
        assert result_ref == f'urn:mrpmes:purchase475:business#/$defs/result.{av}'
        result_fragment = result_ref.partition('#')[2]
        result_pointer = b_root_pointer + result_fragment
        business_result = pointer(b_root, result_fragment)
        rows.append({'identity': identity, 'selectionChain': chain, 'fiveRolePins': roles,
                     'fiveRoleSchemas': schemas,
                     'businessPin': repo.pin(b_path, b_pointer), 'B': business,
                     'businessResultPin': repo.pin(b_path, result_pointer), 'businessResult': business_result,
                     'responsePin': roles['response'], 'R': schemas['response'],
                     'resultWrapperPin': repo.pin(rr_path, rr_pointer),
                     'sourceContentBoundary': 'B is the selected 475 request. It is neither immutable draft T nor logical L. No T Schema or codec is invented by extraction.'})
    edges, visited = [], set()
    used_resources = {}

    def walk(node, path, location, resource_uri):
        key = (path, location, resource_uri)
        if key in visited:
            return
        visited.add(key)
        if isinstance(node, dict):
            resource_uri = node.get('$id', resource_uri)
            if '$id' in node:
                p, loc, raw = repo.resource(resource_uri)
                assert (p, loc) == (path, location)
                used_resources[resource_uri] = {'resourceId': resource_uri, 'pin': repo.pin(path, location), 'schema': raw}
            if '$ref' in node:
                name, sep, frag = node['$ref'].partition('#')
                target_uri = name or resource_uri
                target_path, target_location, target_root = repo.resource(target_uri)
                target_frag = unquote(frag) if sep else ''
                target = pointer(target_root, target_frag)
                target_pointer = target_location + target_frag
                used_resources[target_uri] = {'resourceId': target_uri, 'pin': repo.pin(target_path, target_location), 'schema': target_root}
                edges.append({'from': repo.pin(path, location + '/$ref'), 'ref': node['$ref'],
                              'baseResourceId': resource_uri, 'resourceId': target_uri,
                              'to': repo.pin(target_path, target_pointer)})
                walk(target, target_path, target_pointer, target_uri)
            for k, v in node.items():
                if k != '$ref':
                    walk(v, path, location + '/' + esc(k), resource_uri)
        elif isinstance(node, list):
            for i, v in enumerate(node):
                walk(v, path, location + '/' + str(i), resource_uri)

    for seed in seeds:
        walk(seed[2], seed[0], seed[1], seed[3])
    # Every emitted resource is complete original content; close even its defs,
    # so registration never carries a hidden unresolved ref in an unused branch.
    while True:
        before = len(used_resources)
        for uri, item in list(used_resources.items()):
            walk(item['schema'], item['pin']['path'], item['pin']['pointer'], uri)
        if before == len(used_resources):
            break
    source_pins = [repo.pin(path) for path in sorted(repo.docs)]
    return {'revision': 'Q1-purchase-selected-contract-20261027.1',
            'scope': 'Selected BUY-01 three actions; original 475 B/businessResult, 477 four roles, selected 485 execution, complete original resource closure. No new IAM, producer, T codec, policy or runtime permission.',
            'memorySelectionWitness': {'path': MEMORY, 'key': memory['current_candidate_submission_selection_key'], 'selectedPin': selection},
            'selection': repo.pin(selection['path']), 'entries': rows,
            'schemaResources': [used_resources[k] for k in sorted(used_resources)],
            'referenceClosure': {'resolvedEdges': edges, 'unresolved': [], 'resources': len(used_resources)},
            'sourcePins': source_pins,
            'consumer': 'Resources retain original $id and $ref. Register outer resources before compiling selected five-role schemas; register nested resources once only. 475 B is logical.business; 475 businessResult is R.result.businessResult; full R is 477 response. No source-to-target or T/L/B digest equivalence is asserted.',
            'standardValidatorCompile': False, 'producerAccepted': False}


if __name__ == '__main__':
    catalog = build()
    out = Path(__file__).with_name('corePurchaseContractCatalog.json')
    text = json.dumps(catalog, ensure_ascii=False, indent=2) + '\n'
    if '--check' in sys.argv:
        assert out.read_text() == text, 'catalog differs from pinned original projection'
    else:
        out.write_text(text)
    print(json.dumps({'mode': 'check' if '--check' in sys.argv else 'write', 'identities': len(catalog['entries']),
                      'resources': len(catalog['schemaResources']), 'refEdges': len(catalog['referenceClosure']['resolvedEdges']),
                      'sourceFiles': len(catalog['sourcePins']), 'standardValidatorCompile': False}, ensure_ascii=False))

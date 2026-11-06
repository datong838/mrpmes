# -*- coding: utf-8 -*-
"""Frozen LOCAL named checker input catalog; no runner, report or permission.

Raw selected model/contracts/candidate bodies remain read-only. --check recomputes
all pins, all 911 complete table definitions and the exact 58-table capture plan.
"""
from pathlib import Path
from urllib.parse import unquote, urldefrag
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[6]
HERE = Path(__file__).resolve().parent
BASE = 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/'
SOURCE = 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/'
EXPECTED = {'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json': '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63', 'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json': '320e1dcbc58db717cb87c08ee351bde2b4bcef966d09a888385d190254b0d105', 'docs/system/新MES系统设计/全波次设计附件/U22岗位页面/support460/新增任务精确输入响应事件字段及原生版本目录.json': '969190c29ae4497cdf725b5b3ed14bc077e55a9a4d312668c3d80d31ba3847d4', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/agreement469/contracts/source.rows.schema.json': '2540c30098bf8dbccc25a96efe3c1b1f66c0977558674e896f15608650d10bbb', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json': 'dfc349b580c6817778b7ec5560a12cae6a7348530f86e19659fe8863dd3355b5', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/version.fork.bundle.schema.json': '0cb46abbafd5a44faa79582ca265a595e3abb0082fd838fb7f2e4868b0394f2d', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json': '169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/P3-平台身份导入纠正139/139准确入口职责来源与最小差异目录516.json': 'd68e10931f7c7c72bdf6afdf87b1f5808976d09576e626c0af82e518b9459d31', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json': '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json': 'a664b8f1e33c190f4468d9443c848ecf19c7ba7022dc2003f95ecbc74a18ea81', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/eventAdopt502/613领域单元仅48准确事件边界采用502.json': 'a09c8552226068db257f05b4b42dfb9540e6f796cbac41124e542e22466146b3', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/eventAdopt502/618入口仅48事件角色修正设计选择502.json': '9f550d162fbe10c196d944da2089c4aab89c780386ea554939d3026e9a7786b1', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/committed.objects.schema.json': '2ad1930e592b1d8630f4fb83f193eec694a6f3f2548b7f820936a7ccdc837f8f', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/source.rows.schema.json': 'bdee0859e72005e4ca216e182797c1b25a0ea99b9685baa233ca9a2874ef5f9b', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/资源解析待核结果.json': 'b30f57811f5accb32ea786ad95bc40e2ea11d8d68b136006c850c8a227d9c88b', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/committed.objects.schema.json': '160463b6e0548e031f188de15bcad6e0022e80aeaa10db1328b1456e6d97b614', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/source.raw.schema.json': '2abee094ca22876e01e1f4321b1ba7921ee7fcaf900777d3993cbe0448db85a6', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/pricing474/contracts/source.rows.schema.json': '15564b7d6c2a659f5a590ff9c274eb6348f811e57cb6fccd216480ecf0af0f0a', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/procurement472/contracts/committed.objects.schema.json': '6848218cc89c20bcab7e1d0970073128f52e48636506f526c705d7813301db38', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/procurement472/contracts/source.rows.schema.json': 'de21d99eaaf1346cb767bef2d72c0e2b1a4d377ae90948269a10d2c74bb5125e', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json': 'd02d940071ec92d1e31a9a9376a255fe130a6986851ba48a88dd15081a3b37e6', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json': '014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/current-and-prior-committed-phase.bundle.schema.json': '4c322e86c510822f472b743737bc0148308f418632a39a13440dec1dacf9e4b4', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/purchase-private-source-execution-phase.schema.json': 'add40ba908000869b87c59bb23df9eb8aba8d93fa9236265415f3cbd148650f5', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/source152.raw.schema.json': '9289ebf3afbfc2a6038dd828c28e8f58d7f7806506c8325e29b24ece9e69fd61', 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/sourcePhase485/contracts/source152.rows.schema.json': 'f57be92fa5838da6cba4ff94bfe488762e057638e16325673578175d0069fa34', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/buildCoreDraftCatalog.py': '4b76d9c10ded9ac7d242647e35f15d0fccd4a0b37df38272591e5dd29198e6fd', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreDraftCatalog.json': '187adac2d4baa87dc774ac59f1b64bb627922a8cdf42cb128860cfc9e69e9508', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreGenericDraftRoleCatalog.json': '9b674b45074e3e08eeb1ed6f390c4a4657e739dc051d8494d46317573191efe6', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js': 'd7e0b9a3ab15bb7e0c8a1832c912bbd7555480dbb0f7ab147b60f3bad909f121', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthoritySemanticSource.js': '1ba05c3170144be00a53ba8b5b4623396892844aeea8091e434a094b2d0852f7', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityTargetMaterials.js': 'b67802c424d8db6d8f53c944b2fe8c51a1ef7c401aa666e56bef74c2815b74eb', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js': 'a0d146f82232cfb6455b75343131d1841746f974649506933bca0661dcaae551', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalPurchaseGovernancePolicySource.js': 'ffbf33d03fc03aeb725cb3c2eb08359d86f9a8a22a8a2247483d76f4c51ba90c', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseCheckerCatalog.json': 'f2d39da260c92f135b1fc1ac3eb6a35af845adbc82627726dd46896db3fa2f05', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseContractCatalog.json': '600026b0c07a3b3d8c228bcb95ccae0a259c7d21945be1e4901bc0441dfe2658', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseRoleCatalog.json': '981e829f6a563cfd1182159b83daa79e199658010650de187d931fbfbce9fc02', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js': '361e89c6e17a893f77d51711e3ceba85f6ccc71c223c14942f221c1e99867ebe', 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseSourceRowCatalog.json': 'fd910858539ff309aca1285cb005d17e1ae5ae29f69e728dbd03cbb3e90820d0', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/161全表来源注册manifest.json': 'cb0eaa1d106741a6c8c1f7fa730ad1e2a16c4678561b535516327ddf1e93934c', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/checker-capture.schema.json': '92d31a5709eb43d85ea96dd466ae3f32573103c80e5e5541f6fcd50742a1b7dc', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/checker-comparison.schema.json': '871b295ae1f890d0187e5de281eceb715a790cdde6474d44e8318932a7cf63c0', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/checker-parameters.schema.json': '93c678e987ab2265be02adaba44ad895ce3a04f8dabe178358478bf989424aff', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/checker-result.schema.json': '3b555f774f34ab8288f1a1080fb775b1d5656a6f32325de0f6f2648987a72f69', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/候选登记与算法IO.json': '340e257247c4c0dfb0594504a84d9182a63cda067537470e36638d8934b5d94d', 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/第一轮稳定交审SHA与边界.json': 'c145768626c2ad29c3ee409d6eadd34f45b78293d4403ace3cfebcf053043fe4'}
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
ROLES = {'transport', 'logicalRequest', 'execution', 'response', 'event'}

def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')

def digest(value):
    return hashlib.sha256(canonical(value)).hexdigest()

def pointer(value, location):
    assert location == '' or location.startswith('/'), ('unsupported pointer', location)
    for token in location.split('/')[1:]:
        token = token.replace('~1', '/').replace('~0', '~')
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value

class FrozenSources:
    def __init__(self):
        self.cache = {}
    def read(self, path):
        assert path in EXPECTED, ('unfrozen input', path)
        if path not in self.cache:
            raw = (ROOT / path).read_bytes()
            actual = hashlib.sha256(raw).hexdigest()
            assert actual == EXPECTED[path], ('source changed; review required', path, actual)
            self.cache[path] = json.loads(raw) if path.endswith('.json') else raw.decode('utf-8')
        return self.cache[path]
    def at(self, pin):
        assert EXPECTED.get(pin['path']) == pin['sha256'], ('source pin differs', pin)
        return pointer(self.read(pin['path']), pin.get('pointer', ''))

def verify_closure(resources):
    # $id-aware resolution, not filesystem basename or sibling URI substitution.
    registry = {}
    def index(node):
        if isinstance(node, dict):
            if '$id' in node:
                uri = node['$id']
                assert uri.startswith('urn:'), ('unsupported relative resource', uri)
                assert uri not in registry or registry[uri] == node, ('conflicting id', uri)
                registry[uri] = node
            for value in node.values():
                index(value)
        elif isinstance(node, list):
            for value in node:
                index(value)
    for schema in resources:
        index(schema)
    refs = 0
    def walk(node, base):
        nonlocal refs
        if isinstance(node, dict):
            base = node.get('$id', base)
            if '$ref' in node:
                ref = node['$ref']
                assert ref.startswith('urn:') or ref.startswith('#'), ('unsupported ref', ref)
                uri, fragment = urldefrag(base + ref if ref.startswith('#') else ref)
                assert uri in registry, ('unresolved resource', uri)
                pointer(registry[uri], unquote(fragment))
                refs += 1
            for value in node.values():
                walk(value, base)
        elif isinstance(node, list):
            for value in node:
                walk(value, base)
    for schema in resources:
        walk(schema, schema.get('$id', ''))
    return refs

def build():
    repo = FrozenSources()
    for path in EXPECTED:
        repo.read(path)
    candidate = repo.read(BASE + '候选登记与算法IO.json')
    manifest = repo.read(BASE + '161全表来源注册manifest.json')
    model_pin = candidate['model']
    assert model_pin == manifest['source'] and model_pin['sha256'] == MODEL_SHA
    model = repo.at(model_pin)
    assert len(model['tables']) == manifest['tableCount'] == 911
    assert len({t['name'] for t in model['tables']}) == 911
    actual_tables = [{'name': t['name'], 'pointer': '/tables/' + str(i),
                      'definitionDigest': digest(t), 'columns': [c['name'] for c in t['columns']]}
                     for i, t in enumerate(model['tables'])]
    assert manifest['tables'] == actual_tables, '911-table name/pointer/definition/columns differ'
    capture = manifest['capturePlanTableNames']
    assert len(capture) == len(set(capture)) == 58
    raw_catalog = repo.read(SOURCE + 'corePurchaseSourceRowCatalog.json')
    assert raw_catalog['source'] == model_pin['path'] and raw_catalog['sha256'] == MODEL_SHA
    assert raw_catalog['tableCount'] == 58 and set(capture) == set(raw_catalog['tables'])
    for name, row in raw_catalog['tables'].items():
        assert row['definition'] == pointer(model, row['pointer']) and row['definition']['name'] == name
    legacy = repo.read(SOURCE + 'corePurchaseCheckerCatalog.json')
    schemas = {}
    for role, pin in candidate['schemas'].items():
        schema = repo.at(pin)
        assert legacy['inputs']['checker-' + role + '.schema.json'] == {'pin': pin, 'value': schema}
        assert schema['$id'] == 'urn:mrpmes:local-candidate:purchase-request-check:1:' + role
        schemas[role] = {'source': pin, 'schema': schema, 'schemaDigest': digest(schema)}
    assert set(schemas) == {'parameters', 'capture', 'comparison', 'result'}
    verify_closure([s['schema'] for s in schemas.values()])
    assert candidate['checkerCode'] == 'PURCHASE-REQUEST-DRAFT-CHECK.1'
    assert candidate['algorithm']['implemented'] is False and candidate['algorithm']['implementationDigest'] is None
    assert len(candidate['requiredChecks']) == len(set(candidate['requiredChecks'])) == 8
    generic = repo.read(SOURCE + 'coreGenericDraftRoleCatalog.json')
    assert len(generic['commands']) == 5
    for entry in generic['commands']:
        assert set(entry['roles']) == ROLES
        assert repo.at(entry['selectionPin'])['commandCode'] == entry['identity']['command']
        for role in entry['roles'].values():
            schema = repo.at(role['source'])
            assert schema['$id'] == role['schemaCode'] and digest(schema) == role['schemaDigest']
        for selected in entry['selectedNative'].values():
            assert selected['branch'] == 0 and repo.at(selected['source']) == selected['schema']
            assert digest(selected['schema']) == selected['schemaDigest']
    for uri, row in generic['resources'].items():
        assert repo.at(row['source']) == row['schema'] and row['schema']['$id'] == uri
        assert digest(row['schema']) == row['schemaDigest']
    verify_closure([r['schema'] for r in generic['resources'].values()])
    source = next(e for e in generic['commands'] if e['identity']['command'] == 'draft.validateCurrent')
    assert source['identity'] == {'command': 'draft.validateCurrent', 'unit': 'UNIT515-ea3cb6e313dcd1a5a5dc6525', 'av': 'AV460-f8a6be3f92c17db8d4d6'}
    target_catalog = repo.read(SOURCE + 'corePurchaseContractCatalog.json')
    target = next(e for e in target_catalog['entries'] if e['identity']['commandCode'] == 'purchase.submitRequestDraft')
    assert target['identity']['unitKey'] == 'UNIT515-b8010562e574f88f23666243'
    assert target['identity']['actionVariantKey'] == 'AV458-87af8b134681142b35dc'
    for link in target['selectionChain']:
        assert repo.at(link['pin']) == link['row']
    assert set(target['fiveRolePins']) == set(target['fiveRoleSchemas']) == ROLES
    for role, pin in target['fiveRolePins'].items():
        assert repo.at(pin) == target['fiveRoleSchemas'][role]
        assert target['fiveRoleSchemas'][role]['$id'] == pin['uri']
    for p, value in [('businessPin', 'B'), ('businessResultPin', 'businessResult'), ('responsePin', 'R')]:
        assert repo.at(target[p]) == target[value]
    resources = target_catalog['schemaResources']
    assert len(resources) == 46
    for row in resources:
        assert repo.at(row['pin']) == row['schema'] and row['schema']['$id'] == row['resourceId']
    assert verify_closure([row['schema'] for row in resources]) == 13148
    assert target_catalog['referenceClosure']['unresolved'] == []
    return {'namespace': 'LOCAL-PURCHASE-NAMED-CHECKER-CATALOG.1',
            'sourcePins': [{'path': p, 'sha256': EXPECTED[p]} for p in sorted(EXPECTED)],
            'model': {**model_pin, 'tableCount': 911}, 'sourceManifest': manifest,
            'checker': {'code': candidate['checkerCode'], 'schemas': schemas,
                        'algorithmIO': candidate, 'requiredChecks': candidate['requiredChecks']},
            'sourceAction': source, 'targetAction': target, 'targetSchemaResources': resources}

if __name__ == '__main__':
    value = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    output = HERE / 'corePurchaseNamedCheckerCatalog.json'
    if '--check' in sys.argv:
        assert output.read_text() == value, 'named checker input projection differs'
    else:
        output.write_text(value)
    print(json.dumps({'namespace': 'LOCAL-PURCHASE-NAMED-CHECKER-CATALOG.1', 'modelTables': 911,
                      'capturePlanTables': 58, 'checkerSchemas': 4, 'requiredChecks': 8,
                      'targetResources': 46, 'targetReferenceEdges': 13148,
                      'algorithmImplemented': False, 'executionAuthorized': False}))

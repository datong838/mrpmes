# -*- coding: utf-8 -*-
"""Only the two reviewed payroll actions and three explicit external branches.

Rebuilds isolated prototype metadata, never a general Schema resolver or a
business validator. --check compares both deterministic outputs without writes.
"""
from pathlib import Path
import argparse
import copy
import hashlib
import json
import math
import re

V = Path(__file__).resolve().parents[1]
ROOT = V.parents[1]
OUT = V / '原型/src/people-external-branch-trial-sources.json'
EVIDENCE = V / '核查/人事显式外部试填桥来源验证.json'
SYSTEM = 'docs/system/新MES系统设计/'
U25 = SYSTEM + '全波次设计附件/U25整轮审查/'
U440 = SYSTEM + '全波次设计附件/U21完整契约/contracts440/'
PINS = {
    'selection': (U25 + 'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json', '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee'),
    'base': (U25 + 'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json', '169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca'),
    'detail': (U25 + 'domainReview515/P3-人员工资21/二十一准确入口人员工资来源效力与岗位目录515.json', '8f4e467980a6959870cf1d599e2a40ee423a19b513e12a6679f9ccd35e389e54'),
    'bundle': (U25 + 'native489/contracts/future139.entry.bundle.schema.json', 'aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c'),
    'routes': (U25 + 'native489/597变体1791未来139精确角色候选选版.json', '1aa231cfac4436b994b89e40d9f0ccd7d13bbe90759a87d650ca476a730dfd57'),
    'registry': (U440 + '二十一具名profile二十三页面阶段精确角色目录.json', 'f2796ae02724e30446d7ebe15cc80eae8cb6864e6210b6222c094cac06a974db'),
}
MODEL_PATH = 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
CASES = [
    {'unit': 'UNIT515-a4a6eeeac7df9c1ebc0abd85', 'av': 'AV458-b2326519258b440dfa29', 'selected': 263, 'override': 203, 'detail': 11, 'root': 'afab0547fe897ec59c9370da', 'parent': 'payroll.adjust--domain_action--16c7ef19.request.schema.json', 'parentSha': '76fc30eddf34ae6314996d57d39e95c05dc313780b925773dc41a1b6958c84c2', 'ats': ['payload.origin']},
    {'unit': 'UNIT515-3adc81ed5c7f3cc402ef89ba', 'av': 'AV458-8a30e27e82f8a5511525', 'selected': 262, 'override': 202, 'detail': 10, 'root': '718acc75ea9a04902a70c4f9', 'parent': 'payroll.adjust--domain_action--2e3cc971.request.schema.json', 'parentSha': '9a2cbec1aada3abf21588778cb72e7fdfb1448804ed9c66ce92167713a7c8230', 'ats': ['payload.origin', 'appealContext.origin']},
]
TARGETS = {
    'payload.origin': {'uri': 'urn:mrpmes:contracts440:parent-codec:88bb3e7f0e94298b4790', 'file': 'parent-codec-88bb3e7f0e94.schema.json', 'sha': 'b28b473faed9b271dfb1155356bf9a19e0bd624b38a27a1f7fe24a278573ca24', 'role': 90, 'branchPointer': '', 'consts': ['correction_receipt', 'approved_manual_basis'], 'inline': ['payload', 'origin']},
    'appealContext.origin': {'uri': 'urn:mrpmes:contracts440:parent-codec:83a2335ea08c57f9c88b', 'file': 'parent-codec-83a2335ea08c.schema.json', 'sha': 'e93e5d05560d3e03fc5d9e22666b6caf1ddafb09aa140e7b54b814a6a22141a7', 'role': 87, 'branchPointer': '/properties/origin', 'consts': ['report_labor_correction', 'approved_manual_occurrence'], 'inline': ['appealContext']},
}
FORBIDDEN = {'allOf', 'anyOf', 'not', 'if', 'then', 'else', '$dynamicRef', '$recursiveRef', '$dynamicAnchor', '$anchor'}
checks = 0
cache = {}


def require(condition, message):
    global checks
    checks += 1
    if not condition:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path, expected=None):
    absolute = ROOT / path
    actual = sha(absolute)
    if expected:
        require(actual == expected, '原字节SHA变化，须重新审查: ' + path)
    if path not in cache:
        cache[path] = json.loads(absolute.read_text(encoding='utf-8'))
    return cache[path]


def at(node, pointer):
    require(pointer == '' or pointer.startswith('/'), '仅允许准确JSON Pointer')
    for raw in pointer[1:].split('/') if pointer else []:
        key = raw.replace('~1', '/').replace('~0', '~')
        node = node[int(key)] if isinstance(node, list) else node[key]
    return node


def source(path, pointer=''):
    return {'path': path, 'sha256': sha(ROOT / path), 'pointer': pointer}


def pinned(key, pointer=''):
    path, digest = PINS[key]
    return at(load(path, digest), pointer), source(path, pointer)


def exact_identity(row, case):
    require(row.get('unitKey') == case['unit'] and row.get('actionVariantKey') == case['av'] and row.get('commandCode') == 'payroll.adjust' and row.get('pageId') == 'HR-03', '准确unit/AV/命令/岗位未对应')


def no_conditional(node):
    if isinstance(node, dict):
        require(not (set(node) & FORBIDDEN), '本显式桥不处理组合/动态/锚约束')
        for value in node.values():
            no_conditional(value)
    elif isinstance(node, list):
        for value in node:
            no_conditional(value)


def property_node(schema, relative):
    for key in relative.split('.') if relative else []:
        if not isinstance(schema, dict) or '$ref' in schema:
            return None
        schema = schema.get('properties', {}).get(key)
    return schema


def primitive(value):
    return value is None or isinstance(value, (str, bool, int)) or isinstance(value, float) and math.isfinite(value)


def build():
    state_path = 'docs/project-memory/10-当前设计状态.json'
    state = load(state_path)
    key = state['current_candidate_submission_selection_key']
    require(state[key]['path'] == PINS['selection'][0] and state[key]['sha256'] == PINS['selection'][1], '10现行准确采用已变化')
    require(state['working_model']['path'] == MODEL_PATH and state['working_model']['sha256'] == MODEL_SHA and state['working_model']['version'] == '161-integrated516', '现行模型未对应')
    load(MODEL_PATH, MODEL_SHA)
    model = load('docs/产品可视化/原型/public/data/model.json')['source']
    require(model['path'] == MODEL_PATH and model['sha256'] == MODEL_SHA and model['version'] == '161-integrated516', '原型模型来源未对应')
    forms = load('docs/产品可视化/原型/public/data/forms.json')['actions']
    product = load('docs/产品可视化/原型/public/data/product.json')
    selection, _ = pinned('selection')
    base, base_ref = pinned('base')
    require(selection['base515']['path'] == base_ref['path'] and selection['base515']['sha256'] == base_ref['sha256'], '516继承的515原件未对应')
    bundle, _ = pinned('bundle')
    registry, registry_ref = pinned('registry')
    routes, _ = pinned('routes')
    records = []
    action_evidence = []
    for case in CASES:
        form_matches = [f for f in forms if f.get('unit') == case['unit'] and f.get('av') == case['av']]
        require(len(form_matches) == 1, '表单身份重复或缺失')
        form = form_matches[0]
        require(form.get('code') == 'payroll.adjust' and form.get('selection') == 'pins.nativeInput.businessProjection', '表单投影不符')
        require(not any(form.get(k) for k in ['selectedDeltas', 'overlayFields', 'semanticDelta']), '运行表单有未纳本桥的覆盖/差异')
        chosen, chosen_ref = pinned('selection', '/entries/' + str(case['selected']))
        exact_identity(chosen, case)
        require(chosen.get('designCandidateSelected') is True and chosen.get('newSubmissionAllowed') is True, '非所选设计候选')
        require(chosen['inheritFrom'] == {'source': 'base515', 'pointer': '/entries/' + str(case['selected'])}, '未沿准确515继承')
        base_row_ref = source(base_ref['path'], '/entries/' + str(case['selected']))
        base_row = at(base, base_row_ref['pointer'])
        exact_identity(base_row, case)
        require(base_row['localOverridePointer'] == '/overrides/' + str(case['override']), '515 override未对应')
        override_ref = source(base_ref['path'], base_row['localOverridePointer'])
        override = at(base, override_ref['pointer'])
        exact_identity(override, case)
        detail, detail_ref = pinned('detail', '/entries/' + str(case['detail']))
        require(override['selectedDetailedDesign'] == detail_ref, '详细职责未被当前继承链采用')
        exact_identity(detail, case)
        require(detail['callerMode'] == 'interactive_main', '非本人工准确职责')
        product_matches = [a for a in product['actions'] if a['unit'] == case['unit'] and a['av'] == case['av']]
        require(len(product_matches) == 1 and product_matches[0]['source'] == detail_ref, '产品动作来源不符')
        native_pointer = '/$defs/' + case['root']
        native_ref = source(PINS['bundle'][0], native_pointer)
        require(detail['pins']['nativeInput'] == native_ref, '实际采用native输入指针不符')
        native = at(bundle, native_pointer)
        require(native['$id'] == 'urn:mrpmes:native489:fork:' + case['root'], '派生原件$id不符')
        require(native['$schema'] == 'https://json-schema.org/draft/2020-12/schema', '未核的Schema方言')
        require(native['properties']['commandCode']['const'] == 'payroll.adjust', '原命令常量不符')
        require(native.get('type') == 'object' and 'business' in native.get('required', []) and not (set(native) & FORBIDDEN), '原生根到B存在未核条件或不再必填')
        business_pointer = native_pointer + '/properties/business'
        business_ref = source(PINS['bundle'][0], business_pointer)
        require(form['rootSource'] == business_ref, '表单B根来源不符')
        business = at(bundle, business_pointer)
        parent_path = U440 + 'contracts/' + case['parent']
        parent = load(parent_path, case['parentSha'])
        require(parent['properties']['business'] == business, '派生B与精确父B变化，须重新审查')
        route_ref = source(PINS['routes'][0], '/roleRoutes/' + str(case['selected']))
        route = at(routes, route_ref['pointer'])
        require(route['actionVariantKey'] == case['av'], '历史路线AV未对应')
        request_routes = [r for r in route['roles'] if r['role'] == 'request']
        require(len(request_routes) == 1, '历史request路线不唯一')
        historical = request_routes[0]
        require(historical['resourcePath'] == native_ref['path'] and historical['resourcePointer'] == native_ref['pointer'] and historical['uri'] == native['$id'], '历史派生根未对应')
        require(historical.get('newStructuralOverlay') is True and route.get('sourceGuardAndBodyAdoptionComplete') is False, '历史overlay/原截点声明有变，不得删去')
        common_chain = [
            {'kind': 'selected_516_to_515', 'from': chosen_ref, 'to': base_row_ref, 'inheritFrom': copy.deepcopy(chosen['inheritFrom'])},
            {'kind': 'base_515_local_override', 'from': base_row_ref, 'to': override_ref},
            {'kind': 'override_to_exact_detail', 'from': override_ref, 'to': detail_ref},
            {'kind': 'exact_detail_to_native_request', 'from': detail_ref, 'to': native_ref, 'pin': '/pins/nativeInput'},
            {'kind': 'required_inline_business_property', 'from': native_ref, 'to': business_ref, 'property': 'business', 'parentRequired': True, 'parentAdditionalProperties': native.get('additionalProperties')},
            {'kind': 'historical_native_overlay_declaration', 'from': route_ref, 'to': native_ref, 'newStructuralOverlay': True, 'sourceGuardAndBodyAdoptionCompleteAtHistorical489': False, 'notFinal516Status': True},
            {'kind': 'business_equals_exact_contracts440_parent', 'from': source(parent_path, '/properties/business'), 'to': business_ref, 'structuralEquality': True},
        ]
        for location in case['ats']:
            target_pin = TARGETS[location]
            require(re.fullmatch(r'[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*', location) is not None, '只处理非数组属性路径')
            chain = copy.deepcopy(common_chain)
            node = business
            pointer = business_pointer
            for name in target_pin['inline']:
                require(isinstance(node, dict) and '$ref' not in node and node.get('type') == 'object', '根到外部边不是已核inline对象')
                require(not (set(node) & FORBIDDEN), '根到引用路径含未支持组合条件')
                require(name in node.get('properties', {}) and name in node.get('required', []), '根到引用属性或required变化')
                next_pointer = pointer + '/properties/' + name
                chain.append({'kind': 'required_inline_property', 'from': source(PINS['bundle'][0], pointer), 'to': source(PINS['bundle'][0], next_pointer), 'property': name, 'parentRequired': True, 'parentAdditionalProperties': node.get('additionalProperties')})
                node = node['properties'][name]
                pointer = next_pointer
            require(node == {'$ref': target_pin['uri']}, '外部$ref值/验证兄弟关键词变化')
            role_matches = [(i, r) for i, r in enumerate(registry['roles']) if r.get('uri') == target_pin['uri']]
            require(len(role_matches) == 1 and role_matches[0][0] == target_pin['role'], '精确URI目录不唯一或位置变化')
            role_index, role = role_matches[0]
            target_path = U440 + 'contracts/' + target_pin['file']
            require(role['path'] == target_path and role['sha256'] == target_pin['sha'], 'URI到固定外部原件未对应')
            target = load(target_path, target_pin['sha'])
            require(target.get('$id') == target_pin['uri'] and target.get('$schema') == native['$schema'], '外部资源$id或Schema方言不符')
            chain.append({'kind': 'explicit_absolute_ref', 'from': source(PINS['bundle'][0], pointer), 'refValue': target_pin['uri'], 'registrySource': source(PINS['registry'][0], '/roles/' + str(role_index)), 'to': source(target_path, ''), 'exactId': target['$id'], 'validationSiblings': []})
            branch_node = at(target, target_pin['branchPointer'])
            if target_pin['branchPointer']:
                require('origin' in target.get('required', []) and not (set(target) & FORBIDDEN), '外部父对象origin条件变化')
                chain.append({'kind': 'required_external_inline_property', 'from': source(target_path, ''), 'to': source(target_path, target_pin['branchPointer']), 'property': 'origin', 'parentRequired': True, 'parentAdditionalProperties': target.get('additionalProperties')})
            require(isinstance(branch_node.get('oneOf'), list) and len(branch_node['oneOf']) == 2, '显式分支结构变化')
            no_conditional(branch_node)
            branch_source = source(target_path, target_pin['branchPointer'])
            branches = [b for b in form.get('branches', []) if b.get('kind') == 'oneOf' and b.get('at') == location]
            require(len(branches) == 1, '扁平分支缺失或重复')
            branch = branches[0]
            require(branch['source'] == branch_source and branch['schema'] == branch_node['oneOf'], '扁平分支与精确外部节点未对应')
            variants = []
            for index, schema in enumerate(branch_node['oneOf']):
                require(schema.get('type') == 'object' and schema.get('additionalProperties') is False, '非所审封闭对象分支')
                require(schema['properties']['kind'] == {'const': target_pin['consts'][index]} and 'kind' in schema['required'], '原kind常量或required变化')
                views = [v for v in branch['variants'] if v['index'] == index]
                require(len(views) == 1, 'variant index未精确对应')
                fields = []
                for field in views[0]['fields']:
                    field_path = field['path']
                    if not field_path.startswith(location + '.') or '[]' in field_path:
                        continue
                    relative = field_path[len(location) + 1:]
                    raw = property_node(schema, relative)
                    if not isinstance(raw, dict) or '$ref' in raw:
                        continue
                    constraints = field.get('constraints', {})
                    if 'const' in constraints and constraints['const'] is None:
                        continue
                    is_const = 'const' in constraints and constraints['const'] is not None and primitive(constraints['const']) and constraints['const'] == raw.get('const') and 'const' in raw
                    enum = constraints.get('enum')
                    is_enum = isinstance(enum, list) and bool(enum) and all(primitive(v) for v in enum) and enum == raw.get('enum')
                    if not (is_const or is_enum):
                        continue
                    require(all((k in constraints) == (k in raw) and (k not in constraints or constraints[k] == raw[k]) for k in ['const', 'enum']), '原const/enum双重限制不完全对应')
                    leaf_pointer = target_pin['branchPointer'] + '/oneOf/' + str(index) + ''.join('/properties/' + part for part in relative.split('.'))
                    leaf_source = source(target_path, leaf_pointer)
                    require(field['source'] == leaf_source and at(target, leaf_pointer) == raw, '常量/枚举叶子准确来源未对应')
                    fields.append({'path': field_path, 'source': leaf_source, 'constraints': {k: copy.deepcopy(constraints[k]) for k in ['const', 'enum'] if k in constraints}, 'type': field['type']})
                require(len(fields) == 1 and fields[0]['path'] == location + '.kind', '本显式桥仅允许所审六个kind位置；不递归外部叶引用')
                variants.append({'index': index, 'fields': fields})
                chain.append({'kind': 'oneOf_direct_properties_leaf', 'from': branch_source, 'variantIndex': index, 'via': source(target_path, target_pin['branchPointer'] + '/oneOf/' + str(index)), 'to': fields[0]['source'], 'instanceFieldPath': fields[0]['path'], 'constraints': fields[0]['constraints'], 'required': schema['required'], 'additionalProperties': False})
            records.append({'unit': form['unit'], 'av': form['av'], 'code': form['code'], 'selection': form['selection'], 'rootSource': form['rootSource'], 'at': location, 'source': branch_source, 'branchSchema': copy.deepcopy(branch_node['oneOf']), 'variants': variants, 'selectionSource': chosen_ref, 'bridgeChain': chain})
        action_evidence.append({'unit': case['unit'], 'av': case['av'], 'selectionSource': chosen_ref, 'detailSource': detail_ref, 'nativeRequest': native_ref, 'businessRoot': business_ref, 'historicalOverlay': {'routeSource': route_ref, 'requestDeclaration': historical, 'sourceGuardAndBodyAdoptionCompleteAtHistorical489': route['sourceGuardAndBodyAdoptionComplete'], 'notFinal516Status': True}, 'businessEqualsExactParent': source(parent_path, '/properties/business'), 'runtimeFormDecorationAbsent': True})
    counts = {'branches': len(records), 'units': len({r['unit'] for r in records}), 'variants': sum(len(r['variants']) for r in records), 'positions': sum(len(v['fields']) for r in records for v in r['variants'])}
    require(counts == {'branches': 3, 'units': 2, 'variants': 6, 'positions': 6}, '限定范围或计数变化，须重新审查')
    output = {'kind': 'explicit_people_external_ref_trial_bridges_not_business_validation', 'modelSource': model, 'counts': counts, 'branches': records}
    text = json.dumps(output, ensure_ascii=False, indent=2) + '\n'
    script_relative = Path(__file__).resolve().relative_to(ROOT).as_posix()
    evidence = {'kind': 'people_explicit_external_trial_bridge_source_verification', 'baseline': 'MEM-0518 / 161-integrated516', 'passed': True, 'finiteSourceChecks': checks, 'counts': counts, 'currentModelSource': model, 'actions': action_evidence, 'exportedInstances': [{'unit': r['unit'], 'av': r['av'], 'at': r['at'], 'selectionSource': r['selectionSource'], 'source': r['source'], 'variants': r['variants'], 'bridgeSteps': len(r['bridgeChain'])} for r in records], 'sourceOutput': {'path': OUT.relative_to(ROOT).as_posix(), 'sha256': hashlib.sha256(text.encode('utf-8')).hexdigest()}, 'generator': source(script_relative), 'scope': '仅2准确unit的3处显式根到外部oneOf桥，6个kind常量位置；目录字段形状沿316，不合并或修改旧65目录/helper。', 'supportedSyntax': ['准确固定原B内required properties步骤', '3个已审绝对URN外部边，固定registry path/SHA/pointer/$id', '分支内直接properties可定位的非NULL原const或显式primitive enum，当前实际只有六个字符串const'], 'stillUnsupported': ['通用/动态/相对/锚/循环外部引用解析和其它unit/分支', '递归跨外部$ref取叶const/enum，DocRef正文内容或批准签发', 'allOf/anyOf/if/then/else/not组合分支采用', 'const=NULL、object/NULL或Bootstrap缺根证明自动填写', '未物化运行selectedDeltas/overlayFields/semanticDelta', '静默移除兄弟专用旧字段、旧标量根/NULL或原未知请求键', '完整Schema引擎、真实来源/权限/完整集合/独立批准与实际业务成功判定'], 'nullAndOldValueBoundary': '仅导出kind试填差异来源；保旧receipt/approvedSource等值不保证封闭对象合法，根NULL不因新增子路径自动变合法对象。NULL仍原独立显式按钮，unknown仍查原键。', 'historicalOverlayRetained': True, 'businessOrApprovalValidated': False, 'schemaOrModelChanged': False, 'sharedOrFrozenFilesModified': False, 'browserVerified': False, 'buildRun': False, 'deterministicOutput': True, 'checkMode': 'python3 docs/产品可视化/工具/生成人事显式外部试填桥.py --check，仅比对本两个新产物，非浏览器/Schema验收', 'frozen316AuditScopePreserved': True}
    return text, json.dumps(evidence, ensure_ascii=False, indent=2) + '\n', counts, checks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    output, evidence, counts, finite_checks = build()
    for path, text in [(OUT, output), (EVIDENCE, evidence)]:
        if args.check:
            if not path.exists() or path.read_bytes() != text.encode('utf-8'):
                raise ValueError('独立产物需重建: ' + path.relative_to(ROOT).as_posix())
        else:
            path.write_text(text, encoding='utf-8')
    print(json.dumps({'passed': True, 'mode': 'check' if args.check else 'rebuild', 'counts': counts, 'finiteSourceChecks': finite_checks, 'nullConstExported': False, 'sharedFilesChanged': False, 'browserVerified': False}, ensure_ascii=False))


if __name__ == '__main__':
    main()

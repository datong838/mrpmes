#!/usr/bin/env python3
# coding: utf-8
"""Generate one explicit finance external-ref trial bridge; never execute business.

Only the selected material.reassignUseCost logical.business -> business schema
edge is allowlisted. No registry search, remote loading, nested-ref expansion,
NULL adoption, Schema alteration, or changes to the VIS316 candidate directory.
"""
from pathlib import Path
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parents[3]
VIS = ROOT / 'docs/产品可视化'
OUT = VIS / '原型/src/finance-external-branch-trial-sources.json'
PROOF = VIS / '核查/财务显式外部试填桥来源验证.json'
UNIT = 'UNIT515-6f584df752339bbbd5870148'
AV = 'AV460-4601dd056d39287f80e3'
CODE = 'material.reassignUseCost'
MODEL = {'path': 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json', 'sha256': '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'}
CONTRACT_DIR = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts/'
LOGICAL = {'path': CONTRACT_DIR + 'cost-purpose455.logicalRequest-' + AV + '.schema.json', 'sha256': '7abc6d85a54d1369b0ab851835f131e80d3d667747a4ed186212f29d1bb2b0a0', 'pointer': '/properties/business'}
BUSINESS = {'path': CONTRACT_DIR + 'cost-purpose455.business-' + AV + '.schema.json', 'sha256': 'b4f28a25820bae2c5733f17820efe8999fa25fb3cb7b989aa8a76d454693b1f4', 'pointer': ''}
URI = 'urn:mrpmes:integration465:cost-purpose455.business-' + AV
AT = 'payload.sourceUse'
BRANCH = {**BUSINESS, 'pointer': '/properties/payload/properties/sourceUse'}
KINDS = ['native_use', 'legacy_classified_use']
WARNING = ('这里只明确来源类型试填意图。两个分支复用旧use.id/sourceDigest路径，改变kind会改变来源命名空间；'
           '保留旧引用不代表它在新类型下真实可用，须重新核对原use正文、规范摘要、完整native桥与用途预算。'
           'legacy发现native桥须拒旧身份并返回规范身份供重新确认，不静默改冻结意图，也不再领第二份额度。')


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + '\n'


def pointer(value, ptr):
    if not isinstance(ptr, str) or (ptr and not ptr.startswith('/')):
        raise ValueError('only an explicit local JSON pointer is allowed')
    for key in ptr.split('/')[1:]:
        key = key.replace('~1', '/').replace('~0', '~')
        value = value[int(key)] if isinstance(value, list) else value[key]
    return value


def require(condition, message):
    if not condition:
        raise ValueError(message)


def generate():
    cache = {}
    checks = []

    def checked(condition, label):
        require(condition, label)
        checks.append(label)

    def load(ref):
        require(isinstance(ref, dict), 'source must be an exact reference')
        path = ref.get('path')
        require(isinstance(path, str) and not Path(path).is_absolute(), 'source must be repository-relative')
        target = (ROOT / path).resolve()
        require(target.is_relative_to(ROOT), 'source must remain inside this repository')
        if path not in cache:
            raw = target.read_bytes()
            cache[path] = {'sha256': hashlib.sha256(raw).hexdigest(), 'value': json.loads(raw)}
        item = cache[path]
        checked(item['sha256'] == ref.get('sha256'), 'SHA256 ' + path)
        return pointer(item['value'], ref.get('pointer', ''))

    state = json.loads((ROOT / 'docs/project-memory/10-当前设计状态.json').read_text())
    checked(all(state['working_model'][k] == MODEL[k] for k in MODEL), '10 explicitly selects this 161 model')
    load(MODEL)
    selection_key = state['current_candidate_submission_selection_key']
    selection_ref = state[selection_key]
    selected = load(selection_ref)
    matches = [(i, e) for i, e in enumerate(selected['entries']) if e.get('unitKey') == UNIT]
    checked(len(matches) == 1, 'one exact unit in current516 selection')
    index, entry = matches[0]
    for k, v in [('actionVariantKey', AV), ('commandCode', CODE), ('pageId', 'FIN-05'), ('futureMode', 'interactive_subtask')]:
        checked(entry.get(k) == v, 'current516 exact ' + k)
    checked(entry.get('designCandidateSelected') is True and entry.get('newSubmissionAllowed') is True, 'selected design only, not runtime permission')
    checked(entry.get('runtimePermissionIssued') is False, 'runtime permission was not issued')
    selection_source = {'path': selection_ref['path'], 'sha256': selection_ref['sha256'], 'pointer': '/entries/' + str(index)}
    selection_chain = [{'source': selection_source, 'meaning': 'current516 accurate unit selection'}]
    # Follow only this entry's explicit inheritance, never choose a maximum file number.
    inherited = entry['inheritFrom']
    checked(inherited['source'] == 'base515', 'current516 inherits this exact base515 entry')
    base_ref = selected['base515']
    base = load(base_ref)
    base_entry = pointer(base, inherited['pointer'])
    checked(base_entry.get('unitKey') == UNIT and base_entry.get('actionVariantKey') == AV and base_entry.get('commandCode') == CODE, 'base515 same original identity')
    selection_chain.append({'source': {**base_ref, 'pointer': inherited['pointer']}, 'meaning': 'explicit base515 inheritance'})
    prior = base_entry['inheritFrom']
    checked(prior['source'] == 'baseGlobalSelection', 'base515 inherits an explicit global role selection')
    global_ref = base['baseGlobalSelection']
    global_doc = load(global_ref)
    global_entry = pointer(global_doc, prior['pointer'])
    checked(global_entry.get('actionVariantKey') == AV and global_entry.get('commandCode') == CODE and global_entry.get('pageId') == 'FIN-05', 'global502 role entry same AV/code/page')
    logical_role = global_entry['selectedFiveSchemaRoles']['logicalRequest']
    checked(logical_role['path'] == LOGICAL['path'] and logical_role['sha256'] == LOGICAL['sha256'], 'selected logical role path/SHA is exactly allowlisted')
    selection_chain.append({'source': {**global_ref, 'pointer': prior['pointer']}, 'meaning': 'explicit selected logicalRequest role'})

    logical_doc = load({**LOGICAL, 'pointer': ''})
    root_node = load(LOGICAL)
    checked(logical_doc['$id'] == logical_role['uri'], 'logical document $id matches the selected role URI')
    checked(root_node == {'$ref': URI}, 'business root contains only the exact external URN ref')
    business_doc = load(BUSINESS)
    checked(business_doc['$id'] == URI, 'external business $id equals the original $ref URI')
    branch_node = load(BRANCH)
    checked(isinstance(branch_node.get('oneOf'), list) and len(branch_node['oneOf']) == 2, 'one external oneOf family, exactly two variants')
    # No references are followed after the single explicit edge above.
    forms = json.loads((VIS / '原型/public/data/forms.json').read_text())['actions']
    form_matches = [f for f in forms if f.get('unit') == UNIT]
    checked(len(form_matches) == 1, 'one exact expanded form')
    form = form_matches[0]
    checked(form.get('av') == AV and form.get('code') == CODE and form.get('selection') == 'logicalRequest.business', 'form AV/code/selection accurate')
    checked(form.get('rootSource') == LOGICAL, 'form root preserves the actual logical business ref node')
    branches = [b for b in form['branches'] if b.get('kind') == 'oneOf' and b.get('at') == AT]
    checked(len(branches) == 1 and branches[0]['source'] == BRANCH, 'expanded oneOf exact external source')
    form_branch = branches[0]
    checked(form_branch['schema'] == branch_node['oneOf'], 'expanded oneOf equals the original external nodes')
    strict = json.loads((VIS / '原型/src/direct-branch-trial-sources.json').read_text())
    checked(not any(b['unit'] == UNIT and b['at'] == AT for b in strict['branches']), 'VIS316 directory stays intentionally unbridged')

    variants = []
    skipped = []
    for vi, schema in enumerate(branch_node['oneOf']):
        checked(schema.get('type') == 'object' and schema.get('additionalProperties') is False, 'variant ' + str(vi) + ' closed object')
        checked(not any(k in schema for k in ['$ref', 'allOf', 'anyOf', 'oneOf']), 'variant ' + str(vi) + ' has no root resolver/composition hop')
        form_variant = next(v for v in form_branch['variants'] if v['index'] == vi)
        fields = []
        for name, node in schema.get('properties', {}).items():
            field_path = AT + '.' + name
            if not isinstance(node, dict) or '$ref' in node or node.get('type') in ['object', 'array', 'null']:
                skipped.append({'variant': vi, 'path': field_path, 'reason': 'not a direct scalar const/enum; nested objects/refs/NULL are never expanded'})
                continue
            constraints = {k: node[k] for k in ['const', 'enum'] if k in node}
            if not constraints or ('const' in constraints and constraints['const'] is None):
                skipped.append({'variant': vi, 'path': field_path, 'reason': 'no direct non-NULL const/enum'})
                continue
            checked(field_path == AT + '.kind' and constraints == {'const': KINDS[vi]}, 'only the two allowlisted original kind constants')
            source = {**BUSINESS, 'pointer': BRANCH['pointer'] + '/oneOf/' + str(vi) + '/properties/' + name}
            checked(load(source) == node, 'direct field exact original source node')
            field = next(f for f in form_variant['fields'] if f['path'] == field_path)
            checked(field['source'] == source and all(field['constraints'].get(k) == v for k, v in constraints.items()), 'expanded field agrees with original source/constraint')
            fields.append({'path': field_path, 'source': source, 'constraints': constraints, 'type': field['type']})
        checked(len(fields) == 1, 'one discriminator position per variant')
        variants.append({'index': vi, 'fields': fields})

    bridge_chain = [
        {'kind': 'external_ref', 'from': LOGICAL, 'ref': URI, 'to': BUSINESS, 'targetId': URI},
        {'kind': 'direct_properties', 'from': BUSINESS, 'properties': ['payload', 'sourceUse'], 'to': BRANCH},
    ]
    counts = {'branches': 1, 'units': 1, 'variants': 2, 'positions': 2}
    branch = {'unit': UNIT, 'av': AV, 'code': CODE, 'selection': form['selection'], 'rootSource': LOGICAL,
              'at': AT, 'source': BRANCH, 'variants': variants, 'branchSchema': branch_node['oneOf'], 'bridgeChain': bridge_chain,
              'selectionSource': selection_source, 'businessWarning': WARNING,
              'businessValidated': False, 'oldSourceNamespaceVerified': False}
    output = {'kind': 'explicit_finance_external_ref_bridge_structural_candidates_not_business_validation',
              'modelSource': state['working_model'], 'selectionSource': selection_source,
              'counts': counts, 'branches': [branch], 'selectionChain': selection_chain,
              'unsupported': ['bill same-file local refs', 'all other units/AVs/oneOf families', 'nested references or compositions',
                              'NULL const/type adoption', 'array fields', 'source-use ID/digest interpretation or replacement',
                              'domain execution, approval, source eligibility, runtime permission']}
    generator_path = Path(__file__).resolve()
    proof = {'revision': 'VIS318-FINANCE-EXPLICIT-EXTERNAL-TRIAL-BRIDGE-0001', 'passed': True,
             'scope': 'Only one explicit selected finance external-ref family and two direct kind positions; not all-branch semantic or runtime validation.',
             'counts': counts, 'finiteChecks': len(checks), 'checked': checks,
             'authority': {'path': 'docs/project-memory/10-当前设计状态.json',
                           'selectionKey': selection_key, 'modelPointer': '/working_model'},
             'selectionSource': selection_source, 'selectionChain': selection_chain,
             'bridgeChain': bridge_chain, 'branchSchemaSource': BRANCH, 'wholeBranchMatchesExpandedForm': True, 'businessWarning': WARNING,
             'eligibleFields': [{'variant': v['index'], **f} for v in variants for f in v['fields']],
             'skippedDirectProperties': skipped,
             'proseAlreadyActuallyRead': {'path': 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/costPurpose455/成本用途重归反向预算事务估值与岗位消费详细设计.md',
                                         'sha256': hashlib.sha256((ROOT / 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/costPurpose455/成本用途重归反向预算事务估值与岗位消费详细设计.md').read_bytes()).hexdigest(),
                                         'range': '前序只读审计实际全文§1–6，当前脚本仅核引用链与位置，不把扫描算正文读透'},
             'checksDoNotProve': ['old use namespace valid after kind switch', 'canonical use or no-native-bridge eligibility',
                                 'source body/ledger/report/control/period/approval/permission correctness', 'business execution or GUI'],
             'noRuntimeCalls': True, 'buildExecuted': False, 'browserExecuted': False,
             'generator': {'path': str(generator_path.relative_to(ROOT)), 'sha256': hashlib.sha256(generator_path.read_bytes()).hexdigest()},
             'output': {'path': str(OUT.relative_to(ROOT)), 'sha256': hashlib.sha256(dump(output).encode()).hexdigest()},
             'unchanged': ['VIS316 helper/directory', 'original schemas/model', 'frozen previous audits/tests/components', 'shared UI/memory/fees/index/navigation']}
    return output, proof


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify exact generated bytes without writing')
    args = parser.parse_args()
    output, proof = generate()
    for path, value in [(OUT, output), (PROOF, proof)]:
        text = dump(value)
        if args.check:
            require(path.exists() and path.read_text() == text, 'generated content differs: ' + str(path.relative_to(ROOT)))
        else:
            path.write_text(text)
    print(json.dumps({'passed': True, 'checkOnly': args.check, 'counts': output['counts'], 'finiteChecks': proof['finiteChecks']}, ensure_ascii=False))


if __name__ == '__main__':
    main()

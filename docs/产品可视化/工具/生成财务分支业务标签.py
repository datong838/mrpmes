#!/usr/bin/env python3
# coding: utf-8
"""Generate precise display-only Chinese labels for four already-reviewed finance inputs.

No shared UI, original Schema, wire value, business input, or prior evidence is
changed. Every field occurrence remains pinned to its own original source node.
"""
from pathlib import Path
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parents[3]
VIS = ROOT / 'docs/产品可视化'
OUT = VIS / '原型/src/finance-branch-business-labels.json'
PROOF = VIS / '核查/财务分支业务标签来源.json'
MODEL = {'path': 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json', 'sha256': '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'}
P1 = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'
P1_SHA = '7cd8135b517ee809eab7b72f303aedbbfb17ace839c4d862ada4eeda86eff630'
P2 = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P2-计划成本期间费用契约/28准确入口完整业务与真实结果510.bundle.schema.json'
P2_SHA = 'd7217aacf78161cb2eb497fbb411ebaf8379358c0c4931d09c89209419b4fe21'
LOGICAL = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts/cost-purpose455.logicalRequest-AV460-4601dd056d39287f80e3.schema.json'
LOGICAL_SHA = '7abc6d85a54d1369b0ab851835f131e80d3d667747a4ed186212f29d1bb2b0a0'
TARGETS = [
    {'unit': 'UNIT515-6f584df752339bbbd5870148', 'av': 'AV460-4601dd056d39287f80e3', 'code': 'material.reassignUseCost', 'selection': 'logicalRequest.business', 'rootSource': {'path': LOGICAL, 'sha256': LOGICAL_SHA, 'pointer': '/properties/business'}, 'paths': ['payload.sourceUse', 'payload.sourceUse.kind', 'payload.sourceUse.use', 'payload.sourceUse.use.id', 'payload.sourceUse.use.sourceDigest']},
    {'unit': 'UNIT515-757bdb499c2556faad586463', 'av': 'AV458-6a45e8c56c534f98bc31', 'code': 'payment.registerActual', 'selection': 'business', 'rootSource': {'path': P1, 'sha256': P1_SHA, 'pointer': '/$defs/B-AV458-6a45e8c56c534f98bc31'}, 'paths': ['payload.method', 'payload.direction', 'payload.counterpartyKind']},
    {'unit': 'UNIT515-029bde207a390d698ae0b91c', 'av': 'AV458-7ed712f1e937cfca8766', 'code': 'settlement.confirmSources', 'selection': 'business', 'rootSource': {'path': P1, 'sha256': P1_SHA, 'pointer': '/$defs/B-AV458-7ed712f1e937cfca8766'}, 'paths': ['payload.documentKind']},
    {'unit': 'UNIT515-c32ca6787c5919a6009e1d88', 'av': 'AV458-b8a33ccf78f57cb0c9d6', 'code': 'mold.recordMaintenanceExpense', 'selection': 'business', 'rootSource': {'path': P2, 'sha256': P2_SHA, 'pointer': '/$defs/B-AV458-b8a33ccf78f57cb0c9d6'}, 'paths': ['payload.basis', 'payload.basis.kind', 'payload.basis.amount']},
]
CONSTRAINT_KEYS = ['enum', 'const', 'format', 'pattern', 'minimum', 'maximum', 'minLength', 'maxLength', 'minItems', 'maxItems', 'additionalProperties']
WARNING = ('切换原生/旧分类来源类型后，原use身份与sourceDigest仍须按新命名空间重新核查；'
           '旧分类源须查清无原生桥，有桥应拒旧身份并返回规范来源供重新确认。'
           '中文标签和保留原值不证明真实来源可用，不生成预算、批准或用途事件。')


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + '\n'


def at(value, pointer):
    if pointer and not pointer.startswith('/'):
        raise ValueError('exact local JSON pointer required')
    for key in pointer.split('/')[1:]:
        key = key.replace('~1', '/').replace('~0', '~')
        value = value[int(key)] if isinstance(value, list) else value[key]
    return value


def occurrences(form):
    for i, field in enumerate(form['fields']):
        yield field, 'canonical.fields/' + str(i)

    def branches(items, origin):
        for bi, branch in enumerate(items):
            for vi, variant in enumerate(branch.get('variants', [])):
                base = origin + '/' + str(bi) + '/variants/' + str(vi)
                for fi, field in enumerate(variant['fields']):
                    yield field, base + '/fields/' + str(fi)
                yield from branches(variant.get('branches', []), base + '/branches')
    yield from branches(form['branches'], 'branches')


def presentation(target, field):
    path, ptr = field['path'], field['source']['pointer']
    options = {}
    if target['code'] == 'material.reassignUseCost':
        native = '/oneOf/0' in ptr
        legacy = '/oneOf/1' in ptr
        family = '原生正耗用' if native else '旧分类正耗用' if legacy else '正耗用'
        labels = {'payload.sourceUse': '真实正耗用来源', 'payload.sourceUse.kind': '正耗用来源类型',
                  'payload.sourceUse.use': family + '事件引用', 'payload.sourceUse.use.id': family + '事件标识',
                  'payload.sourceUse.use.sourceDigest': family + '正文摘要'}
        label = labels[path]
        options = {'native_use': '原生正耗用', 'legacy_classified_use': '旧分类正耗用（须查无原生桥）'}
    elif target['code'] == 'payment.registerActual':
        label = {'payload.method': '实际收付登记方式', 'payload.direction': '资金流向', 'payload.counterpartyKind': '款项归属对象类型'}[path]
        options = {'bank': '银行原款登记', 'cash': '现金原款登记', 'incoming': '资金流入', 'outgoing': '资金流出',
                   'business_partner': '往来方', 'employee': '员工', 'payroll_batch': '工资批次（非单人成功额）'}
    elif target['code'] == 'settlement.confirmSources':
        label = '结算单据类型'
        options = {'settlement': '结算债务单', 'credit_note': '独立贷项单'}
    else:
        if path == 'payload.basis':
            label = '模具费用依据'
        elif path == 'payload.basis.kind':
            label = '维护费用依据类型'
            options = {'unknown': '未知依据', 'no_charge': '明确免收', 'estimated': '估计依据'}
        else:
            label = ('未知费用金额（不作零）' if field['type'] == 'null' else
                     '免收金额（明确为零）' if field['constraints'].get('const') == '0' else '估计费用金额')
            options = {'0': '免收零金额'}
    raw = [field['constraints']['const']] if 'const' in field['constraints'] else field['constraints'].get('enum', [])
    # This deliberately selected scope has only original string-valued options.
    # NULL/type:null and ordinary scalar amount/identity fields have no option.
    if any(not isinstance(value, str) for value in raw):
        raise ValueError('unexpected raw option type in this narrow display scope')
    if any(value not in options for value in raw):
        raise ValueError('untranslated original option; do not silently broaden the scope')
    return label, {value: options[value] for value in raw}


def generate():
    cache, checks, proof_forms, output_forms = {}, [], [], []

    def check(condition, label):
        if not condition:
            raise ValueError(label)
        checks.append(label)

    def load(ref):
        path = ref['path']
        target = (ROOT / path).resolve()
        check(not Path(path).is_absolute() and target.is_relative_to(ROOT), 'repository source ' + path)
        if path not in cache:
            raw = target.read_bytes()
            cache[path] = {'sha': hashlib.sha256(raw).hexdigest(), 'value': json.loads(raw)}
        item = cache[path]
        check(item['sha'] == ref['sha256'], 'original SHA ' + path)
        return at(item['value'], ref.get('pointer', ''))

    state = json.loads((ROOT / 'docs/project-memory/10-当前设计状态.json').read_text())
    check(all(state['working_model'][k] == v for k, v in MODEL.items()), '10 explicitly selects the reviewed 161 model')
    load(MODEL)
    selection_ref = state[state['current_candidate_submission_selection_key']]
    selection = load(selection_ref)
    base_ref = selection['base515']
    base = load(base_ref)
    forms = json.loads((VIS / '原型/public/data/forms.json').read_text())['actions']
    for target in TARGETS:
        selected = [(i, x) for i, x in enumerate(selection['entries']) if x.get('unitKey') == target['unit']]
        check(len(selected) == 1, 'one current unit ' + target['unit'])
        index, entry = selected[0]
        check(entry.get('actionVariantKey') == target['av'] and entry.get('commandCode') == target['code'], '516 exact AV/code ' + target['unit'])
        check(entry.get('designCandidateSelected') is True and entry.get('runtimePermissionIssued') is False, 'design selection is not runtime permission ' + target['unit'])
        inherited = entry['inheritFrom']
        check(inherited['source'] == 'base515', 'explicit base515 inheritance ' + target['unit'])
        base_entry = at(base, inherited['pointer'])
        check(base_entry.get('unitKey') == target['unit'] and base_entry.get('actionVariantKey') == target['av'], 'base515 original identity ' + target['unit'])
        selection_source = {**{k: selection_ref[k] for k in ['path', 'sha256']}, 'pointer': '/entries/' + str(index)}
        if 'localOverridePointer' in base_entry:
            override = at(base, base_entry['localOverridePointer'])
            detailed = load(override['selectedDetailedDesign'])
            check(detailed['unitKey'] == target['unit'] and detailed['actionVariantKey'] == target['av'], 'selected 514 detailed design identity')
            check(detailed['business'] == target['rootSource'], 'selected detailed business root')
            authority = override['selectedDetailedDesign']
        else:
            previous = base_entry['inheritFrom']
            check(previous['source'] == 'baseGlobalSelection', 'explicit inherited global role')
            global_ref = base['baseGlobalSelection']
            global_doc = load(global_ref)
            chosen = at(global_doc, previous['pointer'])
            check(chosen.get('actionVariantKey') == target['av'] and chosen.get('commandCode') == target['code'], 'inherited global same original AV/code')
            role = chosen['selectedFiveSchemaRoles']['logicalRequest']
            check(role['path'] == target['rootSource']['path'] and role['sha256'] == target['rootSource']['sha256'], 'selected logical role')
            authority = {**global_ref, 'pointer': previous['pointer']}
        original_root = load(target['rootSource'])
        if target['selection'] == 'logicalRequest.business':
            external_path = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts/cost-purpose455.business-' + target['av'] + '.schema.json'
            external_ref = {'path': external_path, 'sha256': 'b4f28a25820bae2c5733f17820efe8999fa25fb3cb7b989aa8a76d454693b1f4', 'pointer': ''}
            external = load(external_ref)
            check(original_root == {'$ref': external['$id']}, 'exact logical root to original external business ID')
        matching = [f for f in forms if f['unit'] == target['unit']]
        check(len(matching) == 1, 'one expanded form')
        form = matching[0]
        check(all(form[k] == target[k] for k in ['unit', 'av', 'code', 'selection', 'rootSource']), 'expanded form precise source identity')
        check(not form.get('selectedDeltas') and not form.get('overlayFields') and not form.get('semanticDelta'), 'no unreviewed overlay in display scope')
        dedup, origin_map = {}, {}
        for field, occurrence in occurrences(form):
            if field['path'] not in target['paths']:
                continue
            source = field['source']
            check('[]' not in field['path'], 'no added array labels')
            raw = load(source)
            expected = {k: raw[k] for k in CONSTRAINT_KEYS if k in raw}
            check(expected == field['constraints'], 'all original constraints ' + field['path'] + '#' + source['pointer'])
            description = raw.get('title') or raw.get('description') or ''
            check(description == field['description'], 'original description ' + field['path'] + '#' + source['pointer'])
            label, options = presentation(target, field)
            key = (field['path'], source['path'], source['sha256'], source['pointer'])
            record = {'path': field['path'], 'source': source, 'constraints': field['constraints'], 'label': label, 'options': options}
            if key in dedup:
                check(dedup[key] == record, 'identical repeated occurrence')
            else:
                dedup[key] = record
            origin_map.setdefault(key, []).append(occurrence)
        fields = list(dedup.values())
        check(set(x['path'] for x in fields) == set(target['paths']), 'all and only selected business paths covered')
        output_forms.append({k: form[k] for k in ['unit', 'av', 'code', 'selection', 'rootSource']} | {'fields': fields,
                             'businessWarning': WARNING if target['code'] == 'material.reassignUseCost' else
                             '仅翻译原字段与原选项；登记/单据类型/费用依据的试填不证明真实资金、债务、免收或批准已经成立。'})
        proof_forms.append({'unit': form['unit'], 'av': form['av'], 'code': form['code'], 'selectionSource': selection_source,
                            'selectedBusinessAuthority': authority, 'rootSource': form['rootSource'], 'records': len(fields),
                            'positions': [{'path': record['path'], 'source': record['source'], 'constraints': record['constraints'],
                                           'descriptionChecked': True, 'occurrences': origin_map[key]} for key, record in dedup.items()]})

    counts = {'forms': len(output_forms), 'positions': sum(len(x['fields']) for x in output_forms),
              'optionLabels': sum(len(f['options']) for x in output_forms for f in x['fields'])}
    output = {'modelSource': state['working_model'], 'forms': output_forms,
              'revision': 'VIS320-FINANCE-BRANCH-BUSINESS-LABELS-0001', 'counts': counts,
              'scope': 'display_only_exact_source_fields_not_business_validation',
              'optionLookupRule': 'Match exact original const/enum JSON value AND type before using options[rawValue]; do not label number0 as original string0.',
              'unsupported': ['other finance actions or fields', 'wire value changes', 'cross-source label fallback', 'business validation or source namespace approval', 'automatic trial adoption, NULL or amount changes']}
    prose = [
        ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/costPurpose455/成本用途重归反向预算事务估值与岗位消费详细设计.md', '实际已读全文§1–6；本次沿§1规范use/无native桥旧分类源与sourceDigest、§5不直接估值确认标签含义'),
        ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeJoint513/P1-结算票据日息写者协议/19入口写者与完整事务说明.md', '实际回读P1-W01、P1-W08：结算债务/独立贷项、实际bank/cash登记与成功行，不发银行指令'),
        ('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P2-计划成本期间费用契约/服务职责与多状态结果510.md', '实际回读模具费用1入口三分支：unknown=NULL/no_charge=0/estimated已知非负；标签不代填或证明'),
    ]
    proof = {'revision': 'VIS320-FINANCE-BRANCH-BUSINESS-LABELS-SOURCE-0001', 'passed': True, 'counts': counts,
             'finiteChecks': len(checks), 'checked': checks, 'forms': proof_forms,
             'actualProseReading': [{'path': p, 'sha256': hashlib.sha256((ROOT / p).read_bytes()).hexdigest(), 'range': scope} for p, scope in prose],
             'businessWarningNotWeakened': WARNING,
             'boundaries': ['同path不同source分别保留，不全局翻kind/use/id/amount。',
                            '只翻实际原const/enum值；没有const/enum的引用/摘要/未知NULL金额只有标签，无新增选项。',
                            'no_charge原const是字符串0，type:null未知没有选项；中文不归一成数字0或自动写NULL。',
                            'direction/counterpartyKind的allOf内准确位置可显示中文，不新增allOf结构采用按钮或改变条件。',
                            '旧use换命名空间仍需核验；工资批次不是单人成功额；结算贷项不代退款；费用依据不代实际分配。'],
             'notClaimed': ['all finance fields labeled', 'GUI tested', 'formal service/source/approval validation', 'wire input edited'],
             'generator': {'path': str(Path(__file__).resolve().relative_to(ROOT)), 'sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest()},
             'output': {'path': str(OUT.relative_to(ROOT)), 'sha256': hashlib.sha256(dump(output).encode()).hexdigest()},
             'sharedOrSchemaOrOldEvidenceChanged': False, 'buildExecuted': False, 'browserExecuted': False}
    return output, proof


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='compare generated bytes without writing')
    args = parser.parse_args()
    output, proof = generate()
    for path, value in [(OUT, output), (PROOF, proof)]:
        text = dump(value)
        if args.check:
            if not path.exists() or path.read_text() != text:
                raise ValueError('generated content differs: ' + str(path.relative_to(ROOT)))
        else:
            path.write_text(text)
    print(json.dumps({'passed': True, 'checkOnly': args.check, 'counts': output['counts'], 'finiteChecks': proof['finiteChecks']}, ensure_ascii=False))


if __name__ == '__main__':
    main()

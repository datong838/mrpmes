# -*- coding: utf-8 -*-
"""Generate only the reviewed payroll-origin business labels; --check is read-only."""
from pathlib import Path
import argparse
import copy
import hashlib
import json

V = Path(__file__).resolve().parents[1]
ROOT = V.parents[1]
OUT = V / '原型/src/people-branch-business-labels.json'
EVIDENCE = V / '核查/人事分支业务标签来源.json'
SYSTEM = 'docs/system/新MES系统设计/'
U25 = SYSTEM + '全波次设计附件/U25整轮审查/'
CODECS = SYSTEM + '全波次设计附件/U21完整契约/contracts440/contracts/'
BUNDLE = U25 + 'native489/contracts/future139.entry.bundle.schema.json'
BUNDLE_SHA = 'aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c'
SELECTION = U25 + 'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
SELECTION_SHA = '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee'
MODEL_PATH = 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
CODEC_PINS = {
    '88bb3e7f0e94': ('b28b473faed9b271dfb1155356bf9a19e0bd624b38a27a1f7fe24a278573ca24', 'urn:mrpmes:contracts440:parent-codec:88bb3e7f0e94298b4790'),
    '83a2335ea08c': ('e93e5d05560d3e03fc5d9e22666b6caf1ddafb09aa140e7b54b814a6a22141a7', 'urn:mrpmes:contracts440:parent-codec:83a2335ea08c57f9c88b'),
    '1bdec5a36c57': ('b661b18aaac566a687c969be564e06cdac81329f0f9f0ef5a29a586aa4dc5572', 'urn:mrpmes:contracts440:parent-codec:1bdec5a36c57b2cfeab9'),
    '02e02d8faf4d': ('3593b7c9db3b052f5cbf2bb11bd1af5a361934bae0d7117efb67beb44adacafc', 'urn:mrpmes:contracts440:parent-codec:02e02d8faf4d58556f0e'),
}
CASES = [
    ('UNIT515-a4a6eeeac7df9c1ebc0abd85', 'AV458-b2326519258b440dfa29', 'afab0547fe897ec59c9370da', 263, 10),
    ('UNIT515-3adc81ed5c7f3cc402ef89ba', 'AV458-8a30e27e82f8a5511525', '718acc75ea9a04902a70c4f9', 262, 25),
]
LABELS = {
    'payload.origin': '工资更正来源',
    'payload.origin.kind': '工资更正来源类型',
    'payload.origin.receiptId': '原纠正回执标识',
    'payload.origin.approvedSource': '人工更正依据原件',
    'payload.origin.approvedSource.documentRevisionId': '依据原件修订',
    'payload.origin.approvedSource.schemaRevisionId': '依据结构修订',
    'payload.origin.approvedSource.digest': '依据内容摘要',
    'appealContext.origin': '申诉经济原点',
    'appealContext.origin.kind': '申诉经济原点类型',
    'appealContext.origin.correctionId': '原劳动纠正标识',
    'appealContext.origin.receiptId': '原劳动纠正回执',
    'appealContext.origin.stableOccurrenceDocument': '稳定经济发生原件',
    'appealContext.origin.stableOccurrenceDocument.revisionId': '经济发生原件修订',
    'appealContext.origin.stableOccurrenceDocument.sha256': '经济发生内容摘要',
    'appealContext.origin.stableOccurrenceDocument.schemaRevisionId': '经济发生结构修订',
    'appealContext.origin.occurrenceAuthority': '经济发生授权原件',
    'appealContext.origin.occurrenceAuthority.revisionId': '授权原件修订',
    'appealContext.origin.occurrenceAuthority.sha256': '授权内容摘要',
    'appealContext.origin.occurrenceAuthority.schemaRevisionId': '授权结构修订',
}
OPTIONS = {
    'payload.origin.kind': {'correction_receipt': '原纠正回执来源', 'approved_manual_basis': '人工更正依据（批准另核）'},
    'appealContext.origin.kind': {'report_labor_correction': '原劳动纠正来源', 'approved_manual_occurrence': '人工经济发生（授权另核）'},
}
PROSE = [
    (SYSTEM + '378-U24D2工资付款五操作模型115来源用途联动与规则绑定设计.md', 'eb89e5d3f06ad3d4d015322792c3f13fc21a04f4cd66cec4b66faf76f82ae986', '§3更正草稿及独立发布，§4精确原件角色、issuer/codec与当前目的权'),
    (SYSTEM + '414-BP405工资申诉完整合同本人投影与模型整合设计.md', 'f6321f612464d0abaa4b390c410bb979e2ee47c5b50112971bad72dffb975e34', '§4经济原点及人工更正授权；来源类型不代表批准有效'),
    (SYSTEM + '505-工资人员任职纠正与申诉来源成组契约整合设计.md', '08118468743d2e65729b07294d171d5c93af849db85fc2489d870a5990b19583', '§2稳定发生→实际授权→人工更正依据；正常与申诉及独立发布分别核'),
]
cache = {}
checks = 0


def require(value, message):
    global checks
    checks += 1
    if not value:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path, expected=None):
    if expected:
        require(sha(ROOT / path) == expected, '原字节SHA变化: ' + path)
    if path not in cache:
        cache[path] = json.loads((ROOT / path).read_text(encoding='utf-8'))
    return cache[path]


def at(obj, pointer):
    require(pointer == '' or pointer.startswith('/'), '不是准确JSON Pointer')
    for key in pointer[1:].split('/') if pointer else []:
        key = key.replace('~1', '/').replace('~0', '~')
        obj = obj[int(key)] if isinstance(obj, list) else obj[key]
    return obj


def source(path, pointer=''):
    return {'path': path, 'sha256': sha(ROOT / path), 'pointer': pointer}


def field_walk(form):
    for field in form['fields']:
        yield field, None, None
    def branches(items):
        for branch in items:
            for variant in branch.get('variants', []):
                for field in variant.get('fields', []):
                    yield field, branch, variant['index']
                yield from branches(variant.get('branches', []))
    yield from branches(form.get('branches', []))


def build():
    state = load('docs/project-memory/10-当前设计状态.json')
    selection_ref = state[state['current_candidate_submission_selection_key']]
    require(selection_ref['path'] == SELECTION and selection_ref['sha256'] == SELECTION_SHA, '现行准确选择未对应')
    require(state['working_model']['path'] == MODEL_PATH and state['working_model']['sha256'] == MODEL_SHA, '现行模型未对应')
    load(MODEL_PATH, MODEL_SHA)
    model = load('docs/产品可视化/原型/public/data/model.json')['source']
    require(model['path'] == MODEL_PATH and model['sha256'] == MODEL_SHA, '原型模型来源未对应')
    forms = load('docs/产品可视化/原型/public/data/forms.json')['actions']
    selected = load(SELECTION, SELECTION_SHA)
    bundle = load(BUNDLE, BUNDLE_SHA)
    codecs = {}
    for token, (digest, uri) in CODEC_PINS.items():
        path = CODECS + 'parent-codec-' + token + '.schema.json'
        raw = load(path, digest)
        require(raw.get('$id') == uri, 'codec的$id未对应')
        codecs[token] = (raw, path)
    prose = []
    for path, digest, scope in PROSE:
        require(sha(ROOT / path) == digest, '业务语义原文变化，标签须重新审查')
        prose.append({**source(path), 'actualReadScope': scope})
    result = []
    evidence_rows = []
    for unit, av, root_id, position, expected_count in CASES:
        matches = [f for f in forms if f.get('unit') == unit and f.get('av') == av]
        require(len(matches) == 1, '准确表单缺失或重复')
        form = matches[0]
        require(form['code'] == 'payroll.adjust' and form['selection'] == 'pins.nativeInput.businessProjection', '非准确工资调整投影')
        require(not any(form.get(k) for k in ['overlayFields', 'selectedDeltas', 'semanticDelta']), '表单存在本标签未审的运行补充')
        adopted = selected['entries'][position]
        require(adopted['unitKey'] == unit and adopted['actionVariantKey'] == av and adopted['commandCode'] == form['code'] and adopted['pageId'] == 'HR-03' and adopted['designCandidateSelected'] is True, '准确采用未对应')
        root_pointer = '/$defs/' + root_id + '/properties/business'
        require(form['rootSource'] == source(BUNDLE, root_pointer), 'B根来源未对应')
        business = at(bundle, root_pointer)
        require(business['properties']['payload']['properties']['origin'] == {'$ref': CODEC_PINS['88bb3e7f0e94'][1]}, '工资来源的外部引用未对应')
        if av == 'AV458-8a30e27e82f8a5511525':
            require(business['properties']['appealContext'] == {'$ref': CODEC_PINS['83a2335ea08c'][1]}, '申诉上下文外部引用未对应')
        fields = []
        seen = set()
        for field, branch, variant_index in field_walk(form):
            path = field['path']
            if path not in LABELS:
                continue
            family = 'payload.origin' if path == 'payload.origin' or path.startswith('payload.origin.') else 'appealContext.origin'
            container = path == family
            require(container and branch is None or branch is not None and branch.get('kind') == 'oneOf' and branch.get('at') == family and variant_index in [0, 1], '字段不在所审准确容器/分支')
            raw_container, container_path = codecs['88bb3e7f0e94' if family == 'payload.origin' else '83a2335ea08c']
            branch_pointer = '' if family == 'payload.origin' else '/properties/origin'
            raw_branch = at(raw_container, branch_pointer)
            if branch is not None:
                require(branch['source'] == source(container_path, branch_pointer) and branch['schema'] == raw_branch['oneOf'], '实际分支来源或完整oneOf不符')
            raw_path = container_path
            if container:
                raw = raw_branch if branch is None else raw_branch['oneOf'][variant_index]
                raw_pointer = branch_pointer if branch is None else branch_pointer + '/oneOf/' + str(variant_index)
                require(field['type'] == ('union' if branch is None else 'object'), '实际容器类型未对应')
            else:
                relative = path[len(family) + 1:]
                parts = relative.split('.')
                raw = raw_branch['oneOf'][variant_index]['properties'][parts[0]]
                raw_pointer = branch_pointer + '/oneOf/' + str(variant_index) + '/properties/' + parts[0]
                if '$ref' in raw:
                    target_token = '1bdec5a36c57' if family == 'payload.origin' else '02e02d8faf4d'
                    require(raw == {'$ref': CODEC_PINS[target_token][1]}, '原件引用不是所审精确DocRef角色')
                    raw, raw_path = codecs[target_token]
                    raw_pointer = ''
                for part in parts[1:]:
                    require('$ref' not in raw and part in raw.get('properties', {}), '不能跨未审引用猜字段')
                    raw = raw['properties'][part]
                    raw_pointer += '/properties/' + part
            require(field['source'] == source(raw_path, raw_pointer), '标签字段的准确来源不符')
            require(at(load(raw_path), raw_pointer) == raw, '标签字段指针无法定位原节点')
            constraints = field.get('constraints', {})
            require(all((k in constraints) == (k in raw) and (k not in constraints or constraints[k] == raw[k]) for k in ['const', 'enum']), '原const/enum不一致')
            require(all(k in raw and raw[k] == value for k, value in constraints.items()), '原字段约束不一致')
            require(field.get('description', '') == raw.get('description', ''), '原描述变化，需重新审查标签')
            options = {}
            for value in [constraints['const']] if 'const' in constraints else constraints.get('enum', []):
                require(path in OPTIONS and value in OPTIONS[path], '不是所审原选项')
                options[value] = OPTIONS[path][value]
            token = json.dumps([path, field['source'], constraints], sort_keys=True, ensure_ascii=False)
            if token in seen:
                continue
            seen.add(token)
            fields.append({'path': path, 'source': copy.deepcopy(field['source']), 'constraints': copy.deepcopy(constraints), 'label': LABELS[path], 'options': options})
            evidence_rows.append({'unit': unit, 'av': av, 'path': path, 'source': copy.deepcopy(field['source']), 'constraintsVerified': True, 'originalDescription': raw.get('description', ''), 'descriptionVerified': True, 'branchAt': family, 'variantIndex': variant_index, 'label': LABELS[path], 'options': options})
        require(len(fields) == expected_count, '限定字段位置数变化')
        result.append({'unit': unit, 'av': av, 'code': form['code'], 'selection': form['selection'], 'rootSource': copy.deepcopy(form['rootSource']), 'fields': fields})
    counts = {'forms': len(result), 'fieldRecords': sum(len(f['fields']) for f in result), 'formPathPairs': len({(f['unit'], row['path']) for f in result for row in f['fields']}), 'optionRecords': sum(len(row['options']) for f in result for row in f['fields'])}
    require(counts == {'forms': 2, 'fieldRecords': 35, 'formPathPairs': 26, 'optionRecords': 6}, '标签范围或计数漂移')
    output = {'modelSource': model, 'forms': result, 'counts': counts}
    text = json.dumps(output, ensure_ascii=False, indent=2) + '\n'
    evidence = {'kind': 'people_branch_business_label_source_verification', 'baseline': 'MEM-0518 / 161-integrated516', 'passed': True, 'finiteSourceChecks': checks, 'counts': counts, 'forms': [{'unit': f['unit'], 'av': f['av'], 'rootSource': f['rootSource'], 'fieldRecords': len(f['fields'])} for f in result], 'positions': evidence_rows, 'proseActuallyRead': prose, 'labelMeaning': ['工资更正来源与申诉经济原点分别命名，两个kind词汇集不互套', '人工更正依据（批准另核）/人工经济发生（授权另核）仅为原类型中文，不声明已获有效批准', '原纠正回执、原劳动纠正、稳定经济发生与经济发生授权各有角色，文档修订/结构修订/摘要分别保留', '同path不同source/const分别记录；两个工资来源kind每form各两条，不能按path合并'], 'sourceOutput': {'path': OUT.relative_to(ROOT).as_posix(), 'sha256': hashlib.sha256(text.encode('utf-8')).hexdigest()}, 'generator': source(Path(__file__).resolve().relative_to(ROOT).as_posix()), 'modelSource': model, 'selectionSource': source(SELECTION), 'scope': '仅318两准确payroll.adjust中指定origin字段与DocRef原子位置；不增加工资金额/任职/其它动作标签。', 'notProvided': ['通用同名字段翻译或跨source fallback', '工资金额、任职、其它动作或新增DTO字段', '原件选择、批准签发、业务事实或原值写入', '业务准入、完整Schema/浏览器/运行验收'], 'sharedFilesModified': False, 'oldEvidenceModified': False, 'modelOrSchemaChanged': False, 'browserVerified': False, 'buildRun': False, 'deterministicOutput': True}
    return text, json.dumps(evidence, ensure_ascii=False, indent=2) + '\n', counts, checks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    output, evidence, counts, total = build()
    for path, text in [(OUT, output), (EVIDENCE, evidence)]:
        if args.check:
            if not path.exists() or path.read_bytes() != text.encode('utf-8'):
                raise ValueError('标签独立产物需重建: ' + path.relative_to(ROOT).as_posix())
        else:
            path.write_text(text, encoding='utf-8')
    print(json.dumps({'passed': True, 'mode': 'check' if args.check else 'rebuild', 'counts': counts, 'finiteSourceChecks': total, 'businessApprovalClaimed': False, 'sharedFilesChanged': False}, ensure_ascii=False))


if __name__ == '__main__':
    main()
